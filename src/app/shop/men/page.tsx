import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import { getInitialShopData } from "@/services/shop-ssr";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Men's Fashion & Apparel",
  description: "Contemporary men's tailoring, minimalist tees, shirts, pants, and outerwear.",
};

export default async function ShopMenPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const initialData = await getInitialShopData({
    categorySlug: "men",
    page,
    limit: 8,
  });

  return (
    <ShopCatalogClient
      initialCategory="men"
      initialData={initialData}
      title="Men's Collection"
      subtitle="Refined wardrobe essentials designed for modern daily life."
    />
  );
}
