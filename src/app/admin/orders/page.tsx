'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Search, Eye } from 'lucide-react'
import { formatPrice } from '@/lib/money'

interface Order {
  _id: string
  orderNumber: string
  orderStatus: string
  paymentMethod: string
  paymentStatus: string
  totalMinor: number
  items: Array<{ quantity: number }>
  shippingAddress?: { fullName: string; email: string; phone: string }
  createdAt: string
}

const STATUSES = ['ALL', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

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

const paymentColors: Record<string, string> = {
  UNPAID: 'bg-red-100 text-red-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('ALL')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (status !== 'ALL') params.set('status', status)
    if (q) params.set('q', q)
    try {
      const res = await fetch(`/api/admin/orders?${params}`, { credentials: 'include' })
      const data = await res.json()
      if (data.success) {
        setOrders(data.data.orders || [])
        setTotal(data.data.total || 0)
        setTotalPages(data.data.totalPages || 1)
      }
    } finally {
      setLoading(false)
    }
  }, [page, status, q])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Orders</h1>
        <p className="text-stone-500 text-sm mt-1">{total} orders found</p>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => {
                setStatus(s)
                setPage(1)
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                status === s ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search by order #, name, email, or phone…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
            className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-stone-900"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Order #</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Items</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Total</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Payment</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Date</th>
                <th className="text-right px-4 py-3 font-medium text-stone-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading &&
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-4 py-3">
                      <div className="h-10 bg-stone-100 rounded animate-pulse" />
                    </td>
                  </tr>
                ))}
              {!loading && orders.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-stone-400">
                    No orders found.
                  </td>
                </tr>
              )}
              {!loading &&
                orders.map((order) => {
                  const itemCount = (order.items || []).reduce((s, it) => s + it.quantity, 0)
                  return (
                    <tr key={order._id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 font-medium text-stone-900">#{order.orderNumber}</td>
                      <td className="px-4 py-3">
                        <div className="text-stone-900 font-medium">{order.shippingAddress?.fullName}</div>
                        <div className="text-xs text-stone-400">{order.shippingAddress?.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-stone-600">{itemCount}</td>
                      <td className="px-4 py-3 font-semibold text-stone-900">{formatPrice(order.totalMinor)}</td>
                      <td className="px-4 py-3">
                        <div className="text-xs text-stone-500 mb-0.5">{order.paymentMethod}</div>
                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${paymentColors[order.paymentStatus] || 'bg-gray-100'}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColors[order.orderStatus] || 'bg-gray-100'}`}>
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-stone-200 rounded-lg hover:bg-stone-100"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </Link>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="border-t border-stone-200 px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-stone-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1 text-sm border border-stone-200 rounded-lg disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1 text-sm border border-stone-200 rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
