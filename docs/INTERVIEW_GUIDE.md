# Interview guide

This is a working understanding of THIS repository — file paths and numbers you can
point to on screen. Read it once before the review call.

## The 60-second summary

"I built ORBIT, a five-screen shopping flow — catalogue, bag, coupons, checkout,
success — in React 19, TypeScript strict, Vite and Tailwind v4. There's no backend by
design; payments are mocked behind an async service. The interesting engineering is in
the domain layer: all money is integer paise, all totals come from one pure
`computeTotals` function that every screen renders from, coupons revalidate after every
bag mutation, and duplicate payments are impossible because the submission guard flips
state synchronously before any await. It has 79 Vitest cases, 61 Playwright checks
including axe accessibility scans, GitHub Actions CI, and it's deployed on Vercel."

## Architecture

**Q: Walk me through the structure.**
`src/` splits into `data/` (mock products, coupons, addresses, banks), `domain/`
(pricing, coupons, payments, orders, money — pure functions), `store/` (the Zustand
store), `services/` (mockPayment), `components/` and `pages/`. Dependencies point one
way: pages → store → domain → data. The domain layer imports no React, so testing it
needs no rendering.

**Q: Why no backend?**
The assignment says "no backend, mock it". A fake Express server wouldn't change any
user-visible behaviour — the payment is mocked at the service boundary either way — but
it would add a process to build, deploy and explain. The static SPA deploys anywhere.

**Q: Why Zustand over Redux/Context?**
The store is one small object (items, coupon code, address id, completed order, phase)
with a handful of actions. Redux's ceremony buys nothing here; Context alone would
re-render the tree on every keystroke in forms. Zustand's selector model keeps
subscriptions tight, and its `persist` middleware gives me versioned localStorage with
a custom sanitizing merge.

## The pricing engine (the heart)

**Q: How do you guarantee consistent totals across pages?**
There's exactly one function, `computeTotals(items, couponCode)` in
`src/domain/pricing.ts`. The store persists only `items` and the coupon *code* — never
derived totals — so every screen derives numbers at render time. The bag, the checkout
summary (same `PriceSummary` component) and the order snapshot all call it. E2E-31
asserts the payable amount is identical across bag → checkout → success.

**Q: Why store money as integer paise?**
Floats lie: `0.1 + 0.2 !== 0.3`. ₹4,499 is `449900`. All arithmetic is integer; the
only conversion happens at display time in `formatINR` (`Intl.NumberFormat("en-IN")`).
Percentage discounts round half-up to the nearest paise — one explicit policy in
`roundToPaise`, unit-tested.

**Q: Tell me about the delivery boundary.**
Free delivery requires subtotal **strictly greater** than ₹999 — ₹999.00 itself pays
₹49. The unit test pins ₹998 → ₹49, ₹999 → ₹49, ₹1,000 → free. Because the catalogue is
whole-rupee, "add X more" shows ₹1 at ₹999 and ₹2 at ₹998 (next attainable subtotal is
₹1,000). The meter computes it in `freeDeliveryRemaining()`.

**Q: What's the delivery eligibility base? Why?**
The merchandise subtotal **after product discounts, before coupon discounts**. The PDF
doesn't specify; I documented the assumption in DESIGN_DECISIONS.md. Rationale: it
matches the order the breakdown presents the numbers, and delivery shouldn't depend on
which coupon a shopper later finds.

**Q: Walk through the worked example.**
Keyboard ₹4,499 + mouse ₹1,299 → MRP ₹7,998, subtotal ₹5,798, product discount ₹2,200.
LAUNCH15 is 15% capped at ₹300: 15% of 5,798 = 869.70 → capped to ₹300. Delivery free.
Payable ₹5,498, savings ₹2,500. And since ₹5,498 ≥ ₹5,000, COD must be refused — the
test asserts that too.

**Q: Tell me about a bug your tests caught.**
The first implementation of `couponDiscountFor` clamped only at the subtotal and forgot
the advertised maximum. My worked-example test failed with ₹869.70 instead of ₹300 —
that's the exact failure a recruiter would have found. Fixed and pinned.

## Coupons

**Q: What happens when a coupon becomes invalid?**
Every mutation (`addItem`, `setQuantity`, `removeItem`, `changeVariant`) ends with
`revalidateCoupon()`. It re-evaluates the code against the fresh subtotal; if it no
longer qualifies — below minimum or expired — it's removed and a notice with the reason
is set (e.g. "Removed DESK200 — add 8 more to your bag to use it."). We never silently
keep an invalid discount. E2E-17 covers it.

**Q: How does "best offer" work?**
`bestOfferCode()` computes each eligible coupon's **real** discount and takes the max —
not the biggest advertised percentage. At subtotal ₹5,798, GEAR500 (₹500 flat) beats
LAUNCH15 (15%, capped ₹300). Unit-tested.

**Q: Expiry handling?**
Coupons are valid through the end of their expiry day; `evaluateCoupon` takes an
injectable `now` so tests are deterministic (pinned to 2026-12-17 in tests). The
expired demo coupon OLDORBIT shows "Expired on 30 Nov 2026" in the Unavailable group.

## State & persistence

**Q: How does the bag survive refresh?**
Zustand `persist` writes to localStorage under `orbit-shopping-v1` on every action.
On load, the `merge` hook sanitizes everything with `sanitizeItems()`: unknown product
or variant ids are dropped, non-integer or out-of-range quantities rejected, duplicate
lines merged up to max 10, and the coupon is revalidated. Corrupted JSON fails soft —
the store keeps its in-memory state instead of crashing.

**Q: What's persisted and what isn't?**
Items (ids + quantities), applied coupon code, selected address id, completed order
snapshot. NOT persisted: card number, CVV, UPI IDs, form contents, user-added
addresses. `partialize` enforces the allowlist, and E2E-30 greps localStorage to prove
no card or UPI strings survive.

**Q: Derived state — why not store totals?**
Storing derived values creates two sources of truth that drift. Compute at render;
memoize where it matters. That's also why the coupon is stored as a *code*, evaluated
against current data each time.

## Checkout & payments

**Q: How do you prevent duplicate payments?**
`beginCheckout()` is a synchronous store action: it checks bag, phase, coupon validity
and completed-order state, then flips `checkoutPhase` to `"processing"` — all before
any `await`. Two clicks in the same event loop tick cannot both pass. The disabled
button is UX; the guard is the enforcement. Unit tests cover concurrent + empty-bag +
post-completion refusal; E2E-21 double-clicks for real.

**Q: What does the mock payment service do?**
`services/mockPayment.ts` sleeps ~1.1s to exercise real processing states, throws on
`fail@upi` (the assignment's suggested failure trigger), and returns a **safe label** —
"UPI · demo@•••" or "Card ···· 1111". The success screen shows only that label.

**Q: Why is card data never stored?**
Card fields live in component-local React state only; cleared after completion or
abandonment. Nothing about them ever enters the store, localStorage, logs or the order
snapshot. Brand detection is BIN-prefix + Luhn — deliberately limited, and the copy
says "demo mode supports Visa, Mastercard and RuPay", not "we detect your card".

**Q: Why is COD unavailable at exactly ₹5,000?**
The PDF says "orders under ₹5,000". "Under" is strict: `payable < 500000` paise. The
unit test pins ₹4,999.99 available, ₹5,000.00 and ₹5,000.01 unavailable. If a price
change invalidates an existing COD selection, the method falls back to UPI.

**Q: How did you validate the UPI ID?**
Format only: trimmed, no spaces, exactly one `@`, handle ≥2 chars of `[a-zA-Z0-9._-]`,
provider ≥2 letters — `demo@upi` passes; `demo`, `@upi`, `demo@`, `demo @upi` fail with
specific messages. No real UPI lookup happens, ever.

## Order snapshot

**Q: What's in the snapshot and why immutable?**
`createOrderSnapshot()` copies items (id, name, brand, variant, qty, price, image),
totals, safe payment label, masked ship-to, ISO timestamps, ETA (+5 days) and COD
flag. The success screen renders only from it — so refreshing, or catalogue prices
changing later, can't alter what the user was told. Stored non-sensitively so a
refresh of /success works (E2E-22).

**Q: What if someone navigates back into checkout after paying?**
`completedOrder` is still set, so CheckoutPage renders an "order already placed" state
instead of the form, and `beginCheckout()` refuses. E2E-32 verifies via real browser
back-navigation.

## Testing

**Q: What are the three test layers here?**
79 Vitest cases (domain math, store, coupon lifecycle, persistence sanitization,
validators, some component rendering), 61 Playwright checks (28 journey scenarios ×
desktop+mobile projects, plus 6 axe scans), and manual browser walkthroughs with DOM
audits. The split follows risk: money logic gets exhaustive units; user journeys get
browser tests.

**Q: How do you keep E2E deterministic?**
Isolated browser context per test (fresh localStorage), deterministic seeded state,
semantic locators and `data-testid` hooks, auto-waiting instead of sleeps, traces and
screenshots retained on failure.

**Q: Give an example of an edge case that needed a test.**
The rehydration test taught me something: my first test cleared state by calling
`setState({items: []})` — but every `setState` also **writes** storage, so it wiped the
saved bag before rehydrating. The fix was to snapshot the storage string and rehydrate
from it. Also: removing the only item empties the bag entirely, so the coupon
invalidation test needed two products.

**Q: Accessibility — what did you actually do?**
Semantic landmarks and heading order; labelled inputs with `role="alert"` errors; a
focus-trapped dialog with Escape and focus restore; keyboard-complete purchase
(E2E-26); live-region bag announcements; `prefers-reduced-motion` global override; and
axe scans on every screen. Axe found real issues: success-green text at 4.23:1 contrast
and Add-to-Bag labels not containing their visible text — both fixed and re-scanned to
zero.

## Deployment & CI

**Q: What does CI run?**
GitHub Actions: `npm ci` → lint → typecheck → unit tests → build → Playwright E2E with
browser install; artifacts uploaded on failure.

**Q: How is the SPA deployed?**
Vercel serving the Vite build, with a rewrite so `/bag`, `/coupons`, `/checkout`,
`/success` are directly navigable and refresh-safe.

## Honest parts

**Q: What was AI-assisted?**
The code was written with AI assistance in an agentic session, and I can explain every
line — that's the assignment's rule and this guide is the evidence. The design
decisions, the assumption about the delivery base, the test strategy and the
trade-offs above are mine to defend.

**Q: What would you change for production?**
A real backend for pricing/coupons (client-side pricing is a demo constraint), real
payment PSP SDK with tokenization, proper analytics-free error reporting, image
pipeline with AVIF, i18n around the ₹ formatting, and Playwright on Firefox/WebKit in
CI.
