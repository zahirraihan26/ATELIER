import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import { getInitialShopData } from "@/services/shop-ssr";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kids Fashion & Clothing",
  description: "Soft, breathable organic cotton apparel made for everyday play and movement.",
};

export default async function ShopKidsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const initialData = await getInitialShopData({
    categorySlug: "kids",
    page,
    limit: 8,
  });

  return (
    <ShopCatalogClient
      initialCategory="kids"
      initialData={initialData}
      title="Kids Collection"
      subtitle="Gentle natural fibers and thoughtful silhouettes for little ones."
    />
  );
}
