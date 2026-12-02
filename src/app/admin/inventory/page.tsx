'use client'

import { useEffect, useState, useCallback } from 'react'
import { Save } from 'lucide-react'
import { toast } from 'sonner'

interface VariantItem {
  _id: string
  size: string
  color: string
  variantSku: string
  stock: number
  productId?: { _id: string; name: string; sku: string }
}

interface HistoryItem {
  _id: string
  previousStock: number
  newStock: number
  changeAmount: number
  reason: string
  note?: string
  createdAt: string
  productId?: { name: string }
  variantId?: { size: string; color: string; variantSku: string }
}

export default function AdminInventoryPage() {
  const [variants, setVariants] = useState<VariantItem[]>([])
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [threshold, setThreshold] = useState(5)
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [stockDrafts, setStockDrafts] = useState<Record<string, number>>({})
  const [savingId, setSavingId] = useState<string | null>(null)

  const fetchInventory = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (lowStockOnly) params.set('lowStock', 'true')
    try {
      const res = await fetch(`/api/admin/inventory?${params}`, { credentials: 'include' })
      const data = await res.json()
      if (data.success) {
        const list: VariantItem[] = data.data.variants || []
        setVariants(list)
        setHistory(data.data.history || [])
        setThreshold(data.data.threshold ?? 5)
        const drafts: Record<string, number> = {}
        list.forEach((v) => {
          drafts[v._id] = v.stock
        })
        setStockDrafts(drafts)
      }
    } finally {
      setLoading(false)
    }
  }, [lowStockOnly])

  useEffect(() => {
    fetchInventory()
  }, [fetchInventory])

  const saveStock = async (variantId: string) => {
    setSavingId(variantId)
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ variantId, newStock: stockDrafts[variantId] ?? 0 }),
      })
      const data = await res.json()
      if (data.success) {
        toast.success('Stock updated')
        fetchInventory()
      } else {
        toast.error(data.error || 'Failed to update stock')
      }
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Inventory</h1>
          <p className="text-stone-500 text-sm mt-1">Low stock threshold: {threshold} units</p>
        </div>
        <label className="flex items-center gap-2 bg-white border border-stone-200 px-3 py-2 rounded-lg text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => setLowStockOnly(e.target.checked)}
            className="w-4 h-4 accent-stone-900"
          />
          Show low stock only
        </label>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Product</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Variant SKU</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Size / Color</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Stock</th>
                <th className="text-right px-4 py-3 font-medium text-stone-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-stone-400">
                    Loading inventory…
                  </td>
                </tr>
              )}
              {!loading && variants.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-stone-400">
                    No variants match your filter.
                  </td>
                </tr>
              )}
              {!loading &&
                variants.map((v) => {
                  const statusColor =
                    v.stock === 0
                      ? 'bg-red-100 text-red-800'
                      : v.stock <= threshold
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  const statusLabel = v.stock === 0 ? 'Out of Stock' : v.stock <= threshold ? 'Low Stock' : 'In Stock'
                  return (
                    <tr key={v._id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 font-medium text-stone-900">{v.productId?.name || '—'}</td>
                      <td className="px-4 py-3 text-xs text-stone-500">{v.variantSku}</td>
                      <td className="px-4 py-3 text-stone-600">
                        {v.size} / {v.color}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          value={stockDrafts[v._id] ?? v.stock}
                          onChange={(e) =>
                            setStockDrafts((prev) => ({ ...prev, [v._id]: Number(e.target.value) }))
                          }
                          className="w-20 border border-stone-200 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => saveStock(v._id)}
                          disabled={savingId === v._id || stockDrafts[v._id] === v.stock}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-stone-900 text-white text-xs rounded-lg hover:bg-stone-700 disabled:opacity-40"
                        >
                          <Save className="w-3.5 h-3.5" /> Save
                        </button>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Inventory History */}
      {history.length > 0 && (
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <h2 className="font-semibold text-stone-900 text-sm mb-4">Recent Stock Movements</h2>
          <div className="space-y-2 text-xs">
            {history.slice(0, 15).map((h) => (
              <div key={h._id} className="flex items-center justify-between py-2 border-b border-stone-100 last:border-0">
                <div>
                  <span className="font-medium text-stone-900">{h.productId?.name || 'Product'}</span>
                  {h.variantId && (
                    <span className="text-stone-500">
                      {' '}
                      ({h.variantId.color} / {h.variantId.size})
                    </span>
                  )}
                  <span className="text-stone-400 ml-2">· {h.reason}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={h.changeAmount >= 0 ? 'text-green-700 font-semibold' : 'text-red-600 font-semibold'}>
                    {h.changeAmount >= 0 ? `+${h.changeAmount}` : h.changeAmount}
                  </span>
                  <span className="text-stone-500">
                    {h.previousStock} → {h.newStock}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
