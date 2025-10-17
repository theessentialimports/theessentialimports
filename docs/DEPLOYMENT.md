# Deployment Guide (Production Hosting)

This guide covers deploying theessentialImports to production (Vercel + Postgres + Brevo SMTP). Adjust for your preferred stack.

## 1. Prerequisites
- Git repository clean & migrations committed.
- Postgres database provisioned (Neon, Supabase, Railway, Render, etc.).
- Domain registered & DNS control.
- Email provider (Brevo) account with sender/domain verification.

## 2. Environment Variables (Minimum)
| Variable | Purpose |
|----------|---------|
| DATABASE_URL | Postgres connection string |
| NEXT_PUBLIC_APP_URL | Public base URL (e.g., https://yourdomain.com) |
| APP_URL | Same as above for server-side link construction |
| SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS | Brevo SMTP credentials |
| MAIL_FROM | From header (verified domain/sender) |
| STRIPE_SECRET_KEY | (Future) Stripe payments |
| STRIPE_WEBHOOK_SECRET | (Future) Webhook signature verification |

Optional / future: `ADMIN_PASSWORD`, feature flags, logging endpoints.

## 3. Database Migration Strategy
1. Commit all Prisma migrations under `prisma/migrations`.
2. On first deploy run: `npx prisma migrate deploy`.
3. Seed only once: `npm run seed`. Avoid reseeding in every build (may prune variants).

## 4. Build & Runtime Commands
Vercel auto-detects Next.js:
- Install: `npm ci`
- Build: `next build`
- Start (serverless/edge) handled by Vercel. For Node hosting (self-managed): `next start`.

## 5. Email Setup (Brevo)
1. Verify sender or authenticate domain.
2. Generate SMTP key (SMTP & API > Transactional).
3. Set env vars. Example:
```
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=you@example.com
SMTP_PASS=brevo-smtp-key
MAIL_FROM="theessentialImports <no-reply@yourdomain.com>"
```
4. Add DNS records (SPF, DKIM, DMARC) for deliverability.

## 6. Security Hardening
- Ensure HTTPS (Vercel auto TLS).
- Set `cookie` flags (Next.js does this in production automatically for secure contexts).
- Extend CSRF enforcement to all mutating routes.
- Add rate limiting (login, password reset, enquiries).
- Regularly rotate SMTP keys and secrets.

## 7. Monitoring & Health
- Endpoint: `/api/health` returns uptime & version.
- Add `/api/status` (planned) to include env/email mode and DB connectivity.
- Consider Sentry / Log drain for error centralization.

## 8. Post-Deploy Smoke Test
Checklist:
1. Home page loads without CSP violations.
2. Catalog page lists products & variants.
3. Add to cart (guest) works; login merges cart.
4. Address add/edit works and refreshes profile page.
5. Password reset email arrives and token flow completes.
6. Health endpoint returns 200.
7. Logs show structured JSON (no raw console spam).

## 9. Scaling Considerations
- Move from SQLite dev to Postgres early (done if using DATABASE_URL).
- Add caching (Edge Config / Redis) for product/category queries.
- Queue email / webhook processing (BullMQ / Cloud-native queue) if volume grows.
- Add background job to prune expired password reset tokens.

## 10. Backups & Data Hygiene
- Enable automated Postgres backups (provider setting).
- Version seed/variant CSV changes via Git.
- Run `prisma db pull` if making manual DB changes externally.

## 11. Future Enhancements
- Payment integration with Stripe (PaymentIntent + webhook promotion of DraftOrder to Order).
- Inventory management & stock reservations.
- Full text search & filtering.
- Observability dashboard (Grafana / Datadog) if self-hosted.

## 12. Troubleshooting Quick Table
| Issue | Symptom | Fix |
|-------|---------|-----|
| Missing env | 500 on password reset | Check logs for `env.missing.required` |
| Email log-only | No email delivery | Ensure all SMTP_* vars set |
| Token invalid | Reset link fails | Ensure URL uses correct domain & `APP_URL` matches host |
| CSP blocks asset | Styles/scripts missing | Adjust CSP in `next.config.mjs` |
| Cart not merging | Items lost after login | Inspect `lib/cart.ts` merge logic & session cookie |

---
Document updated: keep in sync when adding payments or auth providers.
