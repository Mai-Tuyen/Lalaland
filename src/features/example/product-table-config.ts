import { createDataTableConfig } from "@/shared/libs/data-table-config"

export const productTableConfig = createDataTableConfig({
  id: "products",
  columns: {
    title: {},
    brand: {},
    category: { variant: "select" },
    price: {},
    discountPercentage: {},
    rating: {},
    stock: {},
    availabilityStatus: {},
    updatedAt: { variant: "date", enableSorting: false }
  },
  defaultSorting: [{ id: "title", desc: false }],
  defaultPageSize: 10,
  enableGlobalFilter: true
})
