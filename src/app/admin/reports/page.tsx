'use client'

import { useEffect, useState, useCallback } from 'react'
import { Download } from 'lucide-react'
import { formatPrice } from '@/lib/money'

interface ReportData {
  summary: {
    totalOrders: number
    completedOrActiveOrders: number
    totalRevenueMinor: number
    customerCount: number
    lowStockCount: number
  }
  topProducts: Array<{ _id: string; name: string; soldCount: number; priceMinor: number }>
  lowStock: Array<{ _id: string; size: string; color: string; stock: number; productId?: { name: string } }>
}

export default function AdminReportsPage() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchReport = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    try {
      const res = await fetch(`/api/admin/reports?${params}`, { credentials: 'include' })
      const d = await res.json()
      if (d.success) setData(d.data)
    } finally {
      setLoading(false)
    }
  }, [from, to])

  useEffect(() => {
    fetchReport()
  }, [fetchReport])

  const csvUrl = () => {
    const params = new URLSearchParams({ format: 'csv' })
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    return `/api/admin/reports?${params}`
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Reports & Analytics</h1>
          <p className="text-stone-500 text-sm mt-1">Sales performance and CSV order exports.</p>
        </div>
        <a
          href={csvUrl()}
          className="inline-flex items-center gap-2 bg-stone-900 text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-stone-700"
        >
          <Download className="w-4 h-4" /> Export CSV
        </a>
      </div>

      {/* Date filter */}
      <div className="bg-white rounded-xl border border-stone-200 p-4 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">From Date</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="border border-stone-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1">To Date</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="border border-stone-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <button
          onClick={fetchReport}
          className="px-4 py-2 bg-stone-900 text-white text-sm rounded-lg hover:bg-stone-700"
        >
          Generate Report
        </button>
      </div>

      {loading ? (
        <div className="h-40 bg-stone-200 rounded-xl animate-pulse" />
      ) : (
        data && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-5 border border-stone-200">
                <div className="text-xs text-stone-500 uppercase">Revenue</div>
                <div className="text-2xl font-bold text-stone-900 mt-2">
                  {formatPrice(data.summary.totalRevenueMinor)}
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 border border-stone-200">
                <div className="text-xs text-stone-500 uppercase">Total Orders</div>
                <div className="text-2xl font-bold text-stone-900 mt-2">{data.summary.totalOrders}</div>
              </div>
              <div className="bg-white rounded-xl p-5 border border-stone-200">
                <div className="text-xs text-stone-500 uppercase">Customers</div>
                <div className="text-2xl font-bold text-stone-900 mt-2">{data.summary.customerCount}</div>
              </div>
              <div className="bg-white rounded-xl p-5 border border-stone-200">
                <div className="text-xs text-stone-500 uppercase">Low Stock Variants</div>
                <div className="text-2xl font-bold text-stone-900 mt-2">{data.summary.lowStockCount}</div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-5">
              <h2 className="font-semibold text-stone-900 text-sm mb-4">Top Products by Sales</h2>
              <div className="divide-y divide-stone-100 text-sm">
                {data.topProducts.map((p) => (
                  <div key={p._id} className="py-2.5 flex justify-between items-center">
                    <span className="font-medium text-stone-900">{p.name}</span>
                    <span className="text-stone-500">
                      {p.soldCount} sold · {formatPrice(p.priceMinor)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )
      )}
    </div>
  )
}
