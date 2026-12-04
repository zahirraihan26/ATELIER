"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(json.data?.message || "Subscribed successfully!");
        setEmail("");
      } else {
        toast.error(json.error || "Could not subscribe.");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-stone-950 text-stone-300 pt-16 pb-24 lg:pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-stone-800">
          {/* Brand */}
          <div className="space-y-4">
            <span className="font-serif text-2xl tracking-[0.22em] text-white uppercase block">
              ATELIER
            </span>
            <p className="text-sm text-stone-400 leading-relaxed">
              Modern minimalist apparel crafted from fine natural fibers.
              Designed for enduring style across Dhaka and beyond.
            </p>
          </div>

          {/* Collections */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.16em] text-white font-semibold mb-4">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  All Apparel
                </Link>
              </li>
              <li>
                <Link href="/shop/men" className="hover:text-white transition-colors">
                  Menswear
                </Link>
              </li>
              <li>
                <Link href="/shop/women" className="hover:text-white transition-colors">
                  Womenswear
                </Link>
              </li>
              <li>
                <Link href="/shop/kids" className="hover:text-white transition-colors">
                  Kids Collection
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.16em] text-white font-semibold mb-4">
              Client Care
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/track-order" className="hover:text-white transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/my-orders" className="hover:text-white transition-colors">
                  Order History
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.16em] text-white font-semibold mb-4">
              The Journal
            </h4>
            <p className="text-sm text-stone-400 mb-4">
              Receive private access to seasonal edits and restock alerts.
            </p>
            <form onSubmit={handleSubscribe} className="flex">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full bg-stone-900 border border-stone-700 px-3 py-2 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-stone-400"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-white text-stone-950 px-4 py-2 text-xs uppercase tracking-wider font-semibold hover:bg-stone-200 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
              >
                {submitting ? "..." : "Join"}
              </button>
            </form>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} ATELIER Fashion House. All rights reserved.</p>
          <p>Cash on Delivery · Stripe · SSLCOMMERZ Supported</p>
        </div>
      </div>
    </footer>
  );
}
