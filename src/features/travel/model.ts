export const CATEGORIES = [
  { id: "food", label: "Ăn uống" },
  { id: "hotel", label: "Khách sạn" },
  { id: "sightseeing", label: "Tham quan" },
  { id: "cafe", label: "Quán cà phê" }
] as const

export type Category = (typeof CATEGORIES)[number]["id"]

export type RegionId = "danang" | "hoian"

export type Region = {
  id: RegionId
  name: string
  west: number
  south: number
  east: number
  north: number
  center: [number, number]
}

export const REGIONS: readonly Region[] = [
  {
    id: "danang",
    name: "Đà Nẵng",
    west: 108.18,
    south: 15.995,
    east: 108.27,
    north: 16.1,
    center: [108.225, 16.047]
  },
  {
    id: "hoian",
    name: "Hội An",
    west: 108.318,
    south: 15.872,
    east: 108.342,
    north: 15.888,
    center: [108.33, 15.88]
  }
]

export type Place = {
  id: string
  name: string
  category: Category
  description: string
  longitude: number
  latitude: number
  origin: "catalog" | "user"
}

export type ItineraryStop = {
  placeId: string
  visited: boolean
}

export type Itinerary = {
  id: string
  name: string
  stops: ItineraryStop[]
}

export const CATALOG: readonly Place[] = [
  {
    id: "dn-dragon-bridge",
    name: "Cầu Rồng",
    category: "sightseeing",
    description: "Cầu qua sông Hàn, phun lửa vào cuối tuần.",
    longitude: 108.2268,
    latitude: 16.0612,
    origin: "catalog"
  },
  {
    id: "dn-han-market",
    name: "Chợ Hàn",
    category: "food",
    description: "Chợ trung tâm bên bờ sông, hợp ăn vặt và đồ khô.",
    longitude: 108.2237,
    latitude: 16.0683,
    origin: "catalog"
  },
  {
    id: "dn-cham-museum",
    name: "Bảo tàng Điêu khắc Chăm",
    category: "sightseeing",
    description: "Bộ sưu tập điêu khắc Chăm lớn nhất Việt Nam.",
    longitude: 108.2229,
    latitude: 16.0604,
    origin: "catalog"
  },
  {
    id: "dn-my-khe",
    name: "Biển Mỹ Khê",
    category: "sightseeing",
    description: "Bãi biển dài phía đông thành phố.",
    longitude: 108.2465,
    latitude: 16.0772,
    origin: "catalog"
  },
  {
    id: "dn-pullman",
    name: "Pullman Danang Beach",
    category: "hotel",
    description: "Khách sạn sát biển Mỹ Khê.",
    longitude: 108.2472,
    latitude: 16.086,
    origin: "catalog"
  },
  {
    id: "dn-cong-cafe",
    name: "Cộng Cà Phê",
    category: "cafe",
    description: "Quán cà phê nhìn ra khu trung tâm.",
    longitude: 108.2148,
    latitude: 16.0605,
    origin: "catalog"
  },
  {
    id: "dn-marble-mountains",
    name: "Ngũ Hành Sơn",
    category: "sightseeing",
    description: "Năm ngọn núi đá với động và chùa.",
    longitude: 108.2627,
    latitude: 16.0036,
    origin: "catalog"
  },
  {
    id: "dn-tran-thi-ly",
    name: "Cầu Trần Thị Lý",
    category: "sightseeing",
    description: "Cầu dây văng phía nam sông Hàn.",
    longitude: 108.2294,
    latitude: 16.0538,
    origin: "catalog"
  },
  {
    id: "ha-japanese-bridge",
    name: "Chùa Cầu",
    category: "sightseeing",
    description: "Biểu tượng phố cổ Hội An.",
    longitude: 108.3264,
    latitude: 15.8772,
    origin: "catalog"
  },
  {
    id: "ha-fukien",
    name: "Hội quán Phúc Kiến",
    category: "sightseeing",
    description: "Hội quán cổ gần chợ Hội An.",
    longitude: 108.3315,
    latitude: 15.8774,
    origin: "catalog"
  },
  {
    id: "ha-workshop",
    name: "The Workshop Coffee",
    category: "cafe",
    description: "Quán cà phê trong ngôi nhà cũ ở phố cổ.",
    longitude: 108.3298,
    latitude: 15.8792,
    origin: "catalog"
  },
  {
    id: "ha-morning-glory",
    name: "Morning Glory",
    category: "food",
    description: "Quán món Việt trong phố cổ.",
    longitude: 108.3285,
    latitude: 15.8778,
    origin: "catalog"
  },
  {
    id: "ha-tan-ky",
    name: "Nhà cổ Tấn Ký",
    category: "sightseeing",
    description: "Nhà cổ hơn hai trăm năm, mở cửa tham quan.",
    longitude: 108.3302,
    latitude: 15.8766,
    origin: "catalog"
  },
  {
    id: "ha-cao-lau",
    name: "Cao lầu Thanh",
    category: "food",
    description: "Một quán cao lầu trong phố cổ.",
    longitude: 108.3324,
    latitude: 15.8784,
    origin: "catalog"
  },
  {
    id: "ha-faifo",
    name: "Faifo Coffee",
    category: "cafe",
    description: "Quán nhỏ gần Chùa Cầu.",
    longitude: 108.3256,
    latitude: 15.8775,
    origin: "catalog"
  },
  {
    id: "ha-alley-hotel",
    name: "Hội An Central Hotel",
    category: "hotel",
    description: "Khách sạn trong phạm vi phố cổ.",
    longitude: 108.3274,
    latitude: 15.8804,
    origin: "catalog"
  }
]

export function categoryLabel(category: Category) {
  return CATEGORIES.find((item) => item.id === category)?.label ?? category
}

export function regionForPoint(longitude: number, latitude: number) {
  return REGIONS.find(
    (region) =>
      longitude >= region.west && longitude <= region.east && latitude >= region.south && latitude <= region.north
  )
}

export function regionById(id: string) {
  return REGIONS.find((region) => region.id === id)
}

export function pointInRegion(region: Region, longitude: number, latitude: number) {
  return longitude >= region.west && longitude <= region.east && latitude >= region.south && latitude <= region.north
}
