import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Coupon } from "@/models/Coupon";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();

    await connectDB();
    const coupon = await Coupon.findByIdAndUpdate(
      id,
      { isActive: Boolean(body.isActive) },
      { new: true }
    );
    if (!coupon) return apiError("Coupon not found.", 404);
    return apiSuccess({ coupon });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await connectDB();

    const deleted = await Coupon.findByIdAndDelete(id);
    if (!deleted) return apiError("Coupon not found.", 404);
    return apiSuccess({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
