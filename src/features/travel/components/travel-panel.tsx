import { ChevronDown, ChevronUp, Trash2 } from "lucide-react"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/shared/components/ui/empty"
import { ScrollArea } from "@/shared/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs"
import { categoryLabel, type Place } from "@/features/travel/model"
import {
  moveStop,
  placeById,
  removeStop,
  selectItinerary,
  toggleVisited,
  type TravelState
} from "@/features/travel/store"

function PlaceRow({ place, onSelect }: { place: Place; onSelect: (placeId: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(place.id)}
      className="flex w-full flex-col gap-1 rounded-lg px-3 py-2 text-left hover:bg-muted"
    >
      <span className="font-medium">{place.name}</span>
      <span className="text-sm text-muted-foreground">{categoryLabel(place.category)}</span>
    </button>
  )
}

export function TravelPanel({
  travel,
  places,
  onSelectPlace
}: {
  travel: TravelState
  places: Place[]
  onSelectPlace: (placeId: string) => void
}) {
  const favorites = travel.favoriteIds.flatMap((id) => {
    const place = placeById(id, travel)
    return place ? [place] : []
  })
  const active = travel.itineraries.find((itinerary) => itinerary.id === travel.activeItineraryId) ?? null

  return (
    <Tabs defaultValue="explore" className="min-h-0 flex-1">
      <TabsList className="mx-3 w-[calc(100%-1.5rem)]">
        <TabsTrigger value="explore">Khám phá</TabsTrigger>
        <TabsTrigger value="favorites">Yêu thích</TabsTrigger>
        <TabsTrigger value="itinerary">Lịch trình</TabsTrigger>
      </TabsList>
      <TabsContent value="explore" className="min-h-0 flex-1">
        <PlaceList places={places} onSelectPlace={onSelectPlace} empty="Không có địa điểm khớp tìm kiếm." />
      </TabsContent>
      <TabsContent value="favorites" className="min-h-0 flex-1">
        <PlaceList places={favorites} onSelectPlace={onSelectPlace} empty="Chưa có địa điểm yêu thích." />
      </TabsContent>
      <TabsContent value="itinerary" className="min-h-0 flex-1">
        <ScrollArea className="h-full">
          <div className="flex flex-col gap-2 p-3">
            {travel.itineraries.length === 0 ? (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyTitle>Chưa có lịch trình</EmptyTitle>
                  <EmptyDescription>Mở một địa điểm và thêm vào lịch trình mới.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              travel.itineraries.map((itinerary) => (
                <Button
                  key={itinerary.id}
                  variant={itinerary.id === active?.id ? "secondary" : "outline"}
                  className="justify-start"
                  onClick={() => selectItinerary(itinerary.id)}
                >
                  {itinerary.name}
                  <Badge variant="outline">{itinerary.stops.length}</Badge>
                </Button>
              ))
            )}
            {active ? (
              <div className="flex flex-col gap-2 pt-2">
                {active.stops.map((stop, index) => {
                  const place = placeById(stop.placeId, travel)
                  if (!place) return null
                  return (
                    <div key={stop.placeId} className="flex items-center gap-2 rounded-lg border px-2 py-1.5">
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        onClick={() => onSelectPlace(place.id)}
                      >
                        <span className="block truncate font-medium">
                          {index + 1}. {place.name}
                        </span>
                        <span className="text-xs text-muted-foreground">{categoryLabel(place.category)}</span>
                      </button>
                      <Button
                        size="sm"
                        variant={stop.visited ? "secondary" : "outline"}
                        onClick={() => toggleVisited(active.id, stop.placeId)}
                      >
                        {stop.visited ? "Đã ghé" : "Chưa ghé"}
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Đưa lên"
                        onClick={() => moveStop(active.id, stop.placeId, -1)}
                      >
                        <ChevronUp />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Đưa xuống"
                        onClick={() => moveStop(active.id, stop.placeId, 1)}
                      >
                        <ChevronDown />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Bỏ khỏi lịch trình"
                        onClick={() => removeStop(active.id, stop.placeId)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  )
                })}
              </div>
            ) : null}
          </div>
        </ScrollArea>
      </TabsContent>
    </Tabs>
  )
}

function PlaceList({
  places,
  onSelectPlace,
  empty
}: {
  places: Place[]
  onSelectPlace: (placeId: string) => void
  empty: string
}) {
  if (places.length === 0) {
    return (
      <Empty className="m-3 border">
        <EmptyHeader>
          <EmptyTitle>Trống</EmptyTitle>
          <EmptyDescription>{empty}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col p-2">
        {places.map((place) => (
          <PlaceRow key={place.id} place={place} onSelect={onSelectPlace} />
        ))}
      </div>
    </ScrollArea>
  )
}
