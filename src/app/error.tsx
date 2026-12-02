'use client'

import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <p className="text-xs tracking-widest text-stone-400 uppercase mb-4">Something went wrong</p>
        <h1 className="text-3xl font-bold text-stone-900 mb-4">Unexpected Error</h1>
        <p className="text-stone-500 mb-8">
          An unexpected error occurred. Please try again or contact support if the problem persists.
        </p>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={reset}
            className="bg-stone-900 text-white px-6 py-3 text-sm font-medium hover:bg-stone-700 transition-colors"
          >
            Try Again
          </button>
          <a
            href="/"
            className="border border-stone-900 text-stone-900 px-6 py-3 text-sm font-medium hover:bg-stone-50 transition-colors"
          >
            Go Home
          </a>
        </div>
      </div>
    </div>
  )
}
