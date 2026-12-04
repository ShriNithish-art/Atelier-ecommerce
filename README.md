# ATELIER — Mini E-Commerce Store

A modern, responsive frontend e-commerce web application built with React, Vite, Tailwind CSS v4, React Router DOM, and the DummyJSON Products API. Developed as an individual college assignment demonstrating client-side state management, API integration, and multi-page storefront workflows.

---

## Main Features

- **Product Catalog & Discovery:** Paginated product grid (`12` items per load with **Load More**), debounced title search, dynamic category filtering (including search within a selected category), and client-side sorting (Featured, Price Low to High, Price High to Low, Highest Rated).
- **Product Details Page:** Multi-image gallery with thumbnail switching and broken-image fallbacks, INR display pricing with calculated original price and discount badge, stock availability, SKU/warranty/shipping/return metadata, customer reviews from DummyJSON, and up to 4 related products.
- **Shopping Cart:** Global cart state with stock-aware quantity controls, out-of-stock guards, exact unit-to-subtotal INR calculations, inline-confirmed **Clear Cart**, and LocalStorage persistence.
- **Wishlist:** Filled/unfilled heart toggles across product cards, related products, and product details; dedicated wishlist page supporting out-of-stock bookmarking and stock-verified **Move to Cart** actions.
- **Demo Checkout & Order History:** Delivery address form with inline validation, simulated payment selection (no real payment processing), unique `ATL-YYYYMMDD-XXXXXX` order IDs, immutable order snapshots, atomic LocalStorage persistence before clearing the cart, order confirmation receipts, and newest-first order history.

---

## Technology Stack

- **Framework:** React `^19.3.1` (functional components & hooks)
- **Build Tool:** Vite `^8.4.0`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`, `tailwindcss ^4.3.5`) with **Montserrat** typography
- **Routing:** React Router DOM `^7.18.7` (`BrowserRouter`)
- **API:** Native `fetch` against [DummyJSON Products API](https://dummyjson.com/docs/products)

---

## Project Folder Structure

```text
task 3/
├── public/
│   ├── _redirects                 # SPA rewrite rule for Netlify / Cloudflare Pages
│   └── favicon.svg                # ATELIER deep-teal monogram favicon
├── src/
│   ├── api/
│   │   └── products.js            # Centralized DummyJSON API calls & error handling
│   ├── components/
│   │   ├── CartItem.jsx
│   │   ├── CartSummary.jsx
│   │   ├── CategoryFilter.jsx
│   │   ├── CheckoutSummary.jsx
│   │   ├── HeroSection.jsx
│   │   ├── Icons.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductDetailsSkeleton.jsx
│   │   ├── ProductGallery.jsx
│   │   ├── ProductGrid.jsx
│   │   ├── ProductReviews.jsx
│   │   ├── ProductSkeleton.jsx
│   │   ├── ProductThumbnail.jsx
│   │   ├── SearchBar.jsx
│   │   ├── SortDropdown.jsx
│   │   └── WishlistItem.jsx
│   ├── context/
│   │   ├── CartContext.jsx        # Cart state & atelier_cart_v1 persistence
│   │   ├── OrderContext.jsx       # Demo orders & atelier_orders_v1 persistence
│   │   └── WishlistContext.jsx    # Wishlist state & atelier_wishlist_v1 persistence
│   ├── pages/
│   │   ├── CartPage.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── OrderConfirmationPage.jsx
│   │   ├── OrdersPage.jsx
│   │   ├── ProductDetailsPage.jsx
│   │   └── WishlistPage.jsx
│   ├── utils/
│   │   ├── currency.js            # Fixed USD→INR display conversion & formatting
│   │   └── product.js             # Shared stock, thumbnail, & en-IN date helpers
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Setup & Running Locally

### Prerequisites
- Node.js (v20+ recommended) and npm

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open the local Vite URL printed in the terminal (typically `http://localhost:5173/`).

### 3. Production Build & Preview
```bash
npm run build
npm run preview
```
The production bundle is output to `dist/`.

---

## DummyJSON API Integration

All network requests are centralized in `src/api/products.js` (`https://dummyjson.com/products`) using `async/await`, `response.ok` validation, and `AbortController` cancellation:

- `getProducts(limit, skip)` → `/products?limit=...&skip=...`
- `getProductById(id)` → `/products/{id}`
- `getCategories()` → `/products/categories`
- `searchProducts(query, options)` → `/products/search?q=...`
- `getProductsByCategory(category, options)` → `/products/category/{category}`

---

## INR Display Conversion

DummyJSON returns catalog prices in USD. For display consistency across the storefront, `src/utils/currency.js` applies a **fixed demonstration conversion rate (`USD_TO_INR_RATE = 85`)** rounded to whole rupees using `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`.

- This is a **fixed demonstration value**, not a live foreign exchange rate, and does not represent actual Indian market retail pricing.
- Cart subtotals and order totals sum the integer INR unit prices (`convertUsdToInr(price) * quantity`) so line subtotals and order totals always match without rounding drift.

---

## LocalStorage Persistence Keys

All client persistence lives in browser `localStorage` with defensive JSON parsing, schema validation, and ID deduplication:

- `atelier_cart_v1` — Cart items (`id`, `title`, `price`, `discountPercentage`, `thumbnail`, `category`, `stock`, `quantity`)
- `atelier_wishlist_v1` — Saved wishlist snapshots (supports out-of-stock items)
- `atelier_orders_v1` — Immutable demo order snapshots sorted newest-first

---

## Application Routes

| Route | Page | Purpose |
|---|---|---|
| `/` | `HomePage` | Hero section, search, category filter, sort, and paginated product catalog |
| `/product/:id` | `ProductDetailsPage` | Gallery, specs, INR pricing, stock-clamped quantity, reviews, and related items |
| `/cart` | `CartPage` | Line items, quantity updates, item removal, and order summary |
| `/wishlist` | `WishlistPage` | Saved items, stock status, and verified Move-to-Cart workflow |
| `/checkout` | `CheckoutPage` | Empty-cart guard, validated delivery form, and demo payment simulation |
| `/order-confirmation/:orderId` | `OrderConfirmationPage` | Refresh-safe receipt view for a placed demo order |
| `/orders` | `OrdersPage` | Local demo order history sorted newest-first |
| `*` | `NotFoundPage` | 404 fallback page |

---

## Demo Checkout & Security Disclaimer

- **Demo Checkout Only:** Checkout and payment options (`Cash on Delivery (Demo)`, `UPI Simulation (Demo)`, `Card Simulation (Demo)`) are workflow simulations only. **No real payments are processed**, no real payment gateways are integrated, and no card numbers, CVVs, expiry dates, or UPI PINs are collected.
- **Not for Commercial Transactions:** Because there is no backend, authentication, server-side inventory reservation, or payment processing, this application is strictly an educational frontend project and is **not intended for real commercial transactions**.

---

## Known Limitations

- **Client-Side Only:** Cart, wishlist, and order history are stored per-browser in `localStorage`; clearing browser data removes saved state, and changes do not sync across different browsers or devices.
- **Static Stock Snapshots:** Stock counts come from DummyJSON's read-only demo catalog and do not decrement on the server after a simulated order is placed.
- **Category + Search Scope:** DummyJSON does not provide a combined `/category/{slug}/search` endpoint, so searching within a selected category fetches search results and filters by `category` client-side.

---

## Deployment Instructions (SPA Routing)

Because the app uses `BrowserRouter`, static hosts must rewrite unknown paths to `index.html` so refreshing deep routes (such as `/product/1` or `/orders`) does not return a server `404`:

- **Netlify / Cloudflare Pages:** Included `public/_redirects` (`/* /index.html 200`) is automatically copied into `dist/_redirects` during `npm run build`.
- **Vercel:** If deploying to Vercel, add a `vercel.json` at the project root with SPA rewrites:
  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```
- **Nginx / Apache:** Configure `try_files $uri $uri/ /index.html;` (Nginx) or `FallbackResource /index.html` (Apache).
