# Architecture

## Shape

A single React SPA, no backend. Product data is a typed mock module, "payments" are an
async service that resolves locally, and the only durable state is a versioned
localStorage document validated on every read.

```
┌────────────────────────── Browser ──────────────────────────┐
│  Pages (React Router)                                       │
│    CatalogPage  BagPage  CouponsPage  CheckoutPage  Success │
│         │            │        │            │          │     │
│         └────────────┴────┬───┴────────────┴──────────┘     │
│                           ▼                                 │
│  shoppingStore (Zustand + persist)                          │
│    items · appliedCouponCode · selectedAddressId ·          │
│    completedOrder · couponNotice · checkoutPhase            │
│         │                          │                        │
│         ▼                          ▼                        │
│  domain/ (pure, framework-free)     services/mockPayment.ts │
│    pricing.ts  coupons.ts           → async mock PSP        │
│    payments.ts orders.ts money.ts                           │
│         │                                                   │
│         ▼                                                   │
│  localStorage "orbit-shopping-v1" (versioned, sanitized)    │
└─────────────────────────────────────────────────────────────┘
```

## The layering rule

Dependencies point one way: **pages/components → store → domain → data**. The domain
layer imports nothing from React or Zustand. That is what makes the pricing engine
testable with plain `expect()` calls and lets every screen share one implementation.

- `data/` — static mock content (products, coupons, addresses, banks). Typed, no logic.
- `domain/` — pure functions: pricing arithmetic in integer paise, coupon evaluation
  with an injectable clock, payment validators (UPI/card/net banking/COD), order
  snapshot construction, money formatting.
- `store/` — Zustand store: mutations, coupon lifecycle, submission guard, persistence
  middleware with a sanitizing `merge`.
- `services/` — `mockPayment.ts`: the only `async` boundary, with a documented failure
  trigger (`fail@upi`).
- `components/` — presentational pieces; `PriceSummary` and `FreeDeliveryMeter` are
  shared so the bag and checkout cannot drift apart.

## Key mechanisms

**Totals consistency.** Every screen renders `computeTotals(items, couponCode)`. The
store stores only `items` and the coupon *code*; totals are derived at render time, so
there is no cached number to go stale.

**Coupon lifecycle.** `addItem/setQuantity/removeItem/changeVariant` all call
`revalidateCoupon()`, which evaluates the applied code against the fresh subtotal and,
if it no longer qualifies, clears it and sets a user-facing notice. `applyCoupon`
replaces any existing coupon (one at a time).

**Duplicate-submission guard.** `beginCheckout()` synchronously checks
`checkoutPhase === "idle"`, the bag being non-empty, coupon validity and the absence of
a completed order — and flips the phase to `"processing"` before any `await`. Two rapid
clicks cannot both pass the check because the store update is synchronous.

**Order snapshot.** `createOrderSnapshot()` freezes items, totals, a *safe* payment
label (masked UPI handle, last-4 card digits only), a masked ship-to line and
timestamps. The success screen renders only from this snapshot, so refreshing or
navigating back cannot change what was confirmed.

**Hydration hardening.** The persist middleware's `merge` runs `sanitizeItems()` on
every load: unknown product/variant ids dropped, non-integer quantities rejected,
out-of-range quantities clamped/rejected, duplicate lines merged up to the max of 10,
and the coupon revalidated after hydration. Corrupted JSON fails soft.

**Routing.** React Router with five routes and a `*` catch-all. Direct navigation to
`/checkout` with an empty bag renders an explanatory empty state; `/success` without a
valid order redirects to the catalogue.

## Build

Vite 6 + `@vitejs/plugin-react` + Tailwind v4's Vite plugin. Vendor chunks are split
(`react`, `motion`); fonts are self-hosted via `@fontsource` so nothing is fetched from
a third-party CDN at runtime. Product images are hand-authored SVGs — tiny, crisp at
any DPI, and version-controlled as text.
