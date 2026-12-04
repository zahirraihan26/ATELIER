import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import { getInitialShopData } from "@/services/shop-ssr";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const cat = await Category.findOne({ slug, isActive: true }).lean();
  if (!cat) return { title: "Category Not Found" };
  return {
    title: `${cat.name} Collection`,
    description: cat.description || `Explore ${cat.name} apparel at ATELIER.`,
  };
}

export default async function CategorySlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  await connectDB();
  const category = await Category.findOne({ slug, isActive: true }).lean();

  if (!category) {
    notFound();
  }

  const initialData = await getInitialShopData({
    categorySlug: category.slug,
    page,
    limit: 8,
  });

  return (
    <ShopCatalogClient
      initialCategory={category.slug}
      initialData={initialData}
      title={category.name}
      subtitle={category.description}
    />
  );
}
