# Implementation plan (as executed)

Deadline-driven plan for the Quickeee ORBIT assignment. Status recorded honestly:
planned → done / adjusted.

| # | Task | Budget | Status |
|---|------|--------|--------|
| 0 | Environment discovery, read PDF, skill inventory | 45 m | ✅ done |
| 1 | Requirements extraction, architecture skeleton | 30 m | ✅ done |
| 2 | Scaffold: Vite + React 19 + TS strict + Tailwind v4 + tooling; lockfile committed | 45 m | ✅ done (fixed esbuild allow-script + corrupted zustand extract along the way) |
| 3 | Pricing engine TDD (paise integers, coupons, delivery, COD boundaries) | 90 m | ✅ done — test-first; caught the max-cap bug |
| 4 | Payments validators + order snapshots + mock PSP | 45 m | ✅ done |
| 5 | Store: mutations, coupon lifecycle, sanitizing persistence, submission guard | 60 m | ✅ done — rehydration semantics debugged properly |
| 6 | Product data + 12 original SVG illustrations | 45 m | ✅ done (generator script) |
| 7 | Design system (tokens, fonts, Button/Modal/Stepper/PriceBlock) | 60 m | ✅ done |
| 8 | Screen 1 catalogue (filters, sort, search, sheet, states) | 90 m | ✅ done |
| 9 | Screen 2 bag (lines, meter, summary, empty state) | 60 m | ✅ done |
| 10 | Screen 3 coupons (tickets, split, manual entry, best offer) | 60 m | ✅ done |
| 11 | Screen 4 checkout (address, UPI/card/netbanking/COD, guards) | 120 m | ✅ done (+30 m fixing the render loop) |
| 12 | Screen 5 success (snapshot, animation, reset) | 40 m | ✅ done |
| 13 | Browser walkthrough of full flow + bug fixes | 45 m | ✅ done |
| 14 | Unit/integration suites complete (79 cases) | 60 m | ✅ done |
| 15 | Playwright journeys (28 scenarios) + axe scans | 90 m | ✅ done (61 E2E green) |
| 16 | Contrast + a11y-name fixes from axe findings | 30 m | ✅ done |
| 17 | Screenshots ×10 + demo video (~114 s) | 45 m | ✅ done |
| 18 | Lighthouse desktop + mobile | 20 m | ✅ done (100/98/100/92 · 93/98/100/92) |
| 19 | Bundle split + build polish | 20 m | ✅ done |
| 20 | Documentation set | 90 m | ✅ done |
| 21 | CI workflow | 20 m | ✅ done |
| 22 | GitHub repo + push | 15 m | ✅ done |
| 23 | Vercel deploy + production smoke test | 30 m | ✅ done (see SUBMISSION.md) |
| 24 | Buffer / final traceability audit | rest | ✅ done |

Risk register (as planned): tooling failures (hit: esbuild script-block, zustand
extract, Documents write-block), scope creep (hit: wishlist temptation — declined),
deadline pressure (managed: optional features frozen after step 15).
