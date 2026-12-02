'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'

interface CategoryNode {
  _id: string
  name: string
  subcategories?: Array<{ _id: string; name: string }>
}

interface Variant {
  size: string
  color: string
  colorHex: string
  stock: number
  variantSku: string
  priceMajor: string
}

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Free Size']

const emptyVariant = (): Variant => ({
  size: 'M',
  color: '',
  colorHex: '#000000',
  stock: 10,
  variantSku: '',
  priceMajor: '',
})

export default function AddProductPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<CategoryNode[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [form, setForm] = useState({
    name: '',
    slug: '',
    sku: '',
    brand: 'ATELIER',
    description: '',
    fabricDetails: '',
    sizeChart: '',
    categoryId: '',
    subcategoryId: '',
    priceMajor: '',
    discountPriceMajor: '',
    images: ['', '', '', '', '', ''],
    isActive: true,
    isFeatured: false,
    isTrending: false,
    tags: '',
    seoTitle: '',
    seoDescription: '',
  })
  const [variants, setVariants] = useState<Variant[]>([emptyVariant()])

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setCategories(d.data.categories || [])
      })
  }, [])

  const selectedCat = categories.find((c) => c._id === form.categoryId)
  const subCats = selectedCat?.subcategories || []

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

  const setField = (field: string, value: unknown) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value }
      if (field === 'name') updated.slug = slugify(String(value))
      if (field === 'categoryId') updated.subcategoryId = ''
      return updated
    })
  }

  const setImage = (i: number, url: string) => {
    setForm((prev) => {
      const imgs = [...prev.images]
      imgs[i] = url
      return { ...prev, images: imgs }
    })
  }

  const uploadImage = async (i: number, file: File) => {
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', credentials: 'include', body: fd })
      const data = await res.json()
      if (data.success && data.data?.url) {
        setImage(i, data.data.url)
        toast.success('Image uploaded')
      } else {
        toast.error(data.error || 'Upload failed')
      }
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const addVariant = () => setVariants((prev) => [...prev, emptyVariant()])
  const removeVariant = (i: number) => setVariants((prev) => prev.filter((_, idx) => idx !== i))
  const setVariantField = (i: number, field: keyof Variant, value: string | number) => {
    setVariants((prev) => prev.map((v, idx) => (idx === i ? { ...v, [field]: value } : v)))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (variants.length === 0) {
      toast.error('Add at least one variant')
      return
    }
    const validImages = form.images.filter(Boolean).map((url) => ({ url, alt: form.name }))
    if (validImages.length === 0) {
      toast.error('At least one product image URL is required')
      return
    }

    setSubmitting(true)
    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      sku: form.sku,
      brand: form.brand || 'ATELIER',
      description: form.description,
      fabricDetails: form.fabricDetails || undefined,
      sizeChart: form.sizeChart || undefined,
      categoryId: form.categoryId,
      subcategoryId: form.subcategoryId || null,
      images: validImages,
      priceMajor: Number(form.priceMajor),
      discountPriceMajor: form.discountPriceMajor ? Number(form.discountPriceMajor) : null,
      isFeatured: form.isFeatured,
      isTrending: form.isTrending,
      isActive: form.isActive,
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
      seoTitle: form.seoTitle || undefined,
      seoDescription: form.seoDescription || undefined,
      variants: variants.map((v) => ({
        size: v.size,
        color: v.color,
        colorHex: v.colorHex || undefined,
        variantSku: v.variantSku || `${form.sku}-${v.color.slice(0, 3)}-${v.size}`.toUpperCase(),
        stock: Number(v.stock),
        priceMinor: v.priceMajor ? Math.round(parseFloat(v.priceMajor) * 100) : null,
        isActive: true,
      })),
    }

    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data.success) {
        toast.success('Product created successfully')
        router.push('/admin/products')
      } else {
        toast.error(data.error || 'Failed to create product')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Add Product</h1>
        <p className="text-stone-500 text-sm mt-1">Prices in BDT Taka — automatically converted to paisa on the server.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-semibold text-stone-900">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Product Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Slug</label>
              <input
                value={form.slug}
                onChange={(e) => setField('slug', e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 bg-stone-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">SKU *</label>
              <input
                required
                value={form.sku}
                onChange={(e) => setField('sku', e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Brand</label>
              <input
                value={form.brand}
                onChange={(e) => setField('brand', e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Description * (min 10 chars)</label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 resize-none"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Fabric Details</label>
              <input
                value={form.fabricDetails}
                onChange={(e) => setField('fabricDetails', e.target.value)}
                placeholder="100% Organic Cotton, 240 GSM"
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Size Chart Note</label>
              <input
                value={form.sizeChart}
                onChange={(e) => setField('sizeChart', e.target.value)}
                placeholder="Model is 6ft wearing size L"
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-semibold text-stone-900">Category *</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Category *</label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setField('categoryId', e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            {subCats.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Subcategory</label>
                <select
                  value={form.subcategoryId}
                  onChange={(e) => setField('subcategoryId', e.target.value)}
                  className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
                >
                  <option value="">Select subcategory</option>
                  {subCats.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-semibold text-stone-900">Pricing (BDT Taka)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Regular Price (৳) *</label>
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={form.priceMajor}
                onChange={(e) => setField('priceMajor', e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Discount Price (৳) — optional</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.discountPriceMajor}
                onChange={(e) => setField('discountPriceMajor', e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-semibold text-stone-900">Images (up to 6, at least 1 required)</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {form.images.map((img, i) => (
              <div key={i} className="space-y-2">
                <div className="w-full h-32 bg-stone-100 rounded-lg overflow-hidden border border-stone-200">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                      <span className="text-xs text-stone-400">Image {i + 1}</span>
                      <label className="cursor-pointer p-1.5 hover:bg-stone-200 rounded transition-colors">
                        <Upload className="w-4 h-4 text-stone-400" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploading}
                          onChange={(e) => {
                            const f = e.target.files?.[0]
                            if (f) uploadImage(i, f)
                          }}
                        />
                      </label>
                    </div>
                  )}
                </div>
                <input
                  type="url"
                  placeholder="Paste image URL"
                  value={img}
                  onChange={(e) => setImage(i, e.target.value)}
                  className="w-full border border-stone-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-stone-900">Variants *</h2>
            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-1 text-sm text-stone-600 hover:text-stone-900 border border-stone-200 px-3 py-1.5 rounded-lg hover:bg-stone-50"
            >
              <Plus className="w-4 h-4" /> Add Variant
            </button>
          </div>
          <div className="space-y-3">
            {variants.map((v, i) => (
              <div key={i} className="grid grid-cols-2 md:grid-cols-6 gap-3 p-3 bg-stone-50 rounded-lg items-end">
                <div>
                  <label className="block text-xs text-stone-500 mb-1">Size</label>
                  <select
                    value={v.size}
                    onChange={(e) => setVariantField(i, 'size', e.target.value)}
                    className="w-full border border-stone-200 rounded px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                  >
                    {SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-stone-500 mb-1">Color *</label>
                  <input
                    required
                    value={v.color}
                    onChange={(e) => setVariantField(i, 'color', e.target.value)}
                    placeholder="Black"
                    className="w-full border border-stone-200 rounded px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-500 mb-1">Stock *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={v.stock}
                    onChange={(e) => setVariantField(i, 'stock', e.target.value)}
                    className="w-full border border-stone-200 rounded px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-500 mb-1">Variant SKU *</label>
                  <input
                    required
                    value={v.variantSku}
                    onChange={(e) => setVariantField(i, 'variantSku', e.target.value)}
                    placeholder="SKU-BLK-M"
                    className="w-full border border-stone-200 rounded px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-500 mb-1">Price Override (৳)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={v.priceMajor}
                    onChange={(e) => setVariantField(i, 'priceMajor', e.target.value)}
                    placeholder="Optional"
                    className="w-full border border-stone-200 rounded px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-stone-900"
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <input
                    type="color"
                    value={v.colorHex}
                    onChange={(e) => setVariantField(i, 'colorHex', e.target.value)}
                    className="w-8 h-8 rounded border border-stone-200 cursor-pointer"
                    title="Color Swatch"
                  />
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariant(i)}
                      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-xl border border-stone-200 p-6 space-y-4">
          <h2 className="font-semibold text-stone-900">Status & Metadata</h2>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setField('isActive', e.target.checked)}
                className="w-4 h-4 accent-stone-900"
              />
              <span className="text-sm text-stone-700">Active (visible in store)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setField('isFeatured', e.target.checked)}
                className="w-4 h-4 accent-stone-900"
              />
              <span className="text-sm text-stone-700">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isTrending}
                onChange={(e) => setField('isTrending', e.target.checked)}
                className="w-4 h-4 accent-stone-900"
              />
              <span className="text-sm text-stone-700">Trending</span>
            </label>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Tags (comma-separated)</label>
            <input
              value={form.tags}
              onChange={(e) => setField('tags', e.target.value)}
              placeholder="oversized, cotton, summer"
              className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">SEO Title</label>
              <input
                value={form.seoTitle}
                onChange={(e) => setField('seoTitle', e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">SEO Description</label>
              <input
                value={form.seoDescription}
                onChange={(e) => setField('seoDescription', e.target.value)}
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900"
              />
            </div>
          </div>
        </section>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="bg-stone-900 text-white px-6 py-2.5 text-sm font-medium hover:bg-stone-700 disabled:opacity-50 transition-colors rounded-lg"
          >
            {submitting ? 'Creating…' : 'Create Product'}
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/products')}
            className="border border-stone-200 text-stone-700 px-6 py-2.5 text-sm font-medium hover:bg-stone-50 transition-colors rounded-lg"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
