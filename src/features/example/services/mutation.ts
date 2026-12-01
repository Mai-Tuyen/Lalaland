import { useMutation, useQueryClient } from "@tanstack/react-query"
import { createProductAPI, deleteProductAPI, updateProductAPI } from "@/features/example/services/api"
import {
  rememberCreatedProduct,
  rememberDeletedProducts,
  rememberUpdatedProduct
} from "@/features/example/services/edits"
import { productQueryKeys } from "@/features/example/services/query"
import type { ProductFormValues } from "@/features/example/services/schema"
import type { Product } from "@/features/example/services/type"
import { toastSuccess } from "@/shared/libs/toast"

export const useCreateProduct = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: ProductFormValues) => createProductAPI(values),
    onSuccess: async (product) => {
      rememberCreatedProduct(product)
      await queryClient.invalidateQueries({ queryKey: productQueryKeys.all })
      toastSuccess("Product created")
    }
  })
}

export const useUpdateProduct = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ product, values }: { product: Product; values: ProductFormValues }) =>
      updateProductAPI(product, values),
    onSuccess: async (product) => {
      rememberUpdatedProduct(product)
      await queryClient.invalidateQueries({ queryKey: productQueryKeys.all })
      toastSuccess("Product updated")
    }
  })
}

export const useDeleteProducts = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (products: Product[]) => {
      await Promise.all(products.map((product) => deleteProductAPI(product.id)))
      return products.map((product) => product.id)
    },
    onSuccess: async (ids) => {
      rememberDeletedProducts(ids)
      await queryClient.invalidateQueries({ queryKey: productQueryKeys.all })
      toastSuccess(ids.length === 1 ? "Product deleted" : `${ids.length} products deleted`)
    }
  })
}
