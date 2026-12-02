'use client'

import { useEffect, useState, useCallback } from 'react'
import { Edit, Trash2, FolderTree } from 'lucide-react'
import { toast } from 'sonner'

interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  parentId?: { _id: string; name: string } | string | null
  isActive: boolean
  sortOrder: number
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
    parentId: '',
    sortOrder: 0,
    isActive: true,
  })

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/categories', { credentials: 'include' })
      const data = await res.json()
      if (data.success) setCategories(data.data.categories || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const resetForm = () => {
    setEditingId(null)
    setForm({ name: '', slug: '', description: '', image: '', parentId: '', sortOrder: 0, isActive: true })
  }

  const startEdit = (cat: Category) => {
    setEditingId(cat._id)
    const pId = typeof cat.parentId === 'object' && cat.parentId ? cat.parentId._id : (cat.parentId as string) || ''
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      image: cat.image || '',
      parentId: pId,
      sortOrder: cat.sortOrder || 0,
      isActive: cat.isActive,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...form,
      parentId: form.parentId || null,
      sortOrder: Number(form.sortOrder),
    }

    try {
      const url = editingId ? `/api/admin/categories/${editingId}` : '/api/admin/categories'
      const method = editingId ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data.success) {
        toast.success(editingId ? 'Category updated' : 'Category created')
        resetForm()
        fetchCategories()
      } else {
        toast.error(data.error || 'Failed to save category')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE', credentials: 'include' })
    const data = await res.json()
    if (data.success) {
      toast.success('Category deleted')
      if (editingId === id) resetForm()
      fetchCategories()
    } else {
      toast.error(data.error || 'Cannot delete category')
    }
  }

  const parentCategories = categories.filter((c) => !c.parentId)

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Categories</h1>
        <p className="text-stone-500 text-sm mt-1">Manage top-level categories and subcategories.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Category Tree List */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-200 flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-stone-500" />
            <h2 className="font-semibold text-stone-900 text-sm">All Categories ({categories.length})</h2>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 bg-stone-100 rounded animate-pulse" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <p className="p-8 text-center text-stone-400 text-sm">No categories yet.</p>
          ) : (
            <div className="divide-y divide-stone-100">
              {categories.map((cat) => {
                const parentName = typeof cat.parentId === 'object' && cat.parentId ? cat.parentId.name : null
                return (
                  <div key={cat._id} className="px-5 py-3 flex items-center justify-between hover:bg-stone-50">
                    <div>
                      <div className="flex items-center gap-2">
                        {parentName && <span className="text-xs text-stone-400">{parentName} /</span>}
                        <span className="font-medium text-stone-900 text-sm">{cat.name}</span>
                        {!cat.isActive && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-stone-100 text-stone-500 rounded">Hidden</span>
                        )}
                      </div>
                      <div className="text-xs text-stone-400">/{cat.slug} · Sort: {cat.sortOrder}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(cat)}
                        className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat._id, cat.name)}
                        className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Add / Edit Form */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 h-fit">
          <h2 className="font-semibold text-stone-900 mb-4">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Slug (auto if blank)</label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Parent Category</label>
              <select
                value={form.parentId}
                onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              >
                <option value="">None (Top-level)</option>
                {parentCategories
                  .filter((p) => p._id !== editingId)
                  .map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Image URL</label>
              <input
                type="url"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
                />
              </div>
              <label className="flex items-center gap-2 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4 accent-stone-900"
                />
                <span className="text-sm text-stone-700">Active</span>
              </label>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-stone-900 text-white py-2 text-sm font-medium rounded-lg hover:bg-stone-700 disabled:opacity-50"
              >
                {saving ? 'Saving…' : editingId ? 'Update' : 'Add Category'}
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
