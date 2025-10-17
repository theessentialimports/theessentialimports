# Operations Checklist

Status legend: ✅ done · ⚠️ attention · ⏳ pending · 🚀 launch gate · 💤 scheduled

## Pre-Prod
- [ ] Source committed & pushed (no build artifacts)
- [ ] `.gitignore` covers build/cache/env secrets
- [ ] Production database provisioned (Postgres)
- [ ] `DATABASE_URL` set in Vercel project env (Production)
- [ ] Migrations deployed (`npx prisma migrate deploy`)
- [ ] Seed executed (optional) (`npx prisma db seed`)
- [ ] SMTP (Brevo) credentials set (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`)
- [ ] Domain DNS configured (Cloudflare A/AAAA/CNAME to Vercel)
- [ ] DKIM + SPF + DMARC for sending domain
- [ ] `NEXTAUTH_SECRET` or session secret set (if moving to NextAuth later)
- [ ] `SESSION_SECRET` set (current custom session)
- [ ] CSRF tokens enforced on mutating forms
- [ ] Security headers verified via response inspection

## Security Hardening
- [ ] Rate limiting implemented on auth & password reset routes
- [ ] Password reset token cleanup cron (delete expired/used)
- [ ] Audit log retention policy defined
- [ ] Backup strategy (DB daily snapshot)
- [ ] Vulnerability scanning (npm audit / Snyk) integrated

## Monitoring & Observability
- [ ] `/api/health` monitored (uptime check)
- [ ] `/api/status` monitored (optional deeper check)
- [ ] Log shipping (e.g., Vercel logs -> BetterStack/Logtail) configured
- [ ] Error alerting (email/Slack) on 5xx spikes

## Performance
- [ ] Image optimization verified (Next/Image or static)
- [ ] Caching headers set for static assets
- [ ] Bundle size checked (`next build` output) & large deps audited

## Compliance & Privacy
- [ ] Privacy policy published
- [ ] Terms of service published
- [ ] Cookie notice (if required for tracking beyond essential)

## Launch Gates
- [ ] Final test of password reset email end-to-end
- [ ] Test guest cart -> login merge flow
- [ ] Test address add/edit/delete
- [ ] Test checkout total correctness (variants, tax, shipping)
- [ ] Verify no secrets leak in client bundle
- [ ] Production smoke test (deploy preview) ✅

## Post-Launch Routine
- [ ] Weekly dependency update review
- [ ] Monthly security header re-audit
- [ ] Quarterly disaster recovery drill (restore from backup)

## Optional Enhancements
- [ ] Stripe integration for real payments
- [ ] Webhook signature verification
- [ ] Admin dashboard for order management
- [ ] Background job queue (BullMQ / Cloud Tasks) for emails & cleanup

---
Update this checklist as tasks are completed. Keep it in version control for historical traceability.
