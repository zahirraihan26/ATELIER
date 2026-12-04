import { z } from "zod";

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional().default("Home"),
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  phone: z.string().trim().min(8, "Valid phone number is required").max(20),
  district: z.string().trim().min(2, "District is required").max(80),
  city: z.string().trim().min(2, "City is required").max(80),
  area: z.string().trim().min(2, "Area is required").max(100),
  detailedAddress: z.string().trim().min(5, "Detailed address is required").max(300),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  isDefault: z.boolean().optional().default(false),
});

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  phone: z.string().trim().min(8, "Valid phone number is required").max(20),
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
  district: z.string().trim().min(2, "District is required").max(80),
  city: z.string().trim().min(2, "City is required").max(80),
  area: z.string().trim().min(2, "Area is required").max(100),
  detailedAddress: z.string().trim().min(5, "Detailed address is required").max(300),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  deliveryInstructions: z.string().trim().max(300).optional().or(z.literal("")),
  deliveryMethod: z.enum(["INSIDE_DHAKA", "OUTSIDE_DHAKA"]),
  paymentMethod: z.enum(["COD", "STRIPE", "SSLCOMMERZ"]),
  couponCode: z.string().trim().optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(99),
      })
    )
    .min(1, "Your cart is empty"),
});
