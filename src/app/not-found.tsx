import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <p className="text-xs tracking-widest text-stone-400 uppercase mb-4">Error 404</p>
        <h1 className="text-5xl font-bold text-stone-900 mb-4">Page Not Found</h1>
        <p className="text-stone-500 mb-8 leading-relaxed">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-block bg-stone-900 text-white px-6 py-3 text-sm font-medium hover:bg-stone-700 transition-colors"
          >
            Back to Home
          </Link>
          <Link
            href="/shop"
            className="inline-block border border-stone-900 text-stone-900 px-6 py-3 text-sm font-medium hover:bg-stone-50 transition-colors"
          >
            Browse Shop
          </Link>
        </div>
      </div>
    </div>
  )
}
