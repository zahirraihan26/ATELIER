"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ShoppingBag, Tag, ArrowRight, Truck } from "lucide-react";
import Image from "next/image";
import { useCartStore } from "@/store/cart.store";
import { useAuth } from "@/components/providers/AppProviders";
import { formatPrice, getEffectivePriceMinor } from "@/lib/money";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

const checkoutFormSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(8, "Valid phone number required"),
  email: z.string().email("Valid email required"),
  district: z.string().min(2, "District is required"),
  city: z.string().min(2, "City is required"),
  area: z.string().min(2, "Area is required"),
  detailedAddress: z.string().min(5, "Detailed address is required"),
  postalCode: z.string().optional(),
  deliveryInstructions: z.string().optional(),
  deliveryMethod: z.enum(["INSIDE_DHAKA", "OUTSIDE_DHAKA"]),
  paymentMethod: z.enum(["COD", "STRIPE", "SSLCOMMERZ"]),
});

type CheckoutForm = z.infer<typeof checkoutFormSchema>;

const DHAKA_CHARGE = 70;
const OUTSIDE_CHARGE = 130;
const FREE_THRESHOLD = 3500;

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, clearCart, getSubtotalMinor } = useCartStore();
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponLoading, setCouponLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      email: user?.email || "",
      fullName: user?.name || "",
      phone: user?.phone || "",
      deliveryMethod: "INSIDE_DHAKA",
      paymentMethod: "COD",
    },
  });

  useEffect(() => {
    if (user) {
      setValue("email", user.email);
      setValue("fullName", user.name);
      if (user.phone) setValue("phone", user.phone);
    }
  }, [user, setValue]);

  const deliveryMethod = watch("deliveryMethod");
  const paymentMethod = watch("paymentMethod");
  const subtotalMinor = getSubtotalMinor();

  const deliveryMinor = (() => {
    if (subtotalMinor - couponDiscount >= FREE_THRESHOLD * 100) return 0;
    return (deliveryMethod === "INSIDE_DHAKA" ? DHAKA_CHARGE : OUTSIDE_CHARGE) * 100;
  })();

  const totalMinor = Math.max(0, subtotalMinor - couponDiscount) + deliveryMinor;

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
        setCouponDiscount(json.data.discountMinor);
        toast.success(json.data.message);
      } else {
        toast.error(json.error);
        setCouponDiscount(0);
      }
    } catch { toast.error("Could not validate coupon."); }
    finally { setCouponLoading(false); }
  };

  const onSubmit = async (data: CheckoutForm) => {
    if (items.length === 0) { toast.error("Your cart is empty."); return; }
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          couponCode: couponCode || undefined,
          items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error || "Checkout failed."); return; }

      const { redirectUrl, orderNumber, paymentMethod: pm } = json.data;

      if (pm === "COD") {
        clearCart();
        router.push(`/checkout/success?order=${orderNumber}&provider=cod`);
      } else if (redirectUrl) {
        window.location.href = redirectUrl;
      }
    } catch { toast.error("Network error. Please try again."); }
    finally { setSubmitting(false); }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={<ShoppingBag className="w-12 h-12" />}
          title="Your bag is empty"
          description="Add some garments before proceeding to checkout."
          actionLabel="Shop Now"
          actionHref="/shop"
        />
      </div>
    );
  }

  const InputField = ({ name, label, type = "text", placeholder, required = false }: { name: keyof CheckoutForm; label: string; type?: string; placeholder?: string; required?: boolean }) => (
    <div>
      <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-1.5">{label}{required && " *"}</label>
      <input
        type={type}
        {...register(name)}
        placeholder={placeholder}
        className="w-full border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors"
      />
      {errors[name] && <p className="mt-1 text-xs text-red-600">{String(errors[name]?.message)}</p>}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <h1 className="font-serif text-3xl font-medium mb-10">Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left — Form */}
          <div className="lg:col-span-2 space-y-10">
            {/* Contact Information */}
            <div>
              <h2 className="text-xs uppercase tracking-[0.16em] font-semibold mb-5 pb-3 border-b border-stone-200">
                Contact Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField name="fullName" label="Full Name" placeholder="Amina Rahman" required />
                <InputField name="phone" label="Phone Number" type="tel" placeholder="+880 17XX-XXXXXX" required />
                <div className="sm:col-span-2">
                  <InputField name="email" label="Email Address" type="email" placeholder="you@example.com" required />
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <h2 className="text-xs uppercase tracking-[0.16em] font-semibold mb-5 pb-3 border-b border-stone-200">
                Delivery Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField name="district" label="District" placeholder="Dhaka" required />
                <InputField name="city" label="City/Thana" placeholder="Gulshan" required />
                <InputField name="area" label="Area/Locality" placeholder="Gulshan 2" required />
                <InputField name="postalCode" label="Postal Code" placeholder="1212" />
                <div className="sm:col-span-2">
                  <InputField name="detailedAddress" label="Detailed Address" placeholder="House 42, Road 11, Gulshan 2" required />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-1.5">Delivery Instructions</label>
                  <textarea {...register("deliveryInstructions")} rows={2} placeholder="Leave at reception / Call before delivery..." className="w-full border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900 resize-none" />
                </div>
              </div>
            </div>

            {/* Delivery Method */}
            <div>
              <h2 className="text-xs uppercase tracking-[0.16em] font-semibold mb-5 pb-3 border-b border-stone-200">
                Delivery Method
              </h2>
              <div className="space-y-3">
                {[
                  { value: "INSIDE_DHAKA", label: "Inside Dhaka", detail: `৳${DHAKA_CHARGE} · 1–2 business days` },
                  { value: "OUTSIDE_DHAKA", label: "Outside Dhaka", detail: `৳${OUTSIDE_CHARGE} · 2–4 business days` },
                ].map(({ value, label, detail }) => (
                  <label key={value} className={`flex items-center gap-4 p-4 border cursor-pointer transition-colors ${deliveryMethod === value ? "border-stone-900 bg-stone-50" : "border-stone-200 hover:border-stone-400"}`}>
                    <input type="radio" value={value} {...register("deliveryMethod")} className="accent-stone-900" />
                    <div className="flex-1">
                      <span className="text-sm font-medium text-stone-900">{label}</span>
                      <span className="text-xs text-stone-500 ml-3">{detail}</span>
                    </div>
                    <Truck className="w-4 h-4 text-stone-500" />
                  </label>
                ))}
              </div>
              {subtotalMinor - couponDiscount >= FREE_THRESHOLD * 100 && (
                <p className="mt-2 text-xs text-emerald-700 font-medium">🎉 You qualify for free delivery!</p>
              )}
            </div>

            {/* Payment Method */}
            <div>
              <h2 className="text-xs uppercase tracking-[0.16em] font-semibold mb-5 pb-3 border-b border-stone-200">
                Payment Method
              </h2>
              <div className="space-y-3">
                {[
                  { value: "COD", label: "Cash on Delivery", detail: "Pay when your order arrives" },
                  { value: "STRIPE", label: "Credit / Debit Card (Stripe)", detail: "Secure international card payment" },
                  { value: "SSLCOMMERZ", label: "SSLCOMMERZ", detail: "bKash, Nagad, Rocket, Card & more" },
                ].map(({ value, label, detail }) => (
                  <label key={value} className={`flex items-center gap-4 p-4 border cursor-pointer transition-colors ${paymentMethod === value ? "border-stone-900 bg-stone-50" : "border-stone-200 hover:border-stone-400"}`}>
                    <input type="radio" value={value} {...register("paymentMethod")} className="accent-stone-900" />
                    <div>
                      <span className="text-sm font-medium text-stone-900">{label}</span>
                      <p className="text-xs text-stone-500 mt-0.5">{detail}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right — Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-stone-200 p-6 space-y-5 sticky top-24">
              <h2 className="text-xs uppercase tracking-[0.16em] font-semibold">Order Summary</h2>

              {/* Items */}
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {items.map((item) => {
                  const unit = item.variantPriceMinor && item.variantPriceMinor > 0
                    ? item.variantPriceMinor
                    : getEffectivePriceMinor(item.priceMinor, item.discountPriceMinor);
                  return (
                    <div key={item.variantId} className="flex gap-3">
                      <div className="relative w-12 h-14 bg-stone-200 shrink-0 overflow-hidden">
                        {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" sizes="48px" />}
                      </div>
                      <div className="flex-1 text-xs">
                        <p className="font-medium text-stone-900 line-clamp-1">{item.name}</p>
                        <p className="text-stone-500">{item.color} · {item.size} · ×{item.quantity}</p>
                        <p className="font-semibold text-stone-900 mt-0.5">{formatPrice(unit * item.quantity)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Coupon */}
              <div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon code"
                    className="flex-1 border border-stone-300 bg-white px-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-stone-900"
                  />
                  <button type="button" onClick={validateCoupon} disabled={couponLoading} className="px-3 py-2 bg-stone-900 text-white text-xs font-medium hover:bg-stone-800 disabled:opacity-50 cursor-pointer flex items-center gap-1.5">
                    <Tag className="w-3 h-3" />Apply
                  </button>
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-2 text-sm border-t border-stone-200 pt-4">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span><span>{formatPrice(subtotalMinor)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span><span>-{formatPrice(couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-stone-600">
                  <span>Delivery</span>
                  <span>{deliveryMinor === 0 ? "FREE" : formatPrice(deliveryMinor)}</span>
                </div>
                <div className="flex justify-between font-semibold text-stone-900 text-base pt-2 border-t border-stone-200">
                  <span>Total</span><span>{formatPrice(totalMinor)}</span>
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting ? "Processing..." : paymentMethod === "COD" ? "Place Order" : "Pay Now"}
                <ArrowRight className="w-4 h-4" />
              </Button>

              <p className="text-[11px] text-stone-400 text-center">
                By placing your order you agree to our terms of service and privacy policy.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
