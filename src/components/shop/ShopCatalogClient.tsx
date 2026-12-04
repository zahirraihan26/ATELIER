"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ProductCardItem } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import type {
  InitialShopData,
  ShopBannerItem,
  ShopCategoryNode,
} from "@/services/shop-ssr";

const SIZES = ["XS", "S", "M", "L", "XL", "30", "32", "34", "Free Size", "4-5Y", "6-7Y"];
const COLORS = ["Black", "White", "Beige", "Charcoal", "Indigo", "Champagne", "Espresso", "Sand", "Ivory"];

function getPageNumbers(current: number, totalPages: number): (number | "...")[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: (number | "...")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(totalPages - 1, current + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  if (end < totalPages - 1) pages.push("...");
  pages.push(totalPages);
  return pages;
}

export function ShopCatalogClient({
  initialCategory,
  initialQuery,
  initialData,
  title = "All Apparel",
  subtitle,
  showBanner = false,
}: {
  initialCategory?: string;
  initialQuery?: string;
  initialData?: InitialShopData;
  title?: string;
  subtitle?: string;
  showBanner?: boolean;
}) {
  const [categories, setCategories] = useState<ShopCategoryNode[]>(
    initialData?.categories ?? []
  );
  const [banner, setBanner] = useState<ShopBannerItem | null>(
    initialData?.banner ?? null
  );
  const [products, setProducts] = useState<ProductCardItem[]>(
    initialData?.products ?? []
  );
  const [total, setTotal] = useState(initialData?.total ?? 0);
  const [page, setPage] = useState(initialData?.page ?? 1);
  const [totalPages, setTotalPages] = useState(initialData?.totalPages ?? 1);
  const [loading, setLoading] = useState(!initialData);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const skipInitialFetch = useRef(Boolean(initialData));

  // Filters
  const [category, setCategory] = useState(initialCategory || "");
  const [subcategory, setSubcategory] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStock, setInStock] = useState(false);
  const [discounted, setDiscounted] = useState(false);
  const [sort, setSort] = useState("newest");
  const [q, setQ] = useState(initialQuery || "");

  useEffect(() => {
    setCategory(initialCategory || "");
    setSubcategory("");
    setPage(1);
  }, [initialCategory]);

  useEffect(() => {
    setQ(initialQuery || "");
    setPage(1);
  }, [initialQuery]);

  useEffect(() => {
    if (categories.length === 0) {
      fetch("/api/categories")
        .then((r) => r.json())
        .then((json) => {
          if (json.data?.categories) setCategories(json.data.categories);
        })
        .catch(() => {});
    }

    if (showBanner && !banner) {
      fetch("/api/banners?placement=HERO")
        .then((r) => r.json())
        .then((json) => {
          const list = json.data?.banners;
          if (Array.isArray(list) && list.length > 0) {
            setBanner(list[0]);
          }
        })
        .catch(() => {});
    }
  }, [categories.length, showBanner, banner]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (q) sp.set("q", q);
      if (category) sp.set("category", category);
      if (subcategory) sp.set("subcategory", subcategory);
      if (size) sp.set("size", size);
      if (color) sp.set("color", color);
      if (minPrice) sp.set("minPrice", minPrice);
      if (maxPrice) sp.set("maxPrice", maxPrice);
      if (inStock) sp.set("inStock", "true");
      if (discounted) sp.set("discounted", "true");
      sp.set("sort", sort);
      sp.set("page", String(page));
      sp.set("limit", "8");

      const res = await fetch(`/api/products?${sp.toString()}`);
      const json = await res.json();
      if (json.success && json.data) {
        setProducts(json.data.products || []);
        setTotal(json.data.total || 0);
        setTotalPages(json.data.totalPages || 1);
      }
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [q, category, subcategory, size, color, minPrice, maxPrice, inStock, discounted, sort, page]);

  useEffect(() => {
    if (skipInitialFetch.current) {
      skipInitialFetch.current = false;
      return;
    }
    fetchProducts();
  }, [fetchProducts]);

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages || 1, nextPage));
    setPage(clamped);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const clearFilters = () => {
    if (!initialCategory) setCategory("");
    setSubcategory("");
    setSize("");
    setColor("");
    setMinPrice("");
    setMaxPrice("");
    setInStock(false);
    setDiscounted(false);
    setPage(1);
  };

  const activeCategoryObj = categories.find((c) => c.slug === category);

  const FilterPanel = () => (
    <div className="space-y-7">
      {!initialCategory && (
        <div>
          <h4 className="text-xs uppercase tracking-[0.16em] font-semibold text-stone-900 mb-3">
            Category
          </h4>
          <div className="space-y-1.5 text-sm">
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setSubcategory("");
                setPage(1);
              }}
              className={`block w-full text-left py-1 cursor-pointer ${
                category === "" ? "font-semibold text-stone-950" : "text-stone-600"
              }`}
            >
              All Categories
            </button>
            {categories.map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={() => {
                  setCategory(c.slug);
                  setSubcategory("");
                  setPage(1);
                }}
                className={`block w-full text-left py-1 cursor-pointer ${
                  category === c.slug
                    ? "font-semibold text-stone-950"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeCategoryObj?.subcategories &&
        activeCategoryObj.subcategories.length > 0 && (
          <div>
            <h4 className="text-xs uppercase tracking-[0.16em] font-semibold text-stone-900 mb-3">
              Subcategory
            </h4>
            <div className="space-y-1.5 text-sm">
              <button
                type="button"
                onClick={() => {
                  setSubcategory("");
                  setPage(1);
                }}
                className={`block w-full text-left py-1 cursor-pointer ${
                  subcategory === "" ? "font-semibold text-stone-950" : "text-stone-600"
                }`}
              >
                All {activeCategoryObj.name}
              </button>
              {activeCategoryObj.subcategories.map((sub) => (
                <button
                  key={sub._id}
                  type="button"
                  onClick={() => {
                    setSubcategory(sub.slug);
                    setPage(1);
                  }}
                  className={`block w-full text-left py-1 cursor-pointer ${
                    subcategory === sub.slug
                      ? "font-semibold text-stone-950"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>
        )}

      {/* Size */}
      <div>
        <h4 className="text-xs uppercase tracking-[0.16em] font-semibold text-stone-900 mb-3">
          Size
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setSize(size === s ? "" : s);
                setPage(1);
              }}
              className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                size === s
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-700 border-stone-300 hover:border-stone-900"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <h4 className="text-xs uppercase tracking-[0.16em] font-semibold text-stone-900 mb-3">
          Color
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {COLORS.map((col) => (
            <button
              key={col}
              type="button"
              onClick={() => {
                setColor(color === col ? "" : col);
                setPage(1);
              }}
              className={`px-2.5 py-1 text-xs border transition-colors cursor-pointer ${
                color === col
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-700 border-stone-300 hover:border-stone-900"
              }`}
            >
              {col}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="text-xs uppercase tracking-[0.16em] font-semibold text-stone-900 mb-3">
          Price (BDT)
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            className="w-full border border-stone-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-stone-900"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="w-full border border-stone-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-stone-900"
          />
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-stone-200">
        <label className="flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => {
              setInStock(e.target.checked);
              setPage(1);
            }}
            className="accent-stone-900"
          />
          <span>In Stock Only</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer">
          <input
            type="checkbox"
            checked={discounted}
            onChange={(e) => {
              setDiscounted(e.target.checked);
              setPage(1);
            }}
            className="accent-stone-900"
          />
          <span>On Sale / Discounted</span>
        </label>
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={clearFilters}
        className="w-full"
      >
        Reset Filters
      </Button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Optional Shop Hero Banner */}
      {showBanner && banner && (
        <div className="relative h-56 sm:h-72 lg:h-80 w-full bg-stone-900 overflow-hidden mb-10">
          <Image
            src={banner.image}
            alt={banner.title}
            fill
            priority
            className="object-cover opacity-80"
            sizes="(max-width: 1280px) 100vw, 1280px"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
          <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-10 text-white max-w-xl">
            <span className="text-[10px] uppercase tracking-[0.22em] text-stone-300 mb-2">
              Featured Collection
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-medium tracking-tight">
              {banner.title}
            </h2>
            {banner.subtitle && (
              <p className="mt-2 text-xs sm:text-sm text-stone-200 line-clamp-2">
                {banner.subtitle}
              </p>
            )}
            {banner.ctaUrl && (
              <div className="mt-4">
                <Link
                  href={banner.ctaUrl}
                  className="inline-block border border-white/80 px-5 py-2 text-[11px] uppercase tracking-[0.16em] text-white hover:bg-white hover:text-stone-950 transition-colors"
                >
                  {banner.ctaText || "Explore"}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="pb-8 border-b border-stone-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-stone-950">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-sm text-stone-500 max-w-2xl">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 border border-stone-300 bg-white px-4 py-2 text-xs uppercase tracking-wider font-medium"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500 hidden sm:inline">
              {total} items
            </span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort products"
              className="border border-stone-300 bg-white px-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-stone-900"
            >
              <option value="newest">Newest</option>
              <option value="best_selling">Best Selling</option>
              <option value="popular">Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 flex gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0">
          <FilterPanel />
        </aside>

        {/* Product Grid */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No garments match your filters"
              description="Try adjusting your size, color, or price range filters to discover more pieces."
              actionLabel="Reset All Filters"
              onAction={clearFilters}
            />
          ) : (
            <>
              <ProductGrid products={products} />

              {/* Numbered Pagination */}
              {total > 0 && (
                <nav
                  aria-label="Pagination"
                  className="mt-12 flex flex-wrap items-center justify-center gap-2"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => goToPage(page - 1)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>

                  <div className="flex items-center gap-1.5">
                    {getPageNumbers(page, Math.max(1, totalPages)).map((p, idx) =>
                      p === "..." ? (
                        <span
                          key={`ellipsis-${idx}`}
                          className="px-2 text-xs text-stone-400 select-none"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={p}
                          type="button"
                          onClick={() => goToPage(p)}
                          aria-current={page === p ? "page" : undefined}
                          className={`min-w-9 h-9 px-3 text-xs font-medium border transition-colors cursor-pointer ${
                            page === p
                              ? "bg-stone-950 text-white border-stone-950"
                              : "bg-white text-stone-700 border-stone-300 hover:border-stone-900 hover:text-stone-950"
                          }`}
                        >
                          {p}
                        </button>
                      )
                    )}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= Math.max(1, totalPages)}
                    onClick={() => goToPage(page + 1)}
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-stone-50 h-full overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-stone-200">
              <h3 className="text-xs uppercase tracking-[0.16em] font-semibold">
                Filter Collection
              </h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel />
          </div>
        </div>
      )}
    </div>
  );
}
