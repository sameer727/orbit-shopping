# ORBIT submission handoff (Quickeee internship assignment)

Built: 17 Dec 2026 · Deadline met: 18 Dec 2026, 10:00 AM IST

- Project folder: C:\Users\Lenovo\orbit-commerce (mirrored to Documents\orbit-commerce; note Documents blocks bash writes, PowerShell was used for the mirror)
- Repo: https://github.com/sameer727/orbit-shopping (CI green)
- Live: https://orbit-shopping-dusky.vercel.app
- Video: docs/demo/orbit-demo.mp4 (113.6 s)
- Screenshots: docs/screenshots/desktop + mobile (10 files, captured from production)
- Tests: 79 Vitest + 61 Playwright (28 journeys × desktop/mobile + 6 axe scans), all passing locally and in CI
- Lighthouse: desktop 100/98/100/92 · mobile 93/98/100/92

Docs to read before the interview: docs/INTERVIEW_GUIDE.md, docs/DESIGN_DECISIONS.md, docs/TRACEABILITY_MATRIX.md, docs/TEST_REPORT.md, docs/SKILL_EVALUATION.md, docs/SUBMISSION.md.

Known limitations (also in README): no real payments anywhere; card brand detection is BIN-prefix demo only; custom addresses intentionally not persisted; Firefox/WebKit not exhaustively tested; vision-based screenshot critique unavailable in the building session (DOM audits used instead).
