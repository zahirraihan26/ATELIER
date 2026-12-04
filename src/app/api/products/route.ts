import { NextRequest } from "next/server";
import { queryProducts } from "@/services/product.service";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const result = await queryProducts({
      q: sp.get("q") || undefined,
      categorySlug: sp.get("category") || undefined,
      subcategorySlug: sp.get("subcategory") || undefined,
      size: sp.get("size") || undefined,
      color: sp.get("color") || undefined,
      minPriceMajor: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPriceMajor: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      inStock: sp.get("inStock") === "true",
      discounted: sp.get("discounted") === "true",
      featured: sp.get("featured") === "true",
      trending: sp.get("trending") === "true",
      sort: (sp.get("sort") as "newest" | "price_asc" | "price_desc" | "popular" | "best_selling") || "newest",
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
    });

    return apiSuccess(result);
  } catch (err) {
    return handleApiError(err);
  }
}
