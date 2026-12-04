"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AppProviders";
import { useCartStore } from "@/store/cart.store";
import { formatPrice, getEffectivePriceMinor } from "@/lib/money";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";

interface WishlistProduct {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  images: { url: string; alt?: string }[];
  priceMinor: number;
  discountPriceMinor?: number | null;
}

export default function WishlistPage() {
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const { addItem, syncWithServer, setDrawerOpen } = useCartStore();
  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((json) => {
        if (json.data?.items) setProducts(json.data.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleRemove = async (productId: string) => {
    await toggleWishlist(productId);
    setProducts((prev) => prev.filter((p) => p._id !== productId));
    toast.success("Removed from wishlist");
  };

  const handleMoveToCart = async (product: WishlistProduct) => {
    // Add first variant available (user can customize from cart/product page)
    addItem({
      productId: product._id,
      variantId: product._id, // placeholder — user should visit product page for variant selection
      name: product.name,
      slug: product.slug,
      image: product.images[0]?.url || "",
      size: "One Size",
      color: "Default",
      priceMinor: product.priceMinor,
      discountPriceMinor: product.discountPriceMinor,
      stock: 99,
      quantity: 1,
    });
    toast.success("Please select size & color on the product page.", { duration: 3000 });
    setDrawerOpen(true);
    if (user) await syncWithServer(true);
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={<Heart className="w-12 h-12" />}
          title="Sign in to view your wishlist"
          description="Save your favourite pieces and access them anytime across devices."
          actionLabel="Sign In"
          actionHref="/login"
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <h1 className="font-serif text-3xl sm:text-4xl font-medium mb-10">
        My Wishlist ({wishlistIds.length})
      </h1>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Heart className="w-12 h-12" />}
          title="Your wishlist is empty"
          description="Browse our collections and save pieces you love for later."
          actionLabel="Explore Collection"
          actionHref="/shop"
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => {
            const effectiveMinor = getEffectivePriceMinor(product.priceMinor, product.discountPriceMinor);
            return (
              <div key={product._id} className="group">
                <div className="relative aspect-[3/4] bg-stone-200 overflow-hidden mb-3">
                  <Link href={`/product/${product.slug}`}>
                    {product.images[0] && (
                      <Image
                        src={product.images[0].url}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 50vw, 25vw"
                      />
                    )}
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemove(product._id)}
                    className="absolute top-2 right-2 p-2 bg-white/90 hover:bg-white text-stone-700 hover:text-red-600 transition-colors cursor-pointer"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-1">
                  {product.brand && <p className="text-[10px] uppercase tracking-wider text-stone-500">{product.brand}</p>}
                  <Link href={`/product/${product.slug}`} className="text-sm font-medium text-stone-900 line-clamp-1 hover:underline block">
                    {product.name}
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{formatPrice(effectiveMinor)}</span>
                    {product.discountPriceMinor && product.discountPriceMinor < product.priceMinor && (
                      <span className="text-xs text-stone-400 line-through">{formatPrice(product.priceMinor)}</span>
                    )}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link href={`/product/${product.slug}`}>
                    <Button variant="outline" size="sm" className="w-full text-xs">Select</Button>
                  </Link>
                  <Button size="sm" className="w-full text-xs" onClick={() => handleMoveToCart(product)}>
                    <ShoppingBag className="w-3 h-3" />
                    Add
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
