import { useEffect, useMemo, useState } from "react"
import { LocateFixed, MapPinned, Plus } from "lucide-react"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/shared/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"
import { Textarea } from "@/shared/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/shared/components/ui/toggle-group"
import { TravelMap } from "@/features/travel/components/travel-map"
import { TravelPanel } from "@/features/travel/components/travel-panel"
import { CATEGORIES, categoryLabel, REGIONS, type Category, type RegionId } from "@/features/travel/model"
import { downloadRegion, listTiles, registerRegionProtocol } from "@/features/travel/region-pack"
import {
  addStop,
  addUserPlace,
  allPlaces,
  createItinerary,
  deleteUserPlace,
  markRegionReady,
  placeById,
  toggleFavorite,
  useTravelState
} from "@/features/travel/store"

type DraftPoint = { longitude: number; latitude: number }

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener("online", goOnline)
    window.addEventListener("offline", goOffline)
    return () => {
      window.removeEventListener("online", goOnline)
      window.removeEventListener("offline", goOffline)
    }
  }, [])
  return online
}

export default function TravelPage() {
  const travel = useTravelState()
  const online = useOnline()
  const [query, setQuery] = useState("")
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const [draftPoint, setDraftPoint] = useState<DraftPoint | null>(null)
  const [regionsOpen, setRegionsOpen] = useState(false)
  const [userLocation, setUserLocation] = useState<DraftPoint | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)

  useEffect(() => {
    void registerRegionProtocol()
  }, [])

  const places = useMemo(() => {
    const text = query.trim().toLocaleLowerCase("vi")
    return allPlaces(travel).filter((place) => {
      const matchesText = text.length === 0 || place.name.toLocaleLowerCase("vi").includes(text)
      const matchesCategory = categories.length === 0 || categories.includes(place.category)
      return matchesText && matchesCategory
    })
  }, [categories, query, travel])

  const selected = selectedPlaceId ? placeById(selectedPlaceId, travel) : undefined

  function locate() {
    setLocationError(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = { longitude: position.coords.longitude, latitude: position.coords.latitude }
        setUserLocation(next)
        setSelectedPlaceId(null)
      },
      () => setLocationError("Máy không trả về toạ độ. Hãy bật quyền vị trí."),
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 12_000 }
    )
  }

  function choosePoint(longitude: number, latitude: number) {
    setDraftPoint({ longitude, latitude })
    setPicking(false)
  }

  return (
    <main className="flex h-svh flex-col lg:flex-row">
      <section className="relative min-h-0 flex-1">
        <TravelMap
          online={online}
          travel={travel}
          selectedPlaceId={selectedPlaceId}
          picking={picking}
          userLocation={userLocation}
          onPick={choosePoint}
          onSelectPlace={setSelectedPlaceId}
        />
        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-col gap-2">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <Badge variant={online ? "secondary" : "outline"}>{online ? "Đang có mạng" : "Đang offline"}</Badge>
            {locationError ? (
              <p className="rounded-lg bg-background px-2 py-1 text-sm text-destructive">{locationError}</p>
            ) : null}
          </div>
          {picking ? (
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-lg border bg-background p-2">
              <p className="text-sm">Chạm bản đồ để đặt địa điểm mới.</p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  if (!userLocation) {
                    locate()
                    return
                  }
                  choosePoint(userLocation.longitude, userLocation.latitude)
                }}
              >
                Dùng vị trí hiện tại
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setPicking(false)}>
                Huỷ
              </Button>
            </div>
          ) : null}
          {!online && travel.readyRegionIds.length === 0 ? (
            <p className="pointer-events-auto rounded-lg border bg-background p-2 text-sm">
              Chưa có nền bản đồ trên máy. Hãy tải Đà Nẵng hoặc Hội An khi có mạng.
            </p>
          ) : null}
        </div>
        <div className="absolute right-3 bottom-24 flex flex-col gap-2">
          <Button size="icon" variant="secondary" aria-label="Vị trí hiện tại" onClick={locate}>
            <LocateFixed data-icon="inline-start" />
          </Button>
          <Button
            size="icon"
            variant={picking ? "default" : "secondary"}
            aria-label="Thêm địa điểm"
            onClick={() => setPicking((current) => !current)}
          >
            <Plus data-icon="inline-start" />
          </Button>
          <Button size="icon" variant="secondary" aria-label="Tải khu vực" onClick={() => setRegionsOpen(true)}>
            <MapPinned data-icon="inline-start" />
          </Button>
        </div>
      </section>
      <aside className="flex h-[46svh] min-h-0 w-full flex-col border-t bg-background lg:h-svh lg:w-[24rem] lg:border-t-0 lg:border-l">
        <div className="flex flex-col gap-3 p-3">
          <div>
            <h1 className="font-heading text-lg font-medium">Bản đồ du lịch</h1>
            <p className="text-sm text-muted-foreground">Đà Nẵng và Hội An</p>
          </div>
          <Field>
            <FieldLabel htmlFor="place-search" className="sr-only">
              Tìm địa điểm
            </FieldLabel>
            <Input
              id="place-search"
              value={query}
              placeholder="Tìm theo tên"
              onChange={(event) => setQuery(event.target.value)}
            />
          </Field>
          <ToggleGroup
            multiple
            size="sm"
            variant="outline"
            spacing={1}
            value={categories}
            onValueChange={(value) => setCategories(value as Category[])}
            className="flex-wrap"
          >
            {CATEGORIES.map((category) => (
              <ToggleGroupItem key={category.id} value={category.id}>
                {category.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <TravelPanel travel={travel} places={places} onSelectPlace={setSelectedPlaceId} />
      </aside>
      <PlaceDialog
        placeId={selected?.id ?? null}
        favorite={selected ? travel.favoriteIds.includes(selected.id) : false}
        itineraries={travel.itineraries}
        activeItineraryId={travel.activeItineraryId}
        onOpenChange={(open) => {
          if (!open) setSelectedPlaceId(null)
        }}
      />
      <CreatePlaceDialog
        point={draftPoint}
        onOpenChange={(open) => {
          if (!open) setDraftPoint(null)
        }}
        onCreated={(placeId) => setSelectedPlaceId(placeId)}
      />
      <RegionDialog
        open={regionsOpen}
        readyRegionIds={travel.readyRegionIds}
        online={online}
        onOpenChange={setRegionsOpen}
      />
    </main>
  )
}

function PlaceDialog({
  placeId,
  favorite,
  itineraries,
  activeItineraryId,
  onOpenChange
}: {
  placeId: string | null
  favorite: boolean
  itineraries: { id: string; name: string; stops: { placeId: string }[] }[]
  activeItineraryId: string | null
  onOpenChange: (open: boolean) => void
}) {
  const travel = useTravelState()
  const place = placeId ? placeById(placeId, travel) : undefined
  const [itineraryName, setItineraryName] = useState("Chuyến Đà Nẵng")

  return (
    <Dialog open={Boolean(place)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{place?.name ?? "Địa điểm"}</DialogTitle>
          <DialogDescription>{place ? categoryLabel(place.category) : ""}</DialogDescription>
        </DialogHeader>
        {place ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm">{place.description || "Chưa có mô tả."}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant={favorite ? "secondary" : "outline"} onClick={() => toggleFavorite(place.id)}>
                {favorite ? "Bỏ yêu thích" : "Lưu yêu thích"}
              </Button>
              {activeItineraryId ? (
                <Button onClick={() => addStop(activeItineraryId, place.id)}>Thêm vào lịch trình đang mở</Button>
              ) : null}
            </div>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="new-itinerary">Tên lịch trình mới</FieldLabel>
                <Input
                  id="new-itinerary"
                  value={itineraryName}
                  onChange={(event) => setItineraryName(event.target.value)}
                />
              </Field>
            </FieldGroup>
            <Button
              variant="outline"
              onClick={() => {
                const name = itineraryName.trim() || "Lịch trình mới"
                createItinerary(name, place.id)
              }}
            >
              Tạo lịch trình với điểm này
            </Button>
            {itineraries.length > 0 ? (
              <div className="flex flex-col gap-2">
                {itineraries.map((itinerary) => (
                  <Button
                    key={itinerary.id}
                    variant="ghost"
                    className="justify-start"
                    onClick={() => addStop(itinerary.id, place.id)}
                  >
                    Thêm vào {itinerary.name}
                  </Button>
                ))}
              </div>
            ) : null}
            {place.origin === "user" ? (
              <Button
                variant="destructive"
                onClick={() => {
                  deleteUserPlace(place.id)
                  onOpenChange(false)
                }}
              >
                Xoá địa điểm này
              </Button>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function CreatePlaceDialog({
  point,
  onOpenChange,
  onCreated
}: {
  point: DraftPoint | null
  onOpenChange: (open: boolean) => void
  onCreated: (placeId: string) => void
}) {
  return (
    <Dialog open={Boolean(point)} onOpenChange={onOpenChange}>
      <DialogContent>
        {point ? (
          <CreatePlaceForm
            key={`${point.latitude},${point.longitude}`}
            point={point}
            onOpenChange={onOpenChange}
            onCreated={onCreated}
          />
        ) : (
          <DialogHeader>
            <DialogTitle>Địa điểm mới</DialogTitle>
            <DialogDescription>Chọn một điểm trên bản đồ.</DialogDescription>
          </DialogHeader>
        )}
      </DialogContent>
    </Dialog>
  )
}

function CreatePlaceForm({
  point,
  onOpenChange,
  onCreated
}: {
  point: DraftPoint
  onOpenChange: (open: boolean) => void
  onCreated: (placeId: string) => void
}) {
  const [name, setName] = useState("")
  const [category, setCategory] = useState<Category>("sightseeing")
  const [description, setDescription] = useState("")

  return (
    <>
      <DialogHeader>
        <DialogTitle>Địa điểm mới</DialogTitle>
        <DialogDescription>
          {point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}
        </DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="place-name">Tên</FieldLabel>
          <Input id="place-name" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field>
          <FieldLabel>Phân loại</FieldLabel>
          <ToggleGroup
            value={[category]}
            onValueChange={(value) => {
              const next = value[0]
              if (next) setCategory(next as Category)
            }}
            variant="outline"
            size="sm"
            spacing={1}
            className="flex-wrap"
          >
            {CATEGORIES.map((item) => (
              <ToggleGroupItem key={item.id} value={item.id}>
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>
        <Field>
          <FieldLabel htmlFor="place-note">Ghi chú</FieldLabel>
          <Textarea id="place-note" value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>
      </FieldGroup>
      <DialogFooter>
        <Button
          disabled={name.trim().length === 0 || !point}
          onClick={() => {
            if (!point || name.trim().length === 0) return
            const place = addUserPlace({
              name: name.trim(),
              category,
              description: description.trim(),
              longitude: point.longitude,
              latitude: point.latitude
            })
            onOpenChange(false)
            onCreated(place.id)
          }}
        >
          Lưu địa điểm
        </Button>
      </DialogFooter>
    </>
  )
}

function RegionDialog({
  open,
  readyRegionIds,
  online,
  onOpenChange
}: {
  open: boolean
  readyRegionIds: readonly RegionId[]
  online: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [progress, setProgress] = useState<{ id: RegionId; done: number; total: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function start(regionId: RegionId) {
    setError(null)
    const region = REGIONS.find((item) => item.id === regionId)
    if (!region) return
    setProgress({ id: regionId, done: 0, total: listTiles(region).length })
    try {
      await downloadRegion(
        regionId,
        (done, total) => setProgress({ id: regionId, done, total }),
        new AbortController().signal
      )
      markRegionReady(regionId)
      setProgress(null)
    } catch (caught) {
      setProgress(null)
      setError(caught instanceof Error ? caught.message : "Không tải được khu vực")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tải khu vực</DialogTitle>
          <DialogDescription>
            Nền bản đồ lưu trên máy này. Khi mất mạng, chỉ những khu vực đã tải còn hiện nền.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          {REGIONS.map((region) => {
            const ready = readyRegionIds.includes(region.id)
            const current = progress?.id === region.id ? progress : null
            return (
              <div key={region.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                <div>
                  <p className="font-medium">{region.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {ready ? "Đã có trên máy" : current ? `${current.done}/${current.total}` : "Chưa tải"}
                  </p>
                </div>
                <Button disabled={!online || ready || progress !== null} onClick={() => void start(region.id)}>
                  {ready ? "Xong" : "Tải"}
                </Button>
              </div>
            )
          })}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {!online ? <p className="text-sm text-muted-foreground">Cần mạng để tải nền mới.</p> : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
