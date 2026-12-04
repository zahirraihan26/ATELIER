"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ChevronRight } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { formatPrice } from "@/lib/money";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

interface Order {
  _id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  totalMinor: number;
  items: { productName: string }[];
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

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user && !authLoading) { setLoading(false); return; }
    if (!user) return;
    fetch("/api/orders")
      .then((r) => r.json())
      .then((json) => { if (json.data?.orders) setOrders(json.data.orders); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  if (loading || authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-14 space-y-4">
        <Skeleton className="h-8 w-48 mb-8" />
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={<Package className="w-12 h-12" />}
          title="Sign in to view your orders"
          description="Track all your ATELIER orders in one place."
          actionLabel="Sign In"
          actionHref="/login"
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <h1 className="font-serif text-3xl font-medium mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="w-12 h-12" />}
          title="No orders yet"
          description="When you place an order, it will appear here for easy tracking."
          actionLabel="Start Shopping"
          actionHref="/shop"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              href={`/my-orders/${order._id}`}
              className="block bg-white border border-stone-200 p-5 hover:border-stone-400 transition-colors group"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <span className="font-mono text-sm font-semibold text-stone-900">{order.orderNumber}</span>
                    <StatusBadge status={order.orderStatus} />
                  </div>
                  <p className="text-xs text-stone-500">
                    {new Date(order.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                    {" · "}{order.items.length} item{order.items.length > 1 ? "s" : ""}
                    {" · "}{order.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-stone-900">{formatPrice(order.totalMinor)}</span>
                  <ChevronRight className="w-4 h-4 text-stone-400 group-hover:text-stone-700 transition-colors" />
                </div>
              </div>
              <p className="text-xs text-stone-500 mt-2 line-clamp-1">
                {order.items.map((i) => i.productName).join(", ")}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
