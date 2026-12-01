import { z } from "zod"

export const productFormSchema = z.object({
  title: z.string().trim().min(1, "Enter a title"),
  description: z.string().trim().min(1, "Enter a description"),
  category: z.string().trim().min(1, "Enter a category"),
  brand: z.string().trim(),
  price: z.number({ error: "Enter a price" }).min(0, "Price must be 0 or more"),
  discountPercentage: z
    .number({ error: "Enter a discount" })
    .min(0, "Discount must be 0 or more")
    .max(100, "Discount cannot exceed 100"),
  stock: z
    .number({ error: "Enter a stock quantity" })
    .int("Stock must be a whole number")
    .min(0, "Stock must be 0 or more"),
  thumbnail: z.string().trim()
})

export type ProductFormValues = z.infer<typeof productFormSchema>
