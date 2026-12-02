import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Coupon } from "@/models/Coupon";
import { couponInputSchema } from "@/validations/coupon";
import { toMinorUnits } from "@/lib/money";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return apiSuccess({ coupons });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = couponInputSchema.parse(body);

    await connectDB();
    const coupon = await Coupon.create({
      code: parsed.code,
      description: parsed.description,
      discountType: parsed.discountType,
      discountValue:
        parsed.discountType === "PERCENTAGE"
          ? Math.min(100, parsed.discountValueMajor)
          : toMinorUnits(parsed.discountValueMajor),
      minOrderMinor: toMinorUnits(parsed.minOrderMajor),
      maxDiscountMinor: parsed.maxDiscountMajor
        ? toMinorUnits(parsed.maxDiscountMajor)
        : null,
      expiresAt: new Date(parsed.expiresAt),
      usageLimit: parsed.usageLimit ?? null,
      perCustomerLimit: parsed.perCustomerLimit,
      isActive: parsed.isActive,
    });

    return apiSuccess({ coupon }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
