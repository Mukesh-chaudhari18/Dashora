# DASHORA

**Freshness Meets Speed.** DASHORA is a responsive quick-commerce storefront with a local customer account service and simulated 10-minute delivery checkout.

## Application overview

The app combines a React storefront with a small same-origin Node API. Customer accounts, products, inventory, and orders are stored in a local SQLite database. Passwords are hashed with Node.js `scrypt`; signed-in sessions use random opaque tokens in `HttpOnly`, `SameSite=Lax` cookies. The cart remains browser-local and checkout remains a clearly labelled demo.

## Technology

- React 18 and JavaScript
- Vite
- React Router
- Express API and Node.js built-in SQLite
- Node.js `scrypt` password hashing and server-managed sessions
- Custom responsive CSS
- Framer Motion
- Lucide React
- Browser localStorage for the cart

## Run locally

Requires Node.js 24 or newer (`node:sqlite` is used by the local account service).

```bash
npm install
npm run dev
```

`npm run dev` starts the API on `127.0.0.1:3001` and the Vite app on `127.0.0.1:5173`; Vite proxies `/api` requests to the local API. The SQLite database is created at `data/dashora.sqlite` on first run and is ignored by Git.

To access the admin dashboard at `/admin`, set `DASHORA_ADMIN_EMAIL` to the email address of a registered customer before starting the API. That account can then sign in normally and use the catalogue and order workspace.

Create a production build and serve it with the API:

```bash
npm run build
npm start
```

For production deployment, configure HTTPS and set `NODE_ENV=production` so session cookies are marked `Secure`.

## Main features

- Responsive homepage, delivery location selector, and 10-minute delivery messaging.
- Eight selectable grocery categories and 24 sample products with product photography and image fallbacks.
- Instant search by product name, category, or product details; an empty state is provided.
- Cart drawer with quantity controls, item removal, subtotal, free-delivery threshold, and localStorage persistence.
- Validated demo checkout and order confirmation with a generated order ID and order summary.
- Customer registration, sign-in, sign-out, and editable profile details.
- Product catalogue and inventory REST APIs with public reads and administrator-only writes.
- Admin catalogue workspace for product creation, editing, activation, deactivation, and stock thresholds.
- Inventory-safe order creation and administrator order-status management.
- SQLite persistence, one-way password hashes, expiring server-side sessions, HttpOnly cookies, same-origin checks, and sign-in/registration rate limits.
- Original DASHORA SVG-style mark constructed in CSS; no competitor branding or payment services.

## Project structure

```text
server/
  app.js          Auth/API wiring, cookie sessions, request validation, and static serving
  catalogue.js    Product, inventory, and order REST routes
  catalogueSeed.js Initial local product catalogue
  database.js     SQLite schema, connection, and seed
  index.js        Local API entry point
  app.test.js     Auth API integration test
  catalogue.test.js Catalogue and order integration test
src/
  components/   Header, cart drawer, product card, footer
  context/      Persistent cart and authenticated-customer state
  data/         Product and category catalogue
  pages/        Home, checkout, order confirmation, sign-in, registration, and profile
  App.jsx
  main.jsx
  styles.css
  auth.css
```

## MVP limitations and security notes

- Checkout is for demonstration only. No payment is collected and no delivery is initiated.
- Location data is local mock data; the delivery area is illustrative.
- Accounts are local to this installation. Email verification, password reset, account deletion, MFA, and production monitoring are not included.
- Use HTTPS for any deployment beyond localhost. The local SQLite database contains customer data and must be backed up and protected appropriately.
- Product photos and web fonts are loaded from external image/font hosts; emoji fallbacks keep product cards usable if an image fails.
- Social links are demonstrative and do not represent customer support.

Run the auth service integration checks with:

```bash
npm test
```

## Future development roadmap

Keep future work on separate feature branches, for example:

1. `feature/order-tracking` — order history and delivery status.
2. `feature/payment-integration` — payment processing and transaction history.
3. `feature/recommendation-system` — personalized and frequently purchased products.
4. `feature/delivery-management` — delivery partner workflows.

The current branch adds local customer accounts. Start future feature branches from the relevant completed feature baseline and keep payment integration separate from demo checkout.
