import { NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { ProductVariant } from "@/models/ProductVariant";
import { InventoryHistory } from "@/models/InventoryHistory";
import { StoreSettings } from "@/models/StoreSettings";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

const adjustStockSchema = z.object({
  variantId: z.string().min(1),
  newStock: z.coerce.number().int().min(0),
  note: z.string().trim().max(200).optional(),
});

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();

    const lowStockOnly = req.nextUrl.searchParams.get("lowStock") === "true";
    const size = req.nextUrl.searchParams.get("size");
    const color = req.nextUrl.searchParams.get("color");

    const settings = await StoreSettings.findOne({ key: "default" }).lean();
    const threshold = settings?.lowStockThreshold ?? 5;

    const filter: Record<string, unknown> = {};
    if (lowStockOnly) filter.stock = { $lte: threshold };
    if (size) filter.size = size;
    if (color) filter.color = new RegExp(color, "i");

    const [variants, history] = await Promise.all([
      ProductVariant.find(filter)
        .populate("productId", "name slug sku")
        .sort({ stock: 1 })
        .limit(200)
        .lean(),
      InventoryHistory.find()
        .populate("productId", "name")
        .populate("variantId", "size color variantSku")
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
    ]);

    return apiSuccess({ variants, history, threshold });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await req.json();
    const parsed = adjustStockSchema.parse(body);

    await connectDB();
    const variant = await ProductVariant.findById(parsed.variantId);
    if (!variant) return apiError("Variant not found.", 404);

    const prevStock = variant.stock;
    variant.stock = parsed.newStock;
    await variant.save();

    await InventoryHistory.create({
      productId: variant.productId,
      variantId: variant._id,
      previousStock: prevStock,
      newStock: parsed.newStock,
      changeAmount: parsed.newStock - prevStock,
      reason: parsed.newStock > prevStock ? "RESTOCK" : "MANUAL_ADJUSTMENT",
      changedBy: admin.userId,
      note: parsed.note || "Manual stock update by admin",
    });

    return apiSuccess({ variant });
  } catch (err) {
    return handleApiError(err);
  }
}
