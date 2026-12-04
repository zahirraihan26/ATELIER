"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2, Plus, Minus, ArrowRight, Tag, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/store/cart.store";
import { useAuth } from "@/components/providers/AppProviders";
import { formatPrice, getEffectivePriceMinor } from "@/lib/money";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function CartPage() {
  const { user } = useAuth();
  const { items, updateQuantity, removeItem, syncWithServer, getSubtotalMinor } = useCartStore();
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponResult, setCouponResult] = useState<{ discountMinor: number; message: string } | null>(null);

  const subtotalMinor = getSubtotalMinor();

  const handleQty = (variantId: string, qty: number) => {
    updateQuantity(variantId, qty);
    if (user) setTimeout(() => syncWithServer(true), 100);
  };

  const handleRemove = (variantId: string) => {
    removeItem(variantId);
    if (user) setTimeout(() => syncWithServer(true), 100);
  };

  const validateCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotalMinor, email: user?.email }),
      });
      const json = await res.json();
      if (res.ok) {
        setCouponResult({ discountMinor: json.data.discountMinor, message: json.data.message });
        toast.success(json.data.message);
      } else {
        toast.error(json.error);
        setCouponResult(null);
      }
    } catch {
      toast.error("Could not validate coupon.");
    } finally {
      setCouponLoading(false);
    }
  };

  const finalTotal = Math.max(0, subtotalMinor - (couponResult?.discountMinor ?? 0));

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          icon={<ShoppingBag className="w-12 h-12" />}
          title="Your shopping bag is empty"
          description="Explore our latest seasonal arrivals and add your favourite pieces."
          actionLabel="Continue Shopping"
          actionHref="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <h1 className="font-serif text-3xl sm:text-4xl font-medium mb-10">Shopping Bag</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => {
            const unitMinor =
              item.variantPriceMinor && item.variantPriceMinor > 0
                ? item.variantPriceMinor
                : getEffectivePriceMinor(item.priceMinor, item.discountPriceMinor);

            return (
              <div key={item.variantId} className="flex gap-5 pb-6 border-b border-stone-200">
                <Link href={`/product/${item.slug}`} className="relative w-24 h-32 bg-stone-200 shrink-0 overflow-hidden">
                  {item.image && (
                    <Image src={item.image} alt={item.name} fill className="object-cover" sizes="96px" />
                  )}
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link href={`/product/${item.slug}`} className="text-sm font-medium text-stone-900 hover:underline">
                        {item.name}
                      </Link>
                      <p className="text-xs text-stone-500 mt-1">{item.color} · Size {item.size}</p>
                    </div>
                    <button type="button" onClick={() => handleRemove(item.variantId)} className="text-stone-400 hover:text-red-600 transition-colors cursor-pointer p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="inline-flex items-center border border-stone-300 bg-white">
                      <button type="button" onClick={() => handleQty(item.variantId, item.quantity - 1)} className="px-3 py-2 text-stone-700 hover:bg-stone-100 cursor-pointer">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-4 text-sm font-medium">{item.quantity}</span>
                      <button type="button" onClick={() => handleQty(item.variantId, item.quantity + 1)} disabled={item.quantity >= item.stock} className="px-3 py-2 text-stone-700 hover:bg-stone-100 disabled:opacity-30 cursor-pointer">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-stone-900">{formatPrice(unitMinor * item.quantity)}</span>
                      {item.quantity > 1 && (
                        <p className="text-[11px] text-stone-400">{formatPrice(unitMinor)} each</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-stone-200 p-6 space-y-5 sticky top-24">
            <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-stone-900">Order Summary</h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-stone-700">
                <span>Subtotal</span>
                <span>{formatPrice(subtotalMinor)}</span>
              </div>
              {couponResult && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({couponCode.toUpperCase()})</span>
                  <span>-{formatPrice(couponResult.discountMinor)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-500 text-xs">
                <span>Delivery</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="flex justify-between font-semibold text-stone-900 pt-3 border-t border-stone-200">
                <span>Estimated Total</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>
            </div>

            {/* Coupon */}
            <div>
              <label className="text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-2 block">
                Coupon Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME10"
                  className="flex-1 border border-stone-300 bg-white px-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-stone-900"
                />
                <button
                  type="button"
                  onClick={validateCoupon}
                  disabled={couponLoading}
                  className="px-3 py-2 bg-stone-900 text-white text-xs font-medium hover:bg-stone-800 disabled:opacity-50 cursor-pointer"
                >
                  <Tag className="w-3.5 h-3.5" />
                </button>
              </div>
              {couponResult && (
                <p className="mt-1.5 text-xs text-emerald-700">{couponResult.message}</p>
              )}
            </div>

            <Link href="/checkout">
              <Button className="w-full" size="lg">
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <Link href="/shop" className="block text-center text-xs text-stone-500 hover:text-stone-900 hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
