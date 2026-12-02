'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    storeName: 'ATELIER',
    announcementText: '',
    announcementActive: true,
    insideDhakaChargeMajor: 80,
    outsideDhakaChargeMajor: 150,
    freeShippingThresholdMajor: 5000,
    lowStockThreshold: 5,
    supportEmail: 'support@atelier.com',
    supportPhone: '+880 1700-000000',
  })

  useEffect(() => {
    fetch('/api/admin/settings', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data.settings) {
          const s = d.data.settings
          setForm({
            storeName: s.storeName || 'ATELIER',
            announcementText: s.announcementText || '',
            announcementActive: Boolean(s.announcementActive),
            insideDhakaChargeMajor: (s.insideDhakaChargeMinor ?? 8000) / 100,
            outsideDhakaChargeMajor: (s.outsideDhakaChargeMinor ?? 15000) / 100,
            freeShippingThresholdMajor: (s.freeShippingThresholdMinor ?? 500000) / 100,
            lowStockThreshold: s.lowStockThreshold ?? 5,
            supportEmail: s.supportEmail || 'support@atelier.com',
            supportPhone: s.supportPhone || '',
          })
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        toast.success('Settings saved')
      } else {
        toast.error(data.error || 'Failed to save settings')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8 max-w-3xl">
        <div className="h-64 bg-stone-200 animate-pulse rounded-xl" />
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Store Settings</h1>
        <p className="text-stone-500 text-sm mt-1">Configure storefront branding, delivery charges, and alerts.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-semibold text-stone-900">General & Announcement</h2>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Store Name</label>
            <input
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Announcement Bar Text</label>
            <input
              value={form.announcementText}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.announcementActive}
              onChange={(e) => setForm({ ...form, announcementActive: e.target.checked })}
              className="w-4 h-4 accent-stone-900"
            />
            <span className="text-sm text-stone-700">Show Announcement Bar</span>
          </label>
        </section>

        <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-semibold text-stone-900">Delivery & Inventory (BDT Taka)</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Inside Dhaka Charge (৳)</label>
              <input
                type="number"
                min="0"
                value={form.insideDhakaChargeMajor}
                onChange={(e) => setForm({ ...form, insideDhakaChargeMajor: Number(e.target.value) })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Outside Dhaka Charge (৳)</label>
              <input
                type="number"
                min="0"
                value={form.outsideDhakaChargeMajor}
                onChange={(e) => setForm({ ...form, outsideDhakaChargeMajor: Number(e.target.value) })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Free Shipping Threshold (৳)</label>
              <input
                type="number"
                min="0"
                value={form.freeShippingThresholdMajor}
                onChange={(e) => setForm({ ...form, freeShippingThresholdMajor: Number(e.target.value) })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Low Stock Alert Threshold</label>
              <input
                type="number"
                min="1"
                value={form.lowStockThreshold}
                onChange={(e) => setForm({ ...form, lowStockThreshold: Number(e.target.value) })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-semibold text-stone-900">Support Contact</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Support Email</label>
              <input
                required
                type="email"
                value={form.supportEmail}
                onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Support Phone</label>
              <input
                value={form.supportPhone}
                onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="bg-stone-900 text-white px-6 py-2.5 text-sm font-medium rounded-lg hover:bg-stone-700 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </form>
    </div>
  )
}
