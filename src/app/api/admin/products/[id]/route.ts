import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Product } from "@/models/Product";
import { ProductVariant } from "@/models/ProductVariant";
import { productInputSchema } from "@/validations/product";
import { toMinorUnits } from "@/lib/money";
import { slugify } from "@/lib/utils";
import { apiError, apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await connectDB();

    const product = await Product.findById(id).lean();
    if (!product) return apiError("Product not found.", 404);

    const variants = await ProductVariant.find({ productId: id }).lean();
    return apiSuccess({ product, variants });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();

    await connectDB();

    // Quick toggle support (active/featured)
    if (body.quickToggle) {
      const updated = await Product.findByIdAndUpdate(
        id,
        {
          ...(typeof body.isActive === "boolean"
            ? { isActive: body.isActive }
            : {}),
          ...(typeof body.isFeatured === "boolean"
            ? { isFeatured: body.isFeatured }
            : {}),
        },
        { new: true }
      );
      if (!updated) return apiError("Product not found.", 404);
      return apiSuccess({ product: updated });
    }

    const parsed = productInputSchema.parse(body);

    const product = await Product.findByIdAndUpdate(
      id,
      {
        name: parsed.name,
        slug: parsed.slug ? slugify(parsed.slug) : slugify(parsed.name),
        sku: parsed.sku.toUpperCase(),
        brand: parsed.brand,
        description: parsed.description,
        fabricDetails: parsed.fabricDetails,
        sizeChart: parsed.sizeChart,
        categoryId: parsed.categoryId,
        subcategoryId: parsed.subcategoryId || null,
        images: parsed.images,
        priceMinor: toMinorUnits(parsed.priceMajor),
        discountPriceMinor:
          parsed.discountPriceMajor && parsed.discountPriceMajor > 0
            ? toMinorUnits(parsed.discountPriceMajor)
            : null,
        isFeatured: parsed.isFeatured,
        isTrending: parsed.isTrending,
        isActive: parsed.isActive,
        tags: parsed.tags,
        seoTitle: parsed.seoTitle,
        seoDescription: parsed.seoDescription,
      },
      { new: true }
    );

    if (!product) return apiError("Product not found.", 404);

    // Sync variants
    const keepIds: string[] = [];
    for (const v of parsed.variants) {
      if (v._id) {
        await ProductVariant.findByIdAndUpdate(v._id, {
          size: v.size,
          color: v.color,
          colorHex: v.colorHex,
          variantSku: v.variantSku.toUpperCase(),
          stock: v.stock,
          priceMinor: v.priceMinor ?? null,
          image: v.image,
          isActive: v.isActive ?? true,
        });
        keepIds.push(v._id);
      } else {
        const created = await ProductVariant.create({
          productId: product._id,
          size: v.size,
          color: v.color,
          colorHex: v.colorHex,
          variantSku: v.variantSku.toUpperCase(),
          stock: v.stock,
          priceMinor: v.priceMinor ?? null,
          image: v.image,
          isActive: v.isActive ?? true,
        });
        keepIds.push(created._id.toString());
      }
    }

    await ProductVariant.deleteMany({
      productId: product._id,
      _id: { $nin: keepIds },
    });

    const variants = await ProductVariant.find({ productId: product._id }).lean();
    return apiSuccess({ product, variants });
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

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return apiError("Product not found.", 404);
    await ProductVariant.deleteMany({ productId: id });

    return apiSuccess({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
