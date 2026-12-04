"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, ShoppingBag, Zap, Star, Truck, RotateCcw, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatPrice, getDiscountPercentage, getEffectivePriceMinor } from "@/lib/money";
import { useCartStore } from "@/store/cart.store";
import { useAuth } from "@/components/providers/AppProviders";

interface Variant {
  _id: string;
  size: string;
  color: string;
  colorHex?: string;
  stock: number;
  priceMinor?: number | null;
  image?: string;
}

interface ProductDetailProps {
  product: {
    _id: string;
    name: string;
    brand: string;
    description: string;
    fabricDetails?: string;
    sizeChart?: string;
    priceMinor: number;
    discountPriceMinor?: number | null;
    images: { url: string; alt?: string }[];
    tags: string[];
    ratingAverage: number;
    ratingCount: number;
    soldCount: number;
    slug: string;
  };
  variants: Variant[];
}

export function ProductDetailActions({ product, variants }: ProductDetailProps) {
  const router = useRouter();
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const addItem = useCartStore((s) => s.addItem);
  const syncWithServer = useCartStore((s) => s.syncWithServer);

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [qty, setQty] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>("details");

  const isWishlisted = wishlistIds.includes(product._id);

  // Derive available options
  const availableColors = [...new Set(variants.map((v) => v.color))];
  const sizesForColor = selectedColor
    ? [...new Set(variants.filter((v) => v.color === selectedColor).map((v) => v.size))]
    : [...new Set(variants.map((v) => v.size))];

  const selectedVariant =
    selectedColor && selectedSize
      ? variants.find((v) => v.color === selectedColor && v.size === selectedSize)
      : null;

  const effectivePriceMinor = selectedVariant?.priceMinor
    ? selectedVariant.priceMinor
    : getEffectivePriceMinor(product.priceMinor, product.discountPriceMinor);

  const discountPct = getDiscountPercentage(product.priceMinor, product.discountPriceMinor);
  const isOutOfStock = selectedVariant ? selectedVariant.stock === 0 : false;
  const maxQty = selectedVariant?.stock ?? 99;

  const handleAddToCart = async () => {
    if (!selectedColor) {
      toast.error("Please select a color.");
      return;
    }
    if (!selectedSize) {
      toast.error("Please select a size.");
      return;
    }
    if (!selectedVariant || selectedVariant.stock === 0) {
      toast.error("Selected combination is out of stock.");
      return;
    }

    setAddingToCart(true);
    try {
      addItem({
        productId: product._id,
        variantId: selectedVariant._id,
        name: product.name,
        slug: product.slug,
        image: selectedVariant.image || product.images[0]?.url || "",
        size: selectedVariant.size,
        color: selectedVariant.color,
        priceMinor: product.priceMinor,
        discountPriceMinor: product.discountPriceMinor,
        variantPriceMinor: selectedVariant.priceMinor,
        stock: selectedVariant.stock,
        quantity: qty,
      });
      toast.success(`${product.name} added to your bag!`);
      if (user) await syncWithServer(true);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    router.push("/checkout");
  };

  const handleWishlist = async () => {
    if (!user) {
      toast.info("Please sign in to save items.");
      return;
    }
    const added = await toggleWishlist(product._id);
    toast.success(added ? "Added to wishlist" : "Removed from wishlist");
  };

  const toggleSection = (s: string) =>
    setOpenSection((prev) => (prev === s ? null : s));

  const sections = [
    {
      key: "details",
      label: "Product Details",
      content: product.description,
    },
    product.fabricDetails
      ? {
          key: "fabric",
          label: "Fabric & Care",
          content: product.fabricDetails,
        }
      : null,
    product.sizeChart
      ? {
          key: "size",
          label: "Size Chart",
          content: product.sizeChart,
        }
      : null,
    {
      key: "delivery",
      label: "Delivery & Returns",
      content:
        "Inside Dhaka: ৳70 · Outside Dhaka: ৳130\nFree shipping on orders over ৳3,500.\n\n7-day hassle-free exchange on unworn garments with original tags attached.",
    },
  ].filter(Boolean) as { key: string; label: string; content: string }[];

  return (
    <div className="space-y-6">
      {/* Brand & Name */}
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-1">
          {product.brand}
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-medium text-stone-950 leading-tight">
          {product.name}
        </h1>

        {product.ratingCount > 0 && (
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.round(product.ratingAverage)
                      ? "fill-stone-900 text-stone-900"
                      : "text-stone-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-stone-500">
              {product.ratingAverage.toFixed(1)} ({product.ratingCount} reviews)
            </span>
          </div>
        )}
      </div>

      {/* Price */}
      <div className="flex items-center gap-3">
        <span className="text-2xl font-semibold text-stone-950">
          {formatPrice(effectivePriceMinor)}
        </span>
        {discountPct > 0 && (
          <>
            <span className="text-base text-stone-400 line-through">
              {formatPrice(product.priceMinor)}
            </span>
            <Badge variant="sale">-{discountPct}%</Badge>
          </>
        )}
      </div>

      {/* Color Selection */}
      <div>
        <p className="text-xs uppercase tracking-[0.14em] font-semibold text-stone-900 mb-2.5">
          Color{selectedColor && <span className="font-normal text-stone-500 ml-2 normal-case tracking-normal">{selectedColor}</span>}
        </p>
        <div className="flex flex-wrap gap-2">
          {availableColors.map((col) => {
            const colorVariant = variants.find((v) => v.color === col);
            return (
              <button
                key={col}
                type="button"
                onClick={() => {
                  setSelectedColor(col);
                  setSelectedSize(""); // Reset size on color change
                }}
                title={col}
                className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer relative ${
                  selectedColor === col
                    ? "border-stone-900 scale-110"
                    : "border-stone-300 hover:border-stone-600"
                }`}
                style={{
                  backgroundColor: colorVariant?.colorHex || col.toLowerCase(),
                }}
              >
                {selectedColor === col && (
                  <span className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Selection */}
      <div>
        <p className="text-xs uppercase tracking-[0.14em] font-semibold text-stone-900 mb-2.5">
          Size{selectedSize && <span className="font-normal text-stone-500 ml-2 normal-case tracking-normal">{selectedSize}</span>}
        </p>
        <div className="flex flex-wrap gap-2">
          {sizesForColor.map((sz) => {
            const v = variants.find(
              (vr) => vr.size === sz && (!selectedColor || vr.color === selectedColor)
            );
            const oos = !v || v.stock === 0;
            return (
              <button
                key={sz}
                type="button"
                disabled={oos}
                onClick={() => setSelectedSize(sz)}
                className={`min-w-[44px] h-10 px-3 text-sm border transition-colors cursor-pointer ${
                  selectedSize === sz
                    ? "border-stone-900 bg-stone-900 text-white"
                    : oos
                    ? "border-stone-200 text-stone-300 cursor-not-allowed line-through"
                    : "border-stone-300 text-stone-700 hover:border-stone-900"
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
        {selectedVariant && selectedVariant.stock <= 5 && selectedVariant.stock > 0 && (
          <p className="mt-2 text-xs text-amber-700 font-medium">
            Only {selectedVariant.stock} left in this combination
          </p>
        )}
      </div>

      {/* Quantity */}
      <div>
        <p className="text-xs uppercase tracking-[0.14em] font-semibold text-stone-900 mb-2.5">
          Quantity
        </p>
        <div className="inline-flex items-center border border-stone-300 bg-white">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-4 py-2.5 text-stone-700 hover:bg-stone-100 cursor-pointer text-lg leading-none"
            disabled={qty <= 1}
          >
            −
          </button>
          <span className="px-5 py-2.5 text-sm font-medium min-w-[40px] text-center">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            className="px-4 py-2.5 text-stone-700 hover:bg-stone-100 cursor-pointer text-lg leading-none"
            disabled={qty >= maxQty}
          >
            +
          </button>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={handleAddToCart}
          disabled={addingToCart || isOutOfStock || !selectedColor || !selectedSize}
          size="lg"
          variant="outline"
          className="flex-1"
        >
          <ShoppingBag className="w-4 h-4" />
          {isOutOfStock ? "Out of Stock" : addingToCart ? "Adding..." : "Add to Bag"}
        </Button>
        <Button
          onClick={handleBuyNow}
          disabled={addingToCart || isOutOfStock || !selectedColor || !selectedSize}
          size="lg"
          className="flex-1"
        >
          <Zap className="w-4 h-4" />
          Buy Now
        </Button>
      </div>

      {/* Wishlist */}
      <button
        type="button"
        onClick={handleWishlist}
        className="flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
      >
        <Heart
          className={`w-4 h-4 ${isWishlisted ? "fill-stone-900 text-stone-900" : ""}`}
        />
        {isWishlisted ? "Saved to Wishlist" : "Save to Wishlist"}
      </button>

      {/* Delivery info strip */}
      <div className="flex items-center gap-3 p-3.5 bg-stone-100 border border-stone-200 text-xs text-stone-700">
        <Truck className="w-4 h-4 shrink-0" />
        <span>Dhaka ৳70 · Nationwide ৳130 · Free over ৳3,500</span>
        <RotateCcw className="w-4 h-4 shrink-0 ml-auto" />
        <span>7-day exchange</span>
      </div>

      {/* Accordion Sections */}
      <div className="border-t border-stone-200 divide-y divide-stone-200">
        {sections.map((s) => (
          <div key={s.key}>
            <button
              type="button"
              onClick={() => toggleSection(s.key)}
              className="w-full flex items-center justify-between py-4 text-sm font-medium text-stone-900 cursor-pointer"
            >
              {s.label}
              {openSection === s.key ? (
                <ChevronUp className="w-4 h-4 text-stone-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-stone-500" />
              )}
            </button>
            {openSection === s.key && (
              <div className="pb-5 text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                {s.content}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tags */}
      {product.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-2">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 text-[10px] uppercase tracking-wider bg-stone-100 text-stone-600"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
