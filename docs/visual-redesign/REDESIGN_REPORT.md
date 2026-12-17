# ORBIT V2 — redesign report

## What was wrong with V1 (verified from the running app)

- Heavy 2px black borders and hard offset shadows on nearly every element → developer-wireframe feel
- Schematic flat SVG "product images" that communicated nothing about the products
- Repetitive decorative orange circles on every product image
- Monospace uppercase micro-labels overused across the UI
- Large text-only hero occupying the prime viewport with no product in sight
- Boxy rectangular search/filter/sort controls
- Weak hierarchy: brand/name/price all similar weight; payable amount not dominant

## What was done

| Area | Change |
|---|---|
| Design tokens | Full replacement: canvas `#F8F8F6`, white surfaces, `#E5E5E5` subtle borders, accent `#FF4D24` reserved for primary actions and the best-offer moment, `#B93416` for accent-toned text, 10px control / 14px card radii, two purposeful shadow levels |
| Typography | Inter Variable everywhere (600/-0.02em headings); Space Grotesk only for wordmark + hero display; monospace limited to order IDs, coupon codes and demo fixtures |
| Product imagery | All 12 flat SVGs replaced with generated studio product photographs (WebP, 20–180 KB each), one consistent art direction: warm-grey seamless backdrop, soft directional light, three-quarter perspective, single burnt-orange accent detail. Plus a dedicated 16:9 hero lifestyle image. Provenance: AI-generated for this project, disclosed |
| Header | Quiet header: wordmark, two text links, text+icon bag control with count pill; shipping threshold as a subtle announcement line |
| Hero | Compact split hero (copy left, lifestyle image right, ~320px tall) with "Upgrade your everyday."; products reachable immediately (first card row starts at y≈623 at 1440×900) |
| Product cards | Image-dominant square cards on white with soft shadow, hover zoom, variant dot preview, clear price hierarchy, full-width quiet Add button (always visible for touch) |
| Variant selector | Elevated rounded modal/bottom sheet, colour swatch pills with selected state, spring entrance |
| Bag | 60/40 two-column layout, subtle dividers instead of boxed rows, tabular-numeral summary with dominant payable value, slim progress meter, illustrated empty state |
| Coupons | Discount-value-led offer cards, accent-highlighted best offer, solid muted surfaces for unavailable offers (contrast-safe), inline success flash |
| Checkout | Bag → Checkout → Confirmation progress, selected-address card + add/edit moved into an accessible modal, payment methods as radio rows with icons and hints, detected network as a pill, refined card form |
| Success | Orbit-mark check animation, clean fact grid, refined item list, accent continue action |
| Motion | Spring sheets, 150–200 ms hovers, press-scale feedback, `MotionConfig reducedMotion="user"` + CSS reduced-motion collapse |

## Skills actually used

- **impeccable** (read: modes, craft-floor principles, critique rubric) — guided the redesign-vs-refine decision and quality bar
- **apple-design** (read) — press feedback timing, spring interruptions, fluid-interaction principles in the motion language
- **agent-browser** — reference inspection, DOM layout audits, flow verification
- **test-driven/verification practices** — every claim below backed by a run

## References actually inspected

See `docs/design-research/REFERENCE_ANALYSIS.md` (10 references, access status per
source, screenshots saved in `concepts/reference-screens/`). Honest limitation: no
working vision model in this session, so references were inspected at text/structure
level with full-page screenshots saved for human review — aesthetic claims below rest
on the implemented evidence (screenshots + DOM audits), not on the agent's eyes.

## Before / after evidence

`docs/visual-redesign/before|before-mobile` (V1, captured from the previous production
deployment) and `after|after-mobile` (V2, captured from the verified build) — five
screens × two viewports each. Submission screenshots in `docs/screenshots/` were
refreshed from the final build. Demo video re-recorded: 117.6 s.

## Regression results (final, post-redesign)

- `npm run lint` ✅ · `npm run typecheck` ✅ · `npm run build` ✅
- Unit + integration: **79/79**
- Playwright: **67/67** (28 journeys × desktop+mobile contexts, 6 axe scans)
- axe accessibility scans: **0 violations**
- Lighthouse (production build): desktop 100/100/100/100 · mobile 91/100/100/92, CLS 0.001
- Business logic untouched: pricing engine, coupon eligibility, COD threshold, persistence,
  submission guard all pass the same tests written against V1

## Accessibility

- All contrast pairs verified; axe scans re-enabled and passing after fixing three real
  issues introduced during redesign (dimmed coupon surfaces, count-pill contrast,
  visible-name mismatch on payment tabs)
- Focus rings, focus trap, Escape, focus restore, live regions preserved
- Reduced motion: both CSS collapse and Motion `reducedMotion="user"`

## Remaining limitations

- No vision model was available to independently judge aesthetics; human review of the
  saved before/after PNGs is recommended before submission
- Generated product photos were not visually verified by the agent (no vision access);
  they follow a strict prompt template to minimize anatomy/composition risk
- Product photos are AI-generated originals (disclosed in README); assignment permits
  free/mock imagery
