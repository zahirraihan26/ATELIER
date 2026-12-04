"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/store/cart.store";

function SuccessContent() {
  const sp = useSearchParams();
  const orderNumber = sp.get("order") || "";
  const provider = sp.get("provider") || "cod";
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-stone-900" />
          </div>
        </div>

        <div>
          <h1 className="font-serif text-3xl font-medium text-stone-950">Order Confirmed</h1>
          <p className="mt-2 text-stone-500">Thank you for shopping with ATELIER.</p>
        </div>

        {orderNumber && (
          <div className="bg-stone-50 border border-stone-200 p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-stone-500 mb-1">Order Number</p>
            <p className="font-mono text-lg font-semibold text-stone-900">{orderNumber}</p>
            {provider === "cod" && (
              <p className="text-xs text-stone-500 mt-2">Payment: Cash on Delivery</p>
            )}
            {(provider === "stripe" || provider === "sslcommerz") && (
              <p className="text-xs text-emerald-700 font-medium mt-2">✓ Payment confirmed</p>
            )}
          </div>
        )}

        <p className="text-sm text-stone-600">
          We will send order updates to your email address. Use your order number to track delivery status.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {orderNumber && (
            <Link href={`/my-orders`}>
              <Button variant="outline">View My Orders</Button>
            </Link>
          )}
          <Link href="/shop">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
