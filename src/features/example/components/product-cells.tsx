import type { ReactTable, Row } from "@tanstack/react-table"
import type { Product } from "@/features/example/services/type"
import type { DataTableFeatures } from "@/shared/libs/data-table-features"
import { Badge } from "@/shared/components/ui/badge"
import { Checkbox } from "@/shared/components/ui/checkbox"

export function ProductSelectHeader({ table }: { table: ReactTable<DataTableFeatures, Product, unknown> }) {
  return (
    <table.Subscribe selector={(state) => state.rowSelection}>
      {() => {
        const allSelected = table.getIsAllPageRowsSelected()
        const someSelected = table.getIsSomePageRowsSelected()

        return (
          <Checkbox
            checked={allSelected}
            indeterminate={!allSelected && someSelected}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
            aria-label='Select all rows on this page'
          />
        )
      }}
    </table.Subscribe>
  )
}

export function ProductSelectCell({ row }: { row: Row<DataTableFeatures, Product> }) {
  const table = row.table as ReactTable<DataTableFeatures, Product, unknown>

  return (
    <table.Subscribe selector={(state) => state.rowSelection[row.id] === true}>
      {(selected) => (
        <Checkbox
          checked={selected}
          onCheckedChange={(checked) => row.toggleSelected(checked)}
          onClick={(event) => event.stopPropagation()}
          aria-label={`Select ${row.original.title}`}
        />
      )}
    </table.Subscribe>
  )
}

export function AvailabilityBadge({ status }: { status: string }) {
  const variant = status === "Out of Stock" ? "destructive" : status === "Low Stock" ? "outline" : "secondary"

  return <Badge variant={variant}>{status}</Badge>
}
