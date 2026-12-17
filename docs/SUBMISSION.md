# Submission

**Project:** ORBIT® — Gear for your everyday universe
**Candidate:** Sameer Kumar
**Assignment:** Quickeee Software Development Internship — Engineering Assignment
**Submitted:** 17 December 2026 (before the 18 December 2026, 10:00 AM IST deadline)

## Links

| Artifact | Link |
|---|---|
| Live deployment (Vercel, production) | https://orbit-shopping-dusky.vercel.app |
| GitHub repository (public) | https://github.com/sameer727/orbit-shopping |
| Demonstration video (113.6 s) | `docs/demo/orbit-demo.mp4` in the repository |
| Screenshots (5 desktop + 5 mobile) | `docs/screenshots/desktop/` and `docs/screenshots/mobile/` |
| Thought process | `docs/DESIGN_DECISIONS.md` |
| README (setup, stack, pricing rules, mock payment guide) | `README.md` |

## Verified before submission

- Full E2E suite (37 desktop journeys incl. axe scans) executed **against the live
  production URL** — all passing.
- Production routes `/`, `/bag`, `/coupons`, `/checkout`, `/success` return 200 and
  survive refresh.
- Browser console clean; no external network requests beyond the deployed origin.
- Lighthouse (production build): desktop 100/98/100/92, mobile 93/98/100/92.
- Unit + integration: 79/79. Typecheck, lint, prettier: clean.

## Message

Hi — here's my ORBIT submission for the Quickeee engineering assignment: a five-screen
shopping experience (catalogue → bag → coupons → checkout → success) built with React,
TypeScript, Vite and Tailwind, with mocked payments, a centralized integer-paise pricing
engine shared by every screen, coupon revalidation, double-submit guards, 79 unit
tests, 61 browser checks including accessibility scans, CI, and a live Vercel
deployment. The repo history shows the build as it happened. Happy to walk through any
part of it — thanks for reviewing!

— Sameer Kumar
