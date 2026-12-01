import type { ListProductResponse, Product } from "@/features/example/services/type"

const created: Product[] = []
const updated = new Map<number, Product>()
const deleted = new Set<number>()

export function isCreatedProduct(id: number) {
  return created.some((product) => product.id === id)
}

export function rememberCreatedProduct(product: Product) {
  const index = created.findIndex((item) => item.id === product.id)
  if (index >= 0) created[index] = product
  else created.unshift(product)
  updated.delete(product.id)
  deleted.delete(product.id)
}

export function rememberUpdatedProduct(product: Product) {
  const index = created.findIndex((item) => item.id === product.id)
  if (index >= 0) {
    created[index] = product
    return
  }
  updated.set(product.id, product)
}

export function rememberDeletedProducts(ids: number[]) {
  for (const id of ids) {
    const createdIndex = created.findIndex((item) => item.id === id)
    if (createdIndex >= 0) {
      created.splice(createdIndex, 1)
      continue
    }
    deleted.add(id)
    updated.delete(id)
  }
}

export function applyProductEdits(response: ListProductResponse, search: string): ListProductResponse {
  const query = search.trim().toLowerCase()
  const serverProducts = response.products
    .filter((product) => !deleted.has(product.id))
    .map((product) => updated.get(product.id) ?? product)
  const visibleCreated = created.filter((product) => matchesSearch(product, query))
  const products = response.skip === 0 ? [...visibleCreated, ...serverProducts] : serverProducts
  const total = Math.max(0, response.total - deleted.size + visibleCreated.length)

  return { ...response, products, total }
}

function matchesSearch(product: Product, query: string) {
  if (!query) return true
  return [product.title, product.description, product.brand, product.category, product.sku].some((value) =>
    value?.toLowerCase().includes(query)
  )
}
