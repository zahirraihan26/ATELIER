'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Plus, Search, Edit, Trash2, Star, Eye, EyeOff } from 'lucide-react'
import { formatPrice } from '@/lib/money'
import { toast } from 'sonner'

interface Product {
  _id: string
  name: string
  slug: string
  sku: string
  images: Array<{ url: string; alt?: string }>
  priceMinor: number
  discountPriceMinor?: number | null
  categoryId?: { name: string }
  isActive: boolean
  isFeatured: boolean
  variants: Array<{ stock: number }>
  createdAt: string
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (q) params.set('q', q)
    try {
      const res = await fetch(`/api/admin/products?${params}`, { credentials: 'include' })
      const data = await res.json()
      if (data.success) {
        setProducts(data.data.products)
        setTotal(data.data.total)
        setTotalPages(data.data.totalPages || 1)
      }
    } finally {
      setLoading(false)
    }
  }, [page, q])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const toggleActive = async (id: string, current: boolean) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ quickToggle: true, isActive: !current }),
    })
    if (res.ok) {
      setProducts((prev) => prev.map((p) => (p._id === id ? { ...p, isActive: !current } : p)))
      toast.success(`Product ${!current ? 'activated' : 'deactivated'}`)
    } else {
      toast.error('Failed to update status')
    }
  }

  const toggleFeatured = async (id: string, current: boolean) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ quickToggle: true, isFeatured: !current }),
    })
    if (res.ok) {
      setProducts((prev) => prev.map((p) => (p._id === id ? { ...p, isFeatured: !current } : p)))
      toast.success(`Product ${!current ? 'featured' : 'unfeatured'}`)
    } else {
      toast.error('Failed to update featured status')
    }
  }

  const deleteProduct = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return
    setDeletingId(id)
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE', credentials: 'include' })
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p._id !== id))
        toast.success('Product deleted')
      } else {
        toast.error('Failed to delete product')
      }
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Products</h1>
          <p className="text-stone-500 text-sm mt-1">{total} products total</p>
        </div>
        <Link
          href="/admin/products/add"
          className="inline-flex items-center gap-2 bg-stone-900 text-white px-4 py-2 text-sm font-medium hover:bg-stone-700 transition-colors rounded-lg"
        >
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      {/* Search */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search by name, SKU, or brand…"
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
                <th className="text-left px-4 py-3 font-medium text-stone-600">Product</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Category</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Price</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Stock</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Featured</th>
                <th className="text-right px-4 py-3 font-medium text-stone-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading &&
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3" colSpan={7}>
                      <div className="animate-pulse h-10 bg-stone-100 rounded" />
                    </td>
                  </tr>
                ))}
              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-stone-400">
                    No products found.{' '}
                    <Link href="/admin/products/add" className="underline text-stone-600">
                      Add one
                    </Link>
                  </td>
                </tr>
              )}
              {!loading &&
                products.map((product) => {
                  const totalStock = (product.variants || []).reduce((s, v) => s + (v.stock || 0), 0)
                  const thumbUrl = product.images?.[0]?.url
                  return (
                    <tr key={product._id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-stone-100 overflow-hidden shrink-0">
                            {thumbUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={thumbUrl} alt={product.name} className="w-full h-full object-cover" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-stone-900 max-w-xs truncate">{product.name}</div>
                            <div className="text-xs text-stone-400">{product.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-600">{product.categoryId?.name || '—'}</td>
                      <td className="px-4 py-3">
                        {product.discountPriceMinor ? (
                          <div>
                            <span className="font-medium text-stone-900">{formatPrice(product.discountPriceMinor)}</span>
                            <span className="text-xs text-stone-400 line-through ml-1">{formatPrice(product.priceMinor)}</span>
                          </div>
                        ) : (
                          <span className="font-medium text-stone-900">{formatPrice(product.priceMinor)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-medium ${
                            totalStock === 0 ? 'text-red-600' : totalStock <= 10 ? 'text-yellow-600' : 'text-green-600'
                          }`}
                        >
                          {totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleActive(product._id, product.isActive)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                            product.isActive
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          {product.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          {product.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleFeatured(product._id, product.isFeatured)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            product.isFeatured
                              ? 'text-yellow-500 bg-yellow-50 hover:bg-yellow-100'
                              : 'text-stone-300 hover:text-yellow-500 hover:bg-yellow-50'
                          }`}
                        >
                          <Star className="w-4 h-4" fill={product.isFeatured ? 'currentColor' : 'none'} />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/products/${product._id}/edit`}
                            className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => deleteProduct(product._id, product.name)}
                            disabled={deletingId === product._id}
                            className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="border-t border-stone-200 px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-stone-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1 text-sm border border-stone-200 rounded-lg disabled:opacity-50 hover:bg-stone-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1 text-sm border border-stone-200 rounded-lg disabled:opacity-50 hover:bg-stone-50"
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
