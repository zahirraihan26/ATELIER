import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import { getInitialShopData } from "@/services/shop-ssr";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Apparel",
  description:
    "Browse the complete ATELIER clothing collection — tailored shirts, dresses, denim, sarees, and everyday essentials.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const initialData = await getInitialShopData({
    page,
    limit: 8,
  });

  return (
    <ShopCatalogClient
      initialData={initialData}
      title="All Apparel"
      subtitle="Contemporary garments crafted from natural cotton, European linen, and artisanal handloom weaves."
    />
  );
}
