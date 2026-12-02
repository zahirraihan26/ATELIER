'use client'

import { useEffect, useState, useCallback } from 'react'
import { Search } from 'lucide-react'
import { formatPrice } from '@/lib/money'
import { toast } from 'sonner'

interface Customer {
  _id: string
  name: string
  email: string
  phone?: string
  isActive: boolean
  orderCount: number
  totalSpentMinor: number
  createdAt: string
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    try {
      const res = await fetch(`/api/admin/customers?${params}`, { credentials: 'include' })
      const data = await res.json()
      if (data.success) setCustomers(data.data.customers || [])
    } finally {
      setLoading(false)
    }
  }, [q])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  const toggleActive = async (userId: string, current: boolean) => {
    const res = await fetch('/api/admin/customers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ userId, isActive: !current }),
    })
    if (res.ok) {
      setCustomers((prev) => prev.map((c) => (c._id === userId ? { ...c, isActive: !current } : c)))
      toast.success(`Customer ${!current ? 'activated' : 'deactivated'}`)
    } else {
      toast.error('Failed to update customer')
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Customers</h1>
        <p className="text-stone-500 text-sm mt-1">{customers.length} customers</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
        <input
          type="text"
          placeholder="Search by name, email, or phone…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-stone-900"
        />
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Phone</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Orders</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Total Spent</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Joined</th>
                <th className="text-right px-4 py-3 font-medium text-stone-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading &&
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-4 py-3">
                      <div className="h-10 bg-stone-100 rounded animate-pulse" />
                    </td>
                  </tr>
                ))}
              {!loading && customers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-stone-400">
                    No customers found.
                  </td>
                </tr>
              )}
              {!loading &&
                customers.map((c) => (
                  <tr key={c._id} className="hover:bg-stone-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-stone-900">{c.name}</div>
                      <div className="text-xs text-stone-400">{c.email}</div>
                    </td>
                    <td className="px-4 py-3 text-stone-600">{c.phone || '—'}</td>
                    <td className="px-4 py-3 text-stone-900 font-medium">{c.orderCount}</td>
                    <td className="px-4 py-3 text-stone-900 font-semibold">{formatPrice(c.totalSpentMinor)}</td>
                    <td className="px-4 py-3 text-xs text-stone-500">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => toggleActive(c._id, c.isActive)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                          c.isActive
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-red-100 text-red-800 hover:bg-red-200'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
