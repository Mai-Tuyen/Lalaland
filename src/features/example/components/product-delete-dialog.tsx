import type { Product } from "@/features/example/services/type"
import { useDeleteProducts } from "@/features/example/services/mutation"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/shared/components/ui/alert-dialog"
import { Button } from "@/shared/components/ui/button"

export function ProductDeleteDialog({
  products,
  open,
  onOpenChange,
  onDeleted
}: {
  products: Product[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted: () => void
}) {
  const deleteProducts = useDeleteProducts()
  const count = products.length
  const title = count === 1 ? products[0]?.title : `${count} products`

  async function onConfirm() {
    await deleteProducts.mutateAsync(products)
    onDeleted()
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {title}?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes {count === 1 ? "the product" : "the selected products"} from the current catalog view.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteProducts.isPending}>Cancel</AlertDialogCancel>
          <Button
            type='button'
            variant='destructive'
            disabled={deleteProducts.isPending || count === 0}
            onClick={onConfirm}
          >
            {deleteProducts.isPending ? "Deleting…" : "Delete"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
