"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle, Clock, Package } from "lucide-react";
import { formatPrice } from "@/lib/money";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmationDialog } from "@/components/ui/ConfirmationDialog";

interface OrderDetail {
  _id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  deliveryMethod: string;
  subtotalMinor: number;
  discountMinor: number;
  deliveryChargeMinor: number;
  totalMinor: number;
  couponCode?: string;
  items: { productName: string; productSlug: string; productImage?: string; size: string; color: string; quantity: number; unitPriceMinor: number; totalPriceMinor: number }[];
  shippingAddress: { fullName: string; phone: string; email: string; district: string; city: string; area: string; detailedAddress: string; postalCode?: string; deliveryInstructions?: string };
  timeline: { status: string; note?: string; changedAt: string }[];
  createdAt: string;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, "success" | "warning" | "danger" | "outline" | "default"> = {
    PENDING: "warning", CONFIRMED: "success", PROCESSING: "success",
    SHIPPED: "success", DELIVERED: "success", CANCELLED: "danger",
    RETURN_REQUESTED: "warning", RETURNED: "outline",
  };
  return <Badge variant={map[status] || "default"}>{status.replace(/_/g, " ")}</Badge>;
}

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showCancel, setShowCancel] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${params.id}`)
      .then((r) => r.json())
      .then((json) => { if (json.data?.order) setOrder(json.data.order); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      const json = await res.json();
      if (res.ok) {
        setOrder(json.data.order);
        toast.success("Order cancelled successfully.");
        setShowCancel(false);
      } else {
        toast.error(json.error || "Could not cancel order.");
      }
    } catch { toast.error("Network error."); }
    finally { setCancelling(false); }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 space-y-4">
        <Skeleton className="h-8 w-64" />
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20" />)}
      </div>
    );
  }

  if (!order) {
    return <div className="max-w-3xl mx-auto px-4 py-14 text-center text-stone-500">Order not found.</div>;
  }

  const canCancel = ["PENDING", "CONFIRMED"].includes(order.orderStatus);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <button type="button" onClick={() => router.back()} className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-900 mb-8 cursor-pointer">
        <ArrowLeft className="w-4 h-4" />Back to Orders
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div>
          <h1 className="font-mono text-xl font-semibold text-stone-900">{order.orderNumber}</h1>
          <p className="text-xs text-stone-500 mt-1">Placed {new Date(order.createdAt).toLocaleDateString("en-GB", { dateStyle: "full" })}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.orderStatus} />
          {canCancel && (
            <Button variant="destructive" size="sm" onClick={() => setShowCancel(true)}>Cancel Order</Button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Items */}
        <div className="bg-white border border-stone-200 p-5">
          <h2 className="text-xs uppercase tracking-wider font-semibold text-stone-700 mb-4">Items Ordered</h2>
          <div className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-stone-900">{item.productName}</p>
                  <p className="text-xs text-stone-500">{item.color} · Size {item.size} · ×{item.quantity}</p>
                </div>
                <span className="font-semibold text-stone-900 shrink-0">{formatPrice(item.totalPriceMinor)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals & Payment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white border border-stone-200 p-5">
            <h2 className="text-xs uppercase tracking-wider font-semibold text-stone-700 mb-4">Payment</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-stone-600"><span>Method</span><span className="font-medium">{order.paymentMethod}</span></div>
              <div className="flex justify-between text-stone-600"><span>Status</span><span><StatusBadge status={order.paymentStatus} /></span></div>
              <div className="flex justify-between text-stone-600"><span>Subtotal</span><span>{formatPrice(order.subtotalMinor)}</span></div>
              {order.discountMinor > 0 && <div className="flex justify-between text-emerald-700"><span>Discount{order.couponCode && ` (${order.couponCode})`}</span><span>-{formatPrice(order.discountMinor)}</span></div>}
              <div className="flex justify-between text-stone-600"><span>Delivery</span><span>{order.deliveryChargeMinor === 0 ? "FREE" : formatPrice(order.deliveryChargeMinor)}</span></div>
              <div className="flex justify-between font-semibold text-stone-900 pt-2 border-t border-stone-200"><span>Total</span><span>{formatPrice(order.totalMinor)}</span></div>
            </div>
          </div>

          <div className="bg-white border border-stone-200 p-5">
            <h2 className="text-xs uppercase tracking-wider font-semibold text-stone-700 mb-4">Shipping Address</h2>
            <div className="text-sm text-stone-700 space-y-1">
              <p className="font-medium text-stone-900">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.phone}</p>
              <p>{order.shippingAddress.detailedAddress}</p>
              <p>{order.shippingAddress.area}, {order.shippingAddress.city}</p>
              <p>{order.shippingAddress.district}{order.shippingAddress.postalCode && ` - ${order.shippingAddress.postalCode}`}</p>
              {order.shippingAddress.deliveryInstructions && (
                <p className="text-xs text-stone-500 italic mt-1">{order.shippingAddress.deliveryInstructions}</p>
              )}
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white border border-stone-200 p-5">
          <h2 className="text-xs uppercase tracking-wider font-semibold text-stone-700 mb-4">Order Timeline</h2>
          <div className="space-y-4">
            {order.timeline.map((entry, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-stone-900 flex items-center justify-center shrink-0">
                    {i === 0 ? <Clock className="w-3.5 h-3.5 text-white" /> : <CheckCircle className="w-3.5 h-3.5 text-white" />}
                  </div>
                  {i < order.timeline.length - 1 && <div className="w-px flex-1 bg-stone-200 mt-1" />}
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
            {!["DELIVERED", "CANCELLED", "RETURNED"].includes(order.orderStatus) && (
              <div className="flex gap-4 opacity-30">
                <div className="w-7 h-7 rounded-full border-2 border-stone-300 flex items-center justify-center shrink-0">
                  <Package className="w-3.5 h-3.5 text-stone-400" />
                </div>
                <p className="text-sm text-stone-400 py-1">Delivery in progress...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmationDialog
        open={showCancel}
        title="Cancel this order?"
        description={`Are you sure you want to cancel order ${order.orderNumber}? This action cannot be undone.`}
        confirmLabel="Yes, Cancel Order"
        destructive
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setShowCancel(false)}
      />
    </div>
  );
}
