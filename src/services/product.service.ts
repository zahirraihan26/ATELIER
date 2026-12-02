import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { ProductVariant } from "@/models/ProductVariant";
import { Review } from "@/models/Review";

export interface ProductQueryParams {
  q?: string;
  categorySlug?: string;
  subcategorySlug?: string;
  size?: string;
  color?: string;
  minPriceMajor?: number;
  maxPriceMajor?: number;
  inStock?: boolean;
  discounted?: boolean;
  featured?: boolean;
  trending?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "popular" | "best_selling";
  page?: number;
  limit?: number;
}

export async function queryProducts(params: ProductQueryParams) {
  await connectDB();

  const page = Math.max(1, params.page || 1);
  const limit = Math.min(48, Math.max(1, params.limit || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { isActive: true };

  if (params.q && params.q.trim()) {
    const regex = new RegExp(params.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { tags: regex },
    ];
  }

  if (params.categorySlug) {
    const cat = await Category.findOne({ slug: params.categorySlug, isActive: true }).lean();
    if (cat) {
      if (cat.parentId) {
        filter.subcategoryId = cat._id;
      } else {
        filter.categoryId = cat._id;
      }
    } else {
      return {
        products: [],
        total: 0,
        page,
        totalPages: 0,
      };
    }
  }

  if (params.subcategorySlug) {
    const sub = await Category.findOne({ slug: params.subcategorySlug, isActive: true }).lean();
    if (sub) {
      filter.subcategoryId = sub._id;
    }
  }

  if (params.featured) filter.isFeatured = true;
  if (params.trending) filter.isTrending = true;
  if (params.discounted) {
    filter.discountPriceMinor = { $ne: null, $gt: 0 };
  }

  if (params.minPriceMajor !== undefined || params.maxPriceMajor !== undefined) {
    const priceCond: Record<string, number> = {};
    if (params.minPriceMajor !== undefined && params.minPriceMajor > 0) {
      priceCond.$gte = Math.round(params.minPriceMajor * 100);
    }
    if (params.maxPriceMajor !== undefined && params.maxPriceMajor > 0) {
      priceCond.$lte = Math.round(params.maxPriceMajor * 100);
    }
    if (Object.keys(priceCond).length > 0) {
      filter.priceMinor = priceCond;
    }
  }

  // Variant-level filters (size, color, inStock)
  if (params.size || params.color || params.inStock) {
    const variantFilter: Record<string, unknown> = { isActive: true };
    if (params.size) variantFilter.size = params.size;
    if (params.color) variantFilter.color = new RegExp(`^${params.color}$`, "i");
    if (params.inStock) variantFilter.stock = { $gt: 0 };

    const matchingProductIds = await ProductVariant.distinct(
      "productId",
      variantFilter
    );
    filter._id = { $in: matchingProductIds };
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (params.sort) {
    case "price_asc":
      sortObj = { priceMinor: 1 };
      break;
    case "price_desc":
      sortObj = { priceMinor: -1 };
      break;
    case "popular":
      sortObj = { ratingAverage: -1, soldCount: -1 };
      break;
    case "best_selling":
      sortObj = { soldCount: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1 };
      break;
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("categoryId", "name slug")
      .populate("subcategoryId", "name slug")
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  const productIds = products.map((p) => p._id);
  const variants = await ProductVariant.find({
    productId: { $in: productIds },
    isActive: true,
  }).lean();

  const variantsByProduct = new Map<string, typeof variants>();
  for (const v of variants) {
    const pid = v.productId.toString();
    const list = variantsByProduct.get(pid) || [];
    list.push(v);
    variantsByProduct.set(pid, list);
  }

  const enriched = products.map((p) => ({
    ...p,
    _id: p._id.toString(),
    variants: (variantsByProduct.get(p._id.toString()) || []).map((v) => ({
      ...v,
      _id: v._id.toString(),
      productId: v.productId.toString(),
    })),
  }));

  return {
    products: enriched,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getProductBySlug(slug: string) {
  await connectDB();

  const product = await Product.findOne({ slug, isActive: true })
    .populate("categoryId", "name slug")
    .populate("subcategoryId", "name slug")
    .lean();

  if (!product) return null;

  const [variants, reviews, related] = await Promise.all([
    ProductVariant.find({ productId: product._id, isActive: true }).lean(),
    Review.find({ productId: product._id, isApproved: true, isHidden: false })
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
    Product.find({
      _id: { $ne: product._id },
      categoryId: product.categoryId,
      isActive: true,
    })
      .sort({ soldCount: -1 })
      .limit(4)
      .lean(),
  ]);

  return {
    product: {
      ...product,
      _id: product._id.toString(),
    },
    variants: variants.map((v) => ({
      ...v,
      _id: v._id.toString(),
      productId: v.productId.toString(),
    })),
    reviews: reviews.map((r) => ({
      ...r,
      _id: r._id.toString(),
      productId: r.productId.toString(),
      userId: r.userId as unknown as { _id: mongoose.Types.ObjectId; name: string },
    })),
    related: related.map((rp) => ({
      ...rp,
      _id: rp._id.toString(),
    })),
  };
}
