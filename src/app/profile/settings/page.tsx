'use client'

import { useState, useEffect } from 'react'
import { ProfilePageShell } from '@/components/dashboard/CustomerDashboardLayout'
import { toast } from 'sonner'

export default function AccountSettingsPage() {
  const [prefs, setPrefs] = useState({
    orderUpdates: true,
    promotions: true,
    newArrivals: false,
  })

  useEffect(() => {
    try {
      const saved = localStorage.getItem('atelier_notification_prefs')
      if (saved) setPrefs(JSON.parse(saved))
    } catch {
      // ignore storage errors
    }
  }, [])

  const savePrefs = () => {
    localStorage.setItem('atelier_notification_prefs', JSON.stringify(prefs))
    toast.success('Notification preferences saved')
  }

  return (
    <ProfilePageShell title="Account Settings">
      <div className="space-y-6 max-w-2xl">
        <div className="bg-white border border-stone-200 p-6 space-y-4">
          <h2 className="text-base font-semibold text-stone-900">Notification Preferences</h2>
          <p className="text-xs text-stone-500">Choose what updates you would like to receive from ATELIER.</p>
          <div className="space-y-3 pt-2">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="text-sm font-medium text-stone-900">Order & Delivery Updates</div>
                <div className="text-xs text-stone-500">Receive status updates on your active orders.</div>
              </div>
              <input
                type="checkbox"
                checked={prefs.orderUpdates}
                onChange={(e) => setPrefs({ ...prefs, orderUpdates: e.target.checked })}
                className="w-4 h-4 accent-stone-900"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="text-sm font-medium text-stone-900">Exclusive Promotions & Coupons</div>
                <div className="text-xs text-stone-500">Seasonal sales and subscriber-only offers.</div>
              </div>
              <input
                type="checkbox"
                checked={prefs.promotions}
                onChange={(e) => setPrefs({ ...prefs, promotions: e.target.checked })}
                className="w-4 h-4 accent-stone-900"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="text-sm font-medium text-stone-900">New Arrivals & Lookbooks</div>
                <div className="text-xs text-stone-500">Be the first to know when new collections drop.</div>
              </div>
              <input
                type="checkbox"
                checked={prefs.newArrivals}
                onChange={(e) => setPrefs({ ...prefs, newArrivals: e.target.checked })}
                className="w-4 h-4 accent-stone-900"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={savePrefs}
            className="mt-4 bg-stone-900 text-white px-5 py-2 text-sm font-medium hover:bg-stone-700 transition-colors"
          >
            Save Preferences
          </button>
        </div>

        <div className="bg-white border border-stone-200 p-6 space-y-2">
          <h2 className="text-base font-semibold text-stone-900">Privacy & Account</h2>
          <p className="text-xs text-stone-500 leading-relaxed">
            Your personal data and order history are encrypted and stored securely. To request permanent account
            deletion, please contact our support team with your registered email address.
          </p>
        </div>
      </div>
    </ProfilePageShell>
  )
}
