import { applyProductEdits, isCreatedProduct } from "@/features/example/services/edits"
import type { ProductFormValues } from "@/features/example/services/schema"
import type { ListProductResponse, Product } from "@/features/example/services/type"
import type { ColumnFilterItem } from "@/shared/libs/data-table-types"
import { getActiveFilters, parseFilterDate } from "@/shared/libs/data-table-utils"
import { api } from "@/shared/libs/axios"

const SORTABLE_FIELDS = new Set([
  "title",
  "brand",
  "category",
  "price",
  "discountPercentage",
  "rating",
  "stock",
  "availabilityStatus"
])

export interface ProductListParams {
  page: number
  perPage: number
  sortBy?: string
  order?: "asc" | "desc"
  search: string
  filters: ColumnFilterItem[]
}

export const getListProductAPI = async (params: ProductListParams): Promise<ListProductResponse> => {
  const search = params.search.trim()
  const serverFilters = toServerFilters(params.filters)
  const category = serverFilters.category
  const query: Record<string, string | number> = {
    limit: params.perPage,
    skip: Math.max(0, params.page - 1) * params.perPage
  }

  if (params.sortBy && SORTABLE_FIELDS.has(params.sortBy)) {
    query.sortBy = params.sortBy
    query.order = params.order ?? "asc"
  }
  if (serverFilters.modifiedAfter) query.modifiedAfter = serverFilters.modifiedAfter
  if (serverFilters.modifiedBefore) query.modifiedBefore = serverFilters.modifiedBefore
  if (!category && search) query.q = search

  const path = category ? `/products/category/${category}` : search ? "/products/search" : "/products"
  const response = await api.get<ListProductResponse>(path, { params: query })
  const edited = applyProductEdits(response.data, category ? "" : search)
  const products = edited.products.filter(
    (product) => !isCreatedProduct(product.id) || matchesCreatedProduct(product, category, serverFilters)
  )

  return {
    ...edited,
    products,
    total: Math.max(0, edited.total - (edited.products.length - products.length))
  }
}

export const getProductCategoriesAPI = async (): Promise<string[]> => {
  const response = await api.get<string[]>("/products/category-list")
  return response.data
}

function toServerFilters(filters: ColumnFilterItem[]) {
  let category: string | undefined
  let modifiedAfter: string | undefined
  let modifiedBefore: string | undefined

  for (const filter of getActiveFilters(filters)) {
    if (filter.id === "category") {
      category = readCategorySlug(filter.value)
      continue
    }
    if (filter.id !== "updatedAt") continue
    const range = readUpdatedRange(filter)
    modifiedAfter = range.modifiedAfter ?? modifiedAfter
    modifiedBefore = range.modifiedBefore ?? modifiedBefore
  }

  return { category, modifiedAfter, modifiedBefore }
}

function readCategorySlug(value: ColumnFilterItem["value"]) {
  const slug = (Array.isArray(value) ? value[0] : value)?.trim()
  return slug && /^[a-z0-9-]+$/.test(slug) ? slug : undefined
}

function readUpdatedRange(filter: ColumnFilterItem) {
  const values = (Array.isArray(filter.value) ? filter.value : [filter.value]).filter(Boolean)
  const [start, end] = values
  if (filter.operator === "isBetween") {
    return { modifiedAfter: toIsoBound(start, false), modifiedBefore: toIsoBound(end ?? start, true) }
  }
  if (filter.operator === "gt" || filter.operator === "gte") {
    return { modifiedAfter: toIsoBound(start, filter.operator === "gt"), modifiedBefore: undefined }
  }
  if (filter.operator === "lt" || filter.operator === "lte") {
    return { modifiedAfter: undefined, modifiedBefore: toIsoBound(start, filter.operator === "lte") }
  }
  if (filter.operator === "eq") {
    return { modifiedAfter: toIsoBound(start, false), modifiedBefore: toIsoBound(start, true) }
  }
  return { modifiedAfter: undefined, modifiedBefore: undefined }
}

function toIsoBound(value: string | undefined, endOfDay: boolean) {
  const date = value ? parseFilterDate(value) : undefined
  if (!date) return undefined
  if (endOfDay) date.setHours(23, 59, 59, 999)
  else date.setHours(0, 0, 0, 0)
  return date.toISOString()
}

function matchesCreatedProduct(
  product: Product,
  category: string | undefined,
  range: { modifiedAfter?: string; modifiedBefore?: string }
) {
  if (category && product.category !== category) return false
  const updatedAt = new Date(product.meta.updatedAt).getTime()
  if (range.modifiedAfter && updatedAt < new Date(range.modifiedAfter).getTime()) return false
  if (range.modifiedBefore && updatedAt > new Date(range.modifiedBefore).getTime()) return false
  return true
}

export const createProductAPI = async (values: ProductFormValues): Promise<Product> => {
  const response = await api.post<Partial<Product> & { id: number }>("/products/add", values)
  return normalizeProduct(response.data)
}

export const updateProductAPI = async (product: Product, values: ProductFormValues): Promise<Product> => {
  if (isCreatedProduct(product.id)) {
    return normalizeProduct({ ...product, ...values, id: product.id }, product)
  }

  const response = await api.put<Partial<Product> & { id: number }>(`/products/${product.id}`, values)
  return normalizeProduct({ ...response.data, id: product.id }, product)
}

export const deleteProductAPI = async (id: number): Promise<void> => {
  if (isCreatedProduct(id)) return
  await api.delete(`/products/${id}`)
}

function normalizeProduct(input: Partial<Product> & { id: number }, base?: Product): Product {
  const now = new Date().toISOString()
  const stock = input.stock ?? base?.stock ?? 0

  return {
    id: input.id,
    title: input.title ?? base?.title ?? "",
    description: input.description ?? base?.description ?? "",
    category: input.category ?? base?.category ?? "",
    price: input.price ?? base?.price ?? 0,
    discountPercentage: input.discountPercentage ?? base?.discountPercentage ?? 0,
    rating: input.rating ?? base?.rating ?? 0,
    stock,
    tags: input.tags ?? base?.tags ?? [],
    brand: input.brand || base?.brand,
    sku: input.sku ?? base?.sku ?? `SKU-${input.id}`,
    weight: input.weight ?? base?.weight ?? 0,
    dimensions: input.dimensions ?? base?.dimensions ?? { width: 0, height: 0, depth: 0 },
    warrantyInformation: input.warrantyInformation ?? base?.warrantyInformation ?? "",
    shippingInformation: input.shippingInformation ?? base?.shippingInformation ?? "",
    availabilityStatus: input.availabilityStatus ?? availabilityFromStock(stock),
    reviews: input.reviews ?? base?.reviews ?? [],
    returnPolicy: input.returnPolicy ?? base?.returnPolicy ?? "",
    minimumOrderQuantity: input.minimumOrderQuantity ?? base?.minimumOrderQuantity ?? 1,
    meta: input.meta ??
      base?.meta ?? {
        createdAt: now,
        updatedAt: now,
        barcode: "",
        qrCode: ""
      },
    images: input.images ?? base?.images ?? [],
    thumbnail: input.thumbnail || base?.thumbnail || ""
  }
}

function availabilityFromStock(stock: number) {
  if (stock <= 0) return "Out of Stock"
  if (stock < 10) return "Low Stock"
  return "In Stock"
}
