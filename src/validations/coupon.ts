import { z } from "zod";

export const couponInputSchema = z.object({
  code: z.string().trim().min(3).max(30).toUpperCase(),
  description: z.string().trim().max(200).optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValueMajor: z.coerce.number().positive(),
  minOrderMajor: z.coerce.number().min(0).default(0),
  maxDiscountMajor: z.coerce.number().min(0).nullable().optional(),
  expiresAt: z.string().min(1, "Expiration date is required"),
  usageLimit: z.coerce.number().int().min(1).nullable().optional(),
  perCustomerLimit: z.coerce.number().int().min(1).default(1),
  isActive: z.boolean().default(true),
});

export const validateCouponSchema = z.object({
  code: z.string().trim().min(1, "Coupon code is required").toUpperCase(),
  subtotalMinor: z.coerce.number().int().min(0),
  email: z.string().email().optional(),
});

export const reviewInputSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z.string().trim().min(5, "Review must be at least 5 characters").max(1000),
});
