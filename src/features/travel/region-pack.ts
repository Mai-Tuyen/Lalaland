import type { StyleSpecification } from "maplibre-gl"
import { REGIONS, type Region, type RegionId } from "@/features/travel/model"

const MIN_ZOOM = 13
const MAX_ZOOM = 15
const DB_NAME = "travel-regions"
const STORE = "tiles"

type Tile = { z: number; x: number; y: number }

const styleCache = new Map<string, StyleSpecification>()

export const emptyBasemapStyle: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: "background", type: "background", paint: { "background-color": "#efeae2" } }]
}

function tileKey(regionId: string, tile: Tile) {
  return `${regionId}/${tile.z}/${tile.x}/${tile.y}`
}

function lngToX(lng: number, zoom: number) {
  return Math.floor(((lng + 180) / 360) * 2 ** zoom)
}

function latToY(lat: number, zoom: number) {
  const radians = (lat * Math.PI) / 180
  return Math.floor(((1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2) * 2 ** zoom)
}

export function listTiles(region: Region) {
  const tiles: Tile[] = []
  for (let zoom = MIN_ZOOM; zoom <= MAX_ZOOM; zoom += 1) {
    const xStart = lngToX(region.west, zoom)
    const xEnd = lngToX(region.east, zoom)
    const yStart = latToY(region.north, zoom)
    const yEnd = latToY(region.south, zoom)
    for (let x = xStart; x <= xEnd; x += 1) {
      for (let y = yStart; y <= yEnd; y += 1) {
        tiles.push({ z: zoom, x, y })
      }
    }
  }
  return tiles
}

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) {
        request.result.createObjectStore(STORE)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error("Không mở được kho bản đồ"))
  })
}

async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await openDb()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode)
      const request = run(transaction.objectStore(STORE))
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error("Lỗi kho bản đồ"))
    })
  } finally {
    db.close()
  }
}

function readTile(key: string) {
  return withStore<Blob | undefined>("readonly", (store) => store.get(key))
}

function writeTile(key: string, blob: Blob) {
  return withStore("readwrite", (store) => store.put(blob, key))
}

function cartoUrl(tile: Tile) {
  return `https://basemaps.cartocdn.com/rastertiles/voyager/${tile.z}/${tile.x}/${tile.y}.png`
}

export function registerRegionProtocol() {
  return import("maplibre-gl").then((maplibre) => {
    maplibre.addProtocol("region", async (params) => {
      const url = new URL(params.url)
      const [, zoom, x, y] = url.pathname.split("/")
      const blob = await readTile(`${url.hostname}/${zoom}/${x}/${y}`)
      if (!blob) throw new Error("Thiếu mảnh bản đồ")
      return { data: await blob.arrayBuffer() }
    })
  })
}

export function offlineBasemapStyle(regionIds: readonly string[]) {
  const key = [...regionIds].sort().join(",")
  const cached = styleCache.get(key)
  if (cached) return cached

  const sources: StyleSpecification["sources"] = {}
  const layers: StyleSpecification["layers"] = [
    { id: "background", type: "background", paint: { "background-color": "#efeae2" } }
  ]

  for (const regionId of regionIds) {
    sources[regionId] = {
      type: "raster",
      tiles: [`region://${regionId}/{z}/{x}/{y}`],
      tileSize: 256,
      minzoom: MIN_ZOOM,
      maxzoom: MAX_ZOOM,
      attribution: "© OpenStreetMap © CARTO"
    }
    layers.push({ id: `${regionId}-raster`, type: "raster", source: regionId })
  }

  const style: StyleSpecification = { version: 8, sources, layers }
  styleCache.set(key, style)
  return style
}

export async function downloadRegion(
  regionId: RegionId,
  onProgress: (done: number, total: number) => void,
  signal: AbortSignal
) {
  const region = REGIONS.find((item) => item.id === regionId)
  if (!region) throw new Error("Không có khu vực này")
  const pack = region

  const tiles = listTiles(pack)
  let done = 0
  const queue = [...tiles]

  async function worker() {
    while (queue.length > 0) {
      if (signal.aborted) throw new DOMException("Đã huỷ tải", "AbortError")
      const tile = queue.pop()
      if (!tile) return
      const key = tileKey(pack.id, tile)
      const existing = await readTile(key)
      if (!existing) {
        const response = await fetch(cartoUrl(tile), { signal })
        if (!response.ok) throw new Error(`Không tải được mảnh ${tile.z}/${tile.x}/${tile.y}`)
        await writeTile(key, await response.blob())
      }
      done += 1
      onProgress(done, tiles.length)
    }
  }

  await Promise.all([worker(), worker(), worker(), worker()])
}
