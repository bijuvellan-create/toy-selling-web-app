# 🧸 PlayNest — Small Toys. Big Dreams.

A complete, production-style toy e-commerce application: a premium React storefront, a full Express/MongoDB REST API, JWT authentication, a role-protected admin dashboard, coupons, reviews and Razorpay-ready payments.

> Cream, navy and gold design system · Responsive on mobile, tablet and desktop · Real CRUD everywhere · No faked payments.

---

## Table of contents

- [What's inside](#whats-inside)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Demo accounts](#demo-accounts)
- [Database & seeding](#database--seeding)
- [Payments (Razorpay)](#payments-razorpay)
- [Available scripts](#available-scripts)
- [Documentation](#documentation)
- [Troubleshooting](#troubleshooting)

---

## What's inside

### Storefront
- **Home** — editorial hero, categories, bestsellers, testimonials, newsletter.
- **Shop** — live search, category / price / rating filters, sorting, pagination, quick add.
- **Product detail** — gallery, variants, stock, reviews, related toys.
- **Wishlist** — persisted locally, one-tap move to cart.
- **Cart** — guest cart in `localStorage`, merged into the server cart on login.
- **Checkout** — saved addresses, new-address form, coupons, COD and Razorpay.
- **Order confirmation** — status timeline, activity log, retry payment, cancel order.
- **Account** — profile, addresses, order history, special requests.
- **About**, **Contact**, **Special requests**, **FAQ-style content**.
- **Auth** — register, login, forgot password, reset password (secure token flow).
- **Blog-style pages** and a custom 404.

### Admin dashboard (`/admin`)
- **Overview** — revenue, orders, customers, AOV, low stock, status charts, recent orders.
- **Products** — create / edit / delete, image upload, stock, featured & bestseller flags.
- **Categories** — CRUD with ordering, icons and imagery.
- **Orders** — filter, inspect, update status, cancel, payment state.
- **Customers** — list, detail, activate / deactivate.
- **Requirements** — special-request inbox with a status workflow.
- **Messages** — contact inbox with read / replied / archived states and internal notes.
- **Coupons** — percentage or fixed discounts, limits, expiry.
- **Reports** — sales & registration charts, bestsellers, CSV export.

### API
- JWT auth with `bcryptjs` hashing, role-based access (`customer` / `admin`).
- `express-validator` request validation, rate limiting on auth and public forms.
- Helmet security headers, configurable CORS.
- Models: Users, Products, Categories, Cart, Orders, Payments, CustomerRequirements, ContactMessages, Coupons, Reviews, Newsletter.
- Central error handler and async wrapper.
- Server-side totals: pricing, coupons, shipping and stock are always recalculated.
- Razorpay order creation + **signature verification on the server** (payments are never marked paid without a verified signature).

---

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite 5, React Router 6, Axios, Tailwind CSS 3.4, lucide-react, Recharts |
| Backend | Node.js, Express 4, Mongoose 8, JWT, bcryptjs, express-validator, Helmet, Morgan |
| Database | MongoDB Atlas (production) or embedded `mongodb-memory-server` (local dev fallback) |
| Payments | Razorpay Orders API + server-side signature verification |
| Fonts | Fraunces, Plus Jakarta Sans, Caveat |

---

## Project structure

```
TOY SELLING WEB APP/
├── backend/
│   ├── config/            # MongoDB connection
│   ├── controllers/       # auth, products, cart, orders, payments, admin…
│   ├── middleware/        # auth, validation, uploads, errors, rate limits
│   ├── models/            # 11 Mongoose models
│   ├── routes/            # REST route definitions
│   ├── utils/             # seed, pricing, razorpay, tokens, helpers
│   ├── uploads/           # uploaded product images (served at /uploads)
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── public/images/     # seed catalogue imagery
│   ├── src/
│   │   ├── components/    # shared + admin UI
│   │   ├── context/       # Auth, Cart, Wishlist, Toast
│   │   ├── layouts/       # StoreLayout, AdminLayout
│   │   ├── lib/           # api client, constants, formatting, Razorpay loader
│   │   ├── pages/         # storefront pages + pages/admin/*
│   │   └── App.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── vite.config.js
├── docs/
│   ├── API.md
│   └── DEPLOYMENT.md
├── scripts/fetch-images.mjs
└── README.md
```

---

## Quick start

### Prerequisites
- **Node.js 18+** (20 LTS recommended)
- **npm 9+**
- Internet access on first backend boot (the local MongoDB binary is downloaded once)
- Optional: a MongoDB Atlas connection string, Razorpay test keys

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # http://localhost:5000
```

Health check: <http://localhost:5000/api/health>

On the first run the backend:
1. connects to MongoDB (or starts the embedded dev database),
2. seeds categories, 25 products, demo customers, orders, reviews, coupons, requirements and messages,
3. starts the API.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` to `http://localhost:5000`, so no frontend `.env` is needed locally.

### 3. Open the app

- Storefront: <http://localhost:5173>
- Admin: <http://localhost:5173/admin>
- API: <http://localhost:5000>

---

## Environment variables

### `backend/.env`

| Key | Required | Description |
| --- | --- | --- |
| `PORT` | no | API port. Default `5000`. |
| `NODE_ENV` | no | `development` or `production`. |
| `MONGODB_URI` | prod | MongoDB Atlas URI. **Empty in development** starts the embedded database. |
| `JWT_SECRET` | prod | Long random string used to sign tokens. |
| `JWT_EXPIRES_IN` | no | Token lifetime, e.g. `7d`. |
| `CLIENT_URL` | prod | Comma-separated allowed frontend origins for CORS. |
| `RAZORPAY_KEY_ID` | no | Razorpay test/live key id. Empty disables online payments. |
| `RAZORPAY_KEY_SECRET` | no | Razorpay key secret (server only). |
| `API_URL` | no | Public API base URL used for uploaded image URLs. |
| `SEED_DEMO_DATA` | no | `false` to disable automatic seeding. Default `true`. |

### `frontend/.env.local` (optional)

| Key | Description |
| --- | --- |
| `VITE_API_URL` | Full API base including `/api`, e.g. `https://playnest-api.onrender.com/api`. Leave empty locally to use the Vite proxy. |

---

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@playnest.com` | `Admin@12345` |
| Customer | `aarav@example.com` | `Customer@123` |

Additional seeded customers (`diya@example.com`, `kabir@example.com`, …) share the password `Customer@123`.

> Change these credentials before using the app in public or production.

Seeded coupons:

| Code | Offer |
| --- | --- |
| `WELCOME10` | 10% off, up to ₹300 |
| `PLAY500` | ₹500 off orders over ₹2,499 |
| `TOYJOY15` | 15% off, up to ₹500, min ₹1,499 |
| `FIRSTBUY` | ₹200 off orders over ₹999 |

Free shipping over ₹999, otherwise ₹79.

---

## Database & seeding

### Production — MongoDB Atlas
1. Create a free cluster at <https://cloud.mongodb.com>.
2. Add a database user and allow your IP (or `0.0.0.0/0` for Render).
3. Copy the connection string into `MONGODB_URI`, including the database name:
   `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/playnest?retryWrites=true&w=majority`

### Local development fallback
If `MONGODB_URI` is empty **and** `NODE_ENV` is not `production`, the API boots `mongodb-memory-server` and persists data to `backend/.mongo-data`. Data survives restarts; delete the folder to start fresh.

### Re-seeding
Seeding is idempotent and runs on boot. To seed manually:

```bash
cd backend
npm run seed
```

Set `SEED_DEMO_DATA=false` in production if you do not want demo data.

---

## Payments (Razorpay)

Online payments are optional and disabled gracefully when keys are missing (COD always works).

1. Create a Razorpay account and open **Dashboard → Settings → API Keys**.
2. Generate **test mode** keys.
3. Add them to `backend/.env`:

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
```

4. Restart the backend. `GET /api/payments/config` should now report `razorpayEnabled: true`, and checkout will offer online payment.

How verification works:
- `POST /api/payments/razorpay/order` creates a Razorpay order for the existing PlayNest order.
- Checkout opens Razorpay Checkout with the returned key and order id.
- `POST /api/payments/razorpay/verify` recomputes the HMAC signature with the secret and only then marks the order paid.
- Failed or dismissed payments call `/api/payments/razorpay/failed`; the order stays pending and can be retried.

**Never** mark an order paid from the client — the server is the source of truth.

---

## Available scripts

### Backend (`backend/`)
| Command | What it does |
| --- | --- |
| `npm run dev` | Start with nodemon |
| `npm start` | Start with Node |
| `npm run seed` | Seed demo data manually |

### Frontend (`frontend/`)
| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on port 5173 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |

### Root
```bash
node scripts/fetch-images.mjs            # regenerate all catalogue imagery
node scripts/fetch-images.mjs --only=hero,bear
```
The script uses the free Pollinations image API and writes to `frontend/public/images`. Images are already committed, so this is only needed if you want to regenerate them.

---

## Documentation

- **[API reference](docs/API.md)** — every endpoint, auth level and payload.
- **[Deployment guide](docs/DEPLOYMENT.md)** — MongoDB Atlas, GitHub, Render and Vercel step by step.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Failed to start PlayNest API` | Check `backend/.env`; ensure port 5000 is free. |
| Embedded MongoDB download fails | Temporary network issue — retry, or provide a real `MONGODB_URI`. |
| CORS error in production | Add your deployed frontend URL to `CLIENT_URL` (comma-separated). |
| 401 after login | `JWT_SECRET` changed between restarts; log in again. |
| Images broken on the deployed API | Set `API_URL` to the public backend URL so `/uploads/...` resolves. |
| Razorpay not showing | Keys missing/invalid in `backend/.env`; check `/api/payments/config`. |
| Blank page after refresh on Vercel | Ensure `frontend/vercel.json` rewrites all routes to `index.html`. |
| Build chunk-size warning | Already mitigated with manual vendor chunks; the warning is informational. |

---

## Security notes

- Passwords are hashed with bcrypt and never returned by the API.
- Admin routes are protected by JWT **and** a role check.
- Prices, discounts, shipping and stock are recalculated on the server.
- Coupon use counts and stock decrements happen inside order creation.
- Uploads are limited by MIME type and size; admin-only.
- Auth and public form endpoints are rate-limited.
- `.env` files and local database data are git-ignored.

---

Made with care for little dreamers. 🧸
