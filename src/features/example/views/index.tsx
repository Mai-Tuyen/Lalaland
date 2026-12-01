import { DataTableSkeleton } from "@/shared/components/data-table/data-table-skeleton"
import { ProductsTable } from "@/features/example/components/products-table"
import { productTableConfig } from "@/features/example/product-table-config"
import type { ProductListParams } from "@/features/example/services/api"
import { useGetListProduct, useProductCategories } from "@/features/example/services/query"
import { getActiveFilters } from "@/shared/libs/data-table-utils"
import { useQueryStates } from "nuqs"

export default function Example() {
  const queryStateOptions = {
    history: "replace" as const,
    scroll: false,
    shallow: true,
    urlKeys: productTableConfig.urlKeys
  }
  const [tableState] = useQueryStates(productTableConfig.stateParsers, queryStateOptions)
  const [filterState] = useQueryStates(productTableConfig.filterParsers, queryStateOptions)
  const sort = tableState.sort[0]
  const params: ProductListParams = {
    page: tableState.page,
    perPage: tableState.perPage,
    sortBy: sort?.id,
    order: sort ? (sort.desc ? "desc" : "asc") : undefined,
    search: tableState.search,
    filters: getActiveFilters(Object.values(filterState).flatMap((items) => items ?? []))
  }
  const { data, isPending, isPlaceholderData } = useGetListProduct(params)
  const categories = useProductCategories()
  const rowCount = data?.total ?? 0
  const pageCount = rowCount === 0 ? 0 : Math.ceil(rowCount / params.perPage)

  return (
    <section className='flex min-h-full flex-col gap-4 py-4'>
      <header>
        <h1 className='text-xl font-semibold tracking-tight'>Products</h1>
        <p className='text-sm text-muted-foreground'>
          {data ? `${data.total} products from DummyJSON` : "Catalog from DummyJSON"}
        </p>
      </header>

      {isPending ? (
        <DataTableSkeleton columnCount={9} filterCount={2} rowCount={10} />
      ) : (
        <div className={isPlaceholderData ? "opacity-70" : undefined}>
          <ProductsTable
            products={data?.products ?? []}
            pageCount={pageCount}
            rowCount={rowCount}
            categories={categories.data ?? []}
          />
        </div>
      )}
    </section>
  )
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message
  return "The products request failed."
}
