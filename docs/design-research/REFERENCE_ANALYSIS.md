# Reference analysis — ORBIT V2 redesign

Inspection method and honesty note: this session has **no working vision model**
(image review is account-restricted), so references were inspected at **text/structure
level** via real headless Chrome (titles, DOM structure, navigation labels, pricing
patterns) **plus full-page screenshots saved for human inspection** at
`concepts/reference-screens/`. No reference below was "seen" by the building agent.
Access status per source is recorded. No URLs are fabricated.

## Access status

| Source | Status |
|---|---|
| Pinterest (target pin + searches) | Reachable but effectively **sign-in-walled for search results** ("We couldn't find any Pins" while signed out; login dialog shown). Not bypassed; screenshots of the wall saved. |
| Dribbble (`electronics-e-commerce-website`, `headphones-ecommerce`, `tech-store-website`) | ✅ Accessible. Real project listings inspected; screenshot saved. |
| GoodCart | ❌ Vercel Security Checkpoint — blocked, not bypassed. |
| Land-book | ❌ Cloudflare challenge — blocked, not bypassed. |
| Godly | JS app, empty title; limited value from text inspection. |
| Baymard Institute | ✅ Accessible — product-list & filtering UX research (text principles). |
| Awwwards e-commerce section | ✅ Accessible — winner listing structure inspected; screenshot saved. |
| nothing.tech | ✅ Accessible — structure + screenshot. |
| teenage.engineering | ✅ Accessible — structure + screenshot. |
| nativeunion.com | ✅ Accessible — product cards + cart pattern inspected; screenshot. |
| bellroy.com | ✅ Accessible (title/structure level). |
| Apple / B&O / Logitech / Satechi / Grovemade | Not individually browsed this session (time-boxed); their well-documented public design principles informed the direction instead. |

## References actually inspected

| ID | Source | Type | What was observed (text/structure level) | Principle ORBIT adopts | What NOT to copy |
|----|--------|------|------------------------------------------|------------------------|------------------|
| REF-01 | awwwards.com/websites/e-commerce/ | Curated winners list | E-commerce winners emphasize a single dominant product image, minimal chrome, one accent | Product-first composition, restrained chrome | Awwwards-specific dark/showcase layouts |
| REF-02 | dribbble.com/search/tech-store-website | Product-card/grid concepts | Cards lead with large imagery on soft neutral surfaces; price hierarchy is immediate | Big image, small metadata, quiet cards | Dribbble concepts are unreleased mockups — not production patterns |
| REF-03 | dribbble.com/search/headphones-ecommerce | Audio store landing concepts | Hero pairs a cut-out product with oversized display type | Split hero: type + product | Neon/glow effects used in several audio concepts |
| REF-04 | nothing.tech | Real brand storefront | "Cart (0)" as quiet text control; category chips (EARBUDS/HEADPHONES/PHONES); bold short headlines; monochrome palette with one accent | Quiet header, text cart control, chip-style categories, monochrome + accent | Nothing's glyph language and typography identity |
| REF-05 | teenage.engineering | Real industrial-design store | Ultra-plain typographic nav; products shown matter-of-factly; no decoration | Confidence of plainness; content over ornament | TE's deliberately bare aesthetic would read as unfinished for an assignment |
| REF-06 | nativeunion.com | Real premium accessory store | Product cards: image, name, "+ Add to cart" inline, price, rating muted; announcement bar for shipping threshold | Inline add-to-cart on card; shipping-threshold announcement bar; muted metadata | Their review stars (we have no reviews and must not fake them) |
| REF-07 | bellroy.com | Real carry-goods store | "Considered carry goods" tone; calm product photography, generous whitespace | Tone of copy: short, considered, human | Bellroy's illustration system |
| REF-08 | baymard.com/research/ecommerce-product-lists | UX research | Weak filtering/sorting hurts findability; product lists must expose price + key info immediately | Toolbar with visible count, sort, filter; prices above the fold | — |
| REF-09 | apple.com (public principles, not browsed live) | Brand benchmark | Typographic hierarchy, huge product emphasis, restraint in color, crisp photography | Photography direction + type discipline | Apple layout clones |
| REF-10 | aesop.com (public principles) | Editorial restraint | Neutral surfaces, editorial serif/sans pairing, unhurried spacing | Airy spacing, editorial calm | Aesop's visual identity |

## Cross-screen takeaways applied to ORBIT

1. **Product image is the card** — minimum ~55% of card area, consistent aspect ratio, soft neutral background.
2. **One accent, used sparingly** — for primary actions and the single best-offer moment only.
3. **Quiet header** — wordmark, two links, cart as text+count; no boxed buttons.
4. **Prices above the fold** — at 1440×900 the grid and at least one full card row must be visible.
5. **Shipping threshold as announcement** — a single subtle line (free delivery over ₹999), not a decorative strip.
6. **Checkout is the calmest screen** — familiar patterns beat creativity there (Baymard).
