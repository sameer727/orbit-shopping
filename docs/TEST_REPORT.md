# Test report

All numbers below are from real runs on this machine (Windows 11, Node 24.22.3).
Reproduce with the commands shown.

## Unit + integration (Vitest)

Command: `npx vitest run` — **79 tests passed, 0 failed** (5 files).

| Suite | File | Cases | Covers |
|---|---|---|---|
| Pricing engine | `tests/unit/pricing.test.ts` | 21 | assignment worked example (₹5,498), empty bag, quantities, variant lines, flat/percent coupons, cap, clamp-at-subtotal, delivery boundaries ₹998/₹999/₹1000, remaining-amount, en-IN formatting, large orders, half-up paise rounding, unknown/expired/ineligible coupons |
| Coupons | `tests/unit/coupons.test.ts` | 11 | flat/percent validity, minimum thresholds, case-insensitive + whitespace matching, unknown/empty codes, expiry inclusivity, percentage cap, best-offer computation |
| Payments | `tests/unit/payments.test.ts` | 21 | UPI valid/invalid formats, failure trigger; card brand detection (incl. Amex rejection), grouping, Luhn, fixtures, expiry edge (current month / expired / invalid month), CVV, name; net banking; COD ₹4,999.99/₹5,000/₹5,000.01; Zod address validation |
| Store | `tests/unit/store.test.ts` | 19 | add/merge/variants, quantity limits (max 10, invalid rejection), removal, variant merge, coupon lifecycle, auto-invalidation, persistence, rehydration sanitization, corrupted JSON, no-credential persistence, double-submit guard |
| Components | `tests/integration/components.test.tsx` | 7 | ProductCard rendering, VariantSheet required-variant + add, PriceSummary rows, FreeDeliveryMeter copy |

Coverage (`npm run test:coverage`, v8): focuses on `src/domain/**` and `src/store/**` —
the business-logic core (see `coverage/` after a run). UI components are covered by the
integration and E2E layers instead of snapshot chasing.

## End-to-end (Playwright)

Command: `npx playwright test` — **61 tests passed, 0 failed** across two projects
(chromium desktop 1440×900, mobile-chrome Pixel 7 emulation) in ~3.4 min.

`tests/e2e/flow.spec.ts` — 28 scenarios, mapped to the assignment's journey list:

- E2E-01 catalogue → manual UPI → success; E2E-02 UPI app; E2E-03 card (Visa fixture);
  E2E-04 net banking; E2E-05 eligible COD ("due on delivery" wording); E2E-06 COD
  refused > ₹5,000 (tab disabled, UPI stays); E2E-07 multiple variants stay separate
  (₹2,598); E2E-08 in-bag variant change; E2E-09 flat coupon ₹100/₹448 totals;
  E2E-10 percentage coupon ₹195; E2E-11 cap at ₹300; E2E-12 expired coupon reason;
  E2E-13 unknown code; E2E-14 below-minimum unlock copy; E2E-15 coupon replacement;
  E2E-16 coupon removal restores totals; E2E-17 auto-invalidation on subtotal drop;
  E2E-18 free-delivery threshold crossing (₹301 remaining → FREE); E2E-19 refresh
  persistence; E2E-20 fail@upi decline + retry; E2E-21 rapid double-click → exactly one
  order; E2E-22 success refresh consistency; E2E-23 continue-shopping clears bag;
  E2E-24 empty-bag checkout guard; E2E-25 /success redirect without order;
  E2E-26 keyboard-only flow; E2E-27/28 responsive 360px & 1440px with overflow
  assertions; E2E-29 address add; E2E-30 no sensitive payment data in localStorage;
  E2E-31 totals consistent bag→checkout→success; E2E-32 back-navigation cannot
  resubmit.

`tests/e2e/a11y.spec.ts` — 6 axe-core scans (catalogue, bag with items, empty bag,
coupons, checkout, keyboard dialog behaviour) with tags wcag2a/2aa/21a/21aa: **0
violations** after the contrast and accessible-name fixes documented in
`docs/VISUAL_QA_REPORT.md`.

Reliability measures: isolated contexts per test, deterministic seeded data, semantic
locators + `data-testid` hooks, no sleeps (auto-waiting + `expect` retries), failure
traces/screenshots retained (`test-results/`).

## Browsers

- Chromium (Playwright-managed): all suites. **Primary, fully verified.**
- Firefox / WebKit browsers are installed locally; given the deadline, cross-browser
  runs were limited to manual spot checks of the desktop flow on Chrome (real, headed).
  Recorded here honestly as a limitation.

## Manual verification

- Full purchase walked twice in a real headed Chrome via the browser tool
  (add → variant → bag totals → coupon → checkout → success), including the
  `fail@upi` decline path and the "already placed" back-navigation state.
- Two genuine bugs were found by tests and fixed during development (see
  `docs/VISUAL_QA_REPORT.md` for the UI-side list):
  1. percentage coupons ignored their advertised maximum cap (caught by the
     worked-example unit test);
  2. `paymentLabel` never read the UPI ID from its object form, masking the wrong
     handle on the success screen (caught by manual browser verification).

## Post-redesign verification (V2)

After the visual redesign (`redesign/orbit-v2`, merged to main):

- Unit + integration: **79/79**; Playwright: **74/74** (37 per project: 28 journeys + 6 axe
  scans + responsive/keyboard scenarios) with three real accessibility defects found and
  fixed during redesign (dimmed coupon surfaces, count-pill contrast, accessible-name
  mismatch, and white-on-accent at 3.31:1 → deepened accent at 4.7:1)
- E2E re-run against the live production deployment: **37/37 passing**
- Lighthouse (redesigned production build): desktop 100/100/100/100 · mobile 91/100/100/92

## Static checks

- `npm run lint` — ESLint: **0 errors, 0 warnings**
- `npm run typecheck` — TypeScript strict (+ `noUncheckedIndexedAccess`): **clean**
- `npm run build` — production build succeeds (see bundle note in README)
