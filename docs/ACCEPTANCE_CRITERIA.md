# Acceptance criteria

A criterion is Done only when verified by a passing test, a browser observation, or a
measured artifact — never by code existing.

## Catalogue
- [x] 12 products render with image, brand, name, ₹price, struck MRP, derived % — E2E-01
- [x] Sort: price asc, price desc, discount, featured — browser + code review
- [x] Category filter works and combines with search and sort — browser
- [x] Variant required before add; sheet is keyboard accessible — E2E-26, a11y spec
- [x] Bag count updates immediately; announced to screen readers — E2E-01/19
- [x] Loading skeleton on first visit; empty-results state with clear action — DOM
- [x] Broken image falls back to "Image unavailable" — error-path handler

## Bag
- [x] Line rows show all required fields; stepper clamps 1..10 — unit tests
- [x] Variant change merges into an existing line safely — unit + E2E-08
- [x] Breakdown matches the pricing engine exactly — E2E-09/10/11/31
- [x] Free delivery strict > ₹999; meter shows exact remaining rupees — unit boundaries + E2E-18
- [x] Empty bag has branded state + return action — a11y scan, screenshot

## Coupons
- [x] 6 coupons (5 active, 1 expired) with all metadata — data + unit tests
- [x] Available/Unavailable split with reason and unlock amount — E2E-12/14
- [x] Flat + capped percent math — unit tests (₹300 cap, ₹200 cap)
- [x] One at a time; replace behaviour; return to bag — E2E-15
- [x] Manual entry: trim/case-insensitive/unknown/empty handled — unit + E2E-13
- [x] Auto-invalidation after bag changes, with visible notice — E2E-17
- [x] Best-offer uses real computed discounts — unit test

## Checkout
- [x] Saved addresses selectable; add/edit mock addresses with Zod validation — E2E-29
- [x] Sticky summary: side panel desktop, fixed bar mobile with safe-area — screenshots
- [x] UPI apps + ID validation incl. whitespace/missing parts — unit tests
- [x] Card: grouping, Luhn, brand BINs, expiry month/year/current-month, CVV, name — unit tests
- [x] Net banking quick picks + full list; no bank → Pay disabled — E2E-04
- [x] COD strictly < ₹5,000 with clear refusal copy — unit + E2E-06
- [x] Pay shows exact amount; disabled until valid — E2E flows
- [x] Processing state; double-tap → exactly one order — E2E-21
- [x] fail@upi declines, form restores, retry succeeds — E2E-20
- [x] Demo notice displayed; no credential persisted ever — E2E-30

## Success
- [x] Animated success indicator with reduced-motion fallback — CSS
- [x] Order ID, amount (or COD due), method label, date/time, items, ETA — E2E-01/22/31
- [x] Refresh-safe (immutable snapshot) — E2E-22
- [x] Continue shopping clears bag + coupon and resets checkout — E2E-23
- [x] Direct /success without order redirects home — E2E-25
- [x] Back into checkout after completion shows "already placed", cannot resubmit — E2E-32

## App-wide
- [x] Totals identical across bag/checkout/success — E2E-31
- [x] Bag survives refresh — E2E-19; corrupted storage tolerated — unit tests
- [x] 360px → 1440px without overflow — E2E-27/28
- [x] axe scans 0 violations on all screens — a11y spec
- [x] Footer attribution on every route — DOM check
- [x] Production build + lint + typecheck clean — CI commands
- [x] Public repo, live URL, video 60–120 s, 10 screenshots — SUBMISSION.md
