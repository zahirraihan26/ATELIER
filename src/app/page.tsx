import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import { Banner } from "@/models/Banner";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { ProductVariant } from "@/models/ProductVariant";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

async function getHomepageData() {
  try {
    await connectDB();

    const [banners, categories, newArrivals, bestSellers, trending, discounted] =
      await Promise.all([
        Banner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
        Category.find({ parentId: null, isActive: true })
          .sort({ sortOrder: 1 })
          .lean(),
        Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(4).lean(),
        Product.find({ isActive: true }).sort({ soldCount: -1 }).limit(4).lean(),
        Product.find({ isActive: true, isTrending: true })
          .sort({ createdAt: -1 })
          .limit(4)
          .lean(),
        Product.find({
          isActive: true,
          discountPriceMinor: { $ne: null, $gt: 0 },
        })
          .sort({ createdAt: -1 })
          .limit(4)
          .lean(),
      ]);

    const allProducts = [...newArrivals, ...bestSellers, ...trending, ...discounted];
    const productIds = allProducts.map((p) => p._id);
    const variants = await ProductVariant.find({
      productId: { $in: productIds },
      isActive: true,
    }).lean();

    const variantMap = new Map<string, { stock: number }[]>();
    for (const v of variants) {
      const pid = v.productId.toString();
      const list = variantMap.get(pid) || [];
      list.push({ stock: v.stock });
      variantMap.set(pid, list);
    }

    const serialize = (list: typeof newArrivals) =>
      list.map((p) => ({
        _id: p._id.toString(),
        name: p.name,
        slug: p.slug,
        brand: p.brand,
        images: p.images,
        priceMinor: p.priceMinor,
        discountPriceMinor: p.discountPriceMinor,
        variants: variantMap.get(p._id.toString()) || [],
      }));

    return {
      banners,
      categories: categories.map((c) => ({
        _id: c._id.toString(),
        name: c.name,
        slug: c.slug,
        image: c.image,
      })),
      newArrivals: serialize(newArrivals),
      bestSellers: serialize(bestSellers),
      trending: serialize(trending),
      discounted: serialize(discounted),
    };
  } catch {
    return {
      banners: [],
      categories: [],
      newArrivals: [],
      bestSellers: [],
      trending: [],
      discounted: [],
    };
  }
}

export default async function HomePage() {
  const data = await getHomepageData();

  const heroBanner = data.banners.find((b) => b.placement === "HERO");
  const promoBanner = data.banners.find((b) => b.placement === "PROMO");
  const collectionBanner = data.banners.find((b) => b.placement === "COLLECTION");

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Hero Banner */}
      <section className="relative h-[72vh] min-h-[480px] max-h-[780px] w-full bg-stone-900 overflow-hidden">
        <Image
          src={
            heroBanner?.image ||
            "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85"
          }
          alt={heroBanner?.title || "ATELIER Seasonal Collection"}
          fill
          priority
          className="object-cover opacity-80"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-14 sm:pb-20 text-white">
          <span className="text-[11px] uppercase tracking-[0.24em] text-stone-300 mb-3">
            Seasonal Edit 2026
          </span>
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-medium tracking-tight max-w-2xl leading-[1.08]">
            {heroBanner?.title || "The Autumn/Winter Edit"}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-stone-200 max-w-xl leading-relaxed">
            {heroBanner?.subtitle ||
              "Architectural tailoring, natural fibers, and timeless silhouettes crafted for modern wardrobes."}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href={heroBanner?.ctaUrl || "/shop"}>
              <Button
                size="lg"
                className="bg-white text-stone-950 hover:bg-stone-200"
              >
                {heroBanner?.ctaText || "Explore Collection"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/shop/women">
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10"
              >
                Shop Women
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      {data.categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
                Curated Departments
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium mt-1">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs uppercase tracking-[0.14em] text-stone-900 hover:underline underline-offset-4"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/shop/${cat.slug}`}
                className="group relative aspect-[4/5] bg-stone-200 overflow-hidden"
              >
                {cat.image && (
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-2xl font-medium">
                      {cat.name}
                    </h3>
                    <p className="text-xs uppercase tracking-[0.16em] text-stone-200 mt-1">
                      Explore Edit
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {data.newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
                Just Landed
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium mt-1">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop?sort=newest"
              className="text-xs uppercase tracking-[0.14em] text-stone-900 hover:underline underline-offset-4"
            >
              Shop New
            </Link>
          </div>
          <ProductGrid products={data.newArrivals} />
        </section>
      )}

      {/* Promotional Editorial Split Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 bg-stone-900 text-white overflow-hidden">
          <div className="relative aspect-[4/3] lg:aspect-auto min-h-[340px]">
            <Image
              src={
                promoBanner?.image ||
                "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80"
              }
              alt={promoBanner?.title || "Atelier Heritage"}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="p-8 sm:p-14 lg:p-16 flex flex-col justify-center">
            <span className="text-[11px] uppercase tracking-[0.2em] text-stone-400">
              Featured Capsule
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium mt-3 leading-tight">
              {promoBanner?.title || "Dhakai Heritage & Contemporary Silk"}
            </h2>
            <p className="mt-4 text-sm text-stone-300 leading-relaxed max-w-md">
              {promoBanner?.subtitle ||
                "Limited-edition handloom Jamdani sarees and evening drapes crafted with artisanal precision."}
            </p>
            <div className="mt-8">
              <Link href={promoBanner?.ctaUrl || "/shop/women"}>
                <Button className="bg-white text-stone-950 hover:bg-stone-200">
                  {promoBanner?.ctaText || "Shop Women"}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      {data.bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
                Most Coveted
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium mt-1">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/shop?sort=best_selling"
              className="text-xs uppercase tracking-[0.14em] text-stone-900 hover:underline underline-offset-4"
            >
              View All
            </Link>
          </div>
          <ProductGrid products={data.bestSellers} />
        </section>
      )}

      {/* Trending & Discounts */}
      {data.discounted.length > 0 && (
        <section className="bg-stone-100 py-14 border-y border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
                  Limited Offers
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium mt-1">
                  Seasonal Markdowns
                </h2>
              </div>
              <Link
                href="/shop?discounted=true"
                className="text-xs uppercase tracking-[0.14em] text-stone-900 hover:underline underline-offset-4"
              >
                Shop Offers
              </Link>
            </div>
            <ProductGrid products={data.discounted} />
          </div>
        </section>
      )}

      {/* Featured Collection Banner */}
      {collectionBanner && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative h-[400px] bg-stone-900 overflow-hidden flex items-center">
            <Image
              src={collectionBanner.image}
              alt={collectionBanner.title}
              fill
              className="object-cover opacity-70"
              sizes="100vw"
            />
            <div className="relative z-10 p-8 sm:p-16 text-white max-w-xl">
              <h2 className="font-serif text-3xl sm:text-4xl font-medium">
                {collectionBanner.title}
              </h2>
              <p className="mt-3 text-sm text-stone-200">
                {collectionBanner.subtitle}
              </p>
              <Link
                href={collectionBanner.ctaUrl || "/shop/men"}
                className="inline-block mt-6"
              >
                <Button className="bg-white text-stone-950 hover:bg-stone-200">
                  {collectionBanner.ctaText || "Shop Collection"}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Brand Guarantees & Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-y border-stone-200 py-10">
          <div className="flex items-start gap-4">
            <Truck className="w-6 h-6 text-stone-800 shrink-0 stroke-[1.5]" />
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                Nationwide Delivery
              </h3>
              <p className="text-sm text-stone-500 mt-1">
                24–48h express dispatch inside Dhaka & reliable courier across
                Bangladesh.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <RotateCcw className="w-6 h-6 text-stone-800 shrink-0 stroke-[1.5]" />
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                7-Day Easy Exchange
              </h3>
              <p className="text-sm text-stone-500 mt-1">
                Hassle-free size exchanges on unworn garments with original tags.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <ShieldCheck className="w-6 h-6 text-stone-800 shrink-0 stroke-[1.5]" />
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                Verified Craftsmanship
              </h3>
              <p className="text-sm text-stone-500 mt-1">
                100% authentic natural fabrics, secure COD, Stripe & SSLCOMMERZ
                checkout.
              </p>
            </div>
          </div>
        </div>

        {/* Customer Testimonials */}
        <div>
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
              Client Notes
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium mt-1">
              Worn & Loved
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  "The Supima oversized tee has the exact heavyweight drape I have been looking for. Packaging and Dhaka delivery were seamless.",
                author: "Tanvir Ahmed · Dhaka",
              },
              {
                quote:
                  "Ordered the Silk-Drape Midi Dress for an evening reception. The stitching and fabric finish rival international luxury houses.",
                author: "Nusrat Jahan · Chattogram",
              },
              {
                quote:
                  "True-to-size tailoring on the linen mandarin shirt. Breathable even in peak summer humidity.",
                author: "Farhan Karim · Sylhet",
              },
            ].map((t, idx) => (
              <div
                key={idx}
                className="bg-white border border-stone-200 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 text-stone-900 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-stone-900" />
                    ))}
                  </div>
                  <p className="text-sm text-stone-700 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <p className="text-xs uppercase tracking-wider text-stone-500 mt-5">
                  {t.author}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
