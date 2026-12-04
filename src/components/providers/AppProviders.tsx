"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { useCartStore } from "@/store/cart.store";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "CUSTOMER" | "ADMIN";
  emailVerified: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  wishlistIds: string[];
  refreshUser: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  wishlistIds: [],
  refreshUser: async () => {},
  refreshWishlist: async () => {},
  toggleWishlist: async () => false,
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const clearCart = useCartStore((s) => s.clearCart);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist");
      if (res.ok) {
        const json = await res.json();
        const ids = (json.data?.items || []).map((i: { _id: string }) => i._id);
        setWishlistIds(ids);
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const json = await res.json();
        const u = json.data?.user ?? null;
        setUser(u);
        if (u) {
          refreshWishlist();
        } else {
          setWishlistIds([]);
        }
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshWishlist]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const toggleWishlist = async (productId: string) => {
    if (!user) return false;
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      const json = await res.json();
      setWishlistIds(json.data?.productIds || []);
      return Boolean(json.data?.added);
    }
    return false;
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWishlistIds([]);
    clearCart();
    window.location.href = "/";
  };

  return (
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          user,
          loading,
          wishlistIds,
          refreshUser,
          refreshWishlist,
          toggleWishlist,
          logout,
        }}
      >
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}
