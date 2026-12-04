"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getEffectivePriceMinor } from "@/lib/money";

export interface CartItemClient {
  productId: string;
  variantId: string;
  name: string;
  slug: string;
  image: string;
  size: string;
  color: string;
  priceMinor: number;
  discountPriceMinor?: number | null;
  variantPriceMinor?: number | null;
  stock: number;
  quantity: number;
}

interface CartState {
  items: CartItemClient[];
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  setItems: (items: CartItemClient[]) => void;
  addItem: (item: CartItemClient) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  syncWithServer: (isAuthenticated: boolean) => Promise<void>;
  mergeGuestCartOnLogin: () => Promise<void>;
  getSubtotalMinor: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,

      setDrawerOpen: (open) => set({ isDrawerOpen: open }),

      setItems: (items) => set({ items }),

      addItem: (incoming) => {
        const current = get().items;
        const idx = current.findIndex((i) => i.variantId === incoming.variantId);
        let next: CartItemClient[];
        if (idx >= 0) {
          next = current.map((i, index) =>
            index === idx
              ? {
                  ...i,
                  quantity: Math.min(i.stock, i.quantity + incoming.quantity),
                }
              : i
          );
        } else {
          next = [
            ...current,
            {
              ...incoming,
              quantity: Math.min(incoming.stock, incoming.quantity),
            },
          ];
        }
        set({ items: next, isDrawerOpen: true });
      },

      removeItem: (variantId) => {
        set({
          items: get().items.filter((i) => i.variantId !== variantId),
        });
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity < 1) {
          get().removeItem(variantId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.variantId === variantId
              ? { ...i, quantity: Math.min(i.stock, quantity) }
              : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      syncWithServer: async (isAuthenticated) => {
        if (!isAuthenticated) return;
        try {
          const payload = {
            mode: "replace",
            items: get().items.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              quantity: i.quantity,
            })),
          };
          const res = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            const json = await res.json();
            if (json.data?.items) {
              set({ items: json.data.items });
            }
          }
        } catch {
          // silent fail on background sync
        }
      },

      mergeGuestCartOnLogin: async () => {
        try {
          const guestItems = get().items;
          if (guestItems.length > 0) {
            const res = await fetch("/api/cart", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                mode: "merge",
                items: guestItems.map((i) => ({
                  productId: i.productId,
                  variantId: i.variantId,
                  quantity: i.quantity,
                })),
              }),
            });
            if (res.ok) {
              const json = await res.json();
              if (json.data?.items) set({ items: json.data.items });
            }
          } else {
            const res = await fetch("/api/cart");
            if (res.ok) {
              const json = await res.json();
              if (json.data?.items) set({ items: json.data.items });
            }
          }
        } catch {
          // silent
        }
      },

      getSubtotalMinor: () => {
        return get().items.reduce((sum, item) => {
          const unit =
            item.variantPriceMinor && item.variantPriceMinor > 0
              ? item.variantPriceMinor
              : getEffectivePriceMinor(
                  item.priceMinor,
                  item.discountPriceMinor
                );
          return sum + unit * item.quantity;
        }, 0);
      },

      getTotalItems: () => {
        return get().items.reduce((sum, i) => sum + i.quantity, 0);
      },
    }),
    {
      name: "atelier-cart-storage",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
