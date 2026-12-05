import { useSyncExternalStore } from "react"
import { getLocalStorage, setLocalStorage } from "@/shared/utils"
import { CATALOG, type Category, type Itinerary, type Place, type RegionId } from "@/features/travel/model"

const STORAGE_KEY = "travel:v1"

export type TravelState = {
  userPlaces: Place[]
  favoriteIds: string[]
  itineraries: Itinerary[]
  activeItineraryId: string | null
  readyRegionIds: RegionId[]
}

const emptyState = (): TravelState => ({
  userPlaces: [],
  favoriteIds: [],
  itineraries: [],
  activeItineraryId: null,
  readyRegionIds: []
})

function isPlace(value: unknown): value is Place {
  if (!value || typeof value !== "object") return false
  const place = value as Place
  return (
    typeof place.id === "string" &&
    typeof place.name === "string" &&
    typeof place.description === "string" &&
    typeof place.longitude === "number" &&
    typeof place.latitude === "number" &&
    place.origin === "user"
  )
}

function loadState(): TravelState {
  const stored = getLocalStorage<Partial<TravelState>>(STORAGE_KEY)
  if (!stored) return emptyState()

  const userPlaces = Array.isArray(stored.userPlaces) ? stored.userPlaces.filter(isPlace) : []
  const favoriteIds = Array.isArray(stored.favoriteIds)
    ? stored.favoriteIds.filter((id): id is string => typeof id === "string")
    : []
  const itineraries = Array.isArray(stored.itineraries) ? stored.itineraries.filter(isItinerary) : []
  const readyRegionIds = Array.isArray(stored.readyRegionIds)
    ? stored.readyRegionIds.filter((id): id is RegionId => id === "danang" || id === "hoian")
    : []
  const activeItineraryId =
    typeof stored.activeItineraryId === "string" && itineraries.some((item) => item.id === stored.activeItineraryId)
      ? stored.activeItineraryId
      : (itineraries[0]?.id ?? null)

  return { userPlaces, favoriteIds, itineraries, activeItineraryId, readyRegionIds }
}

function isItinerary(value: unknown): value is Itinerary {
  if (!value || typeof value !== "object") return false
  const itinerary = value as Itinerary
  return (
    typeof itinerary.id === "string" &&
    typeof itinerary.name === "string" &&
    Array.isArray(itinerary.stops) &&
    itinerary.stops.every((stop) => stop && typeof stop.placeId === "string" && typeof stop.visited === "boolean")
  )
}

let state = loadState()
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function commit(next: TravelState) {
  state = next
  setLocalStorage(STORAGE_KEY, next)
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getState() {
  return state
}

export function useTravelState() {
  return useSyncExternalStore(subscribe, getState, getState)
}

export function allPlaces(current: TravelState = state) {
  return [...CATALOG, ...current.userPlaces]
}

export function placeById(id: string, current: TravelState = state) {
  return allPlaces(current).find((place) => place.id === id)
}

export function addUserPlace(input: {
  name: string
  category: Category
  description: string
  longitude: number
  latitude: number
}) {
  const place: Place = {
    id: crypto.randomUUID(),
    origin: "user",
    ...input
  }
  commit({ ...state, userPlaces: [place, ...state.userPlaces] })
  return place
}

export function deleteUserPlace(placeId: string) {
  commit({
    ...state,
    userPlaces: state.userPlaces.filter((place) => place.id !== placeId),
    favoriteIds: state.favoriteIds.filter((id) => id !== placeId),
    itineraries: state.itineraries.map((itinerary) => ({
      ...itinerary,
      stops: itinerary.stops.filter((stop) => stop.placeId !== placeId)
    }))
  })
}

export function toggleFavorite(placeId: string) {
  const favoriteIds = state.favoriteIds.includes(placeId)
    ? state.favoriteIds.filter((id) => id !== placeId)
    : [placeId, ...state.favoriteIds]
  commit({ ...state, favoriteIds })
}

export function createItinerary(name: string, placeId?: string) {
  const itinerary: Itinerary = {
    id: crypto.randomUUID(),
    name,
    stops: placeId ? [{ placeId, visited: false }] : []
  }
  commit({
    ...state,
    itineraries: [itinerary, ...state.itineraries],
    activeItineraryId: itinerary.id
  })
  return itinerary
}

export function selectItinerary(itineraryId: string) {
  commit({ ...state, activeItineraryId: itineraryId })
}

export function addStop(itineraryId: string, placeId: string) {
  commit({
    ...state,
    activeItineraryId: itineraryId,
    itineraries: state.itineraries.map((itinerary) => {
      if (itinerary.id !== itineraryId) return itinerary
      if (itinerary.stops.some((stop) => stop.placeId === placeId)) return itinerary
      return { ...itinerary, stops: [...itinerary.stops, { placeId, visited: false }] }
    })
  })
}

export function moveStop(itineraryId: string, placeId: string, direction: -1 | 1) {
  commit({
    ...state,
    itineraries: state.itineraries.map((itinerary) => {
      if (itinerary.id !== itineraryId) return itinerary
      const index = itinerary.stops.findIndex((stop) => stop.placeId === placeId)
      const nextIndex = index + direction
      if (index < 0 || nextIndex < 0 || nextIndex >= itinerary.stops.length) return itinerary
      const stops = [...itinerary.stops]
      const [stop] = stops.splice(index, 1)
      if (!stop) return itinerary
      stops.splice(nextIndex, 0, stop)
      return { ...itinerary, stops }
    })
  })
}

export function removeStop(itineraryId: string, placeId: string) {
  commit({
    ...state,
    itineraries: state.itineraries.map((itinerary) =>
      itinerary.id === itineraryId
        ? { ...itinerary, stops: itinerary.stops.filter((stop) => stop.placeId !== placeId) }
        : itinerary
    )
  })
}

export function toggleVisited(itineraryId: string, placeId: string) {
  commit({
    ...state,
    itineraries: state.itineraries.map((itinerary) =>
      itinerary.id === itineraryId
        ? {
            ...itinerary,
            stops: itinerary.stops.map((stop) =>
              stop.placeId === placeId ? { ...stop, visited: !stop.visited } : stop
            )
          }
        : itinerary
    )
  })
}

export function markRegionReady(regionId: RegionId) {
  if (state.readyRegionIds.includes(regionId)) return
  commit({ ...state, readyRegionIds: [...state.readyRegionIds, regionId] })
}
