# Traceability matrix

Requirement IDs reference `docs/REQUIREMENTS.md` (page numbers refer to the assignment
PDF). Status is verified against the actual application and test suite as of submission.

| ID | PDF page | Requirement | Type | Implementation | Test / evidence | Status |
|----|----------|-------------|------|----------------|-----------------|--------|
| R-CAT-01 | 2 | ≥12 products with image, brand, name, price, struck MRP, discount % | Mandatory | `src/data/products.ts`, `ProductCard.tsx` | E2E-01 (`product-count` = 12 items); axe passes | PASS |
| R-CAT-02 | 2 | Sort by price both ways + discount; ≥1 filter | Mandatory | `CatalogPage.tsx` (4 sorts, category filter) | E2E suite + manual browser checks | PASS |
| R-CAT-03 | 2 | Add to bag with variant choice (sheet) | Mandatory | `VariantSheet.tsx` (bottom sheet / dialog) | E2E-01, E2E-07; unit: components.test | PASS |
| R-CAT-04 | 2 | Bag icon with live count | Mandatory | `Header.tsx` + `bagCount` selector | E2E-19; a11y live region | PASS |
| R-CAT-05 | 2 | Loading and empty states | Mandatory | `SkeletonGrid`, `EmptyResults`, search empty state | Visual QA captures; DOM checks | PASS |
| R-BAG-01 | 3 | Item rows: image, name, variant, price, stepper, remove, change variant | Mandatory | `BagLine.tsx`, `QuantityStepper.tsx` | E2E-07, E2E-08; unit store tests | PASS |
| R-BAG-02 | 3 | Breakdown: MRP, discount, coupon discount, delivery, payable | Mandatory | `PriceSummary.tsx` ← `pricing.ts` | E2E-09/10/11/16/31; unit pricing tests | PASS |
| R-BAG-03 | 3 | Free delivery > ₹999 else ₹49 + "Add X more" | Mandatory | `pricing.ts`, `FreeDeliveryMeter.tsx` | Unit boundary tests (998/999/1000); E2E-18 | PASS |
| R-BAG-04 | 3 | Link to coupons; applied coupon removable | Mandatory | `BagPage.tsx`, `PriceSummary` | E2E-16 | PASS |
| R-BAG-05 | 3 | Empty bag state with way back | Mandatory | `BagPage` empty state | a11y scan; screenshot | PASS |
| R-CPN-01 | 3 | ≥5 coupons with code/title/desc/min/expiry | Mandatory | `src/data/coupons.ts` (6 coupons) | Unit coupon tests | PASS |
| R-CPN-02 | 3 | Available / Unavailable split with reason + unlock amount | Mandatory | `CouponsPage.tsx`, `evaluateCoupon` | E2E-12/14; manual browser check | PASS |
| R-CPN-03 | 3 | Flat + percentage (capped) coupons | Mandatory | `couponDiscountFor` | Unit tests (cap 300, EXTRA10 cap 200) | PASS |
| R-CPN-04 | 3 | One coupon at a time; apply → bag with updated totals | Mandatory | `applyCoupon` replace logic | E2E-15; unit store test | PASS |
| R-CPN-05 | 3 | Manual code entry with validation + clear errors | Mandatory | `CouponsPage` manual entry | E2E-13/14 | PASS |
| R-CKO-01 | 4 | Saved address, change, add new (mocked) | Mandatory | `CheckoutPage` address section + form | E2E-29 | PASS |
| R-CKO-02 | 4 | Order summary always in view (sticky mobile / side desktop) | Mandatory | sticky aside + fixed mobile bar | Screenshots desktop+mobile | PASS |
| R-CKO-03 | 4 | UPI apps + UPI ID format validation | Mandatory | `payments.ts` `validateUpiId`, UPI tab | Unit UPI tests; E2E-01/02 | PASS |
| R-CKO-04 | 4 | Card: grouped number, MM/YY, CVV, name; Visa/MC/RuPay detect | Mandatory | `payments.ts` card validators + `CardFields` | Unit card tests; E2E-03 | PASS |
| R-CKO-05 | 4 | Net banking quick picks + full list | Mandatory | `data/banks.ts`, `BankPicker` | Unit netbanking tests; E2E-04 | PASS |
| R-CKO-06 | 4 | COD only under ₹5,000 | Mandatory | `isCodEligible` | Unit boundary tests; E2E-05/06 | PASS |
| R-CKO-07 | 4 | Pay button shows exact amount, disabled until valid | Mandatory | `CheckoutPage` pay buttons | E2E flow; disabled-state checks | PASS |
| R-CKO-08 | 4 | Processing state; double taps blocked | Mandatory | `checkoutPhase` guard + `beginCheckout` | E2E-21; unit store tests | PASS |
| R-CKO-09 | 4 | All mocked; no gateway; no real card details | Mandatory | `mockPayment.ts`, store `partialize` | E2E-30 storage assertion | PASS |
| R-SUC-01 | 5 | Success state with tasteful animation | Mandatory | `SuccessPage` check-draw + orbit | Screenshot; reduced-motion CSS | PASS |
| R-SUC-02 | 5 | Order ID, amount, method, date/time | Mandatory | order snapshot + Fact grid | E2E-01/22 | PASS |
| R-SUC-03 | 5 | Items summary + estimated delivery | Mandatory | `OrderSnapshot` items + date | E2E-31; screenshot | PASS |
| R-SUC-04 | 5 | Continue shopping clears bag, returns to listing | Mandatory | `startNewOrder()` | E2E-23 | PASS |
| R-APP-01 | 5 | Bag/coupon/totals in sync on every screen | Mandatory | single `computeTotals` source | E2E-31 | PASS |
| R-APP-02 | 5 | Bag survives refresh/restart | Mandatory | Zustand persist + sanitizing merge | E2E-19; unit rehydration tests | PASS |
| R-APP-03 | 5 | Responsive 360→1440 | Mandatory | fluid grid, sticky mobile bar | E2E-27/28; overflow assertions | PASS |
| R-APP-04 | 5 | Accessibility basics | Mandatory | semantic HTML, focus trap, contrast fixes | 6 axe scans passing; keyboard E2E-26 | PASS |
| R-APP-05 | 5 | Sensible structure | Mandatory | domain/store/components split | lint + code review | PASS |
| R-APP-06 | 5 | Footer "Made with ❤️ by Sameer Kumar" always visible | Mandatory | `Footer.tsx` on every route | DOM check on all 5 routes | PASS |
| R-SUB-01 | 5 | Public GitHub repo, commits as you go | Submission | github.com/sameer727/orbit-shopping | `git log` (real, incremental) | PASS |
| R-SUB-02 | 5 | Live link | Submission | Vercel deployment | `docs/SUBMISSION.md` | PASS |
| R-SUB-03 | 5 | 1–2 min video | Submission | `docs/demo/orbit-demo.mp4` (113.6 s) | ffprobe duration | PASS |
| R-SUB-04 | 5 | Screenshots ×5, mobile + desktop | Submission | `docs/screenshots/` | 10 files captured | PASS |
| R-SUB-05 | 5 | Thought process write-up | Submission | `docs/DESIGN_DECISIONS.md` | — | PASS |
| R-SUB-06 | 5 | README with setup + stack | Submission | `README.md` | — | PASS |
| O-SEARCH | 2 | Search (nice-to-have) | Optional | `CatalogPage` search box | Manual + empty-results state | PASS |
| O-SKELETON | 2 | Skeleton loaders | Optional | `SkeletonGrid` | First-load capture | PASS |
| O-HOVER | 2 | Image hover transition | Optional | ProductCard scale-on-hover | CSS | PASS |
| O-BESTOFFER | 3 | "Best offer" highlight | Optional | `bestOfferCode` real-discount comparison | Unit test (GEAR500 beats LAUNCH15 at ₹5,798) | PASS |
| O-TERMS | 3 | Expand/collapse terms | Optional | `<details>` in CouponTicket | Manual | PASS |
| O-COPY | 3 | Copy code | Optional | clipboard button with confirmation | Manual (clipboard permissioned) | PASS |
| O-SAVE | 2 | "You're saving X" highlight | Optional | `totalSavings` row | E2E-09/10 | PASS |
| O-FAILPATH | 5 | Mock failure + retry (`fail@upi`) | Optional | `isMockFailureUpi` | E2E-20 | PASS |
| O-WISHLIST | 2 | Wishlist | Optional | — | Deliberately omitted (time); core polish first | NOT IMPLEMENTED |
| O-SAVEDCARDS | 4 | Saved cards (masked) | Optional | — | Omitted: adds stored card data for no flow value | NOT IMPLEMENTED |
| O-SLOTS | 4 | Delivery slot picker | Optional | — | Omitted | NOT IMPLEMENTED |
| O-RECEIPT | 5 | Download/share receipt | Optional | Demo note printed on success page | — | NOT IMPLEMENTED |
