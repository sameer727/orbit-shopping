# Requirements — Quickeee Engineering Assignment

Source: `Quickeee Engineering Assignment.pdf` (in the repository root).

## The brief

Build a small shopping flow for your own online store, from browsing products to a
successful payment: five screens, built the way you'd build them for real users.
No backend — own JSON or a public mock API; payments fully mocked. Responsive from
360px to 1440px. AI tools allowed; every line must be explainable in the review call.

## Mandatory features by screen

### 01 Product listing
- At least 12 products; each card shows image, brand, name, price, struck-through MRP, discount %
- Sort by price (both directions) and by discount; at least one filter (category/variant/price)
- Add to bag with a variant choice (sheet, popover or on the card)
- Bag icon in the header with a live item count
- Loading and empty states

### 02 Bag
- Each item: image, name, variant, price, quantity stepper, remove; variant changeable here
- Price breakdown: total MRP, discount, coupon discount, delivery fee, amount payable
- Free delivery above ₹999, otherwise ₹49; show "Add X more for free delivery"
- Link to coupons; applied coupon shown with option to remove
- Empty bag state with a way back to shopping

### 03 Coupons
- At least 5 coupons with code, title, description, minimum order and expiry
- Split into Available and Unavailable, with the reason (e.g. "Add 240 more to unlock")
- Both flat (₹200 off) and percentage (15% off, up to ₹300) coupons
- One coupon at a time; applying returns to the bag with updated totals
- Manual code entry with validation and clear error messages

### 04 Checkout & payment
- Delivery address: a saved one, changeable, add-new (mocked)
- Order summary with final amount always in view (sticky on mobile, side panel on desktop)
- UPI: app options (Google Pay, PhonePe, Paytm) + UPI ID entry with format validation
- Card: number grouped in fours, MM/YY expiry, CVV, name; detect Visa / Mastercard / RuPay
- Net banking: popular banks as quick picks plus a full list
- Cash on delivery: only for orders under ₹5,000
- Pay button shows the exact amount and stays disabled until the chosen method is valid
- Processing state after Pay, with double taps blocked
- Everything mocked; no real gateway; no real card details collected or stored

### 05 Payment success
- Clear success state with a tasteful animation
- Order ID, amount paid, payment method, date and time
- Items summary and estimated delivery date
- "Continue shopping" clears the bag and returns to the listing

### Across the whole app
- Bag, coupon and totals stay in sync on every screen
- The bag survives a refresh or app restart
- Responsive layouts from 360px to 1440px
- Accessibility basics: labels, visible focus, decent tap targets, contrast
- Sensible structure: components, state and data kept apart
- Footer "Made with ❤️ by {Your Name}" on every screen, always visible (human applicants)

## Nice-to-have (optional)

- Search; wishlist; skeleton loaders; image swipe/hover
- Undo after remove; move to wishlist; "You're saving X" highlight
- "Best offer" highlight; expand/collapse terms; copy code
- Saved cards (masked); delivery slot picker; remember last used method; keyboard-friendly form flow
- Mock failure path with retry (e.g. UPI `fail@upi`)
- Download or share receipt

## What to submit

1. Public GitHub repository with commits made as you go
2. Live link (Vercel/Netlify or any host) for web builds
3. 1–2 minute screen recording of the full flow
4. Screenshots of all five screens, mobile and desktop
5. Thought-process write-up: design direction, key decisions, trade-offs, improvements
6. README with setup steps and stack choice

## How it's scored

| Criterion | Weight |
|---|---|
| UI & visual craft | 30% |
| Functionality & edge cases | 25% |
| Code quality | 20% |
| Thought process, README & Git history | 15% |
| Responsiveness & accessibility | 10% |

"A smaller, polished build beats a big, broken one" — must-haves before nice-to-haves.

## Interpretation decisions (assumptions)

- **Free delivery base:** the PDF doesn't say whether the ₹999 threshold is measured
  before or after discounts. We use the merchandise subtotal after product discounts and
  before coupon discounts, applied consistently everywhere (see `docs/DESIGN_DECISIONS.md`).
- **"Orders under ₹5,000" for COD:** strictly below — ₹5,000.00 exactly is not eligible.
- **Deadline:** the recruiter's deadline (Dec 18, 2026, 10:00 AM IST) is authoritative
  over the PDF's generic 5-day window.
