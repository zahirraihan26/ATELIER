'use client'

import { useEffect, useState, useCallback } from 'react'
import { Edit, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'

interface Banner {
  _id: string
  title: string
  subtitle?: string
  image: string
  ctaText?: string
  ctaUrl?: string
  placement: 'HERO' | 'PROMO' | 'COLLECTION'
  isActive: boolean
  sortOrder: number
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    image: '',
    ctaText: 'Shop Now',
    ctaUrl: '/shop',
    placement: 'HERO' as 'HERO' | 'PROMO' | 'COLLECTION',
    sortOrder: 0,
    isActive: true,
  })

  const fetchBanners = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/banners', { credentials: 'include' })
      const data = await res.json()
      if (data.success) setBanners(data.data.banners || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBanners()
  }, [fetchBanners])

  const resetForm = () => {
    setEditingId(null)
    setForm({
      title: '',
      subtitle: '',
      image: '',
      ctaText: 'Shop Now',
      ctaUrl: '/shop',
      placement: 'HERO',
      sortOrder: 0,
      isActive: true,
    })
  }

  const startEdit = (b: Banner) => {
    setEditingId(b._id)
    setForm({
      title: b.title,
      subtitle: b.subtitle || '',
      image: b.image,
      ctaText: b.ctaText || '',
      ctaUrl: b.ctaUrl || '',
      placement: b.placement,
      sortOrder: b.sortOrder || 0,
      isActive: b.isActive,
    })
  }

  const uploadImage = async (file: File) => {
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', credentials: 'include', body: fd })
      const data = await res.json()
      if (data.success && data.data?.url) {
        setForm((prev) => ({ ...prev, image: data.data.url }))
        toast.success('Image uploaded')
      } else {
        toast.error(data.error || 'Upload failed')
      }
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const url = editingId ? `/api/admin/banners/${editingId}` : '/api/admin/banners'
      const method = editingId ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ ...form, sortOrder: Number(form.sortOrder) }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success(editingId ? 'Banner updated' : 'Banner created')
        resetForm()
        fetchBanners()
      } else {
        toast.error(data.error || 'Failed to save banner')
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete banner "${title}"?`)) return
    const res = await fetch(`/api/admin/banners/${id}`, { method: 'DELETE', credentials: 'include' })
    if (res.ok) {
      toast.success('Banner deleted')
      if (editingId === id) resetForm()
      fetchBanners()
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Banners</h1>
        <p className="text-stone-500 text-sm mt-1">Manage homepage hero, promo, and collection banners.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Banner Cards */}
        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4 h-fit">
          {loading && <p className="text-stone-400 text-sm">Loading banners…</p>}
          {!loading && banners.length === 0 && <p className="text-stone-400 text-sm">No banners yet.</p>}
          {!loading &&
            banners.map((b) => (
              <div key={b._id} className="bg-white rounded-xl border border-stone-200 overflow-hidden">
                <div className="h-36 bg-stone-100 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 bg-stone-900/80 text-white text-[10px] px-2 py-0.5 rounded uppercase">
                    {b.placement}
                  </span>
                  <span
                    className={`absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded font-medium ${
                      b.isActive ? 'bg-green-100 text-green-800' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {b.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <div className="p-4 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-stone-900 text-sm truncate">{b.title}</h3>
                    {b.subtitle && <p className="text-xs text-stone-500 truncate mt-0.5">{b.subtitle}</p>}
                    <p className="text-[11px] text-stone-400 mt-1">
                      CTA: {b.ctaText || '—'} → {b.ctaUrl || '—'}
                    </p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => startEdit(b)}
                      className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(b._id, b.title)}
                      className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 h-fit">
          <h2 className="font-semibold text-stone-900 mb-4">{editingId ? 'Edit Banner' : 'Add Banner'}</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Subtitle</label>
              <input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Image URL *</label>
              <div className="flex gap-2">
                <input
                  required
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="flex-1 border border-stone-200 rounded-lg px-3 py-2 text-sm"
                />
                <label className="cursor-pointer px-3 py-2 border border-stone-200 rounded-lg hover:bg-stone-50 flex items-center">
                  <Upload className="w-4 h-4 text-stone-600" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) uploadImage(f)
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">CTA Text</label>
                <input
                  value={form.ctaText}
                  onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">CTA Link</label>
                <input
                  value={form.ctaUrl}
                  onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Placement</label>
                <select
                  value={form.placement}
                  onChange={(e) =>
                    setForm({ ...form, placement: e.target.value as 'HERO' | 'PROMO' | 'COLLECTION' })
                  }
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="HERO">HERO</option>
                  <option value="PROMO">PROMO</option>
                  <option value="COLLECTION">COLLECTION</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm"
                />
              </div>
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
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-stone-900 text-white py-2 text-sm font-medium rounded-lg hover:bg-stone-700 disabled:opacity-50"
              >
                {saving ? 'Saving…' : editingId ? 'Update' : 'Add Banner'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-stone-200 text-sm rounded-lg hover:bg-stone-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
