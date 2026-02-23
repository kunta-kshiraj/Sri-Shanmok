# Manual test checklist — Sun Spice Co

Use this to verify core flows after setup.

## Prerequisites

- Supabase project with migrations applied, `product-images` bucket created
- Env vars set (Supabase, Razorpay test keys)
- `npm run db:seed` run
- One Supabase user with `profiles.role = 'admin'` (email+password)
- `npm run dev` running

---

## User flows

### Browse (no login)

- [ ] Home page lists products (Turmeric, Mirchi or seeded items)
- [ ] Click product → product detail page with price, description, quantity, Add to cart / Buy now
- [ ] Add to cart → toast “Added to cart”
- [ ] Cart link in header shows; cart page lists items, update qty, remove
- [ ] Cart total matches items

### Auth (OTP)

- [ ] Click Login → auth page with Phone OTP / Email OTP tabs
- [ ] Phone: enter number, Send OTP → (with Supabase SMS configured) receive OTP; verify → signed in
- [ ] Or Email: enter email, Send OTP → check inbox for magic link/OTP; verify → signed in
- [ ] After login, header shows “Sign out” and user can go to Checkout / My Orders

### Checkout and payment

- [ ] With cart and logged in, go to Checkout
- [ ] Fill/select address (required: line1, city, state, pincode)
- [ ] Click Pay → Razorpay checkout opens (test mode)
- [ ] Complete test payment → redirect to order success page with order ID and total
- [ ] Cart is cleared after success

### My Orders

- [ ] My Orders lists placed orders with status and total
- [ ] Click order → order detail with items, address, status
- [ ] If admin set tracking: tracking link/ID visible on order detail

---

## Admin flows

### Admin login

- [ ] Go to /admin → redirect to /admin/login if not admin
- [ ] Login with admin email + password → dashboard
- [ ] Non-admin user logging in at /admin/login → rejected or redirected

### Products

- [ ] Admin → Products → list of products
- [ ] Add product: name, slug, price, stock, description; optional image upload
- [ ] Image upload (Supabase Storage) works and image shows in list/detail
- [ ] Edit product: change name, price, stock, out-of-stock toggle
- [ ] Updated product visible on storefront; out-of-stock not purchasable

### Orders

- [ ] Admin → Orders → table of orders
- [ ] Place a new order as user (complete payment) → admin sees toast “New order …” (realtime)
- [ ] Click View on order → modal with items, address, status
- [ ] Update status: Paid → Shipped; set courier name, tracking ID, tracking URL; Save
- [ ] After marking Shipped, user receives email/SMS if providers configured (or see logs)

---

## Edge cases

- [ ] Checkout without login → redirect to /auth?redirect=/checkout
- [ ] My Orders without login → redirect to auth
- [ ] Empty cart checkout → message “Cart is empty”
- [ ] Invalid/expired OTP → error toast
- [ ] Payment verification failure → error; order remains pending

---

## Quick commands

```bash
npm install
npm run dev
# In another terminal (after env + Supabase ready):
npm run db:seed
```
