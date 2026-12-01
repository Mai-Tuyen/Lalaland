import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getCategoryOptions } from "@/features/example/components/product-columns"
import { getListProductAPI, getProductCategoriesAPI, type ProductListParams } from "@/features/example/services/api"

export const productQueryKeys = {
  all: ["products"] as const,
  list: (params: ProductListParams) => [...productQueryKeys.all, "list", params] as const,
  categories: () => [...productQueryKeys.all, "categories"] as const
}

export const useProductCategories = () => {
  return useQuery({
    queryKey: productQueryKeys.categories(),
    queryFn: async () => getCategoryOptions(await getProductCategoriesAPI()),
    staleTime: 5 * 60 * 1000
  })
}

export const useGetListProduct = (params: ProductListParams) => {
  return useQuery({
    queryKey: productQueryKeys.list(params),
    queryFn: () => getListProductAPI(params),
    placeholderData: keepPreviousData
  })
}
