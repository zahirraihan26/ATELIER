import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Product } from "@/models/Product";
import { ProductVariant } from "@/models/ProductVariant";
import { productInputSchema } from "@/validations/product";
import { toMinorUnits } from "@/lib/money";
import { slugify } from "@/lib/utils";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();

    const q = req.nextUrl.searchParams.get("q")?.trim();
    const page = Math.max(1, Number(req.nextUrl.searchParams.get("page") || 1));
    const limit = 20;

    const filter: Record<string, unknown> = {};
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { sku: regex }, { brand: regex }];
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("categoryId", "name slug")
        .populate("subcategoryId", "name slug")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    const productIds = products.map((p) => p._id);
    const variants = await ProductVariant.find({
      productId: { $in: productIds },
    }).lean();

    const variantMap = new Map<string, typeof variants>();
    for (const v of variants) {
      const pid = v.productId.toString();
      const list = variantMap.get(pid) || [];
      list.push(v);
      variantMap.set(pid, list);
    }

    return apiSuccess({
      products: products.map((p) => ({
        ...p,
        _id: p._id.toString(),
        variants: variantMap.get(p._id.toString()) || [],
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const parsed = productInputSchema.parse(body);

    await connectDB();

    const slug = parsed.slug ? slugify(parsed.slug) : slugify(parsed.name);

    const product = await Product.create({
      name: parsed.name,
      slug,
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
      seoTitle: parsed.seoTitle || `${parsed.name} | ATELIER`,
      seoDescription: parsed.seoDescription || parsed.description.slice(0, 155),
    });

    const variants = await ProductVariant.insertMany(
      parsed.variants.map((v) => ({
        productId: product._id,
        size: v.size,
        color: v.color,
        colorHex: v.colorHex,
        variantSku: v.variantSku.toUpperCase(),
        stock: v.stock,
        priceMinor: v.priceMinor ?? null,
        image: v.image,
        isActive: v.isActive ?? true,
      }))
    );

    return apiSuccess({ product, variants }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
