# ORBIT V2 — Creative direction

**Positioning:** "Thoughtfully designed technology for everyday life."
**Headline:** "Upgrade your everyday."
**Support:** "Considered technology for the spaces you work, create and live in."

## Selected concept

Three directions were weighed against originality, desirability, usability, mobile
adaptability, implementation cost and the remaining deadline:

- **A — ORBIT Studio** (warm white, oversized studio photography, editorial calm)
- **B — ORBIT Future** (dark charcoal, sculptural imagery, controlled neon) — rejected:
  dark commerce risks contrast/accessibility issues, reads "gaming" if mishandled, and
  photographing dark scenes with generated imagery is less reliable; also weakest for a
  coupon/checkout flow that must feel trustworthy.
- **C — ORBIT Objects** (editorial, asymmetric, color blocks) — attractive but the
  riskiest to keep consistent across five screens by a solo implementer under deadline.

**Selected: Concept A, borrowing C's selective editorial moments** (one asymmetric hero,
one color-blocked coupon moment) — the "quiet precision" direction. Rationale: best
fit for generated studio product photography (light backgrounds render most reliably),
strongest usability, calmest checkout, most coherent across five screens, safest for
WCAG contrast.

## Design tokens (v2)

- Canvas `#F8F8F6`, surface `#FFFFFF`, muted surface `#F0F0ED`
- Text `#121212` / `#52525B` / `#71717A`; border `#E5E5E5`
- Accent `#FF4D24` (buttons ≥18px bold text, graphics) and `#B93416` for accent-toned
  small text (7.0:1 on white, 6.2:1 on canvas — AA)
- Success `#18794E` (text `#146C43` where small), error `#B42318`
- Radius: 10px controls, 14px cards; shadows only on elevated surfaces (sheet, modal)
- Spacing: 4/8/12/16/24/32/48/64/96

## Typography

- **Inter Variable** everywhere (headings at -0.02em tracking, weights 500/600)
- **Space Grotesk Variable** only for the wordmark and the hero display line
- Monospace removed from body UI; kept only for order IDs and coupon codes

## Photography direction (all generated, disclosed)

Warm-grey seamless studio backdrop, soft directional light, three-quarter elevated
perspective, realistic materials, single burnt-orange accent detail per product,
consistent crop and scale, no text/logos/watermarks. Hero: styled desk scene with
negative space for the HTML headline.

## Motion language

Spring entrances (stiffness ~360, damping ~32) for sheets/modals; 150–200 ms hovers;
100–150 ms press feedback (scale .97 on pointer-down); transform/opacity only;
`MotionConfig reducedMotion="user"` respected app-wide.

## Signature element

The "orbit mark": a thin elliptical ring passing behind a filled disc, used as favicon,
success animation, and (subtle) hero accent — never repeated decoratively on cards.
