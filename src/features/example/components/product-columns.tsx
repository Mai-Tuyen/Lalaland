import type { ColumnDef, ReactTable } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"
import type { Product } from "@/features/example/services/type"
import { DataTableColumnHeader } from "@/shared/components/data-table/data-table-column-header"
import { AvailabilityBadge, ProductSelectCell, ProductSelectHeader } from "@/features/example/components/product-cells"
import type { DataTableFeatures } from "@/shared/libs/data-table-features"
import type { ColumnSelectOption } from "@/shared/libs/data-table-types"
import { formatDate } from "@/shared/libs/format"
import { Button } from "@/shared/components/ui/button"

export function getCategoryOptions(categories: string[]): ColumnSelectOption[] {
  return categories
    .toSorted((a, b) => a.localeCompare(b))
    .map((value) => ({
      label: formatToken(value),
      value
    }))
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
})

export interface ProductColumnHandlers {
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
}

export function getProductColumns(
  { onEdit, onDelete }: ProductColumnHandlers,
  categories: ColumnSelectOption[]
): ColumnDef<DataTableFeatures, Product>[] {
  return [
    {
      id: "select",
      size: 44,
      enableHiding: false,
      enableSorting: false,
      header: ({ table }) => <ProductSelectHeader table={table as ReactTable<DataTableFeatures, Product, unknown>} />,
      cell: ({ row }) => <ProductSelectCell row={row} />
    },
    {
      id: "title",
      accessorKey: "title",
      size: 280,
      enableHiding: false,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      meta: { label: "Product" },
      cell: ({ row }) => (
        <div className='flex min-w-0 items-center gap-3'>
          {row.original.thumbnail ? (
            <img src={row.original.thumbnail} alt='' className='size-9 shrink-0 rounded-md border object-cover' />
          ) : (
            <div className='size-9 shrink-0 rounded-md border bg-muted' />
          )}
          <div className='min-w-0'>
            <p className='truncate font-medium'>{row.original.title}</p>
            <p className='truncate text-xs text-muted-foreground'>{row.original.sku}</p>
          </div>
        </div>
      )
    },
    {
      id: "brand",
      accessorKey: "brand",
      size: 160,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      meta: { label: "Brand" },
      cell: ({ getValue }) => getValue<string>() || "—"
    },
    {
      id: "category",
      accessorKey: "category",
      size: 170,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      meta: { label: "Category", variant: "select", multiple: false, options: categories },
      cell: ({ getValue }) => formatToken(getValue<string>())
    },
    {
      id: "price",
      accessorKey: "price",
      size: 120,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      meta: { label: "Price" },
      cell: ({ getValue }) => <span className='tabular-nums'>{currency.format(getValue<number>())}</span>
    },
    {
      id: "discountPercentage",
      accessorKey: "discountPercentage",
      size: 120,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      meta: { label: "Discount" },
      cell: ({ getValue }) => <span className='tabular-nums'>{getValue<number>().toFixed(2)}%</span>
    },
    {
      id: "rating",
      accessorKey: "rating",
      size: 100,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      meta: { label: "Rating" },
      cell: ({ getValue }) => <span className='tabular-nums'>{getValue<number>().toFixed(2)}</span>
    },
    {
      id: "stock",
      accessorKey: "stock",
      size: 100,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      meta: { label: "Stock" },
      cell: ({ getValue }) => <span className='tabular-nums'>{getValue<number>()}</span>
    },
    {
      id: "availabilityStatus",
      accessorKey: "availabilityStatus",
      size: 150,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      meta: { label: "Availability" },
      cell: ({ getValue }) => <AvailabilityBadge status={getValue<string>()} />
    },
    {
      id: "updatedAt",
      accessorFn: (product) => product.meta.updatedAt,
      size: 160,
      enableSorting: false,
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      meta: { label: "Updated", variant: "date" },
      cell: ({ getValue }) => formatDate(getValue<string>())
    },
    {
      id: "actions",
      size: 96,
      enableHiding: false,
      enableSorting: false,
      header: () => <span className='sr-only'>Actions</span>,
      cell: ({ row }) => (
        <div className='flex items-center justify-end gap-1'>
          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            aria-label={`Edit ${row.original.title}`}
            onClick={() => onEdit(row.original)}
          >
            <Pencil />
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            aria-label={`Delete ${row.original.title}`}
            onClick={() => onDelete(row.original)}
          >
            <Trash2 />
          </Button>
        </div>
      )
    }
  ]
}

function formatToken(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}
