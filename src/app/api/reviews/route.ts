import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { requireAuth } from "@/lib/auth";
import { reviewInputSchema } from "@/validations/coupon";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    await connectDB();
    const productId = req.nextUrl.searchParams.get("productId");

    if (productId) {
      const reviews = await Review.find({
        productId,
        isApproved: true,
        isHidden: false,
      })
        .populate("userId", "name")
        .sort({ createdAt: -1 })
        .lean();
      return apiSuccess({ reviews });
    }

    const myReviews = await Review.find({ userId: session.userId })
      .populate("productId", "name slug images")
      .sort({ createdAt: -1 })
      .lean();
    return apiSuccess({ reviews: myReviews });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = reviewInputSchema.parse(body);

    await connectDB();

    // Verify customer has purchased and received this product
    const deliveredOrder = await Order.findOne({
      userId: session.userId,
      orderStatus: "DELIVERED",
      "items.productId": parsed.productId,
    }).lean();

    if (!deliveredOrder) {
      return apiError(
        "Only verified buyers who have received this item can leave a review.",
        403
      );
    }

    const review = await Review.findOneAndUpdate(
      { productId: parsed.productId, userId: session.userId },
      {
        productId: parsed.productId,
        userId: session.userId,
        orderId: deliveredOrder._id,
        rating: parsed.rating,
        title: parsed.title,
        comment: parsed.comment,
        isApproved: true,
        isHidden: false,
      },
      { upsert: true, new: true }
    );

    // Recalculate product rating
    const stats = await Review.aggregate([
      {
        $match: {
          productId: review.productId,
          isApproved: true,
          isHidden: false,
        },
      },
      {
        $group: {
          _id: "$productId",
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats[0]) {
      await Product.findByIdAndUpdate(parsed.productId, {
        ratingAverage: Number(stats[0].avg.toFixed(1)),
        ratingCount: stats[0].count,
      });
    }

    return apiSuccess({ review }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
