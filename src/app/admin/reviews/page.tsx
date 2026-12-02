'use client'

import { useEffect, useState, useCallback } from 'react'
import { Check, EyeOff, Trash2, Star } from 'lucide-react'
import { toast } from 'sonner'

interface Review {
  _id: string
  rating: number
  title?: string
  comment: string
  isApproved: boolean
  isHidden: boolean
  createdAt: string
  userId?: { name: string; email: string }
  productId?: { name: string; slug: string }
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'approved' | 'hidden'>('all')

  const fetchReviews = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/reviews', { credentials: 'include' })
      const data = await res.json()
      if (data.success) setReviews(data.data.reviews || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  const updateReview = async (reviewId: string, patch: { isApproved?: boolean; isHidden?: boolean }) => {
    const res = await fetch('/api/admin/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ reviewId, ...patch }),
    })
    if (res.ok) {
      setReviews((prev) => prev.map((r) => (r._id === reviewId ? { ...r, ...patch } : r)))
      toast.success('Review updated')
    }
  }

  const deleteReview = async (id: string) => {
    if (!confirm('Delete this review permanently?')) return
    const res = await fetch(`/api/admin/reviews?id=${id}`, { method: 'DELETE', credentials: 'include' })
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r._id !== id))
      toast.success('Review deleted')
    }
  }

  const filtered = reviews.filter((r) => {
    if (filter === 'approved') return r.isApproved && !r.isHidden
    if (filter === 'hidden') return r.isHidden
    return true
  })

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Reviews</h1>
        <p className="text-stone-500 text-sm mt-1">Moderate customer product reviews.</p>
      </div>

      <div className="flex gap-2">
        {(['all', 'approved', 'hidden'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ${
              filter === tab ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Product</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Rating</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Comment</th>
                <th className="text-left px-4 py-3 font-medium text-stone-600">Status</th>
                <th className="text-right px-4 py-3 font-medium text-stone-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-stone-400">
                    Loading reviews…
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-stone-400">
                    No reviews found.
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((r) => (
                  <tr key={r._id} className="hover:bg-stone-50">
                    <td className="px-4 py-3 font-medium text-stone-900 max-w-[180px] truncate">
                      {r.productId?.name || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-stone-900">{r.userId?.name || 'Customer'}</div>
                      <div className="text-xs text-stone-400">{r.userId?.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-0.5 text-yellow-500">
                        {[...Array(r.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      {r.title && <div className="font-medium text-stone-900 text-xs">{r.title}</div>}
                      <p className="text-xs text-stone-600 line-clamp-2">{r.comment}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          r.isHidden
                            ? 'bg-red-100 text-red-800'
                            : r.isApproved
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {r.isHidden ? 'Hidden' : r.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => updateReview(r._id, { isApproved: true, isHidden: false })}
                          title="Approve"
                          className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => updateReview(r._id, { isHidden: !r.isHidden })}
                          title={r.isHidden ? 'Unhide' : 'Hide'}
                          className="p-1.5 text-stone-500 hover:bg-stone-100 rounded-lg"
                        >
                          <EyeOff className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteReview(r._id)}
                          title="Delete"
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
