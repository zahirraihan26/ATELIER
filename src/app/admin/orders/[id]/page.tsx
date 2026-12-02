'use client'

import { useEffect, useState, use, useCallback } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { formatPrice } from '@/lib/money'
import { toast } from 'sonner'

interface OrderDetail {
  _id: string
  orderNumber: string
  orderStatus: string
  paymentMethod: string
  paymentStatus: string
  subtotalMinor: number
  discountMinor: number
  deliveryChargeMinor: number
  totalMinor: number
  couponCode?: string
  items: Array<{
    name: string
    sku: string
    size: string
    color: string
    quantity: number
    unitPriceMinor: number
    lineTotalMinor: number
    image?: string
  }>
  shippingAddress: {
    fullName: string
    phone: string
    email: string
    district: string
    city: string
    area: string
    streetAddress: string
    postalCode?: string
    deliveryInstructions?: string
  }
  timeline: Array<{ status: string; note?: string; changedAt: string }>
  createdAt: string
}

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'RETURN_REQUESTED',
  'RETURNED',
]
const PAYMENT_STATUSES = ['UNPAID', 'PENDING', 'PAID', 'FAILED', 'REFUNDED']

export default function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [orderStatus, setOrderStatus] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchOrder = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/orders/${id}`, { credentials: 'include' })
      const data = await res.json()
      if (data.success && data.data.order) {
        setOrder(data.data.order)
        setOrderStatus(data.data.order.orderStatus)
        setPaymentStatus(data.data.order.paymentStatus)
      }
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchOrder()
  }, [fetchOrder])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ orderStatus, paymentStatus, note: note || undefined }),
      })
      const data = await res.json()
      if (data.success) {
        setOrder(data.data.order)
        setNote('')
        toast.success('Order updated')
      } else {
        toast.error(data.error || 'Failed to update order')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        <div className="h-8 w-48 bg-stone-200 animate-pulse rounded" />
        <div className="h-64 bg-stone-200 animate-pulse rounded-xl" />
      </div>
    )
  }

  if (!order) {
    return <div className="p-8 text-stone-500">Order not found.</div>
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
          </Link>
          <h1 className="text-2xl font-bold text-stone-900">Order #{order.orderNumber}</h1>
          <p className="text-xs text-stone-500 mt-1">Placed on {new Date(order.createdAt).toLocaleString()}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Items & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 font-semibold text-stone-900 text-sm">
              Order Items
            </div>
            <div className="divide-y divide-stone-100">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-4 flex items-center gap-4">
                  <div className="w-14 h-16 bg-stone-100 rounded overflow-hidden shrink-0">
                    {item.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-stone-900 text-sm">{item.name}</div>
                    <div className="text-xs text-stone-500">
                      {item.color} / {item.size} · SKU: {item.sku}
                    </div>
                    <div className="text-xs text-stone-500 mt-0.5">
                      {formatPrice(item.unitPriceMinor)} × {item.quantity}
                    </div>
                  </div>
                  <div className="font-semibold text-stone-900 text-sm">
                    {formatPrice(item.lineTotalMinor)}
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-stone-50 p-4 border-t border-stone-200 space-y-1.5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotalMinor)}</span>
              </div>
              {order.discountMinor > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                  <span>-{formatPrice(order.discountMinor)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>Delivery</span>
                <span>{formatPrice(order.deliveryChargeMinor)}</span>
              </div>
              <div className="flex justify-between font-bold text-stone-900 pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>{formatPrice(order.totalMinor)}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-stone-200 p-5">
            <h2 className="font-semibold text-stone-900 text-sm mb-4">Order Timeline</h2>
            <div className="space-y-4">
              {order.timeline.map((ev, i) => (
                <div key={i} className="flex gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-stone-900 mt-1.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900">{ev.status}</div>
                    {ev.note && <div className="text-xs text-stone-500">{ev.note}</div>}
                    <div className="text-[11px] text-stone-400 mt-0.5">
                      {new Date(ev.changedAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Customer & Status Controls */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-3 text-sm">
            <h2 className="font-semibold text-stone-900">Shipping & Customer</h2>
            <div>
              <div className="font-medium text-stone-900">{order.shippingAddress.fullName}</div>
              <div className="text-stone-500">{order.shippingAddress.email}</div>
              <div className="text-stone-500">{order.shippingAddress.phone}</div>
            </div>
            <div className="pt-2 border-t border-stone-100 text-stone-600">
              <p>{order.shippingAddress.streetAddress}</p>
              <p>
                {order.shippingAddress.area}, {order.shippingAddress.city}, {order.shippingAddress.district}
              </p>
              {order.shippingAddress.postalCode && <p>Postal: {order.shippingAddress.postalCode}</p>}
              {order.shippingAddress.deliveryInstructions && (
                <p className="text-xs text-stone-400 mt-1">Note: {order.shippingAddress.deliveryInstructions}</p>
              )}
            </div>
            <div className="pt-2 border-t border-stone-100">
              <span className="text-stone-500">Payment Method: </span>
              <span className="font-medium text-stone-900">{order.paymentMethod}</span>
            </div>
          </div>

          <form onSubmit={handleUpdate} className="bg-white rounded-xl border border-stone-200 p-5 space-y-4">
            <h2 className="font-semibold text-stone-900 text-sm">Update Status</h2>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Order Status</label>
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              >
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Timeline Note (optional)</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Dispatched via Steadfast"
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-stone-900 text-white py-2 text-sm font-medium rounded-lg hover:bg-stone-700 disabled:opacity-50"
            >
              {saving ? 'Updating…' : 'Save Update'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
