import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { productFormSchema, type ProductFormValues } from "@/features/example/services/schema"
import type { Product } from "@/features/example/services/type"
import { useCreateProduct, useUpdateProduct } from "@/features/example/services/mutation"
import { Button } from "@/shared/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/shared/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"
import { Textarea } from "@/shared/components/ui/textarea"

const emptyValues: ProductFormValues = {
  title: "",
  description: "",
  category: "",
  brand: "",
  price: 0,
  discountPercentage: 0,
  stock: 0,
  thumbnail: ""
}

export function ProductFormDialog({
  open,
  product,
  onOpenChange
}: {
  open: boolean
  product?: Product
  onOpenChange: (open: boolean) => void
}) {
  const {mutateAsync: createProduct, isPending: isCreating} = useCreateProduct()
  const {mutateAsync: updateProduct, isPending: isUpdating} = useUpdateProduct()
  const isEditing = product !== undefined
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: product ? toFormValues(product) : emptyValues
  })

  useEffect(() => {
    if (!open) return
    reset(product ? toFormValues(product) : emptyValues)
  }, [open, product, reset])

  const isSaving = isCreating || isUpdating

  async function onSubmit(values: ProductFormValues) {
    if (product) await updateProduct({ product, values })
    else await createProduct(values)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[calc(100dvh-2rem)] overflow-x-hidden overflow-y-auto sm:max-w-2xl'>
        <form className='grid min-w-0 gap-4' onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit product" : "Add product"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Update this product and save the changes." : "Create a product in the DummyJSON catalog."}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <FormTextField
              id='product-title'
              label='Title'
              error={errors.title?.message}
              registration={register("title")}
            />
            <Field data-invalid={errors.description ? true : undefined}>
              <FieldLabel htmlFor='product-description'>Description</FieldLabel>
              <Textarea id='product-description' aria-invalid={!!errors.description} {...register("description")} />
              <FieldError errors={[errors.description]} />
            </Field>
            <div className='grid min-w-0 gap-5 sm:grid-cols-2'>
              <FormTextField
                id='product-category'
                label='Category'
                error={errors.category?.message}
                registration={register("category")}
              />
              <FormTextField
                id='product-brand'
                label='Brand'
                error={errors.brand?.message}
                registration={register("brand")}
              />
              <FormTextField
                id='product-price'
                label='Price'
                type='number'
                error={errors.price?.message}
                registration={register("price", { valueAsNumber: true })}
              />
              <FormTextField
                id='product-discount'
                label='Discount %'
                type='number'
                error={errors.discountPercentage?.message}
                registration={register("discountPercentage", { valueAsNumber: true })}
              />
              <FormTextField
                id='product-stock'
                label='Stock'
                type='number'
                error={errors.stock?.message}
                registration={register("stock", { valueAsNumber: true })}
              />
              <FormTextField
                id='product-thumbnail'
                label='Thumbnail URL'
                error={errors.thumbnail?.message}
                registration={register("thumbnail")}
              />
            </div>
          </FieldGroup>
          <DialogFooter>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type='submit' disabled={isSaving}>
              {isSaving ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function FormTextField({
  id,
  label,
  error,
  type = "text",
  registration
}: {
  id: string
  label: string
  error?: string
  type?: string
  registration: ReturnType<ReturnType<typeof useForm<ProductFormValues>>["register"]>
}) {
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        type={type}
        step={type === "number" ? "any" : undefined}
        aria-invalid={!!error}
        {...registration}
      />
      <FieldError errors={[{ message: error }]} />
    </Field>
  )
}

function toFormValues(product: Product): ProductFormValues {
  return {
    title: product.title,
    description: product.description,
    category: product.category,
    brand: product.brand ?? "",
    price: product.price,
    discountPercentage: product.discountPercentage,
    stock: product.stock,
    thumbnail: product.thumbnail
  }
}
