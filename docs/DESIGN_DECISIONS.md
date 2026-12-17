# Design decisions

## Why ORBIT

The brief invites you to "sell whatever you want". I picked premium desk gear because
it photographs (or in our case, illustrates) beautifully, has natural colour variants,
and spans a price range (₹399–₹4,999) that exercises coupons, delivery thresholds and
COD limits without contrived test carts.

## Visual direction

Swiss-editorial layout with brutalist detailing on a warm paper background:

- Cream `#F5F2E9` ground, ink `#191919` text, one loud accent `#FF542E` used sparingly
  (stubs, badges, primary CTAs) — never as small text.
- Contrast pairs were measured, not guessed: `#191919` on cream is 15.7:1; small orange
  text uses `#A03310` (6.3:1 on cream, 7.1:1 on white); success text uses `#146C43`
  (≥ 5:1 on every surface it appears on, including the 10% tint).
- Space Grotesk for display, Inter for body, a system mono stack for SKU/order
  micro-labels — self-hosted via @fontsource.
- Sharp corners, 2px ink borders, hard offset shadows on interactive elements. Motion
  is restrained: spring-in sheets, one check-draw animation on success, all disabled
  under `prefers-reduced-motion`.
- Checkout deliberately drops the decoration (white panels, no orange) to feel calmer
  than the catalogue, per the brief.

## Frontend-only architecture

The PDF says "No backend. Mock it." A fake Express API would add a process to run, deploy
and explain without changing a single user-visible behaviour — the payment is mocked at
the service boundary either way. The whole app is static and can be hosted anywhere.

## Why integer paise

`0.1 + 0.2 !== 0.3`. Every monetary value in state and in the domain layer is an integer
number of paise; conversion to display strings happens only at the formatting edge
(`formatINR`). Percentage discounts round **half-up to the nearest paise** — one explicit
policy, tested, instead of whatever the float does.

## Why a pure pricing module

Four screens need the same five numbers. Duplicating the arithmetic is how "totals add
up on every screen" fails. `computeTotals()` is a pure function over `(items, couponCode)`
— the store persists no derived totals — so the bag, checkout and success snapshot can
never disagree. The assignment's worked example (₹5,498 payable) is a pinned unit test.

## Delivery base assumption

The PDF doesn't define the ₹999 base. I use the **merchandise subtotal after product
discounts and before coupon discounts**: it matches how the number is presented in the
breakdown ("subtotal → coupon → delivery"), it keeps delivery independent of which
coupon you find later, and it's applied identically in the meter, the summary and the
engine. Documented here rather than silently chosen.

## Coupon revalidation

Prices change while a coupon is applied (quantity edits, variant merges). Recomputing
eligibility after every mutation and removing invalid coupons — loudly, with a reason —
is what keeps the totals honest. Silently keeping a now-invalid discount would be the
worst kind of bug: the kind that shows a payable amount the store would never honour.

## Payment handling

- **Nothing real.** No gateway, no network, no tokens. The "processing" delay exists to
  exercise the UI states a real PSP would produce.
- **No credential persistence.** Card fields are component-local React state; on
  completion or abandonment they are cleared. The persisted store is `partialize`d to
  items/coupon/address/order snapshot only, and a test asserts no card/UPI strings
  appear in localStorage.
- **Safe labels.** The order shows "UPI · demo@•••" and "Card ···· 1111" — enough for a
  human to recognize the method, useless to an attacker.
- **Limited brand detection.** BIN prefixes for Visa/Mastercard/RuPay + Luhn checksum.
  Deliberately not production-grade; the copy says "demo mode supports" these brands.
- **COD threshold.** Strictly below ₹5,000 payable; when a price change makes an
  existing COD selection invalid, the method falls back to UPI rather than allowing an
  invalid state to persist.

## Duplicate-submission prevention

`beginCheckout()` is a synchronous store action: it validates and flips
`checkoutPhase` to `"processing"` in one atomic step before any `await` runs. A second
click in the same tick sees `"processing"` and is refused — the disabled button is UX,
not the guard.

## Mobile checkout

Stacked sections with a sticky bottom pay bar that respects `env(safe-area-inset-bottom)`;
a spacer keeps it from covering the footer or form fields. The summary amount is visible
while scrolling the payment forms — the brief's "final amount always in view".

## What I'd improve with more time

- Undo-after-remove in the bag (state is already in place; needs a 5-second tombstone).
- Real image pipeline (AVIF/WebP with `<picture>`) once real photography exists.
- Virtualized grid and route-level code splitting for large catalogues.
- Playwright trace artifacts + flake dashboard in CI.
- E2E smoke runs on Firefox/WebKit in CI (installed locally, not wired to CI time budget).
