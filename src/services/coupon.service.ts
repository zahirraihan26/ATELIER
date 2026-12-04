import { connectDB } from "@/lib/mongodb";
import { Coupon } from "@/models/Coupon";
import { CouponUsage } from "@/models/CouponUsage";

export interface CouponValidationResult {
  valid: boolean;
  couponId?: string;
  code?: string;
  discountMinor: number;
  message: string;
}

export async function validateCouponForOrder(params: {
  code: string;
  subtotalMinor: number;
  userId?: string | null;
  email?: string;
}): Promise<CouponValidationResult> {
  await connectDB();

  const normalizedCode = params.code.trim().toUpperCase();
  if (!normalizedCode) {
    return { valid: false, discountMinor: 0, message: "Coupon code is empty." };
  }

  const coupon = await Coupon.findOne({ code: normalizedCode });
  if (!coupon || !coupon.isActive) {
    return {
      valid: false,
      discountMinor: 0,
      message: "Invalid or inactive coupon code.",
    };
  }

  if (coupon.expiresAt < new Date()) {
    return {
      valid: false,
      discountMinor: 0,
      message: "This coupon has expired.",
    };
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return {
      valid: false,
      discountMinor: 0,
      message: "This coupon has reached its maximum usage limit.",
    };
  }

  if (params.subtotalMinor < coupon.minOrderMinor) {
    return {
      valid: false,
      discountMinor: 0,
      message: `Minimum order of ৳${(coupon.minOrderMinor / 100).toLocaleString()} required for this coupon.`,
    };
  }

  if (params.userId || params.email) {
    const usageFilter: Record<string, unknown> = { couponId: coupon._id };
    if (params.userId) {
      usageFilter.userId = params.userId;
    } else if (params.email) {
      usageFilter.email = params.email.toLowerCase();
    }
    const customerUses = await CouponUsage.countDocuments(usageFilter);
    if (customerUses >= coupon.perCustomerLimit) {
      return {
        valid: false,
        discountMinor: 0,
        message: "You have already reached the usage limit for this coupon.",
      };
    }
  }

  let discountMinor = 0;
  if (coupon.discountType === "PERCENTAGE") {
    discountMinor = Math.round((params.subtotalMinor * coupon.discountValue) / 100);
    if (coupon.maxDiscountMinor && discountMinor > coupon.maxDiscountMinor) {
      discountMinor = coupon.maxDiscountMinor;
    }
  } else {
    discountMinor = coupon.discountValue;
  }

  discountMinor = Math.min(discountMinor, params.subtotalMinor);

  return {
    valid: true,
    couponId: coupon._id.toString(),
    code: coupon.code,
    discountMinor,
    message: `Coupon ${coupon.code} applied!`,
  };
}
