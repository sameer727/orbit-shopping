# ORBIT® — Gear for your everyday universe

A five-screen shopping experience built for the Quickeee Software Development Internship
engineering assignment: browse a catalogue, manage a bag, hunt for the best coupon, check
out with a mocked payment, and land on an order confirmation — with totals that stay
correct on every screen.

**Candidate:** Sameer Kumar · **Stack:** React 19 + TypeScript (strict) + Vite + Tailwind CSS v4

## Live deployment

Deployed on Vercel: **https://orbit-shopping-dusky.vercel.app**

Every route is directly navigable (`/`, `/bag`, `/coupons`, `/checkout`, `/success`) and
survives refresh — SPA rewrites are configured for the host.

## Screens

| # | Route | What it does |
|---|-------|--------------|
| 01 | `/` | Editorial catalogue: 12 products, category filters, search, 4 sort orders, variant sheet before add, live bag count, skeleton loading, empty state |
| 02 | `/bag` | Line items with quantity stepper, in-bag colour swap, price breakdown, free-delivery meter, applied coupon |
| 03 | `/coupons` | Ticket-styled offers split into Available / Unavailable with reasons ("Add ₹500 more to unlock"), manual code entry, best-offer badge |
| 04 | `/checkout` | Saved + editable mock addresses, UPI (apps + ID), card, net banking, COD — sticky summary, exact-amount Pay button, double-submit guard |
| 05 | `/success` | Animated confirmation with immutable order snapshot, refresh-safe, honest COD wording |

## Screenshots

Desktop and mobile captures live in `docs/screenshots/desktop/` and `docs/screenshots/mobile/`
(`01-catalogue.png` … `05-order-success.png`). They are taken from the real running build
via `scripts/screenshots.mjs`.

## Demo video

`docs/demo/orbit-demo.mp4` — ~114 s screen recording of a real browser session
(recorded with Playwright, encoded with FFmpeg; script in `scripts/demo.mjs`).

## Technology stack

- **React 19 + TypeScript 5.8 (strict)** — UI layer with `noUncheckedIndexedAccess` on
- **Vite 6** — dev server and production build
- **Tailwind CSS v4** — design tokens in CSS (`@theme`), zero config file
- **React Router 7** — five routes plus a catch-all 404
- **Zustand 5 (persist)** — centralized store, versioned localStorage schema
- **Motion** — variant sheets, coupon reveal, success check
- **Lucide** — icons
- **Zod** — address schema validation
- **Vitest + React Testing Library** — 79 unit/integration cases
- **Playwright + @axe-core/playwright** — 30 E2E journeys + 6 axe scans (desktop + mobile contexts)
- **ESLint 9 + Prettier** — `npm run lint`, `npm run format:check`
- **GitHub Actions** — the full check matrix on every push
- **Vercel** — hosting with SPA rewrites

## Local installation

```bash
git clone https://github.com/sameer727/orbit-shopping.git
cd orbit-shopping
npm install        # Node 20+ recommended
npm run dev        # http://localhost:5173
```

## Development commands

```bash
npm run dev            # Vite dev server
npm run build          # typecheck + production build
npm run preview        # serve the production build locally
npm run lint           # ESLint
npm run format:check   # Prettier
npm run typecheck      # tsc --noEmit
npm run test:unit      # Vitest (unit + integration)
npm run test:coverage  # Vitest with v8 coverage
npm run test:e2e       # Playwright (builds must be served; see below)
```

E2E tests boot `vite preview` on port 4172 themselves (or point `E2E_BASE_URL` at an
already-served build). Playwright browsers: `npx playwright install chromium`.

## Architecture overview

```mermaid
flowchart TD
    A[Product Catalogue] --> B[Shopping Store - Zustand + persist]
    B --> C[Pricing & Coupon Engine - pure domain modules]
    C --> D[Shopping Bag]
    D --> E[Checkout Validation - Zod + validators]
    E --> F[Mock Payment Service]
    F --> G[Order Snapshot - immutable]
    G --> H[Success Screen]
    B --> I[localStorage, versioned + sanitized on hydration]
```

```
src/
├── components/     layout (Header, Footer), ui (Button, Modal, Stepper…),
│                   product (Card, VariantSheet), bag (Line, Summary, Meter), checkout
├── pages/          CatalogPage, BagPage, CouponsPage, CheckoutPage, SuccessPage, NotFound
├── store/          shoppingStore.ts — the single source of shopping state
├── domain/         pricing.ts, coupons.ts, payments.ts, orders.ts, money.ts — pure functions
├── data/           products.ts, coupons.ts, addresses.ts, banks.ts — mock catalogue
├── services/       mockPayment.ts — async mock PSP
├── types/          shared TypeScript interfaces
└── styles/         Tailwind v4 theme tokens
```

The rule that keeps the app honest: **every rupee on screen comes from one function**.
`computeTotals(items, couponCode)` in `src/domain/pricing.ts` is called by the bag, the
coupons screen, checkout and the success snapshot. No page does its own arithmetic.

## Pricing rules

- Money is stored as **integer paise** (₹4,499 = `449900`); `Intl.NumberFormat("en-IN")`
  renders Indian grouping everywhere.
- `Total MRP = Σ item MRP × qty`
- `Merchandise subtotal = Σ selling price × qty`
- `Product discount = Total MRP − subtotal`
- `Coupon discount` = flat value or `round(subtotal × %)` **capped at the advertised max
  and at the subtotal**
- `Delivery = ₹0 if subtotal > ₹999, else ₹49` — strictly greater; ₹999 itself pays ₹49.
  Eligibility base is the subtotal **after product discounts, before coupon discount**
  (documented assumption).
- `Amount payable = subtotal − coupon discount + delivery fee` — never negative.
- Cash on delivery is available only when payable is **strictly below ₹5,000**
  (₹4,999.99 yes, ₹5,000.00 no).

Worked example (verified by unit test): keyboard ₹4,499 + mouse ₹1,299 with LAUNCH15 →
MRP ₹7,998, subtotal ₹5,798, product discount ₹2,200, coupon ₹300 (15% capped), delivery
free, **payable ₹5,498**, savings ₹2,500 — and no COD, since ₹5,498 ≥ ₹5,000.

## Coupon validation behavior

- Six coupons (five active, one expired). Codes match case-insensitively and are trimmed.
- One coupon per order; applying a new one replaces the old.
- Every bag mutation **revalidates** the applied coupon; an invalid one is removed and the
  reason is announced (e.g. "Removed DESK200 — add 8 more to your bag to use it.").
- The "Best offer" badge compares **real computed discounts**, not advertised percentages.
- Expiry uses an injectable clock in tests; coupons are valid through the end of their
  expiry day.

## Mock payment instructions

Nothing is real. The demo notice on checkout says so.

| Method | What to enter |
|--------|---------------|
| UPI app | Tap Google Pay / PhonePe / Paytm — that's enough to enable Pay |
| UPI ID | `demo@upi` (valid). `fail@upi` simulates a decline you can retry |
| Card | Visa `4111 1111 1111 1111`, Mastercard `5500 0000 0000 0004`, RuPay `6011 1111 1111 1117` — any future MM/YY, 3-digit CVV |
| Net banking | Pick any bank tile (SBI, HDFC, ICICI, Axis, Kotak + full list) |
| COD | Orders below ₹5,000 only |

Rapid repeated clicks on Pay cannot create two orders: `beginCheckout()` flips a
synchronous phase guard in the store before any await happens.

## Persistence approach

Only safe data is persisted under the versioned key `orbit-shopping-v1`: product/variant
ids, quantities, applied coupon code, selected address id, and the non-sensitive order
snapshot. Card numbers, CVVs, UPI IDs and payment-form contents never touch storage.
On hydration the store **sanitizes everything**: unknown ids are dropped, non-integer or
out-of-range quantities are rejected, duplicate lines merge (max 10), corrupted JSON
fails soft, and the coupon is revalidated against the current catalogue and clock.

## Accessibility

WCAG 2.2 AA-oriented: semantic landmarks and heading order, labelled forms with inline
`role="alert"` errors, keyboard-complete flows, focus-trapped dialog with Escape and
focus restore, visible focus indicators, live-region bag announcements, `prefers-reduced-motion`
support, and colour pairs verified for contrast (see `docs/DESIGN_DECISIONS.md` for the
measured pairs). axe-core runs on every screen in CI-style E2E; automated checks are
necessary but not treated as proof of full compliance.

## Design decisions & trade-offs

Full reasoning in `docs/DESIGN_DECISIONS.md`. Headlines:

- **Frontend-only by design** — the assignment mocks the backend; a fake Express server
  would add moving parts without adding meaning.
- **Pure domain modules over component math** — pricing, coupons, payments and orders are
  framework-free functions that are trivially unit-testable.
- **Quiet-precision storefront (V2 redesign)** — warm neutral canvas `#F8F8F6`, white
  surfaces with soft shadows, Inter for UI with Space Grotesk for the wordmark and hero
  display, one accent (`#FF4D24` graphics/tints, `#D63A14` for filled controls so white text passes AA) reserved for primary actions and the best-offer moment.
  Research-informed: see `docs/design-research/`.
- **Generated studio product photography** — 12 product images + hero composition
  produced with an authorized image-generation tool under a single art direction
  (warm-grey seamless backdrop, soft directional light, three-quarter perspective,
  burnt-orange accent detail), optimized to WebP. Disclosed provenance: AI-generated
  original artwork for this fictional store, not real product photography.
- **What I'd add with more time:** virtualized catalogue, discount-code A/B in the URL,
  an undo-after-remove flow, and Playwright traces archived in CI.

## Known limitations

- Payments, addresses, OTPs and banks are mocked; no network request leaves the app.
- Card-brand detection is a deliberately limited BIN-prefix demo, not production logic.
- Custom addresses live in memory only (not persisted) — a privacy-conscious choice.
- Storage is `localStorage`; if the browser blocks it, the bag lives in memory for the
  session and a refresh starts a new bag (no crash).
- Lighthouse SEO 92 reflects the single-page demo nature (no sitemap/meta per route).

## Asset attribution

- Product artwork: original SVG illustrations authored for this assignment.
- Fonts: Space Grotesk and Inter via `@fontsource` (OFL licensed), self-hosted.
- Icons: Lucide (ISC). Everything else is original code.

## Candidate attribution

Made with ❤️ by **Sameer Kumar** — the footer on every screen.
