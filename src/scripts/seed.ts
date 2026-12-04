import { config } from "dotenv";
import { resolve } from "path";

// Load .env.local first (Next.js convention), then fall back to .env
config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../lib/mongodb";
import {
  User,
  Category,
  Product,
  ProductVariant,
  Banner,
  Coupon,
  StoreSettings,
} from "../models";

async function seed() {
  console.log("Connecting to MongoDB...");
  await connectDB();

  console.log("Seeding StoreSettings...");
  await StoreSettings.findOneAndUpdate(
    { key: "default" },
    {
      key: "default",
      storeName: "ATELIER",
      announcementText:
        "Complimentary delivery on orders over ৳3,500 · New Autumn/Winter Collection",
      announcementActive: true,
      insideDhakaChargeMinor: 7000,
      outsideDhakaChargeMinor: 13000,
      freeShippingThresholdMinor: 350000,
      lowStockThreshold: 5,
      supportEmail: "concierge@atelier-store.com",
      supportPhone: "+880 1700-000000",
    },
    { upsert: true, new: true }
  );

  console.log("Seeding Users (Admin & Demo Customer)...");
  const adminHash = await bcrypt.hash("Admin@123456", 12);
  await User.findOneAndUpdate(
    { email: "admin@atelier.com" },
    {
      name: "Atelier Admin",
      email: "admin@atelier.com",
      passwordHash: adminHash,
      phone: "+8801700000001",
      role: "ADMIN",
      isActive: true,
      emailVerified: true,
    },
    { upsert: true, new: true }
  );

  const customerHash = await bcrypt.hash("Customer@123456", 12);
  await User.findOneAndUpdate(
    { email: "customer@atelier.com" },
    {
      name: "Amina Rahman",
      email: "customer@atelier.com",
      passwordHash: customerHash,
      phone: "+8801700000002",
      role: "CUSTOMER",
      isActive: true,
      emailVerified: true,
    },
    { upsert: true, new: true }
  );

  console.log("Seeding Categories & Subcategories...");
  const categoryTree = [
    {
      name: "Men",
      slug: "men",
      description: "Tailored essentials, contemporary shirts, and refined outerwear.",
      image:
        "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80",
      sortOrder: 1,
      children: [
        { name: "T-Shirts", slug: "men-t-shirts" },
        { name: "Shirts", slug: "men-shirts" },
        { name: "Pants", slug: "men-pants" },
        { name: "Jeans", slug: "men-jeans" },
        { name: "Hoodies", slug: "men-hoodies" },
        { name: "Jackets", slug: "men-jackets" },
      ],
    },
    {
      name: "Women",
      slug: "women",
      description: "Effortless silhouettes, silk drapes, and modern everyday luxury.",
      image:
        "https://images.unsplash.com/photo-1483985988635-767283938239?auto=format&fit=crop&w=900&q=80",
      sortOrder: 2,
      children: [
        { name: "Dresses", slug: "women-dresses" },
        { name: "Tops", slug: "women-tops" },
        { name: "Sarees", slug: "women-sarees" },
        { name: "Pants", slug: "women-pants" },
        { name: "Jackets", slug: "women-jackets" },
      ],
    },
    {
      name: "Kids",
      slug: "kids",
      description: "Soft organic cottons and playful, durable everyday wear.",
      image:
        "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80",
      sortOrder: 3,
      children: [
        { name: "T-Shirts", slug: "kids-t-shirts" },
        { name: "Pants", slug: "kids-pants" },
        { name: "Dresses", slug: "kids-dresses" },
      ],
    },
  ];

  const catMap = new Map<string, mongoose.Types.ObjectId>();

  for (const parent of categoryTree) {
    const parentDoc = await Category.findOneAndUpdate(
      { slug: parent.slug },
      {
        name: parent.name,
        slug: parent.slug,
        description: parent.description,
        image: parent.image,
        parentId: null,
        isActive: true,
        sortOrder: parent.sortOrder,
      },
      { upsert: true, new: true }
    );
    catMap.set(parent.slug, parentDoc._id);

    for (let i = 0; i < parent.children.length; i++) {
      const child = parent.children[i];
      const childDoc = await Category.findOneAndUpdate(
        { slug: child.slug },
        {
          name: child.name,
          slug: child.slug,
          parentId: parentDoc._id,
          isActive: true,
          sortOrder: i + 1,
        },
        { upsert: true, new: true }
      );
      catMap.set(child.slug, childDoc._id);
    }
  }

  console.log("Seeding Products & Variants...");
  const productsSeed = [
    {
      name: "Premium Oversized Supima T-Shirt",
      slug: "premium-oversized-supima-t-shirt",
      sku: "ATL-M-TS01",
      brand: "ATELIER",
      description:
        "Crafted from 240GSM combed Supima cotton with a relaxed dropped-shoulder silhouette and ribbed crew neckline.",
      fabricDetails: "100% Organic Supima Cotton · 240 GSM · Pre-shrunk",
      sizeChart: "M: Chest 42\", Length 28\" | L: Chest 44\", Length 29\" | XL: Chest 46\", Length 30\"",
      catSlug: "men",
      subSlug: "men-t-shirts",
      priceMinor: 165000, // 1,650 BDT
      discountPriceMinor: 135000, // 1,350 BDT
      isFeatured: true,
      isTrending: true,
      tags: ["oversized", "cotton", "essential", "new-arrival"],
      soldCount: 142,
      images: [
        {
          url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
          alt: "Premium Oversized Supima T-Shirt front",
        },
        {
          url: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80",
          alt: "Premium Oversized Supima T-Shirt black",
        },
      ],
      variants: [
        { size: "M", color: "Black", colorHex: "#1c1917", stock: 15 },
        { size: "L", color: "Black", colorHex: "#1c1917", stock: 10 },
        { size: "M", color: "White", colorHex: "#fafaf9", stock: 8 },
        { size: "L", color: "White", colorHex: "#fafaf9", stock: 5 },
      ],
    },
    {
      name: "Tailored Linen Blend Mandarin Shirt",
      slug: "tailored-linen-blend-mandarin-shirt",
      sku: "ATL-M-SH02",
      brand: "ATELIER",
      description:
        "Breathable European flax-linen blend shirt featuring a clean mandarin collar, mother-of-pearl buttons, and curved hem.",
      fabricDetails: "55% Linen, 45% Combed Cotton · Breathable weave",
      sizeChart: "M: Chest 41\", Length 28.5\" | L: Chest 43\", Length 29.5\"",
      catSlug: "men",
      subSlug: "men-shirts",
      priceMinor: 285000,
      discountPriceMinor: null,
      isFeatured: true,
      isTrending: false,
      tags: ["linen", "shirt", "summer", "tailored"],
      soldCount: 89,
      images: [
        {
          url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
          alt: "Tailored Linen Blend Shirt",
        },
        {
          url: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80",
          alt: "Tailored Linen Blend Shirt detail",
        },
      ],
      variants: [
        { size: "M", color: "Beige", colorHex: "#d6cfc7", stock: 12 },
        { size: "L", color: "Beige", colorHex: "#d6cfc7", stock: 9 },
        { size: "M", color: "White", colorHex: "#fafaf9", stock: 14 },
        { size: "XL", color: "White", colorHex: "#fafaf9", stock: 6 },
      ],
    },
    {
      name: "Structured Wool-Blend Trench Coat",
      slug: "structured-wool-blend-trench-coat",
      sku: "ATL-M-JK03",
      brand: "ATELIER STUDIO",
      description:
        "Minimalist double-breasted coat with sharp lapels, storm welt pockets, and satin interior lining.",
      fabricDetails: "70% Wool, 30% Recycled Polyester · Fully lined",
      catSlug: "men",
      subSlug: "men-jackets",
      priceMinor: 780000,
      discountPriceMinor: 649000,
      isFeatured: true,
      isTrending: true,
      tags: ["coat", "outerwear", "winter", "minimalist"],
      soldCount: 64,
      images: [
        {
          url: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
          alt: "Structured Wool-Blend Trench Coat",
        },
      ],
      variants: [
        { size: "M", color: "Charcoal", colorHex: "#44403c", stock: 7 },
        { size: "L", color: "Charcoal", colorHex: "#44403c", stock: 5 },
        { size: "L", color: "Camel", colorHex: "#b48a5a", stock: 4 },
      ],
    },
    {
      name: "Heavyweight Loopback Fleece Hoodie",
      slug: "heavyweight-loopback-fleece-hoodie",
      sku: "ATL-M-HD04",
      brand: "ATELIER",
      description:
        "420GSM French terry hoodie with double-layered hood, concealed side seam pockets, and tonal embroidery.",
      fabricDetails: "100% Cotton French Terry · 420 GSM",
      catSlug: "men",
      subSlug: "men-hoodies",
      priceMinor: 320000,
      discountPriceMinor: 279000,
      isFeatured: false,
      isTrending: true,
      tags: ["hoodie", "streetwear", "winter"],
      soldCount: 118,
      images: [
        {
          url: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
          alt: "Heavyweight Loopback Fleece Hoodie",
        },
      ],
      variants: [
        { size: "M", color: "Heather Gray", colorHex: "#a8a29e", stock: 18 },
        { size: "L", color: "Heather Gray", colorHex: "#a8a29e", stock: 12 },
        { size: "M", color: "Black", colorHex: "#1c1917", stock: 10 },
      ],
    },
    {
      name: "Selvedge Straight-Fit Raw Denim",
      slug: "selvedge-straight-fit-raw-denim",
      sku: "ATL-M-JN05",
      brand: "ATELIER",
      description:
        "13.5oz Japanese-inspired selvedge denim cut in a timeless straight leg with antique brass hardware.",
      fabricDetails: "99% Cotton, 1% Elastane · 13.5oz Denim",
      catSlug: "men",
      subSlug: "men-jeans",
      priceMinor: 360000,
      discountPriceMinor: null,
      isFeatured: false,
      isTrending: false,
      tags: ["denim", "jeans", "essential"],
      soldCount: 73,
      images: [
        {
          url: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80",
          alt: "Selvedge Straight-Fit Raw Denim",
        },
      ],
      variants: [
        { size: "30", color: "Indigo", colorHex: "#1e3a5f", stock: 10 },
        { size: "32", color: "Indigo", colorHex: "#1e3a5f", stock: 14 },
        { size: "34", color: "Indigo", colorHex: "#1e3a5f", stock: 8 },
      ],
    },
    {
      name: "Silk-Drape Pleated Midi Dress",
      slug: "silk-drape-pleated-midi-dress",
      sku: "ATL-W-DR01",
      brand: "ATELIER FEMME",
      description:
        "Fluid satin-finish midi dress with asymmetric waist pleating and subtle keyhole back closure.",
      fabricDetails: "100% Mulberry Viscose Satin · Delicate dry clean",
      catSlug: "women",
      subSlug: "women-dresses",
      priceMinor: 495000,
      discountPriceMinor: 425000,
      isFeatured: true,
      isTrending: true,
      tags: ["dress", "evening", "midi", "best-seller"],
      soldCount: 156,
      images: [
        {
          url: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
          alt: "Silk-Drape Pleated Midi Dress",
        },
        {
          url: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=80",
          alt: "Silk-Drape Pleated Midi Dress side",
        },
      ],
      variants: [
        { size: "S", color: "Champagne", colorHex: "#e6d7c3", stock: 9 },
        { size: "M", color: "Champagne", colorHex: "#e6d7c3", stock: 12 },
        { size: "M", color: "Noir", colorHex: "#1c1917", stock: 11 },
        { size: "L", color: "Noir", colorHex: "#1c1917", stock: 6 },
      ],
    },
    {
      name: "Handloom Jamdani Heritage Saree",
      slug: "handloom-jamdani-heritage-saree",
      sku: "ATL-W-SR02",
      brand: "ATELIER HERITAGE",
      description:
        "Artisanal Dhakai Jamdani weave with delicate geometric motifs and contrasting zari border, paired with unstitched blouse piece.",
      fabricDetails: "Fine Muslin Cotton & Silk Blend · Handwoven",
      catSlug: "women",
      subSlug: "women-sarees",
      priceMinor: 890000,
      discountPriceMinor: 790000,
      isFeatured: true,
      isTrending: true,
      tags: ["saree", "jamdani", "heritage", "festive"],
      soldCount: 94,
      images: [
        {
          url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
          alt: "Handloom Jamdani Heritage Saree",
        },
      ],
      variants: [
        { size: "Free Size", color: "Ivory Gold", colorHex: "#f5efe6", stock: 8 },
        { size: "Free Size", color: "Crimson", colorHex: "#7f1d1d", stock: 5 },
      ],
    },
    {
      name: "Ribbed Merino Knit Mock-Neck Top",
      slug: "ribbed-merino-knit-mock-neck-top",
      sku: "ATL-W-TP03",
      brand: "ATELIER FEMME",
      description:
        "Fine-gauge ribbed knit top engineered for seamless layering under blazers or worn solo.",
      fabricDetails: "80% Merino Wool, 20% Silk",
      catSlug: "women",
      subSlug: "women-tops",
      priceMinor: 240000,
      discountPriceMinor: null,
      isFeatured: false,
      isTrending: true,
      tags: ["knit", "top", "minimal"],
      soldCount: 81,
      images: [
        {
          url: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=80",
          alt: "Ribbed Merino Knit Top",
        },
      ],
      variants: [
        { size: "S", color: "Espresso", colorHex: "#451a03", stock: 12 },
        { size: "M", color: "Espresso", colorHex: "#451a03", stock: 10 },
        { size: "S", color: "Cream", colorHex: "#f5f5f4", stock: 14 },
      ],
    },
    {
      name: "High-Waist Wide-Leg Tailored Trousers",
      slug: "high-waist-wide-leg-tailored-trousers",
      sku: "ATL-W-PT04",
      brand: "ATELIER FEMME",
      description:
        "Elongated wide-leg silhouette with front pleats, concealed hook-and-bar fastening, and fluid drape.",
      fabricDetails: "68% Tencel, 32% Linen",
      catSlug: "women",
      subSlug: "women-pants",
      priceMinor: 345000,
      discountPriceMinor: 295000,
      isFeatured: true,
      isTrending: false,
      tags: ["trousers", "office", "tailored"],
      soldCount: 67,
      images: [
        {
          url: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80",
          alt: "High-Waist Wide-Leg Tailored Trousers",
        },
      ],
      variants: [
        { size: "S", color: "Sand", colorHex: "#d6cfc7", stock: 9 },
        { size: "M", color: "Sand", colorHex: "#d6cfc7", stock: 11 },
        { size: "M", color: "Black", colorHex: "#1c1917", stock: 13 },
      ],
    },
    {
      name: "Double-Breasted Cropped Bouclé Jacket",
      slug: "double-breasted-cropped-boucle-jacket",
      sku: "ATL-W-JK05",
      brand: "ATELIER STUDIO",
      description:
        "Textured bouclé jacket with structured shoulders and brushed gold-tone buttons.",
      fabricDetails: "60% Cotton, 40% Acrylic Bouclé",
      catSlug: "women",
      subSlug: "women-jackets",
      priceMinor: 560000,
      discountPriceMinor: null,
      isFeatured: false,
      isTrending: true,
      tags: ["jacket", "boucle", "outerwear"],
      soldCount: 43,
      images: [
        {
          url: "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=900&q=80",
          alt: "Double-Breasted Cropped Bouclé Jacket",
        },
      ],
      variants: [
        { size: "S", color: "Ivory", colorHex: "#fafaf9", stock: 6 },
        { size: "M", color: "Ivory", colorHex: "#fafaf9", stock: 8 },
      ],
    },
    {
      name: "Kids Organic Cotton Graphic Tee",
      slug: "kids-organic-cotton-graphic-tee",
      sku: "ATL-K-TS01",
      brand: "ATELIER KIDS",
      description:
        "Ultra-soft GOTS-certified organic cotton jersey tee designed for all-day comfort and play.",
      fabricDetails: "100% Organic Cotton · 190 GSM",
      catSlug: "kids",
      subSlug: "kids-t-shirts",
      priceMinor: 95000,
      discountPriceMinor: 79000,
      isFeatured: false,
      isTrending: false,
      tags: ["kids", "organic", "cotton"],
      soldCount: 52,
      images: [
        {
          url: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=80",
          alt: "Kids Organic Cotton Tee",
        },
      ],
      variants: [
        { size: "4-5Y", color: "Oatmeal", colorHex: "#e7e5e4", stock: 14 },
        { size: "6-7Y", color: "Oatmeal", colorHex: "#e7e5e4", stock: 12 },
        { size: "8-9Y", color: "Sage", colorHex: "#84a98c", stock: 9 },
      ],
    },
    {
      name: "Kids Smocked Linen Summer Dress",
      slug: "kids-smocked-linen-summer-dress",
      sku: "ATL-K-DR02",
      brand: "ATELIER KIDS",
      description:
        "Breathable linen-cotton sundress with hand-smocked bodice and flutter sleeves.",
      fabricDetails: "55% Linen, 45% Cotton",
      catSlug: "kids",
      subSlug: "kids-dresses",
      priceMinor: 155000,
      discountPriceMinor: null,
      isFeatured: true,
      isTrending: false,
      tags: ["kids", "dress", "linen"],
      soldCount: 38,
      images: [
        {
          url: "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=900&q=80",
          alt: "Kids Smocked Linen Summer Dress",
        },
      ],
      variants: [
        { size: "4-5Y", color: "Blush", colorHex: "#fbcfe8", stock: 10 },
        { size: "6-7Y", color: "Blush", colorHex: "#fbcfe8", stock: 8 },
      ],
    },
  ];

  for (const p of productsSeed) {
    const categoryId = catMap.get(p.catSlug)!;
    const subcategoryId = catMap.get(p.subSlug) || null;

    const productDoc = await Product.findOneAndUpdate(
      { slug: p.slug },
      {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        brand: p.brand,
        description: p.description,
        fabricDetails: p.fabricDetails,
        sizeChart: p.sizeChart,
        categoryId,
        subcategoryId,
        images: p.images,
        priceMinor: p.priceMinor,
        discountPriceMinor: p.discountPriceMinor,
        isFeatured: p.isFeatured,
        isTrending: p.isTrending,
        isActive: true,
        tags: p.tags,
        soldCount: p.soldCount,
        ratingAverage: 4.8,
        ratingCount: 12,
        seoTitle: `${p.name} | ATELIER`,
        seoDescription: p.description.slice(0, 155),
      },
      { upsert: true, new: true }
    );

    for (const v of p.variants) {
      const variantSku = `${p.sku}-${v.color.replace(/\s+/g, "").slice(0, 3).toUpperCase()}-${v.size.replace(/\s+/g, "").toUpperCase()}`;
      await ProductVariant.findOneAndUpdate(
        { productId: productDoc._id, size: v.size, color: v.color },
        {
          productId: productDoc._id,
          size: v.size,
          color: v.color,
          colorHex: v.colorHex,
          variantSku,
          stock: v.stock,
          isActive: true,
        },
        { upsert: true, new: true }
      );
    }
  }

  console.log("Seeding Banners...");
  await Banner.deleteMany({});
  await Banner.insertMany([
    {
      title: "The Autumn/Winter Edit",
      subtitle: "Architectural tailoring, natural fibers, and timeless silhouettes crafted for modern wardrobes.",
      image:
        "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85",
      ctaText: "Explore Collection",
      ctaUrl: "/shop",
      placement: "HERO",
      isActive: true,
      sortOrder: 1,
    },
    {
      title: "Dhakai Heritage & Contemporary Silk",
      subtitle: "Limited-edition handloom Jamdani sarees and evening drapes.",
      image:
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80",
      ctaText: "Shop Women",
      ctaUrl: "/shop/women",
      placement: "PROMO",
      isActive: true,
      sortOrder: 1,
    },
    {
      title: "Essential Menswear",
      subtitle: "Supima cotton tees, European linen shirts, and raw selvedge denim.",
      image:
        "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1600&q=80",
      ctaText: "Shop Men",
      ctaUrl: "/shop/men",
      placement: "COLLECTION",
      isActive: true,
      sortOrder: 1,
    },
  ]);

  console.log("Seeding Coupons...");
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);

  await Coupon.findOneAndUpdate(
    { code: "WELCOME10" },
    {
      code: "WELCOME10",
      description: "10% off your first order (max ৳500 discount)",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderMinor: 100000, // 1,000 BDT
      maxDiscountMinor: 50000, // 500 BDT
      expiresAt: nextYear,
      usageLimit: 500,
      perCustomerLimit: 1,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  await Coupon.findOneAndUpdate(
    { code: "FLAT300" },
    {
      code: "FLAT300",
      description: "Flat ৳300 off orders above ৳2,000",
      discountType: "FIXED",
      discountValue: 30000, // 300 BDT in paisa
      minOrderMinor: 200000, // 2,000 BDT
      maxDiscountMinor: 30000,
      expiresAt: nextYear,
      usageLimit: 200,
      perCustomerLimit: 3,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  console.log("Seeding completed successfully!");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
