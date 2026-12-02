'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { TrendingUp, ShoppingBag, Users, Package, AlertCircle } from 'lucide-react'
import { formatPrice } from '@/lib/money'

interface OverviewData {
  stats: {
    totalRevenueMinor: number
    totalOrders: number
    pendingOrders: number
    completedOrders: number
    totalProducts: number
    totalCustomers: number
    lowStockCount: number
  }
  lowStockVariants: Array<{
    _id: string
    size: string
    color: string
    stock: number
    variantSku: string
    productId?: { _id: string; name: string; slug: string; sku: string }
  }>
  recentOrders: Array<{
    _id: string
    orderNumber: string
    orderStatus: string
    paymentStatus: string
    totalMinor: number
    createdAt: string
    shippingAddress?: { fullName?: string; email?: string }
  }>
  topProducts: Array<{
    _id: string
    name: string
    slug: string
    soldCount: number
    priceMinor: number
    discountPriceMinor?: number | null
  }>
  dailySales: Array<{ _id: string; orders: number; revenueMinor: number }>
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-indigo-100 text-indigo-800',
  SHIPPED: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  RETURN_REQUESTED: 'bg-orange-100 text-orange-800',
  RETURNED: 'bg-gray-100 text-gray-800',
}

export default function AdminDashboard() {
  const [data, setData] = useState<OverviewData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/overview', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setData(d.data)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-stone-200 rounded w-48" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 bg-stone-200 rounded-xl" />
            ))}
          </div>
          <div className="h-64 bg-stone-200 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!data) {
    return <div className="p-8 text-stone-500">Failed to load overview data.</div>
  }

  const maxRevenue =
    data.dailySales.length > 0
      ? Math.max(...data.dailySales.map((d) => d.revenueMinor), 1)
      : 1

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-stone-500 text-sm mt-1">Welcome back. Here&apos;s what&apos;s happening across your store.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-stone-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-stone-500 uppercase tracking-wider">Total Revenue</span>
            <TrendingUp className="w-4 h-4 text-green-600" />
          </div>
          <div className="text-2xl font-bold text-stone-900">{formatPrice(data.stats.totalRevenueMinor)}</div>
          <div className="text-xs text-stone-500 mt-1">Excluding cancelled orders</div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-stone-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-stone-500 uppercase tracking-wider">Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-stone-900">{data.stats.totalOrders}</div>
          <div className="text-xs text-stone-500 mt-1">
            {data.stats.pendingOrders} pending · {data.stats.completedOrders} delivered
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-stone-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-stone-500 uppercase tracking-wider">Customers</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-stone-900">{data.stats.totalCustomers}</div>
          <div className="text-xs text-stone-500 mt-1">Registered accounts</div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-stone-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-stone-500 uppercase tracking-wider">Products</span>
            <Package className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-bold text-stone-900">{data.stats.totalProducts}</div>
          <div className="text-xs text-stone-500 mt-1">Low stock variants: {data.stats.lowStockCount}</div>
        </div>
      </div>

      {/* Sales Chart */}
      {data.dailySales.length > 0 && (
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <h2 className="text-sm font-semibold text-stone-700 mb-4">Revenue — Last 30 Days</h2>
          <div className="flex items-end gap-1.5 h-36">
            {data.dailySales.map((day) => (
              <div
                key={day._id}
                title={`${day._id}: ${formatPrice(day.revenueMinor)} (${day.orders} orders)`}
                className="flex-1 bg-stone-900 hover:bg-stone-700 rounded-t transition-colors cursor-pointer"
                style={{ height: `${Math.max(6, (day.revenueMinor / maxRevenue) * 100)}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-stone-400 mt-2">
            <span>{data.dailySales[0]?._id}</span>
            <span>{data.dailySales[data.dailySales.length - 1]?._id}</span>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-stone-700">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs text-stone-500 hover:text-stone-900 underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {data.recentOrders.length === 0 && (
              <p className="text-sm text-stone-400 text-center py-4">No orders yet.</p>
            )}
            {data.recentOrders.map((order) => (
              <Link
                key={order._id}
                href={`/admin/orders/${order._id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-stone-50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-stone-900">#{order.orderNumber}</div>
                  <div className="text-xs text-stone-500 truncate">
                    {order.shippingAddress?.fullName} — {order.shippingAddress?.email}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      statusColors[order.orderStatus] || 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                  <span className="text-sm font-semibold text-stone-900">
                    {formatPrice(order.totalMinor)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-stone-700">Top Selling Products</h2>
            <Link href="/admin/products" className="text-xs text-stone-500 hover:text-stone-900 underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {data.topProducts.length === 0 && (
              <p className="text-sm text-stone-400 text-center py-4">No sales data yet.</p>
            )}
            {data.topProducts.map((product, i) => (
              <div key={product._id} className="flex items-center gap-3 p-2">
                <span className="text-xs font-bold text-stone-400 w-5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-stone-900 truncate">{product.name}</div>
                  <div className="text-xs text-stone-500">{product.soldCount} sold</div>
                </div>
                <span className="text-sm font-semibold text-stone-900">
                  {formatPrice(product.discountPriceMinor ?? product.priceMinor)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {data.stats.lowStockCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-800">
                {data.stats.lowStockCount} product variant{data.stats.lowStockCount !== 1 ? 's are' : ' is'} running low on stock.
              </p>
            </div>
            <Link href="/admin/inventory?lowStock=true" className="text-xs font-medium text-yellow-800 underline shrink-0">
              Manage Inventory
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {data.lowStockVariants.slice(0, 6).map((v) => (
              <div key={v._id} className="bg-white/70 rounded-lg px-3 py-2 text-xs flex justify-between items-center">
                <span className="truncate font-medium text-stone-800">
                  {v.productId?.name || 'Product'} ({v.color} / {v.size})
                </span>
                <span className="text-red-600 font-bold ml-2">{v.stock} left</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
