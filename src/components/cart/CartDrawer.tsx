"use client";

import Link from "next/link";
import Image from "next/image";
import { X, Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cart.store";
import { useAuth } from "@/components/providers/AppProviders";
import { formatPrice, getEffectivePriceMinor } from "@/lib/money";
import { Button } from "@/components/ui/Button";

export function CartDrawer() {
  const { user } = useAuth();
  const {
    items,
    isDrawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    syncWithServer,
    getSubtotalMinor,
  } = useCartStore();

  if (!isDrawerOpen) return null;

  const subtotalMinor = getSubtotalMinor();

  const handleQty = (variantId: string, nextQty: number) => {
    updateQuantity(variantId, nextQty);
    if (user) {
      setTimeout(() => syncWithServer(true), 100);
    }
  };

  const handleRemove = (variantId: string) => {
    removeItem(variantId);
    if (user) {
      setTimeout(() => syncWithServer(true), 100);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-stone-50 h-full flex flex-col shadow-xl border-l border-stone-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-white">
          <h2 className="text-sm uppercase tracking-[0.16em] font-semibold text-stone-900">
            Shopping Bag ({items.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-stone-300 mb-3 stroke-[1.25]" />
              <p className="text-sm font-medium text-stone-900">
                Your shopping bag is empty
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Explore our latest seasonal arrivals.
              </p>
              <Link
                href="/shop"
                onClick={() => setDrawerOpen(false)}
                className="mt-5"
              >
                <Button size="sm">Continue Shopping</Button>
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const unitMinor =
                item.variantPriceMinor && item.variantPriceMinor > 0
                  ? item.variantPriceMinor
                  : getEffectivePriceMinor(
                      item.priceMinor,
                      item.discountPriceMinor
                    );

              return (
                <div
                  key={item.variantId}
                  className="flex gap-4 pb-5 border-b border-stone-200"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="relative w-20 h-24 bg-stone-200 shrink-0 overflow-hidden"
                  >
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    )}
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="text-sm font-medium text-stone-900 line-clamp-1 hover:underline"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemove(item.variantId)}
                          className="text-stone-400 hover:text-red-700 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {item.color} · Size {item.size}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-stone-300 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            handleQty(item.variantId, item.quantity - 1)
                          }
                          className="p-1.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleQty(item.variantId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          className="p-1.5 text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-medium text-stone-900">
                        {formatPrice(unitMinor * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-stone-200 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">Subtotal</span>
              <span className="font-semibold text-stone-900">
                {formatPrice(subtotalMinor)}
              </span>
            </div>
            <p className="text-xs text-stone-500">
              Delivery & coupon discounts calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={() => setDrawerOpen(false)}>
                <Button variant="outline" className="w-full">
                  View Bag
                </Button>
              </Link>
              <Link href="/checkout" onClick={() => setDrawerOpen(false)}>
                <Button className="w-full">Checkout</Button>
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
