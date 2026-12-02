'use client'

import { useEffect, useState, useCallback } from 'react'
import { Trash2 } from 'lucide-react'
import { formatPrice } from '@/lib/money'
import { toast } from 'sonner'

interface Coupon {
  _id: string
  code: string
  description?: string
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: number
  minOrderMinor: number
  maxDiscountMinor?: number | null
  expiresAt: string
  usageLimit?: number | null
  usedCount: number
  perCustomerLimit: number
  isActive: boolean
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
    discountValueMajor: '10',
    minOrderMajor: '0',
    maxDiscountMajor: '',
    expiresAt: '',
    usageLimit: '',
    perCustomerLimit: '1',
    isActive: true,
  })

  const fetchCoupons = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/coupons', { credentials: 'include' })
      const data = await res.json()
      if (data.success) setCoupons(data.data.coupons || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCoupons()
  }, [fetchCoupons])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      code: form.code.toUpperCase(),
      description: form.description || undefined,
      discountType: form.discountType,
      discountValueMajor: Number(form.discountValueMajor),
      minOrderMajor: Number(form.minOrderMajor || 0),
      maxDiscountMajor: form.maxDiscountMajor ? Number(form.maxDiscountMajor) : null,
      expiresAt: form.expiresAt,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      perCustomerLimit: Number(form.perCustomerLimit || 1),
      isActive: form.isActive,
    }
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data.success) {
        toast.success('Coupon created')
        setForm({
          code: '',
          description: '',
          discountType: 'PERCENTAGE',
          discountValueMajor: '10',
          minOrderMajor: '0',
          maxDiscountMajor: '',
          expiresAt: '',
          usageLimit: '',
          perCustomerLimit: '1',
          isActive: true,
        })
        fetchCoupons()
      } else {
        toast.error(data.error || 'Failed to create coupon')
      }
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (id: string, current: boolean) => {
    const res = await fetch(`/api/admin/coupons/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ isActive: !current }),
    })
    if (res.ok) {
      setCoupons((prev) => prev.map((c) => (c._id === id ? { ...c, isActive: !current } : c)))
      toast.success(`Coupon ${!current ? 'activated' : 'deactivated'}`)
    }
  }

  const deleteCoupon = async (id: string, code: string) => {
    if (!confirm(`Delete coupon "${code}"?`)) return
    const res = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE', credentials: 'include' })
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c._id !== id))
      toast.success('Coupon deleted')
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Coupons</h1>
        <p className="text-stone-500 text-sm mt-1">Manage promotional discount codes.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 border-b border-stone-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-stone-600">Code</th>
                  <th className="text-left px-4 py-3 font-medium text-stone-600">Discount</th>
                  <th className="text-left px-4 py-3 font-medium text-stone-600">Min Order</th>
                  <th className="text-left px-4 py-3 font-medium text-stone-600">Usage</th>
                  <th className="text-left px-4 py-3 font-medium text-stone-600">Expires</th>
                  <th className="text-left px-4 py-3 font-medium text-stone-600">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-stone-600">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {loading && (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-stone-400">
                      Loading coupons…
                    </td>
                  </tr>
                )}
                {!loading && coupons.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-stone-400">
                      No coupons yet.
                    </td>
                  </tr>
                )}
                {!loading &&
                  coupons.map((c) => (
                    <tr key={c._id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 font-mono font-bold text-stone-900">{c.code}</td>
                      <td className="px-4 py-3 text-stone-700">
                        {c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : formatPrice(c.discountValue)}
                      </td>
                      <td className="px-4 py-3 text-stone-600">{formatPrice(c.minOrderMinor)}</td>
                      <td className="px-4 py-3 text-stone-600">
                        {c.usedCount} / {c.usageLimit ?? '∞'}
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-500">
                        {new Date(c.expiresAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleActive(c._id, c.isActive)}
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            c.isActive ? 'bg-green-100 text-green-800' : 'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {c.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => deleteCoupon(c._id, c.code)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Form */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 h-fit">
          <h2 className="font-semibold text-stone-900 mb-4">Create Coupon</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Code *</label>
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="ATELIER15"
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Type</label>
                <select
                  value={form.discountType}
                  onChange={(e) => setForm({ ...form, discountType: e.target.value as 'PERCENTAGE' | 'FIXED' })}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed (৳)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Value ({form.discountType === 'PERCENTAGE' ? '%' : '৳'}) *
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  value={form.discountValueMajor}
                  onChange={(e) => setForm({ ...form, discountValueMajor: e.target.value })}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Min Order (৳)</label>
                <input
                  type="number"
                  min="0"
                  value={form.minOrderMajor}
                  onChange={(e) => setForm({ ...form, minOrderMajor: e.target.value })}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Max Discount (৳)</label>
                <input
                  type="number"
                  min="0"
                  value={form.maxDiscountMajor}
                  onChange={(e) => setForm({ ...form, maxDiscountMajor: e.target.value })}
                  placeholder="Optional"
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Total Uses Limit</label>
                <input
                  type="number"
                  min="1"
                  value={form.usageLimit}
                  onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                  placeholder="Unlimited"
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Per User Limit</label>
                <input
                  type="number"
                  min="1"
                  value={form.perCustomerLimit}
                  onChange={(e) => setForm({ ...form, perCustomerLimit: e.target.value })}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Expires At *</label>
              <input
                required
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Description</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 accent-stone-900"
              />
              <span className="text-sm text-stone-700">Active</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-stone-900 text-white py-2 text-sm font-medium rounded-lg hover:bg-stone-700 disabled:opacity-50"
            >
              {saving ? 'Creating…' : 'Create Coupon'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
