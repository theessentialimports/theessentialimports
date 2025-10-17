# theessentialImports

Professional e-commerce starter for an essential, carrier & luxury oils catalog built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma (SQLite)**, and scaffolded hooks for **Stripe** payments & future **NextAuth** integration.

## Features

- App Router structure with server components
- Product catalog: categories & product detail pages
- Guest cart (anonymous session via signed cookie)
- Server Actions for cart CRUD (no client state library required yet)
- Prisma schema & seed data for initial oils
- Tailwind custom botanical theme (earthy greens + amber accent)
- Stripe checkout API route placeholder
- Extensible architecture for users, orders, authentication

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 |
| Styling | Tailwind CSS |
| DB | Prisma + SQLite (dev) |
| Auth (planned) | NextAuth.js |
| Payments | Stripe (placeholder) |
| Language | TypeScript |

## Quick Start

1. Install dependencies & generate client:
```bash
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev
```
2. Visit http://localhost:3000

## Environment Variables

Copy `.env.example` to `.env` and adjust values.

| Variable | Purpose |
|----------|---------|
| DATABASE_URL | Prisma database URL (SQLite default) |
| NEXTAUTH_SECRET | Used by NextAuth (set before enabling auth) |
| NEXTAUTH_URL | Base site URL |
| STRIPE_SECRET_KEY | Stripe secret key (test) |
| STRIPE_PUBLIC_KEY | Stripe publishable key |
| STRIPE_WEBHOOK_SECRET | To verify webhook signatures |
| NEXT_PUBLIC_APP_URL | Public base URL (used for links) |
| APP_URL | Fallback app URL for server-side link generation |
| SMTP_HOST / SMTP_PORT | SMTP server (enable real emails) |
| SMTP_USER / SMTP_PASS | SMTP auth credentials |
| SMTP_SECURE | true for TLS (usually port 465) |
| MAIL_FROM | From header for outbound emails |
| MAIL_DOMAIN | Domain used when constructing default MAIL_FROM |

## Project Structure

```
app/                # App Router pages & routes
  api/checkout      # Stripe session endpoint
components/         # Reusable UI components
lib/                # Prisma & session helpers, server actions
prisma/             # Schema & seed script
```

## Theming

Tailwind custom colors (brand.*) implement a botanical + apothecary aesthetic: deep greens, muted sage, warm amber accent, and a soft cream background.

## Extending / Roadmap

- Implement NextAuth with credential or magic link provider
- Replace placeholder images with optimized product imagery
- Add search & filtering (by aroma, origin, price)
- Add inventory & stock management
- Add user order history & profile page
- Integrate Stripe webhooks to persist Orders post-payment
- Add accessibility & performance audits (Lighthouse)
- Add automated tests (Playwright + Jest) for critical flows
 - Real email deliverability (SPF, DKIM, DMARC) and bounce handling

## Scripts

| Script | Action |
|--------|--------|
| dev | Start dev server |
| build | Production build |
| start | Run built app |
| seed | Seed database |
| prisma:migrate | Create / apply migrations |
| typecheck | Run TypeScript checks |

## Notes

This is a scaffold (MVP). Harden for production by:

- Enforcing HTTPS & secure cookies
- Implementing authentication & authorization
- Validating all server inputs with Zod
- Adding rate limiting to API routes
- Moving to Postgres in production

## Maintaining Variant Pricing

Variant (multi-size) pricing & stock levels are externalized for easy maintenance.

### Edit Pricing
Update the CSV at `data/variant-pricing.csv` with columns:

`slug,label,priceCents,inStock,perUnitInfo,processingTimeDays,sortOrder`

Guidelines:
1. Keep the header row exactly as-is.
2. `slug` must match an existing product `slug` seeded in `prisma/seed.ts`.
3. `priceCents` is an integer number of cents (e.g. 1299 = $12.99).
4. Set `priceCents` to `0` and `perUnitInfo` to `Contact us` for inquiry-only bulk tiers.
5. `sortOrder` controls display order; the script will always push any zero‑price tier to the end.
6. Omit `perUnitInfo` if not needed (leave empty between commas).
7. `processingTimeDays` defaults to 3 if blank.

### Apply Changes
After editing the CSV run:
```bash
npm run seed
```
The seed script will:
* Load the CSV (if valid) instead of embedded fallback data.
* Upsert each variant by (productId, label).
* Prune any variants for that product whose labels are no longer present.

If the CSV header is changed or missing, the script logs a warning and falls back to the in-script embedded variant seeds.

### Excel (Optional)
If you prefer maintaining an Excel sheet, keep an exported CSV in `data/variant-pricing.csv`. Future enhancement can parse `.xlsx` directly (see open task in todo list if not yet implemented).

## Deployment (Production)

### Minimum Steps
1. Provision a Postgres database (Neon, Supabase, Railway, etc.).
2. Set `DATABASE_URL` in your hosting environment.
3. Run migrations: `npx prisma migrate deploy` (hosting build step) or via a one-time CLI run.
4. Seed only if you want sample data (`npm run seed`)—avoid destructive pruning logic unless intended.
5. Set security env vars: `ADMIN_PASSWORD`, (future) `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`.
6. Deploy (`next build` then `next start` on Node runtime or Vercel default).

### Deployment Checklist
See `docs/DEPLOYMENT.md` for full production guide. Condensed list:
| Step | Done |
|------|------|
| Postgres provisioned & `DATABASE_URL` set |  |
| Migrations deployed (`npx prisma migrate deploy`) |  |
| One-time seed (if needed) |  |
| SMTP configured (or log-only acknowledged) |  |
| Domain + DNS (SPF, DKIM, DMARC) |  |
| Password reset tested email->token->confirm |  |
| Health route returns 200 |  |
| CSP adjusted for any new external assets |  |
| Rate limiting plan defined |  |
| Backups enabled (DB provider) |  |

### Health Check
`/api/health` returns `{ ok: true, uptime, version }` for uptime monitoring.

### Security Headers
Configured in `next.config.mjs` (CSP, frame denial, referrer policy, nosniff, basic permissions policy). Adjust CSP if adding external fonts, analytics, or 3rd‑party scripts.

## Security Architecture (Current Slice)
Implemented:
- Strict & secure cookies (in production) for session & user.
- CSRF utilities (double submit + HMAC) and enforced on address creation.
- Draft order snapshot model (`DraftOrder`) with integrity hash of cart lines.
- Draft order API to create/retrieve snapshots.
- Webhook placeholder endpoint (`/api/webhooks/stripe`).
- Zod validation added to address route.
- Structured logging helper (`lib/logger.ts`).
 - Password reset token model with single-use, 30‑minute expiry; email delivery via SMTP (log-only fallback if SMTP not configured).

Pending / Future:
- Stripe PaymentIntent creation + signature verification.
- CSRF enforcement on all mutating routes (profile, enquiries, upcoming order finalize).
- Rate limiting & login throttling.
- Session regeneration on login.
- Inventory decrement & order finalization through webhook.
- Audit logging & anomaly detection.

## Environment Templates
See `.env.production.example` for required variables. Add new keys there when introducing features.
Email-related variables have been added; without SMTP_HOST the system logs reset links instead of sending.

## Draft Orders
Use `POST /api/checkout/draft` to snapshot the current cart. Response includes an `integrityHash`; recompute and compare before initiating payment to prevent tampering.

## Logging
Use `logger.info|debug|warn|error(msg, meta)` instead of raw `console` for structured JSON logs.

## Roadmap (Security & Payments)
1. Wire Stripe PaymentIntent (amount from fresh draft recompute).
2. Replace placeholder webhook with signature verification and draft promotion to Order.
3. Extend CSRF & rate limiting.
4. Add search/filter & inventory reservations.
5. Add order history + default addresses.
6. Add token cleanup cron & email rate limiting.

---

### Quick Production Smoke Checklist
| Item | Goal |
|------|------|
| DB migrations | `prisma migrate deploy` runs clean |
| Health route | Returns 200 JSON |
| CSP | No blocked core assets |
| Draft order API | Returns snapshot with integrityHash |
| Address POST | Works with CSRF token header |
| Cart add/remove | Functions & logs structured entries |

---

---
© {YEAR} theessentialImports. Replace with your business/legal info.
