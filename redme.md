## DATABASE TECHNOLOGY — MONGODB

Use MongoDB Atlas as the primary cloud database.

Use Mongoose ODM for database modeling, validation, relationships and queries.

IMPORTANT:
- Do NOT use PostgreSQL.
- Do NOT use Prisma ORM.
- Do NOT use Supabase PostgreSQL.
- Use MongoDB Atlas + Mongoose only.

### Required Mongoose Models

Create properly structured models for:

1. User
2. Address
3. Category
4. Product
5. ProductVariant
6. Cart
7. CartItem
8. Wishlist
9. WishlistItem
10. Order
11. OrderItem
12. Payment
13. Coupon
14. CouponUsage
15. Review
16. Banner
17. InventoryHistory
18. NewsletterSubscriber

### Database Requirements

- Use ObjectId references where appropriate.
- Define proper schemas.
- Add validation rules.
- Add indexes for frequently searched fields.
- Use timestamps.
- Use populate where appropriate.
- Use MongoDB transactions for critical order and inventory operations where supported by the MongoDB deployment.
- Prevent duplicate payment processing.
- Prevent stock overselling.
- Use atomic inventory updates.
- Store monetary values using integer minor units (such as paisa) or another safe decimal representation.
- Implement proper error handling.
- Create a reusable MongoDB connection utility.
- Never create a new database connection for every request.

### Environment Variables

Create `.env.example`:

MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clothing_store

Do not hardcode credentials.

### Project Structure

src/
  lib/
    mongodb.ts
  models/
    User.ts
    Product.ts
    Category.ts
    ProductVariant.ts
    Cart.ts
    Order.ts
    Payment.ts
    Coupon.ts
    Review.ts
    Address.ts
    Banner.ts
    InventoryHistory.ts
  services/
  controllers/
  validations/

Use Mongoose consistently throughout the entire application.# MASTER DEVELOPMENT PROMPT — PREMIUM CLOTHING E-COMMERCE PLATFORM

## Project Overview

Build a complete, modern, production-oriented clothing e-commerce platform inspired by the shopping experience of Daraz, Zara, H&M and premium fashion stores.

This is a single-vendor clothing store, NOT a multi-vendor marketplace.

The platform should have a premium, modern, responsive design and fully functional frontend, backend, database, authentication, product management, inventory, shopping cart, checkout, payment integration, order management, customer dashboard and admin dashboard.

Do not build only a UI prototype. Implement actual functional features, database operations, validations, authentication, protected routes and business logic.

---

# 1. TECHNOLOGY STACK

Use the following technologies:

- Next.js App Router
- TypeScript
- Tailwind CSS
- Shadcn UI
- PostgreSQL
- Prisma ORM
- Supabase PostgreSQL
- Supabase Auth or a properly implemented authentication solution
- TanStack Query where appropriate
- Zustand for client-side cart state where appropriate
- Zod for form and API validation
- React Hook Form
- Cloudinary for product image uploads
- Stripe for supported online payment integration
- Bangladesh-friendly payment gateway integration architecture for SSLCOMMERZ
- Cash on Delivery (COD)
- Framer Motion for animations
- Lucide React for icons

Use current stable versions and compatible dependencies.

---

# 2. DESIGN SYSTEM

Create a premium fashion brand experience.

Design inspiration:
- Zara
- H&M
- Daraz
- Modern minimalist fashion stores

Design requirements:

- Clean, modern and premium UI
- White/off-white background
- Black primary typography
- Beige, gray and subtle accent colors
- Consistent spacing
- Responsive layout
- Modern typography
- Large fashion banners
- Beautiful product cards
- Smooth animations
- Loading skeletons
- Empty states
- Error states
- Toast notifications
- Modal dialogs
- Mobile-first responsive design
- Accessible UI components
- Proper hover states
- Sticky navigation where appropriate
- Mobile bottom navigation where useful

Do not use excessive gradients, excessive shadows or unnecessary decorative elements.

The website should look like a real fashion brand, not a generic template.

---

# 3. CUSTOMER WEBSITE

Create a complete customer-facing storefront.

## Homepage

Route: /

Include:

- Announcement bar
- Responsive navbar
- Brand logo
- Search bar
- Category navigation
- Account button
- Wishlist button
- Cart button
- Hero banner
- Featured categories
- New arrivals
- Best sellers
- Trending products
- Discount section
- Featured collection
- Promotional banners
- Customer testimonials
- Newsletter subscription
- Footer

All homepage sections should be manageable from the admin dashboard where applicable.

## Shop Page

Route: /shop

Features:

- All products
- Pagination or infinite scrolling
- Search
- Category filters
- Size filters
- Color filters
- Price range filter
- Availability filter
- Discount filter
- Sorting
- Newest
- Price low to high
- Price high to low
- Popularity
- Best selling
- Responsive filter sidebar
- Mobile filter drawer

## Category Pages

Routes:

- /shop/men
- /shop/women
- /shop/kids
- /shop/category/[slug]

Category pages should dynamically load products based on the category.

Support subcategories.

Example:

Men:
- T-Shirts
- Shirts
- Pants
- Jeans
- Hoodies
- Jackets

Women:
- Dresses
- Tops
- Sarees
- Pants
- Jackets

Kids:
- T-Shirts
- Pants
- Dresses

Categories and subcategories must be manageable from the admin dashboard.

## Search Page

Route: /search

Features:

- Search products by name
- Search by category
- Search by brand
- Search by description
- Search suggestions
- Search history where appropriate
- Empty result state
- Search filters

## Product Details

Route: /product/[slug]

Include:

- Product image gallery
- Multiple product images
- Image zoom
- Product name
- Product description
- Original price
- Discounted price
- Discount percentage
- Size selection
- Color selection
- Variant-specific stock availability
- Quantity selector
- Add to cart
- Buy now
- Wishlist
- Size chart
- Fabric details
- Product information
- Delivery information
- Return information
- Reviews
- Related products
- Recently viewed products

Users must select a valid size and color when the product requires variants.

Prevent adding unavailable or out-of-stock variants to the cart.

---

# 4. PRODUCT AND INVENTORY SYSTEM

Each product must support:

- Product name
- Slug
- SKU
- Description
- Category
- Subcategory
- Images
- Price
- Discount price
- Featured status
- Active/inactive status
- Tags
- SEO title
- SEO description
- Created date
- Updated date

Product variants must support:

- Size
- Color
- Variant SKU
- Variant-specific stock
- Variant-specific price if needed
- Variant-specific image if needed

Example:

Product: Premium Oversized T-Shirt

Variants:

- Black / M / 15 units
- Black / L / 10 units
- White / M / 8 units
- White / L / 5 units

Inventory must be managed by product variant.

When an order is successfully created, inventory must be updated using safe database transactions.

Prevent stock overselling.

Do not trust stock, price or discounts sent from the client.

Recalculate product pricing and inventory on the server.

---

# 5. CART SYSTEM

Routes:

- /cart

Features:

- Add product
- Remove product
- Update quantity
- Select size
- Select color
- Product image
- Product name
- Price
- Quantity
- Subtotal
- Discount
- Delivery charge
- Total price
- Coupon code
- Continue shopping
- Checkout

Cart must persist across page refreshes.

Implement cart persistence for authenticated users.

Support guest cart functionality if practical.

When a customer logs in, merge guest cart with their account cart safely.

Validate stock before checkout.

---

# 6. WISHLIST

Routes:

- /wishlist

Features:

- Add to wishlist
- Remove from wishlist
- View wishlist
- Move product to cart
- Empty wishlist state

Persist wishlists for authenticated customers.

---

# 7. CHECKOUT SYSTEM

Route:

- /checkout

Checkout flow:

1. Customer information
2. Delivery address
3. Delivery method
4. Cart verification
5. Coupon validation
6. Order summary
7. Payment method
8. Order confirmation

Checkout fields:

- Full name
- Phone number
- Email
- District
- City
- Area
- Detailed address
- Postal code where appropriate
- Delivery instructions

Delivery methods:

- Inside Dhaka
- Outside Dhaka

Delivery charges must be configurable by the admin.

Checkout must validate:

- Products exist
- Variants exist
- Stock is available
- Prices are valid
- Coupons are valid
- Delivery information is complete

Never calculate final order price only on the client.

Recalculate everything on the backend before creating an order.

---

# 8. PAYMENT SYSTEM

Support:

## Cash on Delivery

- Create order
- Payment status unpaid
- Payment method COD
- Admin can update payment status

## Stripe

Implement Stripe Checkout where supported.

Flow:

1. Validate cart on backend
2. Calculate final amount
3. Create order or pending payment record
4. Create Stripe Checkout session
5. Redirect customer to Stripe Checkout
6. Handle success and cancellation
7. Verify Stripe webhook
8. Update payment status
9. Update order status
10. Prevent duplicate payment processing

Do not rely on success redirect alone to verify payment.

Use webhook-based payment verification.

## SSLCOMMERZ

Implement a payment gateway integration structure for SSLCOMMERZ where credentials and merchant configuration are available.

Requirements:

- Initiate payment
- Redirect to payment gateway
- Handle success
- Handle failure
- Handle cancellation
- Validate payment through the gateway
- Verify payment before marking order as paid
- Handle duplicate requests safely

If credentials are not available, create a clear sandbox configuration and setup documentation.

Do not fake successful payment transactions.

---

# 9. ORDER SYSTEM

Routes:

- /my-orders
- /my-orders/[id]
- /track-order

Order statuses:

- PENDING
- CONFIRMED
- PROCESSING
- SHIPPED
- DELIVERED
- CANCELLED
- RETURN_REQUESTED
- RETURNED

Payment statuses:

- UNPAID
- PENDING
- PAID
- FAILED
- REFUNDED

Features:

- Order creation
- Order ID generation
- Order items snapshot
- Product variant snapshot
- Price snapshot
- Shipping address snapshot
- Payment information
- Order tracking
- Order cancellation rules
- Order history
- Order details
- Invoice generation
- Order status timeline

Customers must only access their own orders.

Admins must have access to all orders.

Create a proper order status timeline UI.

---

# 10. CUSTOMER AUTHENTICATION

Routes:

- /login
- /register
- /forgot-password
- /reset-password

Features:

- Register
- Login
- Logout
- Email verification
- Forgot password
- Password reset
- Session management
- Profile management

User roles:

- CUSTOMER
- ADMIN

Implement proper server-side authorization.

Never trust the role supplied from the client.

Protect all admin routes on the server.

---

# 11. CUSTOMER DASHBOARD

Routes:

- /profile
- /profile/edit
- /my-orders
- /my-orders/[id]
- /wishlist
- /addresses
- /addresses/add
- /addresses/[id]/edit

Dashboard features:

- Profile information
- Edit profile
- Password change
- Saved addresses
- Default address
- Order history
- Order details
- Order tracking
- Wishlist
- Review history
- Account settings

Create a clean, responsive customer dashboard.

---

# 12. ADMIN DASHBOARD

Routes:

- /admin
- /admin/products
- /admin/products/add
- /admin/products/[id]/edit
- /admin/categories
- /admin/orders
- /admin/orders/[id]
- /admin/customers
- /admin/inventory
- /admin/coupons
- /admin/reviews
- /admin/banners
- /admin/reports
- /admin/settings

All admin routes must be protected by server-side role authorization.

## Admin Overview

Display:

- Total revenue
- Total orders
- Total products
- Total customers
- Pending orders
- Completed orders
- Low stock products
- Recent orders
- Sales chart
- Revenue chart
- Top-selling products
- Order statistics

Use real database data.

Do not use fake statistics in production dashboard.

## Product Management

Admin can:

- Add product
- Edit product
- Delete product
- Activate/deactivate product
- Upload multiple images
- Manage sizes
- Manage colors
- Manage variants
- Manage stock
- Set price
- Set discount
- Manage product tags
- Feature products
- Search products
- Filter products
- Pagination

## Category Management

Admin can:

- Create category
- Edit category
- Delete category
- Create subcategory
- Upload category image
- Set category status

Prevent deleting categories that contain products without appropriate reassignment or confirmation.

## Order Management

Admin can:

- View all orders
- Search orders
- Filter orders
- View order details
- Update order status
- Update payment status according to permitted business rules
- Cancel orders
- View customer information
- View shipping information
- Generate invoices

## Customer Management

Admin can:

- View customers
- Search customers
- View customer profile
- View customer orders
- View customer spending
- Manage customer status where appropriate

Do not expose passwords or sensitive authentication information.

## Inventory

Admin can:

- View all variants
- Search inventory
- Filter by product
- Filter by size
- Filter by color
- View low-stock items
- Update stock
- View inventory history if implemented

## Coupons

Support:

- Coupon code
- Percentage discount
- Fixed amount discount
- Minimum order amount
- Maximum discount
- Expiration date
- Usage limit
- Per-customer usage limit
- Active/inactive status

Validate coupons on the server.

## Banners

Admin can:

- Create banners
- Upload banner images
- Add title
- Add subtitle
- Add CTA text
- Add CTA URL
- Set active status
- Schedule banners if practical

## Reviews

Admin can:

- View reviews
- Approve reviews
- Hide reviews
- Delete reviews

Customers should only review products they have purchased and received, where practical.

## Reports

Implement:

- Revenue report
- Orders report
- Product sales report
- Top-selling products
- Inventory report
- Customer report

Include date range filters.

Allow CSV export.

---

# 13. DATABASE DESIGN

Create proper Prisma models for:

- User
- Address
- Category
- Product
- ProductImage
- ProductVariant
- Cart
- CartItem
- Wishlist
- WishlistItem
- Order
- OrderItem
- Payment
- Coupon
- CouponUsage
- Review
- Banner
- InventoryHistory
- NewsletterSubscriber

Use appropriate:

- Relationships
- Foreign keys
- Unique constraints
- Indexes
- Enum types
- Timestamps
- Cascade rules

Use decimal-safe monetary representation.

Do not use floating-point numbers for financial calculations.

Create Prisma migrations.

Create seed data for development.

Seed:

- Admin account
- Categories
- Subcategories
- Sample products
- Product variants
- Sample banners

Seed credentials must only be used for local development and documented clearly.

---

# 14. API AND BACKEND

Use Next.js server-side functionality or Route Handlers for backend APIs.

Implement proper backend architecture:

- Controllers or service functions where appropriate
- Validation layer
- Database layer
- Authorization layer
- Error handling
- API response structure

Implement APIs or server actions for:

- Authentication
- Products
- Categories
- Cart
- Wishlist
- Checkout
- Orders
- Payments
- Reviews
- Coupons
- Addresses
- Admin
- Reports
- Banners
- Newsletter

Do not create fake frontend interactions.

Every button, form, filter and action must work.

---

# 15. SECURITY

Implement:

- Server-side authorization
- Role-based access control
- Input validation
- Secure authentication
- Protected routes
- Payment webhook verification
- Rate limiting for sensitive endpoints where practical
- Safe file upload validation
- Secure image upload
- SQL injection protection through ORM
- XSS prevention
- CSRF protections where applicable
- Secure cookie settings
- Environment variable protection
- Error handling
- Order ownership verification
- Price verification
- Stock verification
- Duplicate payment prevention

Never expose secrets in frontend code.

Never expose database credentials.

Never trust client-side roles, prices, discounts or inventory.

---

# 16. UI COMPONENTS

Create reusable components:

- Navbar
- Footer
- AnnouncementBar
- SearchBar
- ProductCard
- ProductGrid
- ProductGallery
- ProductFilters
- ProductSort
- CategoryCard
- CartDrawer
- CartItem
- QuantitySelector
- SizeSelector
- ColorSelector
- WishlistButton
- CheckoutForm
- AddressForm
- OrderCard
- OrderTimeline
- ReviewCard
- Pagination
- LoadingSkeleton
- EmptyState
- ErrorState
- ConfirmationDialog
- Toast
- AdminSidebar
- AdminHeader
- AdminDataTable
- DashboardStatCard
- SalesChart

Maintain consistent design.

---

# 17. RESPONSIVE DESIGN

The entire application must work on:

- Mobile
- Tablet
- Desktop

Requirements:

- Mobile navbar
- Mobile search
- Mobile filter drawer
- Responsive product grid
- Responsive admin sidebar
- Responsive dashboard charts
- Responsive checkout
- Responsive tables
- Mobile-friendly forms
- Touch-friendly controls

Do not leave horizontal overflow on mobile.

---

# 18. SEO

Implement:

- Metadata
- Dynamic product metadata
- Dynamic category metadata
- Open Graph
- Product structured data where appropriate
- Sitemap
- Robots
- SEO-friendly URLs
- Canonical URLs where appropriate

---

# 19. PERFORMANCE

Implement:

- Image optimization
- Lazy loading
- Pagination
- Server-side rendering where appropriate
- Database query optimization
- Indexing
- Caching where appropriate
- Loading states
- Avoid unnecessary re-renders

---

# 20. TESTING

Test:

- Registration
- Login
- Logout
- Role protection
- Product creation
- Product editing
- Product deletion
- Product search
- Product filtering
- Variant selection
- Cart operations
- Stock validation
- Coupon validation
- Checkout
- COD order
- Online payment
- Payment webhook
- Order status
- Customer dashboard
- Admin dashboard
- Mobile responsiveness

Fix bugs before declaring the project completed.

---

# 21. DEVELOPMENT RULES

Follow these rules strictly:

1. First inspect the existing project and files.
2. Do not unnecessarily overwrite existing code.
3. Plan the architecture before implementation.
4. Create a clear folder structure.
5. Build reusable components.
6. Use TypeScript properly.
7. Avoid unnecessary any types.
8. Keep business logic separate from UI.
9. Use proper validation.
10. Use server-side security.
11. Use real database operations.
12. Do not use fake buttons.
13. Do not leave unfinished routes.
14. Do not use mock data for features that should use the database.
15. Use mock data only for development seed data or explicitly documented temporary development scenarios.
16. Ensure every route has a meaningful implementation.
17. Ensure every form has proper validation.
18. Ensure every loading, error and empty state is handled.
19. Keep the code maintainable.
20. Do not stop after creating the homepage.

---

# 22. IMPLEMENTATION WORKFLOW

Implement this project step by step.

PHASE 1:
- Project setup
- Dependencies
- Folder structure
- Design system
- Database configuration

PHASE 2:
- Prisma schema
- Database migrations
- Seed data

PHASE 3:
- Authentication
- Role-based authorization
- Protected routes

PHASE 4:
- Homepage
- Navbar
- Footer
- Categories
- Product listing

PHASE 5:
- Product details
- Variants
- Images
- Search
- Filters

PHASE 6:
- Cart
- Wishlist

PHASE 7:
- Customer dashboard
- Profile
- Addresses

PHASE 8:
- Checkout
- Coupons
- Delivery calculation

PHASE 9:
- Order system
- COD
- Payment gateway
- Webhooks

PHASE 10:
- Admin dashboard
- Products
- Categories
- Inventory
- Customers
- Orders

PHASE 11:
- Banners
- Reviews
- Reports
- Newsletter

PHASE 12:
- Testing
- Bug fixing
- Security review
- SEO
- Performance
- Deployment documentation

Complete each phase before moving to the next phase where possible.

---

# 23. FINAL DELIVERABLE

Deliver:

- Complete source code
- Complete frontend
- Complete backend
- Complete database schema
- Prisma migrations
- Seed script
- Authentication
- Customer dashboard
- Admin dashboard
- Product management
- Inventory management
- Cart
- Wishlist
- Checkout
- Payment integration
- Order management
- Responsive UI
- README
- Environment variable example
- Installation instructions
- Database setup instructions
- Payment setup instructions
- Deployment instructions
- Admin setup instructions

The final website must behave like a real clothing e-commerce platform.

Begin by analyzing the project structure and presenting a concise implementation plan. Then start implementing Phase 1 and continue systematically. Do not merely explain how to build it. Implement it directly in the project and verify your work as you progress.


## DATABASE TECHNOLOGY — MONGODB

Use MongoDB Atlas as the primary cloud database.

Use Mongoose ODM for database modeling, validation, relationships and queries.

IMPORTANT:
- Do NOT use PostgreSQL.
- Do NOT use Prisma ORM.
- Do NOT use Supabase PostgreSQL.
- Use MongoDB Atlas + Mongoose only.

### Required Mongoose Models

Create properly structured models for:

1. User
2. Address
3. Category
4. Product
5. ProductVariant
6. Cart
7. CartItem
8. Wishlist
9. WishlistItem
10. Order
11. OrderItem
12. Payment
13. Coupon
14. CouponUsage
15. Review
16. Banner
17. InventoryHistory
18. NewsletterSubscriber

### Database Requirements

- Use ObjectId references where appropriate.
- Define proper schemas.
- Add validation rules.
- Add indexes for frequently searched fields.
- Use timestamps.
- Use populate where appropriate.
- Use MongoDB transactions for critical order and inventory operations where supported by the MongoDB deployment.
- Prevent duplicate payment processing.
- Prevent stock overselling.
- Use atomic inventory updates.
- Store monetary values using integer minor units (such as paisa) or another safe decimal representation.
- Implement proper error handling.
- Create a reusable MongoDB connection utility.
- Never create a new database connection for every request.

### Environment Variables

Create `.env.example`:

MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clothing_store

Do not hardcode credentials.

### Project Structure

src/
  lib/
    mongodb.ts
  models/
    User.ts
    Product.ts
    Category.ts
    ProductVariant.ts
    Cart.ts
    Order.ts
    Payment.ts
    Coupon.ts
    Review.ts
    Address.ts
    Banner.ts
    InventoryHistory.ts
  services/
  controllers/
  validations/

Use Mongoose consistently throughout the entire application.