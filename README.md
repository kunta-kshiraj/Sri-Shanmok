# Sun Spice Co — E-commerce (Sri Shanmok Enterprise)

Production-ready e-commerce site: Next.js (App Router), TypeScript, Tailwind, Supabase (PostgreSQL + Auth + Storage), Razorpay, optional Email/SMS notifications.

## Features

- **User**: Browse products (no login), login via Phone OTP or Email OTP, cart (localStorage), checkout with address, Razorpay payment, My Orders with status and tracking. For **email OTP only** (6-digit code, no link), see [docs/EMAIL_OTP_SETUP.md](docs/EMAIL_OTP_SETUP.md).
- **Admin**: Email+password login, Products CRUD, product image upload (Supabase Storage), Orders list with realtime new-order toast, update order status (Paid → Shipped → Delivered), courier/tracking fields, notifications on shipped.

## Tech stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, react-hot-toast
- **Backend**: Next.js Route Handlers (API routes)
- **Database / Auth / Storage**: Supabase (PostgreSQL, Supabase Auth, Supabase Storage)
- **Payments**: Razorpay (create order, verify signature server-side)
- **Notifications**: Pluggable interface (Resend/Twilio placeholders; log if keys missing)

## Environment variables

Create `.env.local` in the project root:

```env
# Supabase (required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Supabase Service Role (for seed script and server-side admin; keep secret)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Razorpay (required for payments)
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=your-secret

# Optional: site URL for redirects (defaults to localhost)
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional: Email (e.g. Resend)
EMAIL_API_KEY=...
# or RESEND_API_KEY=re_...

# Optional: SMS (e.g. Twilio)
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE=...
```

## Database setup (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. Run migrations in order:
   - From project root (with Supabase CLI linked to your project):
     ```bash
     supabase db push
     ```
   - Or run the SQL manually in **Supabase Dashboard → SQL Editor**:
     - First: `supabase/migrations/20240222000001_initial_schema.sql`
     - Then: `supabase/migrations/20240222000002_rls_policies.sql`
3. **Storage bucket**: In Dashboard → Storage, create a **public** bucket named `product-images`. (If the migration already inserted it via `storage.buckets`, skip this.)
4. **Realtime**: In Dashboard → Database → Replication, enable replication for the `orders` table (for admin new-order notifications).

## Admin login (default credentials)

- Go to **/admin** (or **/admin/login**). You’ll see the admin login form.
- **Default credentials** (no Supabase admin user needed):
  - **Email:** `admin@sunspice.co`
  - **Password:** `admin123`
- To change them, set in `.env.local`:
  ```env
  ADMIN_EMAIL=your@email.com
  ADMIN_PASSWORD=your-secure-password
  ```
- Sign out from admin clears the session and returns you to `/admin/login`. You can still use Supabase-based admin (user with `profiles.role = 'admin'`) if you set that up later.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Seed products

After DB and env are set:

```bash
npm run db:seed
```

This inserts/updates **Turmeric Powder** and **Mirchi Powder** (placeholder image URLs; add images via Admin → Products → Edit).

## Project structure

- `app/` — Routes (pages, API route handlers)
- `components/` — React components (layout, admin forms)
- `lib/` — Supabase client (browser/server/middleware), auth helpers, Razorpay helpers
- `server/` — DB queries (`db/`), notifications (`notifications/`)
- `types/` — Shared TypeScript types
- `supabase/migrations/` — SQL migrations

## Manual test checklist

See [MANUAL_TEST_CHECKLIST.md](./MANUAL_TEST_CHECKLIST.md).

## Razorpay test mode

Use test keys and test card: [Razorpay test docs](https://razorpay.com/docs/payments/payments/test-card-details/).

## Notifications

- **Email**: Set `EMAIL_API_KEY` or `RESEND_API_KEY`; implement sending in `server/notifications/provider.ts` (e.g. Resend SDK).
- **SMS**: Set `TWILIO_*`; implement in the same file. If keys are missing, the app logs and continues without sending.
