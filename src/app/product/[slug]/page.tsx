import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug } from "@/services/product.service";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductDetailActions } from "@/components/product/ProductDetailActions";
import { ProductGrid } from "@/components/product/ProductGrid";
import { ProductReviewsSection } from "@/components/product/ProductReviewsSection";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) return { title: "Product Not Found" };
  const { product } = data;
  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || (product.description as string).slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.seoDescription || (product.description as string).slice(0, 160),
      images: product.images[0] ? [{ url: (product.images[0] as { url: string }).url }] : [],
      type: "website",
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);

  if (!data) {
    notFound();
  }

  const { product, variants, reviews, related } = data;

  const serializedProduct = {
    _id: product._id.toString(),
    name: product.name as string,
    brand: product.brand as string,
    description: product.description as string,
    fabricDetails: (product.fabricDetails as string | undefined) || undefined,
    sizeChart: (product.sizeChart as string | undefined) || undefined,
    priceMinor: product.priceMinor as number,
    discountPriceMinor: product.discountPriceMinor as number | null,
    images: product.images as { url: string; alt?: string }[],
    tags: product.tags as string[],
    ratingAverage: product.ratingAverage as number,
    ratingCount: product.ratingCount as number,
    soldCount: product.soldCount as number,
    slug: product.slug as string,
  };

  const serializedVariants = variants.map((v) => ({
    _id: v._id,
    size: v.size,
    color: v.color,
    colorHex: v.colorHex,
    stock: v.stock,
    priceMinor: v.priceMinor,
    image: v.image,
  }));

  const relatedProducts = related.map((r) => ({
    _id: r._id.toString(),
    name: r.name as string,
    slug: r.slug as string,
    brand: r.brand as string,
    images: r.images as { url: string; alt?: string }[],
    priceMinor: r.priceMinor as number,
    discountPriceMinor: r.discountPriceMinor as number | null,
    variants: [],
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Product Detail */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
        <ProductGallery images={serializedProduct.images} />
        <ProductDetailActions
          product={serializedProduct}
          variants={serializedVariants}
        />
      </div>

      {/* Reviews */}
      <ProductReviewsSection
        productId={product._id.toString()}
        initialReviews={reviews.map((r) => ({
          _id: r._id.toString(),
          rating: r.rating as number,
          title: (r.title as string | undefined) || undefined,
          comment: r.comment as string,
          createdAt: r.createdAt.toString(),
          userName: (r.userId as unknown as { name?: string })?.name || "Customer",
          isApproved: r.isApproved as boolean,
        }))}
      />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-stone-200">
          <h2 className="font-serif text-2xl font-medium mb-8">
            You May Also Like
          </h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
}
