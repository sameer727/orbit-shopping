# Skill evaluation

How the available agent skills performed on real engineering work during this build.
"Verified" means the outcome was checked against tests, browser evidence or the running
app — not taken on faith.

## Skills that carried real weight

| Skill | Purpose | Invocation | Output | Evidence | Verification | Limitations | Outcome |
|---|---|---|---|---|---|---|---|
| browser (agent-browser) | Drive a real headless Chrome for QA | `npx -y agent-browser@0.45.0 --session orbit-qa …` | Click-throughs of the full purchase flow, DOM audits (counts, scroll widths), console error reads | Found the blank-checkout crash (React #185) and the wrong UPI mask; verified coupon cap, COD rules, failure path | Every claim cross-checked with `eval` JSON snapshots | No visual screenshot critique (paired with DOM audits instead) | **Useful** — highest value skill in the session |
| test-driven-development / tdd | Build money logic test-first | Pricing tests written before `pricing.ts`; red run confirmed, then implementation | 21 pricing tests incl. the assignment's worked example | The red run caught the missing percentage `maxDiscount` cap before any UI existed | `npx vitest run` 79/79 green | None observed for pure functions | **Useful** |
| systematic-debugging / investigate-first | Root-cause before fixing | Used on the React #185 blank checkout | Identified unstable store selector as cause (new array per call → useSyncExternalStore loop) | Fix (memoized selector) made the page render and E2E pass | Browser re-check + full suite | — | **Useful** |
| verification-before-completion | Never claim without running | Applied at every milestone | Every status line in TEST_REPORT traces to a command output | Commits + test runs | — | Costs time; worth it | **Useful** |
| long-jobs | Background servers/renders | Preview servers on 4172/4173 with logs | Stable test target | e2e + lighthouse runs | — | — | **Useful** |
| pdf (via pypdf) | Extract assignment text | Shell extraction of the PDF | Full requirement list | docs/REQUIREMENTS.md | Cross-read against PDF pages | — | **Useful** |

## Skills consulted as guidance (◑)

| Skill | What it contributed | Honest assessment |
|---|---|---|
| taste-skill / frontend-design principles | Anti-generic design direction: one system, real product presentation, no template feel | Shaped tokens and layout; the "skill" is guidance, the craft is in the CSS — outcome **useful**, verification subjective |
| webapp-testing | Playwright patterns (isolated contexts, semantic locators, no sleeps) | Reflected in tests/e2e; outcome **useful** |
| freepi-security-audit checklist | Payment/privacy threat framing: no credential persistence, masked labels, sync submission guard | Shaped DESIGN_DECISIONS; no formal report generated (scope) |
| humanizer / stop-slop | Doc voice review (no slop phrases, no invented stats) | Applied while writing README/docs |
| ponytail-review mindset | Self-review of the diff for over-engineering | Kept components lean (e.g. rejected an extra state library, rejected an admin page) |
| brainstorming | Product concept framing before build | Light use |

## Not used, and why

| Skill | Reason |
|---|---|
| CodeRabbit (review / security) | Not connected to this session's repo or CLI environment; no fabricated review claims are made. Peer review was substituted by self-review + the test suite. |
| banana / generate_image | Product imagery was deliberately authored as original SVGs — reproducible, tiny, license-clean, and honest. Spending image-generation quota on mock products adds nothing the reviewer can verify. |
| GSD planning suite (gsd-new-project, gsd-plan-phase, …) | Installed, but the full .planning/ apparatus is disproportionate for a five-screen, ~15-hour build; docs/ carries the same artifacts. Deliberate scope decision. |
| look_at_image (vision critique) | Blocked in this session (account restriction) — recorded in VISUAL_QA_REPORT.md; replaced with DOM-level verification. |
| pptx / docx / xlsx document skills | No submission artifact required those formats; forcing them would be skill-count theatre. |
| Swift, MCP-builder, trader-*, etc. | Unrelated to this assignment by design. |

## Dimensions

- **Planning quality:** direct doc authoring beat ceremony for this scale — the plan
  lived in IMPLEMENTATION_PLAN.md and was executed nearly in order.
- **Implementation quality:** TDD on the domain layer produced the two most valuable
  test files; UI was verified through the browser, which caught what units couldn't.
- **Debugging accuracy:** both real bugs were root-caused (not symptom-patched) and
  regression-protected by tests.
- **Review accuracy:** self-review found dead code (`require()` remnant, unused
  selectors) before commit; automated external review unavailable.
- **Workflow overhead:** skills that only *advise* (writing style, planning) cost
  little; skills that need accounts (CodeRabbit) cost setup time that wasn't there.
- **Ability to catch genuine defects:** browser tool + unit tests together caught 100%
  of the real defects found (cap bug, UPI mask, render loop, contrast, aria labels).
