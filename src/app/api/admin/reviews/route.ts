import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Review } from "@/models/Review";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const reviews = await Review.find()
      .populate("userId", "name email")
      .populate("productId", "name slug")
      .sort({ createdAt: -1 })
      .lean();
    return apiSuccess({ reviews });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { reviewId, isApproved, isHidden } = body as {
      reviewId: string;
      isApproved?: boolean;
      isHidden?: boolean;
    };
    if (!reviewId) return apiError("reviewId is required.", 400);

    await connectDB();
    const review = await Review.findByIdAndUpdate(
      reviewId,
      {
        ...(typeof isApproved === "boolean" ? { isApproved } : {}),
        ...(typeof isHidden === "boolean" ? { isHidden } : {}),
      },
      { new: true }
    );
    return apiSuccess({ review });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const reviewId = req.nextUrl.searchParams.get("id");
    if (!reviewId) return apiError("Review id is required.", 400);

    await connectDB();
    await Review.findByIdAndDelete(reviewId);
    return apiSuccess({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
