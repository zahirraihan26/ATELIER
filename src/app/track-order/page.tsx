"use client";

import React, { useState } from "react";
import { PackageSearch, CheckCircle, Clock, Truck, Package } from "lucide-react";
import { formatPrice } from "@/lib/money";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const STATUS_STEPS = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

function OrderTimeline({ timeline }: { timeline: { status: string; note?: string; changedAt: string }[] }) {
  return (
    <div className="mt-6 space-y-4">
      {timeline.map((entry, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-stone-900 flex items-center justify-center shrink-0">
              <CheckCircle className="w-4 h-4 text-white" />
            </div>
            {i < timeline.length - 1 && <div className="w-px flex-1 bg-stone-300 mt-1" />}
          </div>
          <div className="pb-4">
            <p className="text-sm font-medium text-stone-900">{entry.status.replace(/_/g, " ")}</p>
            {entry.note && <p className="text-xs text-stone-500 mt-0.5">{entry.note}</p>}
            <p className="text-xs text-stone-400 mt-0.5">
              {new Date(entry.changedAt).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, "success" | "warning" | "danger" | "outline" | "default"> = {
    PENDING: "warning", CONFIRMED: "success", PROCESSING: "success",
    SHIPPED: "success", DELIVERED: "success", CANCELLED: "danger",
    RETURN_REQUESTED: "warning", RETURNED: "outline",
  };
  return <Badge variant={map[status] || "default"}>{status.replace(/_/g, " ")}</Badge>;
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<null | {
    orderNumber: string;
    orderStatus: string;
    paymentStatus: string;
    paymentMethod: string;
    deliveryMethod: string;
    subtotalMinor: number;
    discountMinor: number;
    deliveryChargeMinor: number;
    totalMinor: number;
    items: { productName: string; size: string; color: string; quantity: number; unitPriceMinor: number }[];
    timeline: { status: string; note?: string; changedAt: string }[];
    createdAt: string;
  }>(null);
  const [error, setError] = useState("");

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOrder = orderNumber.trim().replace(/^#/, "");
    const cleanContact = contact.trim();
    if (!cleanOrder || !cleanContact) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`/api/orders/track?orderNumber=${encodeURIComponent(cleanOrder)}&contact=${encodeURIComponent(cleanContact)}`);
      const json = await res.json();
      if (res.ok) {
        setResult(json.data.order);
      } else {
        setError(json.error || "Order not found.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const currentStep = result ? STATUS_STEPS.indexOf(result.orderStatus) : -1;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
      <div className="text-center mb-10">
        <PackageSearch className="w-10 h-10 text-stone-700 mx-auto mb-3 stroke-[1.5]" />
        <h1 className="font-serif text-3xl font-medium">Track Your Order</h1>
        <p className="mt-2 text-sm text-stone-500">Enter your order number and email or phone to track delivery status.</p>
      </div>

      <form onSubmit={handleTrack} className="space-y-4 mb-10">
        <div>
          <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-1.5">Order Number</label>
          <input
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.trim().toUpperCase())}
            placeholder="e.g. ORD-261126-XF7K2"
            className="w-full border border-stone-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-stone-900 font-mono"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-[0.14em] font-medium text-stone-700 mb-1.5">Email or Phone</label>
          <input
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="your@email.com or +8801700000000"
            className="w-full border border-stone-300 bg-white px-4 py-3 text-sm focus:outline-none focus:border-stone-900"
          />
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? "Tracking..." : "Track Order"}
        </Button>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
      )}

      {result && (
        <div className="bg-white border border-stone-200 p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
            <div>
              <p className="text-xs text-stone-500">Order Number</p>
              <p className="font-mono font-semibold text-stone-900">{result.orderNumber}</p>
            </div>
            <StatusBadge status={result.orderStatus} />
          </div>

          {/* Progress Bar */}
          {!["CANCELLED", "RETURN_REQUESTED", "RETURNED"].includes(result.orderStatus) && (
            <div>
              <div className="flex justify-between mb-2">
                {STATUS_STEPS.map((step, i) => (
                  <div key={step} className="flex flex-col items-center gap-1 flex-1">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${i <= currentStep ? "bg-stone-900" : "bg-stone-200"}`}>
                      {i <= currentStep ? (
                        <CheckCircle className="w-3.5 h-3.5 text-white" />
                      ) : i === currentStep + 1 ? (
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                      ) : (
                        <Package className="w-3.5 h-3.5 text-stone-300" />
                      )}
                    </div>
                    <span className={`text-[9px] uppercase tracking-wider text-center ${i <= currentStep ? "text-stone-900 font-medium" : "text-stone-400"}`}>
                      {step.replace(/_/g, " ")}
                    </span>
                  </div>
                ))}
              </div>
              <div className="relative h-1 bg-stone-200 rounded-full mt-1">
                <div
                  className="absolute left-0 top-0 h-1 bg-stone-900 rounded-full transition-all"
                  style={{ width: `${Math.max(0, (currentStep / (STATUS_STEPS.length - 1)) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Order Items */}
          <div>
            <h3 className="text-xs uppercase tracking-wider font-semibold text-stone-700 mb-3">Items</h3>
            <div className="space-y-2">
              {result.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-stone-700">{item.productName} · {item.color} / {item.size} ×{item.quantity}</span>
                  <span className="font-medium text-stone-900">{formatPrice(item.unitPriceMinor * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Order Totals */}
          <div className="text-sm space-y-1.5 border-t border-stone-200 pt-4">
            <div className="flex justify-between text-stone-600"><span>Subtotal</span><span>{formatPrice(result.subtotalMinor)}</span></div>
            {result.discountMinor > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>-{formatPrice(result.discountMinor)}</span></div>}
            <div className="flex justify-between text-stone-600"><span>Delivery</span><span>{result.deliveryChargeMinor === 0 ? "FREE" : formatPrice(result.deliveryChargeMinor)}</span></div>
            <div className="flex justify-between font-semibold text-stone-900 pt-2 border-t border-stone-200"><span>Total Paid</span><span>{formatPrice(result.totalMinor)}</span></div>
          </div>

          {/* Timeline */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Truck className="w-4 h-4 text-stone-700" />
              <h3 className="text-xs uppercase tracking-wider font-semibold text-stone-700">Status Timeline</h3>
            </div>
            <OrderTimeline timeline={result.timeline} />
          </div>
        </div>
      )}
    </div>
  );
}
