import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import { getInitialShopData } from "@/services/shop-ssr";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Women's Fashion & Apparel",
  description: "Modern dresses, tops, relaxed trousers, and curated feminine essentials.",
};

export default async function ShopWomenPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const initialData = await getInitialShopData({
    categorySlug: "women",
    page,
    limit: 8,
  });

  return (
    <ShopCatalogClient
      initialCategory="women"
      initialData={initialData}
      title="Women's Collection"
      subtitle="Effortless elegance crafted from lightweight, premium textiles."
    />
  );
}
