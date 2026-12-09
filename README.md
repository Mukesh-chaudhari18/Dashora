# DASHORA

**Freshness Meets Speed.** DASHORA is a responsive quick-commerce storefront MVP for browsing everyday Indian groceries and placing a simulated 10-minute delivery order.

## Application overview

The app is a client-side React experience with a curated product catalogue, instant search and category filters, a persistent shopping cart, and a validated demo checkout. It is designed to be extended in future branches without requiring a backend for the MVP.

## Technology

- React 18 and JavaScript
- Vite
- React Router
- Custom responsive CSS
- Framer Motion
- Lucide React
- Browser localStorage for the cart

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with:

```bash
npm run build
```

## Main features

- Responsive homepage, delivery location selector, and 10-minute delivery messaging.
- Eight selectable grocery categories and 24 sample products with product photography and image fallbacks.
- Instant search by product name, category, or product details; an empty state is provided.
- Cart drawer with quantity controls, item removal, subtotal, free-delivery threshold, and localStorage persistence.
- Validated demo checkout and order confirmation with a generated order ID and order summary.
- Original DASHORA SVG-style mark constructed in CSS; no competitor branding or payment services.

## Project structure

```text
src/
  components/   Header, cart drawer, product card, footer
  context/      Persistent cart state
  data/         Product and category catalogue
  pages/        Home, checkout, order confirmation
  App.jsx
  main.jsx
  styles.css
```

## MVP limitations

- Checkout is for demonstration only. No payment is collected and no delivery is initiated.
- Product and location data are local mock data; there is no user account, API, or inventory service.
- Product photos and web fonts are loaded from external image/font hosts; emoji fallbacks keep product cards usable if an image fails.
- Profile and social links are demonstrative and do not represent account or customer-support functionality.

## Future development roadmap

Keep future work on separate feature branches, for example:

1. `feature/user-authentication` — registration, login, and customer profiles.
2. `feature/backend-api` — REST API, database, product and inventory services.
3. `feature/admin-dashboard` — catalogue and order management.
4. `feature/order-tracking` — order history and delivery status.
5. `feature/payment-integration` — payment processing and transaction history.
6. `feature/recommendation-system` — personalized and frequently purchased products.
7. `feature/delivery-management` — delivery partner workflows.

Start each branch from the MVP baseline and keep backend or payment integrations out of the initial client-only version.
