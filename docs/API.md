# PlayNest API reference

Base URL (local): `http://localhost:5000/api`
Base URL (production): `https://<your-api-host>/api`

All requests and responses are JSON. Uploaded images are served from `/uploads/...`.

- [Conventions](#conventions)
- [Health & config](#health--config)
- [Auth](#auth)
- [Products](#products)
- [Categories](#categories)
- [Cart](#cart)
- [Coupons](#coupons)
- [Orders](#orders)
- [Payments](#payments)
- [Customer requirements](#customer-requirements)
- [Contact messages](#contact-messages)
- [Newsletter](#newsletter)
- [Admin](#admin)
- [Uploads](#uploads)

---

## Conventions

### Authentication

Send the JWT in the `Authorization` header:

```
Authorization: Bearer <token>
```

Access levels used below:

| Label | Meaning |
| --- | --- |
| Public | No token required |
| Optional auth | Token used when present (links records to the user) |
| Private | Valid token required |
| Admin | Valid token **and** `role === "admin"` |

### Success responses

Most endpoints return a JSON object with the resource plus a human-readable message:

```json
{ "message": "Added to cart", "cart": { "...": "..." } }
```

### Error responses

```json
{ "message": "Human readable error", "errors": [{ "field": "email", "message": "..." }] }
```

| Status | Meaning |
| --- | --- |
| `400` | Bad request / validation failed at business level |
| `401` | Missing, invalid or expired token |
| `403` | Authenticated but not allowed (e.g. not an admin) |
| `404` | Resource not found |
| `409` | Conflict (duplicate key, out of stock) |
| `422` | Mongoose validation error |
| `429` | Rate limited |
| `500` | Unexpected server error |

### Rate limits

- Auth endpoints (`/auth/register`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`): strict limiter.
- Public forms (`/requirements`, `/contact`, `/newsletter`): form limiter.

### Pagination

List endpoints accept `page` (1-based) and `limit`. Responses include `page`, `pages`, `total` and `limit` where applicable.

---

## Health & config

### `GET /health` (Public)

```json
{
  "status": "ok",
  "service": "PlayNest API",
  "database": "connected",
  "razorpay": "configured",
  "time": "2026-12-06T12:00:00.000Z"
}
```

### `GET /` (Public)

Returns API metadata and the endpoint map.

---

## Auth

### `POST /auth/register` (Public)

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "9812345670",
  "password": "Customer@123",
  "confirmPassword": "Customer@123"
}
```

`201` → `{ "message": "...", "token": "...", "user": {...} }`

### `POST /auth/login` (Public)

```json
{ "email": "aarav@example.com", "password": "Customer@123" }
```

`200` → `{ "message": "Welcome back, Aarav!", "token": "...", "user": {...} }`

### `POST /auth/forgot-password` (Public)

```json
{ "email": "aarav@example.com" }
```

Generates a reset token. In development the response includes the reset token/link so you can test without email. Always returns `200` for unknown emails (no account enumeration).

### `POST /auth/reset-password` (Public)

```json
{ "token": "<reset-token>", "password": "NewPassword123" }
```

### `GET /auth/me` (Private)

Returns the current user plus `cartCount`.

### `PUT /auth/profile` (Private)

```json
{ "name": "Aarav S.", "phone": "9812345670" }
```

### `PUT /auth/password` (Private)

```json
{ "currentPassword": "Customer@123", "newPassword": "NewPassword123" }
```

### Addresses

| Method | Endpoint | Body |
| --- | --- | --- |
| `POST` | `/auth/addresses` | `{ label, fullName?, line1, line2?, city, state, pincode, phone?, isDefault? }` |
| `PUT` | `/auth/addresses/:addressId` | Any address fields |
| `DELETE` | `/auth/addresses/:addressId` | — |

---

## Products

### `GET /products` (Public)

Query parameters:

| Param | Type | Notes |
| --- | --- | --- |
| `search` | string | Matches name, tags, description, brand |
| `category` | string | Category id **or** slug |
| `minPrice` / `maxPrice` | number | Filter on final price |
| `rating` | number | Minimum rating |
| `featured` | `true` | Featured toys only |
| `bestSeller` | `true` | Bestsellers only |
| `sort` | enum | `newest`, `price-asc`, `price-desc`, `rating`, `popular`, `name` |
| `page` / `limit` | number | Default 1 / 12, max limit 48 |

Only active, in-stock products are returned to the storefront.

### `GET /products/admin/all` (Admin)

Same filters, but includes hidden and out-of-stock products. Extra `status` filter: `active`, `inactive`, `low-stock`.

### `GET /products/:identifier` (Public)

Accepts a MongoDB id **or** slug. Returns `{ product, reviews, related, ratingBreakdown? }`.

### `POST /products` (Admin)

```json
{
  "name": "Rainbow Wooden Stacker",
  "slug": "rainbow-wooden-stacker",
  "description": "Seven smooth, solid-wood arches…",
  "shortDescription": "Montessori stacking play…",
  "price": 1299,
  "mrp": 1499,
  "stock": 20,
  "category": "<categoryId>",
  "images": ["/images/stacker.jpg"],
  "brand": "PlayNest",
  "ageGroup": "1+ years",
  "tags": ["wooden", "stacker"],
  "isFeatured": true,
  "isBestSeller": true,
  "isActive": true
}
```

### `PUT /products/:id` (Admin)

Send any fields to update.

### `DELETE /products/:id` (Admin)

Permanently deletes the product, its reviews and any cart references to it. Orders keep their own item snapshots, so order history stays intact.

### Reviews

| Method | Endpoint | Access | Body |
| --- | --- | --- | --- |
| `POST` | `/products/:id/reviews` | Private | `{ rating: 1-5, comment: "..." }` |
| `DELETE` | `/products/:id/reviews/:reviewId` | Private | — (author or admin) |

One review per user per product.

---

## Categories

### `GET /categories` (Optional auth)

Returns active categories. `?all=true` includes inactive ones (admin UI).

### `GET /categories/:identifier` (Public)

Id or slug.

### `POST /categories` (Admin)

```json
{
  "name": "Soft Toys",
  "slug": "soft-toys",
  "description": "Cloud-soft companions…",
  "tagline": "Huggable friends",
  "icon": "🧸",
  "image": "/images/bear.jpg",
  "color": "#F3E7D7",
  "sortOrder": 1,
  "isActive": true
}
```

### `PUT /categories/:id` / `DELETE /categories/:id` (Admin)

Deleting a category with products is rejected; move or delete the products first.

---

## Cart

All cart endpoints require authentication. The cart is stored per user.

### `GET /cart` (Private)

Returns `{ cart: { items, subtotal, discount, shippingFee, total, couponCode, ... } }`.

### `POST /cart` (Private)

```json
{ "productId": "<id>", "quantity": 1 }
```

### `PUT /cart/:productId` (Private)

```json
{ "quantity": 2 }
```

Set `quantity: 0` to remove, or use `DELETE /cart/:productId`.

### `DELETE /cart/:productId` (Private)

### `DELETE /cart` (Private)

Clears all items and any applied coupon.

### Coupons on the cart

| Method | Endpoint | Body |
| --- | --- | --- |
| `POST` | `/cart/coupon` | `{ code: "WELCOME10" }` |
| `DELETE` | `/cart/coupon` | — |

---

## Coupons

### `POST /coupons/validate` (Public)

Used by the cart/checkout to preview a discount.

```json
{ "code": "WELCOME10", "subtotal": 2998 }
```

```json
{
  "valid": true,
  "message": "You saved ₹300!",
  "discount": 300,
  "coupon": { "code": "WELCOME10", "discountType": "percentage", "discountValue": 10 }
}
```

### `GET /coupons` (Admin)

### `POST /coupons` (Admin)

```json
{
  "code": "TOYJOY15",
  "description": "15% off joyful play",
  "discountType": "percentage",
  "discountValue": 15,
  "minOrderValue": 1499,
  "maxDiscount": 500,
  "usageLimit": 500,
  "expiresAt": "2027-01-31T23:59:59.000Z",
  "isActive": true
}
```

`discountType`: `percentage` or `fixed`.

### `PUT /coupons/:id` / `DELETE /coupons/:id` (Admin)

---

## Orders

### `POST /orders` (Private)

Creates an order from the user's cart (or an explicit `items` array), recalculates every total on the server, reserves stock and returns the order plus Razorpay data.

```json
{
  "shippingAddress": {
    "fullName": "Aarav Sharma",
    "email": "aarav@example.com",
    "phone": "9812345670",
    "line1": "14, Rose Garden Layout, Indiranagar",
    "line2": "",
    "city": "Bengaluru",
    "state": "Karnataka",
    "pincode": "560001"
  },
  "paymentMethod": "cod",
  "couponCode": "WELCOME10",
  "notes": "Please gift wrap"
}
```

`paymentMethod`: `cod` or `razorpay`. `razorpay` returns `503` when keys are not configured.

Response for online payment:

```json
{
  "message": "Order created",
  "order": { "...": "..." },
  "razorpay": {
    "keyId": "rzp_test_xxx",
    "orderId": "order_xxx",
    "amount": 269800,
    "currency": "INR"
  }
}
```

### `GET /orders/my` (Private)

Current user's orders, newest first.

### `GET /orders/:id` (Private)

Order owner or admin.

### `GET /orders` (Admin)

All orders. Query: `status`, `paymentStatus`, `search`, `page`, `limit`.

### `PUT /orders/:id/status` (Admin)

```json
{ "status": "Shipped", "note": "Handed to courier" }
```

Statuses: `Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`.

> Order objects expose the current state as `orderStatus` (plus a `statusHistory` array). The API accepts `status` as the input field.

### `PUT /orders/:id/cancel` (Private)

Owner or admin. Only allowed before shipping.

---

## Payments

### `GET /payments/config` (Public)

```json
{ "razorpayEnabled": true, "keyId": "rzp_test_xxx", "currency": "INR" }
```

### `POST /payments/razorpay/order` (Private)

```json
{ "orderId": "<playnestOrderId>" }
```

Creates (or reuses) the Razorpay order for an existing PlayNest order.

### `POST /payments/razorpay/verify` (Private)

```json
{
  "orderId": "<playnestOrderId>",
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "<signature>"
}
```

Verifies the HMAC signature with `RAZORPAY_KEY_SECRET`; only then sets `paymentStatus: "paid"`.

### `POST /payments/razorpay/failed` (Private)

```json
{ "orderId": "<playnestOrderId>", "reason": "Payment cancelled by user" }
```

Leaves the order pending so payment can be retried.

### `GET /payments` (Admin)

Payment records with order and user populated.

---

## Customer requirements

### `POST /requirements` (Public, optional auth)

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "9812345670",
  "requestedProduct": "Custom wooden name puzzle",
  "requirements": "A 30cm name puzzle in pastel colours for a 3-year-old.",
  "budget": 2500
}
```

### `GET /requirements/my` (Private)

### `GET /requirements` (Admin)

Query: `status`, `search`, `page`, `limit`.

### `GET /requirements/:id` (Admin)

### `PUT /requirements/:id` (Admin)

```json
{ "status": "In Progress", "adminNotes": "Quoted ₹2,400 incl. shipping" }
```

Statuses: `New`, `Contacted`, `In Progress`, `Completed`, `Rejected`.

### `DELETE /requirements/:id` (Admin)

---

## Contact messages

### `POST /contact` (Public, optional auth)

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "subject": "Gift wrapping",
  "message": "Can you add a handwritten note to my order?"
}
```

### `GET /contact` (Admin)

Query: `status`, `search`, `page`, `limit`.

### `PUT /contact/:id` (Admin)

```json
{ "status": "replied", "adminNotes": "Replied by email on 6 Dec" }
```

Statuses: `new`, `read`, `replied`, `archived`.

### `DELETE /contact/:id` (Admin)

---

## Newsletter

| Method | Endpoint | Access | Body |
| --- | --- | --- | --- |
| `POST` | `/newsletter` | Public (rate limited) | `{ email: "..." }` |
| `GET` | `/newsletter` | Admin | — |
| `DELETE` | `/newsletter/:id` | Admin | — |

---

## Admin

All admin endpoints require `admin` role.

### `GET /admin/stats`

Dashboard overview:

```json
{
  "totalRevenue": 19484,
  "totalOrders": 12,
  "totalCustomers": 4,
  "avgOrderValue": 2165,
  "pendingOrders": 4,
  "newRequirements": 1,
  "unreadMessages": 1,
  "lowStock": 1,
  "recentOrders": [],
  "statusCounts": {},
  "monthlyRevenue": []
}
```

### `GET /admin/customers`

Query: `search`, `page`, `limit`.

### `GET /admin/customers/:id`

Customer detail with order history and spend.

### `PUT /admin/customers/:id/status`

```json
{ "isActive": false }
```

### `GET /admin/reports`

```json
{
  "monthlySales": [],
  "monthlyRegistrations": [],
  "bestSellers": [],
  "statusCounts": {},
  "totalRevenue": 19484,
  "paidOrders": 9,
  "totalOrders": 12,
  "pendingOrders": 4
}
```

---

## Uploads

### `POST /uploads` (Admin, `multipart/form-data`)

- Field name: `images` (up to **6** files).
- Allowed: `image/jpeg`, `image/png`, `image/webp`, `image/gif`.
- Max size: **5 MB** per file.

```json
{ "message": "3 image(s) uploaded", "urls": ["/uploads/1699999999-123.jpg"] }
```

Resolve uploaded URLs against the API origin in the frontend (`resolveImage` handles this).
