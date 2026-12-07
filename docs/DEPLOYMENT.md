# Deployment guide

This guide takes PlayNest from a local checkout to a public deployment:

1. [MongoDB Atlas](#1-mongodb-atlas)
2. [Push to GitHub](#2-push-to-github)
3. [Deploy the API (Render)](#3-deploy-the-api-on-render)
4. [Deploy the frontend (Vercel)](#4-deploy-the-frontend-on-vercel)
5. [Connect Razorpay](#5-razorpay)
6. [Post-deploy checklist](#6-post-deploy-checklist)
7. [Alternative hosts](#7-alternative-hosts)

The recommended split is:

```
Vercel (frontend, static Vite build)  ──HTTPS──▶  Render (Express API)  ──▶  MongoDB Atlas
```

---

## 1. MongoDB Atlas

1. Create a free account at <https://cloud.mongodb.com>.
2. **Create a cluster** (M0 free tier is enough to start).
3. **Database Access → Add New Database User**
   - Username/password (avoid special characters, or URL-encode them).
   - Role: *Read and write to any database* (or scope it to `playnest`).
4. **Network Access → Add IP Address**
   - For Render, add `0.0.0.0/0` (Render's outbound IPs are dynamic on free plans).
   - You can tighten this later.
5. **Connect → Drivers** and copy the SRV connection string:

```
mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/playnest?retryWrites=true&w=majority
```

Make sure the database name (`playnest`) is included before the `?`.

> Atlas M0 has a 512 MB limit — plenty for a demo. Add indexes/retention if you grow.

---

## 2. Push to GitHub

From the project root (`TOY SELLING WEB APP/`):

```bash
git init
git add .
git commit -m "PlayNest: full-stack toy e-commerce app"
git branch -M main
git remote add origin https://github.com/<your-username>/playnest.git
git push -u origin main
```

Notes:

- The root `.gitignore` already excludes `node_modules`, `.env`, `frontend/dist`, `backend/.mongo-data` and uploaded files.
- **Do not commit real `.env` files.** Only `.env.example` is tracked.
- The seed images in `frontend/public/images` are intentionally committed.

If the remote repository already exists, create it on GitHub first (no README) and then run the commands above.

---

## 3. Deploy the API on Render

### Create the service

1. Go to <https://dashboard.render.com> → **New → Web Service**.
2. Connect the GitHub repository.
3. Configure:

| Setting | Value |
| --- | --- |
| Name | `playnest-api` |
| Root Directory | `backend` |
| Environment | `Node` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

4. Choose the free instance for testing (cold starts after inactivity are expected).

### Environment variables

Add these under **Environment → Environment Variables**:

| Key | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | your Atlas SRV string |
| `JWT_SECRET` | a long random string (e.g. 64+ chars) |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | `https://your-app.vercel.app` (add both preview + production if needed) |
| `API_URL` | `https://playnest-api.onrender.com` |
| `RAZORPAY_KEY_ID` | `rzp_test_...` (optional) |
| `RAZORPAY_KEY_SECRET` | your secret (optional) |
| `SEED_DEMO_DATA` | `true` for the first boot, `false` afterwards if you want a clean catalogue |

> `CLIENT_URL` accepts a comma-separated list, e.g.
> `https://playnest.vercel.app,https://playnest-git-main-you.vercel.app`.

### First boot

The API seeds demo data automatically when the database is empty. Watch the logs for:

```
MongoDB connected: ...
PlayNest API listening on http://localhost:10000
```

Then verify:

```
https://playnest-api.onrender.com/api/health
```

### Important: uploads on Render

- The free plan uses an **ephemeral filesystem**. Uploaded product images disappear on redeploy/restart.
- Options:
  1. Demo only — upload images again after a restart.
  2. Add a Render **persistent disk** and mount it at `/opt/render/project/src/backend/uploads`.
  3. Recommended for real use — switch the upload middleware to Cloudinary/S3 and store returned URLs in `product.images`.

Seed catalogue images live in the frontend bundle (`/images/...`), so they are unaffected.

---

## 4. Deploy the frontend on Vercel

### Import the project

1. Go to <https://vercel.com/new> and import the same GitHub repository.
2. Configure:

| Setting | Value |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | `frontend` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

### Environment variable

| Key | Value |
| --- | --- |
| `VITE_API_URL` | `https://playnest-api.onrender.com/api` |

### SPA routing

`frontend/vercel.json` rewrites every route to `index.html`, so refreshing `/shop` or `/admin/orders` works. Keep that file with the frontend.

### After the first deploy

1. Copy the production URL, e.g. `https://playnest.vercel.app`.
2. Add it to the API's `CLIENT_URL` on Render (comma-separated).
3. Redeploy the API (or it restarts automatically when env vars change).
4. Open the site and confirm products load.

> Because the API is on a different origin, the frontend calls it with the absolute `VITE_API_URL`. Uploaded images (`/uploads/...`) are resolved against that API origin automatically by `resolveImage`.

---

## 5. Razorpay

### Test mode (recommended until launch)

1. Razorpay Dashboard → **Account & Settings → API Keys** → **Generate Test Keys**.
2. Add `RAZORPAY_KEY_ID` (`rzp_test_...`) and `RAZORPAY_KEY_SECRET` to Render.
3. Redeploy. Check `GET /api/payments/config` returns `razorpayEnabled: true`.
4. Place an order, choose **Pay online**, and use Razorpay's test cards/UPI.

### Live mode

1. Complete Razorpay KYC.
2. Generate **Live** keys and replace the test values on Render.
3. The backend verifies the HMAC signature with the secret — never remove that check.

### Without keys

The checkout automatically hides/disables online payment and keeps **Cash on Delivery** available. Orders can be created as COD normally.

---

## 6. Post-deploy checklist

- [ ] `/api/health` reports `database: connected`.
- [ ] Storefront loads products and categories.
- [ ] Register a new account and log in.
- [ ] Add to cart, apply `WELCOME10`, place a COD order.
- [ ] Order confirmation shows the timeline and correct totals.
- [ ] Admin login works and the dashboard stats load.
- [ ] Product create/edit/delete and image upload work.
- [ ] Order status update is reflected on the customer's account page.
- [ ] Contact form and special request appear in the admin inbox.
- [ ] Razorpay test payment verifies successfully (if keys are set).
- [ ] Refresh `/shop` and `/admin/reports` directly — no 404s.
- [ ] Change the seeded admin password.
- [ ] Set `SEED_DEMO_DATA=false` after the initial seed if you want a production-only catalogue.

### Security hardening before going live

- Use a unique, long `JWT_SECRET` (rotating it logs everyone out).
- Restrict Atlas network access where possible.
- Disable demo accounts or change their passwords.
- Serve over HTTPS only (Vercel and Render do this by default).
- Keep `RAZORPAY_KEY_SECRET` server-side only.

---

## 7. Alternative hosts

### API

| Host | Notes |
| --- | --- |
| **Render** | Easiest, free tier, supports env vars and health checks. |
| **Railway** | Good DX; set root to `backend`, start `npm start`. |
| **Fly.io** | Use a `Dockerfile`; add a persistent volume for uploads. |
| **Cyclic / Koyeb** | Serverless-style Node hosts; verify long-lived Mongo connections. |

### Frontend

| Host | Notes |
| --- | --- |
| **Vercel** | Zero-config for Vite; `vercel.json` included. |
| **Netlify** | Build `npm run build`, publish `frontend/dist`, add a `_redirects` rule: `/* /index.html 200`. |
| **Cloudflare Pages** | Build command `npm run build`, output `dist`; SPA fallback automatic. |

### Database

| Host | Notes |
| --- | --- |
| **MongoDB Atlas** | Recommended. Free M0 tier. |
| **Railway / Render Mongo** | Convenient if you already host there. |

---

## Render + Vercel quick reference

**Render (backend)**

```
Root:            backend
Build:           npm install
Start:           npm start
Health check:    /api/health
Node version:    20
```

**Vercel (frontend)**

```
Root:            frontend
Framework:       Vite
Build:           npm run build
Output:          dist
Env:             VITE_API_URL=https://<api-host>/api
```

That's it — your nest is live. 🧸
