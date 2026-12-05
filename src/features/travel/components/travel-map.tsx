import { useEffect, useRef } from "react"
import type { MapMouseEvent } from "maplibre-gl"
import { Map, MapControls, MapMarker, MapRoute, MarkerContent, useMap } from "@/shared/components/ui/map"
import { CATALOG, categoryLabel, pointInRegion, regionById, type Place } from "@/features/travel/model"
import { emptyBasemapStyle, offlineBasemapStyle } from "@/features/travel/region-pack"
import { placeById, type TravelState } from "@/features/travel/store"

const markerClass: Record<Place["category"], string> = {
  food: "bg-chart-1",
  hotel: "bg-chart-2",
  sightseeing: "bg-chart-3",
  cafe: "bg-chart-4"
}

function placeOnBasemap(place: Place, online: boolean, readyRegionIds: readonly string[]) {
  if (online) return true
  return readyRegionIds.some((id) => {
    const region = regionById(id)
    return region ? pointInRegion(region, place.longitude, place.latitude) : false
  })
}

function MapPick({ enabled, onPick }: { enabled: boolean; onPick: (longitude: number, latitude: number) => void }) {
  const { map } = useMap()

  useEffect(() => {
    if (!map) return
    const canvas = map.getCanvas()
    canvas.style.cursor = enabled ? "crosshair" : ""
    if (!enabled) return

    const handleClick = (event: MapMouseEvent) => {
      onPick(event.lngLat.lng, event.lngLat.lat)
    }
    map.on("click", handleClick)
    return () => {
      map.off("click", handleClick)
      canvas.style.cursor = ""
    }
  }, [enabled, map, onPick])

  return null
}

function FlyToPlace({ placeId }: { placeId: string | null }) {
  const { map } = useMap()
  const seen = useRef<string | null>(null)

  useEffect(() => {
    if (!map || !placeId || seen.current === placeId) return
    const place = placeById(placeId)
    if (!place) return
    seen.current = placeId
    map.flyTo({ center: [place.longitude, place.latitude], zoom: Math.max(map.getZoom(), 14) })
  }, [map, placeId])

  return null
}

export function TravelMap({
  online,
  travel,
  selectedPlaceId,
  picking,
  userLocation,
  onPick,
  onSelectPlace
}: {
  online: boolean
  travel: TravelState
  selectedPlaceId: string | null
  picking: boolean
  userLocation: { longitude: number; latitude: number } | null
  onPick: (longitude: number, latitude: number) => void
  onSelectPlace: (placeId: string) => void
}) {
  const basemap = travel.readyRegionIds.length > 0 ? offlineBasemapStyle(travel.readyRegionIds) : emptyBasemapStyle
  const styles = online ? undefined : { light: basemap, dark: basemap }
  const active = travel.itineraries.find((itinerary) => itinerary.id === travel.activeItineraryId)
  const route = (active?.stops ?? []).flatMap((stop) => {
    const place = placeById(stop.placeId, travel)
    return place ? ([[place.longitude, place.latitude]] as [number, number][]) : []
  })

  const markers = [...CATALOG, ...travel.userPlaces].filter((place) =>
    placeOnBasemap(place, online, travel.readyRegionIds)
  )

  return (
    <Map center={[108.27, 15.97]} zoom={11} styles={styles} className="h-full">
      <MapPick enabled={picking} onPick={onPick} />
      <FlyToPlace placeId={selectedPlaceId} />
      <MapControls position="bottom-right" showZoom />
      {route.length > 1 ? <MapRoute coordinates={route} /> : null}
      {markers.map((place) => {
        const stopIndex = active?.stops.findIndex((stop) => stop.placeId === place.id) ?? -1
        return (
          <MapMarker
            key={place.id}
            longitude={place.longitude}
            latitude={place.latitude}
            onClick={() => onSelectPlace(place.id)}
          >
            <MarkerContent>
              <span
                className={`${markerClass[place.category]} flex size-6 items-center justify-center rounded-full border-2 border-background text-[10px] font-semibold text-white shadow-sm`}
                title={`${place.name} · ${categoryLabel(place.category)}`}
              >
                {stopIndex >= 0 ? stopIndex + 1 : ""}
              </span>
            </MarkerContent>
          </MapMarker>
        )
      })}
      {userLocation ? (
        <MapMarker longitude={userLocation.longitude} latitude={userLocation.latitude}>
          <MarkerContent>
            <span
              className="block size-4 rounded-full border-2 border-background bg-primary shadow-sm"
              title="Vị trí hiện tại"
            />
          </MarkerContent>
        </MapMarker>
      ) : null}
    </Map>
  )
}
