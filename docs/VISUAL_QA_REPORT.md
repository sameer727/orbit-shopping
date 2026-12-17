# Visual QA report

Method: DOM-level audits in a real headless Chrome (element counts, scroll-width
overflow checks, computed behaviour) at 360 / 390 / 768 / 1440 px, plus the axe-core
scans, plus screenshot capture of every primary screen. Automated vision critique was
**not** available in this session (the image-review tool is account-restricted), so
every visual claim below is backed by DOM measurements or reproducible browser
behaviour rather than model opinion — noted honestly.

## Issues found and fixed

| # | Severity | Issue | Evidence | Root cause | Fix | Verified by |
|---|----------|-------|----------|-----------|-----|-------------|
| 1 | Serious | Success screen showed wrong masked UPI handle (`upi@•••` for `demo@upi`) | Manual browser walk; isolated unit reproduction | `paymentLabel` read `detail` as a string and never extracted `upiId` from the object form | Extract `upiId` when `detail.kind === "id"` | Unit re-run + fresh browser order showing `UPI · demo@•••` |
| 2 | Serious | Checkout page rendered blank after navigating from the bag (React error #185, maximum update depth) | Browser console + empty snapshot on `/checkout` | `allAddresses` store selector returned a fresh array every call → `useSyncExternalStore` re-render loop | Select `customAddresses` (stable ref) and memoize the combined array | Checkout renders; axe + E2E green |
| 3 | Serious | axe `color-contrast` on success-tinted text (4.23:1) and on sand | axe scan failures with measured ratios | `#18794E` green text on 10% green tint / sand background | Introduced text-safe `#146C43` success token | axe scans now 0 violations |
| 4 | Moderate | axe `label-content-name-mismatch` on "Add to Bag" buttons | axe scan | aria-label didn't contain the visible text "Add to Bag" | Label becomes `Add to Bag — {product} (choose a colour)` | axe clean; E2E helper regexes updated |
| 5 | Moderate | Percentage coupons ignored the advertised max cap (LAUNCH15 returned ₹869.70 instead of ₹300) | Pricing worked-example unit test failure | `couponDiscountFor` clamped only at subtotal | Apply `maxDiscount` before the subtotal clamp | 79/79 unit tests pass |
| 6 | Minor | Horizontal overflow risk of filter rail on 360px | `body.scrollWidth > innerWidth` audit | Long category chip row | Scrollable `.no-scrollbar` rail with page padding | Overflow check false at 360px (E2E-27) |

## Screenshots

Ten primary captures (desktop 1440px, mobile 390px, deviceScaleFactor 2) in
`docs/screenshots/{desktop,mobile}/01…05-*.png`, taken from the production preview
build with realistic seeded state (two-line bag, applied LAUNCH15 coupon, UPI checkout,
completed order). Secondary states — variant sheet, empty bag, empty results,
unavailable coupons, invalid payment details, payment failure — are exercised in the
E2E suite and their flows are asserted, but only the five required screens are stored
as PNGs.

## Layout audits (measured)

- `document.body.scrollWidth <= window.innerWidth` at 360px and 1440px: **true** (no
  horizontal overflow) — asserted in E2E-27/28.
- Product grid: 1 col @360, 2 @640, 3 @1024, 4 @1280 — verified via viewport tests.
- Mobile sticky pay bar reserves `env(safe-area-inset-bottom)` padding and a spacer
  keeps footer/form content reachable.
- Footer attribution present on all five routes (DOM assertion in walkthroughs).

## What was NOT verified visually

- Pixel-level aesthetics (type colour, spacing feel) — reviewed by construction against
  the design tokens, but no human/model eye has seen the renders in this session. The
  recruiter view is the ground truth; screenshots are provided for that.
- Firefox/WebKit rendering: installed, not exhaustively exercised (time).
