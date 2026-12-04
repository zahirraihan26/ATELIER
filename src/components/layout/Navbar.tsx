"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  LayoutDashboard,
  Home,
  Store,
} from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { useCartStore } from "@/store/cart.store";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, wishlistIds } = useAuth();
  const items = useCartStore((s) => s.items);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const cartCount = mounted
    ? items.reduce((sum, i) => sum + i.quantity, 0)
    : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const navLinks = [
    { href: "/shop", label: "Shop All" },
    { href: "/shop/men", label: "Men" },
    { href: "/shop/women", label: "Women" },
    { href: "/shop/kids", label: "Kids" },
    { href: "/track-order", label: "Track Order" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-stone-50/95 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 -ml-2 text-stone-900"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Logo */}
          <Link
            href="/"
            className="font-serif text-xl sm:text-2xl tracking-[0.22em] font-semibold text-stone-950 uppercase"
          >
            ATELIER
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs uppercase tracking-[0.14em] transition-colors ${
                  pathname === link.href
                    ? "text-stone-950 font-semibold"
                    : "text-stone-600 hover:text-stone-950"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-stone-800 hover:text-stone-950 transition-colors cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-5 h-5 stroke-[1.5]" />
            </button>

            <Link
              href="/wishlist"
              className="relative p-2 text-stone-800 hover:text-stone-950 transition-colors hidden sm:inline-flex"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 stroke-[1.5]" />
              {mounted && wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-stone-900 text-white text-[10px] flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="p-2 text-stone-800 hover:text-stone-950 transition-colors hidden sm:inline-flex"
                title="Admin Dashboard"
              >
                <LayoutDashboard className="w-5 h-5 stroke-[1.5]" />
              </Link>
            )}

            <Link
              href={user ? "/profile" : "/login"}
              className="p-2 text-stone-800 hover:text-stone-950 transition-colors"
              aria-label="Account"
            >
              <User className="w-5 h-5 stroke-[1.5]" />
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative p-2 text-stone-800 hover:text-stone-950 transition-colors cursor-pointer"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-stone-900 text-white text-[10px] flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-stone-200 bg-white py-3 px-4">
            <form
              onSubmit={handleSearch}
              className="max-w-3xl mx-auto flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shirts, dresses, jamdani, oversized..."
                className="w-full text-sm bg-transparent focus:outline-none text-stone-900 placeholder:text-stone-400"
              />
              <button
                type="submit"
                className="text-xs uppercase tracking-wider font-medium px-4 py-1.5 bg-stone-900 text-white cursor-pointer"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-stone-50 h-full flex flex-col justify-between p-6 z-10">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-stone-200">
                <span className="font-serif text-lg tracking-[0.2em] font-semibold">
                  ATELIER
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm uppercase tracking-[0.14em] text-stone-800 py-1.5 border-b border-stone-100"
                  >
                    {link.label}
                  </Link>
                ))}
                {user?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm uppercase tracking-[0.14em] text-stone-950 font-semibold py-1.5"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </nav>
            </div>
            <div className="pt-6 border-t border-stone-200 text-xs text-stone-500 space-y-2">
              <Link
                href={user ? "/profile" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="block text-stone-900 font-medium uppercase tracking-wider"
              >
                {user ? `Signed in as ${user.name}` : "Sign In / Register"}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-stone-200 flex items-center justify-around h-14 px-2">
        <Link
          href="/"
          className="flex flex-col items-center gap-0.5 text-[10px] text-stone-700"
        >
          <Home className="w-4 h-4 stroke-[1.5]" />
          <span>Home</span>
        </Link>
        <Link
          href="/shop"
          className="flex flex-col items-center gap-0.5 text-[10px] text-stone-700"
        >
          <Store className="w-4 h-4 stroke-[1.5]" />
          <span>Shop</span>
        </Link>
        <Link
          href="/wishlist"
          className="flex flex-col items-center gap-0.5 text-[10px] text-stone-700"
        >
          <Heart className="w-4 h-4 stroke-[1.5]" />
          <span>Wishlist</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[10px] text-stone-700 relative"
        >
          <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
          <span>Cart ({cartCount})</span>
        </button>
        <Link
          href={user ? "/profile" : "/login"}
          className="flex flex-col items-center gap-0.5 text-[10px] text-stone-700"
        >
          <User className="w-4 h-4 stroke-[1.5]" />
          <span>Account</span>
        </Link>
      </nav>
    </>
  );
}
