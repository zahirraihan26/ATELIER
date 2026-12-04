import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import { ProductVariant } from "@/models/ProductVariant";
import { requireAuth, getSession } from "@/lib/auth";
import { apiSuccess, handleApiError } from "@/lib/api-response";

const syncCartSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().min(1),
      variantId: z.string().min(1),
      quantity: z.coerce.number().int().min(1).max(99),
    })
  ),
  mode: z.enum(["replace", "merge"]).default("replace"),
});

async function populateCartItems(
  items: { productId: unknown; variantId: unknown; quantity: number }[]
) {
  if (!items.length) return [];

  const productIds = items.map((i) => i.productId);
  const variantIds = items.map((i) => i.variantId);

  const [products, variants] = await Promise.all([
    Product.find({ _id: { $in: productIds }, isActive: true }).lean(),
    ProductVariant.find({ _id: { $in: variantIds }, isActive: true }).lean(),
  ]);

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const variantMap = new Map(variants.map((v) => [v._id.toString(), v]));

  return items
    .map((item) => {
      const p = productMap.get(String(item.productId));
      const v = variantMap.get(String(item.variantId));
      if (!p || !v) return null;

      return {
        productId: p._id.toString(),
        variantId: v._id.toString(),
        name: p.name,
        slug: p.slug,
        image: v.image || p.images[0]?.url || "",
        size: v.size,
        color: v.color,
        priceMinor: p.priceMinor,
        discountPriceMinor: p.discountPriceMinor,
        variantPriceMinor: v.priceMinor,
        stock: v.stock,
        quantity: Math.min(item.quantity, Math.max(1, v.stock)),
      };
    })
    .filter(Boolean);
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return apiSuccess({ items: [] });
    }

    await connectDB();
    const cart = await Cart.findOne({ userId: session.userId }).lean();
    const populated = await populateCartItems(cart?.items || []);
    return apiSuccess({ items: populated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json();
    const parsed = syncCartSchema.parse(body);

    await connectDB();
    let cart = await Cart.findOne({ userId: session.userId });
    if (!cart) {
      cart = new Cart({ userId: session.userId, items: [] });
    }

    if (parsed.mode === "replace") {
      cart.items = parsed.items.map((i) => ({
        productId: i.productId as unknown as typeof cart.items[0]["productId"],
        variantId: i.variantId as unknown as typeof cart.items[0]["variantId"],
        quantity: i.quantity,
      }));
    } else {
      // Safe merge guest cart with account cart
      for (const incoming of parsed.items) {
        const existing = cart.items.find(
          (ci) =>
            ci.productId.toString() === incoming.productId &&
            ci.variantId.toString() === incoming.variantId
        );
        if (existing) {
          existing.quantity = Math.min(99, existing.quantity + incoming.quantity);
        } else {
          cart.items.push({
            productId: incoming.productId as unknown as typeof cart.items[0]["productId"],
            variantId: incoming.variantId as unknown as typeof cart.items[0]["variantId"],
            quantity: incoming.quantity,
          });
        }
      }
    }

    await cart.save();
    const populated = await populateCartItems(cart.items);
    return apiSuccess({ items: populated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE() {
  try {
    const session = await requireAuth();
    await connectDB();
    await Cart.findOneAndUpdate(
      { userId: session.userId },
      { $set: { items: [] } }
    );
    return apiSuccess({ items: [] });
  } catch (err) {
    return handleApiError(err);
  }
}
