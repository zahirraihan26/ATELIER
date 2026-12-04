"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import {
  formatPrice,
  getDiscountPercentage,
  getEffectivePriceMinor,
} from "@/lib/money";
import { useAuth } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";

export interface ProductCardItem {
  _id: string;
  name: string;
  slug: string;
  brand?: string;
  images: { url: string; alt?: string }[];
  priceMinor: number;
  discountPriceMinor?: number | null;
  variants?: { stock: number }[];
}

export function ProductCard({ product }: { product: ProductCardItem }) {
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const isWishlisted = wishlistIds.includes(product._id);

  const effectiveMinor = getEffectivePriceMinor(
    product.priceMinor,
    product.discountPriceMinor
  );
  const discountPct = getDiscountPercentage(
    product.priceMinor,
    product.discountPriceMinor
  );
  const totalStock = product.variants
    ? product.variants.reduce((s, v) => s + v.stock, 0)
    : 1;

  const primaryImg = product.images[0]?.url;
  const secondaryImg = product.images[1]?.url;

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info("Please sign in to save items to your wishlist.");
      return;
    }
    const added = await toggleWishlist(product._id);
    toast.success(added ? "Added to wishlist" : "Removed from wishlist");
  };

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] bg-stone-200 overflow-hidden">
        {primaryImg && (
          <Image
            src={primaryImg}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
              secondaryImg ? "group-hover:opacity-0" : ""
            }`}
          />
        )}
        {secondaryImg && (
          <Image
            src={secondaryImg}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-105"
          />
        )}

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {discountPct > 0 && <Badge variant="sale">-{discountPct}%</Badge>}
          {totalStock === 0 && <Badge variant="outline">Sold Out</Badge>}
        </div>

        {/* Wishlist Icon */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-2.5 right-2.5 p-2 bg-white/90 hover:bg-white text-stone-900 rounded-full transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              isWishlisted ? "fill-stone-900 text-stone-900" : ""
            }`}
          />
        </button>
      </div>

      <div className="mt-3 space-y-1">
        {product.brand && (
          <p className="text-[10px] uppercase tracking-[0.16em] text-stone-500">
            {product.brand}
          </p>
        )}
        <h3 className="text-sm font-medium text-stone-900 line-clamp-1 group-hover:underline underline-offset-4">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-stone-900">
            {formatPrice(effectiveMinor)}
          </span>
          {discountPct > 0 && (
            <span className="text-stone-400 line-through text-xs">
              {formatPrice(product.priceMinor)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
