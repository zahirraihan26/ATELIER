import { z } from "zod";

export const variantInputSchema = z.object({
  _id: z.string().optional(),
  size: z.string().trim().min(1, "Size is required"),
  color: z.string().trim().min(1, "Color is required"),
  colorHex: z.string().trim().optional(),
  variantSku: z.string().trim().min(2, "Variant SKU is required"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  priceMinor: z.coerce.number().int().min(0).nullable().optional(),
  image: z.string().optional(),
  isActive: z.boolean().optional().default(true),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(200),
  slug: z.string().trim().min(2).optional(),
  sku: z.string().trim().min(2, "SKU is required"),
  brand: z.string().trim().default("ATELIER"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  fabricDetails: z.string().trim().optional(),
  sizeChart: z.string().trim().optional(),
  categoryId: z.string().min(1, "Category is required"),
  subcategoryId: z.string().nullable().optional(),
  images: z
    .array(
      z.object({
        url: z.string().url("Valid image URL is required"),
        publicId: z.string().optional(),
        alt: z.string().optional(),
      })
    )
    .min(1, "At least one product image is required"),
  priceMajor: z.coerce.number().positive("Price must be greater than 0"),
  discountPriceMajor: z.coerce.number().min(0).nullable().optional(),
  isFeatured: z.boolean().optional().default(false),
  isTrending: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  tags: z.array(z.string().trim()).optional().default([]),
  seoTitle: z.string().trim().optional(),
  seoDescription: z.string().trim().optional(),
  variants: z.array(variantInputSchema).min(1, "At least one variant is required"),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(100),
  slug: z.string().trim().optional(),
  description: z.string().trim().optional(),
  image: z.string().optional(),
  parentId: z.string().nullable().optional(),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
});
