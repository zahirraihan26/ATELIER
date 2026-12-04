import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { Wishlist } from "@/models/Wishlist";
import { Product } from "@/models/Product";
import { requireAuth, getSession } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/api-response";

const toggleWishlistSchema = z.object({
  productId: z.string().min(1),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return apiSuccess({ items: [] });
    }

    await connectDB();
    const wishlist = await Wishlist.findOne({ userId: session.userId }).lean();
    if (!wishlist || !wishlist.items.length) {
      return apiSuccess({ items: [] });
    }

    const productIds = wishlist.items.map((i) => i.productId);
    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true,
    })
      .populate("categoryId", "name slug")
      .lean();

    return apiSuccess({
      items: products.map((p) => ({ ...p, _id: p._id.toString() })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const { productId } = toggleWishlistSchema.parse(body);

    await connectDB();
    let wishlist = await Wishlist.findOne({ userId: session.userId });
    if (!wishlist) {
      wishlist = new Wishlist({ userId: session.userId, items: [] });
    }

    const existsIdx = wishlist.items.findIndex(
      (i) => i.productId.toString() === productId
    );

    let added = false;
    if (existsIdx >= 0) {
      wishlist.items.splice(existsIdx, 1);
    } else {
      wishlist.items.push({
        productId: productId as unknown as typeof wishlist.items[0]["productId"],
        addedAt: new Date(),
      });
      added = true;
    }

    await wishlist.save();
    return apiSuccess({
      added,
      productIds: wishlist.items.map((i) => i.productId.toString()),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
