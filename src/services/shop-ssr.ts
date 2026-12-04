import { connectDB } from "@/lib/mongodb";
import { Banner } from "@/models/Banner";
import { Category } from "@/models/Category";
import { queryProducts } from "@/services/product.service";
import type { ProductCardItem } from "@/components/product/ProductCard";

export interface ShopCategoryNode {
  _id: string;
  name: string;
  slug: string;
  subcategories: { _id: string; name: string; slug: string }[];
}

export interface ShopBannerItem {
  _id: string;
  title: string;
  subtitle?: string;
  image: string;
  ctaText?: string;
  ctaUrl?: string;
}

export interface InitialShopData {
  products: ProductCardItem[];
  total: number;
  page: number;
  totalPages: number;
  categories: ShopCategoryNode[];
  banner: ShopBannerItem | null;
}

/**
 * Fetch initial catalog data on the server so /shop and category pages
 * render full HTML on first load without client-side skeleton flash.
 */
export async function getInitialShopData(options: {
  categorySlug?: string;
  page?: number;
  limit?: number;
  includeHeroBanner?: boolean;
}): Promise<InitialShopData> {
  const limit = options.limit ?? 8;
  const page = Math.max(1, options.page ?? 1);

  try {
    await connectDB();
    const now = new Date();

    const [productResult, rawCategories, heroBanner] = await Promise.all([
      queryProducts({
        categorySlug: options.categorySlug,
        page,
        limit,
        sort: "newest",
      }),
      Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean(),
      options.includeHeroBanner
        ? Banner.findOne({
            placement: "HERO",
            isActive: true,
            $and: [
              { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
              { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
            ],
          })
            .sort({ sortOrder: 1, createdAt: -1 })
            .lean()
        : Promise.resolve(null),
    ]);

    const parents = rawCategories.filter((c) => !c.parentId);
    const categories: ShopCategoryNode[] = parents.map((p) => ({
      _id: p._id.toString(),
      name: p.name,
      slug: p.slug,
      subcategories: rawCategories
        .filter((c) => c.parentId?.toString() === p._id.toString())
        .map((sub) => ({
          _id: sub._id.toString(),
          name: sub.name,
          slug: sub.slug,
        })),
    }));

    const products: ProductCardItem[] = productResult.products.map((p) => ({
      _id: p._id,
      name: p.name,
      slug: p.slug,
      brand: p.brand,
      images: (p.images || []).map((img) => ({
        url: img.url,
        alt: img.alt,
      })),
      priceMinor: p.priceMinor,
      discountPriceMinor: p.discountPriceMinor ?? null,
      variants: (p.variants || []).map((v) => ({
        stock: v.stock,
      })),
    }));

    const banner: ShopBannerItem | null = heroBanner
      ? {
          _id: heroBanner._id.toString(),
          title: heroBanner.title,
          subtitle: heroBanner.subtitle || undefined,
          image: heroBanner.image,
          ctaText: heroBanner.ctaText || undefined,
          ctaUrl: heroBanner.ctaUrl || undefined,
        }
      : null;

    return {
      products,
      total: productResult.total,
      page: productResult.page,
      totalPages: productResult.totalPages,
      categories,
      banner,
    };
  } catch {
    return {
      products: [],
      total: 0,
      page,
      totalPages: 1,
      categories: [],
      banner: null,
    };
  }
}
