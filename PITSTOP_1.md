# Pitstop Snapshot (Current Consolidated State)

Date: 2025-09-14
Tag (suggested): `pitstop-current`

## Scope
Consolidated state after variants system, pricing externalization (CSV/XLSX), enquiry flow, catalog UX polish, account management revamp, and image path fixes.

## Stack & Key Libraries
- Next.js 14 App Router (TypeScript)
- Tailwind CSS (brand palette: botanical green scale + amber accent + cream background)
- Prisma ORM (SQLite dev) with migrations
- Auth: custom cookie (user id) + bcryptjs password hashing
- Anonymous session cookie for cart
- Validation & parsing: Zod
- XLSX + CSV ingestion for variant pricing

## Data Models (Prisma)
User, Category, Product, ProductVariant, CartItem, Order, OrderItem, Address, CustomerEnquiry.

### Recent Model Additions
- ProductVariant (multi-size pricing / per-unit info / processing days)
- CustomerEnquiry (topic + message + resolution fields)
- Address (added for user profile management)

## Seed & Data Ingestion
- Product + variant seeding pulls from `data/variant-pricing.xlsx` → fallback to `variant-pricing.csv` → fallback to embedded seeds.
- Ensures zero-priced (Contact us) variants sort last.
- Prunes removed variants & products not in allow list.
- Admin user: `sharath` (password supplied via `ADMIN_PASSWORD` env or default placeholder).
- Fixed incorrect vetivert image path (`.png` → `.jpg`).

## Implemented Functional Areas
1. Product catalog (home grid, category list + detail with sorting & category nav).
2. Product detail with variant selector (enforced variant selection; add-to-cart animation with fast success pulse).
3. Cart (session-based) + totals (shipping & tax estimation utilities present).
4. Authentication: register / login / logout.
5. Profile: redesigned panels (view/edit guard, address manager with inline add form, birth date edit, logout action).
6. Customer enquiries: `/api/enquiries` + form embedded in About page.
7. Pricing externalization: dynamic multi-size variant ingestion from Excel/CSV.
8. UX polish: full-bleed hero, compact dense product cards (catalog), category counts, sorting bar, consistent hover/focus states improvements.
9. Animation system: success feedback for cart add (reduced timing iterations to 450ms shine), image hover scaling, subtle gradient washes.
10. Accessibility: focus-visible ring usage, radiogroup semantics for variants (baseline; further audit recommended).

## Recent Fixes / Adjustments
- Removed price display from catalog cards (selection CTA only).
- Normalized image paths casing for seeded products (retained actual existing file names).
- Added edit mode toggle for account details (no accidental edits).
- Added address add form & listing grid.

## Known Gaps / Next Targets
- Checkout/payment (Stripe integration & order capture not yet wired).
- Order history view & default address selection.
- Admin dashboard (product, pricing, enquiries, orders).
- Inventory decrement & stock warnings.
- Rate limiting & brute-force protection; password reset flow.
- Variant selector: expose per-unit price & processing time inline pre-selection (partial present only in product page logic).
- Remove unused `next-auth` dependency if decision stays with custom auth.
- Add image optimization & fallback loading skeletons.
- Implement search & filtering (aroma profile, origin, stock availability).
- Improve a11y: ARIA labels for interactive variant chips, color contrast review.

## Dev Notes
- Seeding is idempotent; safe to re-run for path corrections (e.g., vetivert image). Existing variant pricing replaced if changed in CSV/XLSX.
- Avoid parallel `next dev` instances (port conflicts & image optimizer errors). Ensure only one process.
- Image 404s now expected only if new assets not yet provided beyond current set.

## Commands Recap
Install deps:
```
npm install
```
Run migrations & seed:
```
npx prisma migrate deploy
npm run seed
```
Dev server:
```
npm run dev
```

## Suggested Tag Creation
After committing this pitstop:
```
git add PITSTOP_1.md
git commit -m "chore(pitstop): update consolidated pitstop snapshot"
git tag pitstop-current
git push origin HEAD --tags
```

---
End of current pitstop snapshot.
