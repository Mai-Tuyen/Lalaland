import { useMemo, useState } from "react"
import type { ReactTable } from "@tanstack/react-table"
import { Trash2 } from "lucide-react"
import type { Product } from "@/features/example/services/type"
import { getProductColumns } from "@/features/example/components/product-columns"
import type { ColumnSelectOption } from "@/shared/libs/data-table-types"
import { ProductDeleteDialog } from "@/features/example/components/product-delete-dialog"
import { ProductFormDialog } from "@/features/example/components/product-form-dialog"
import { productTableConfig } from "@/features/example/product-table-config"
import { DataTable } from "@/shared/components/data-table/data-table"
import { DataTableToolbar } from "@/shared/components/data-table/data-table-toolbar"
import { useDataTable } from "@/shared/hooks/use-data-table"
import { getVisibleSelectedRows } from "@/shared/libs/data-table-utils"
import type { DataTableFeatures } from "@/shared/libs/data-table-features"
import { Button } from "@/shared/components/ui/button"

export function ProductsTable({
  products,
  pageCount,
  rowCount,
  categories
}: {
  products: Product[]
  pageCount: number
  rowCount: number
  categories: ColumnSelectOption[]
}) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [creating, setCreating] = useState(false)
  const [deletingProducts, setDeletingProducts] = useState<Product[]>([])
  const columns = useMemo(
    () =>
      getProductColumns(
        {
          onEdit: setEditingProduct,
          onDelete: (product) => setDeletingProducts([product])
        },
        categories
      ),
    [categories]
  )
  const { table } = useDataTable({
    data: products,
    columns,
    mode: "server",
    pageCount,
    rowCount,
    getRowId: (product) => String(product.id),
    enableRowSelection: true,
    config: productTableConfig,
    shallow: false,
    initialState: {
      columnPinning: { start: ["select", "title"], end: ["actions"] }
    }
  })

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex justify-end'>
        <Button type='button' onClick={() => setCreating(true)}>
          Add product
        </Button>
      </div>
      <DataTable
        table={table}
        aria-label='Products'
        stickyHeader
        className='min-h-0'
        actionBar={<ProductSelectionBar table={table} onDelete={(selected) => setDeletingProducts(selected)} />}
      >
        <DataTableToolbar table={table} globalFilterPlaceholder='Search products' />
      </DataTable>
      <ProductFormDialog
        open={creating || editingProduct !== null}
        product={editingProduct ?? undefined}
        onOpenChange={(open) => {
          if (open) return
          setCreating(false)
          setEditingProduct(null)
        }}
      />
      <ProductDeleteDialog
        open={deletingProducts.length > 0}
        products={deletingProducts}
        onOpenChange={(open) => {
          if (!open) setDeletingProducts([])
        }}
        onDeleted={() => table.resetRowSelection()}
      />
    </div>
  )
}

function ProductSelectionBar({
  table,
  onDelete
}: {
  table: ReactTable<DataTableFeatures, Product, unknown>
  onDelete: (products: Product[]) => void
}) {
  return (
    <table.Subscribe selector={() => getVisibleSelectedRows(table).length}>
      {(count) => (
        <div className='flex items-center justify-between gap-3 rounded-md border bg-muted/40 px-3 py-2'>
          <p className='text-sm'>{count} selected</p>
          <div className='flex items-center gap-2'>
            <Button
              type='button'
              variant='destructive'
              size='sm'
              onClick={() => onDelete(getVisibleSelectedRows(table).map((row) => row.original))}
            >
              <Trash2 />
              Delete
            </Button>
            <Button type='button' variant='outline' size='sm' onClick={() => table.resetRowSelection()}>
              Clear
            </Button>
          </div>
        </div>
      )}
    </table.Subscribe>
  )
}
