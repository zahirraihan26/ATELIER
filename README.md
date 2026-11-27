# ATELIER — Premium Clothing E-Commerce Platform

A full-stack, production-oriented single-vendor clothing e-commerce platform built with **Next.js 15 App Router**, **TypeScript**, **Tailwind CSS v4**, **MongoDB + Mongoose**, **Zustand**, **TanStack Query**, **Stripe**, **SSLCOMMERZ**, and **Cloudinary**.

---

## Features

- **Customer Storefront**:
  - Editorial homepage with dynamic hero/promo/collection banners, featured categories, new arrivals, best sellers, discounted pieces, and newsletter signup
  - Full `/shop` catalog with category, subcategory, size, color, price range, stock, discount filters, sorting, and pagination
  - Dynamic category pages (`/shop/[slug]` & `/shop/category/[slug]`)
  - Search page (`/search`) with suggestions and recent search history
  - Product detail page (`/product/[slug]`) with image zoom, color & size variant selection, live variant stock, wishlist toggle, and verified buyer reviews
  - Persistent cart (`/cart` + sliding CartDrawer) with guest-to-user cart merge on login
  - Wishlist (`/wishlist`), Checkout (`/checkout`) with coupon validation, delivery charge calculation (Inside/Outside Dhaka), and **Cash on Delivery**, **Stripe**, and **SSLCOMMERZ** payment flows
  - Customer Dashboard (`/profile`, `/profile/settings`, `/my-orders`, `/my-orders/[id]`, `/addresses`, `/track-order`)
- **Admin Dashboard** (`/admin`):
  - Overview with real-time revenue, orders, customers, low-stock alerts, and 30-day sales chart
  - Product & Variant CRUD (`/admin/products`, `/admin/products/add`, `/admin/products/[id]/edit`) with Cloudinary upload & URL support
  - Category & Subcategory tree management (`/admin/categories`)
  - Order management & status/payment updates with timeline & automatic stock restoration on cancellation (`/admin/orders`, `/admin/orders/[id]`)
  - Customer management (`/admin/customers`)
  - Variant-level Inventory management & stock movement history (`/admin/inventory`)
  - Coupon management (`/admin/coupons`)
  - Banner management (`/admin/banners`)
  - Review moderation (`/admin/reviews`)
  - Sales reports & CSV export (`/admin/reports`)
  - Store settings (`/admin/settings`)

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and configure your credentials:

```bash
cp .env.example .env.local
```

Required variables:
- `MONGODB_URI` — MongoDB Atlas or local MongoDB connection string
- `JWT_SECRET` — Strong random secret for signing httpOnly JWT session cookies
- `NEXT_PUBLIC_APP_URL` — e.g. `http://localhost:3000`

Optional integrations:
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — For admin image file uploads
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — For Stripe Checkout
- `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, `SSLCOMMERZ_SANDBOX` — For SSLCOMMERZ (Bangladesh)

### 3. Seed the Database

```bash
npm run seed
```

Default seeded credentials:
- **Admin**: `admin@atelier.com` / `Admin@123456`
- **Customer**: `customer@atelier.com` / `Customer@123456`

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Security & Architecture Notes

- All prices are stored and calculated in **integer minor units (paisa: ৳1 = 100 paisa)** to prevent floating-point rounding errors.
- Checkout recalculates all item prices, discounts, coupons, and delivery charges strictly on the server.
- Stock decrements use atomic `findOneAndUpdate` with `$gte: quantity` guards to prevent overselling.
- Payment statuses are verified server-side via Stripe Webhooks (`stripe.webhooks.constructEvent`) and SSLCOMMERZ Server-to-Server Validation API.
- Admin routes and API endpoints enforce server-side `ADMIN` role verification via `requireAdmin()`.
