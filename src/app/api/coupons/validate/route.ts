import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { validateCouponSchema } from "@/validations/coupon";
import { validateCouponForOrder } from "@/services/coupon.service";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const body = await req.json();
    const parsed = validateCouponSchema.parse(body);

    const result = await validateCouponForOrder({
      code: parsed.code,
      subtotalMinor: parsed.subtotalMinor,
      userId: session?.userId,
      email: parsed.email || session?.email,
    });

    if (!result.valid) {
      return apiError(result.message, 400);
    }

    return apiSuccess(result);
  } catch (err) {
    return handleApiError(err);
  }
}
