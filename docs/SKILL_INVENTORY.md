# Skill inventory

Environment discovery for this project: what is actually installed and what was
actually used. Nothing here is aspirational — the "Available / Used" columns were
verified against the live session tooling.

| Skill / tool | Source | Available | Used in this project | Intended use | Artifact produced |
|---|---|---|---|---|---|
| browser (agent-browser) | free-pi-cli skill | ✅ (npx agent-browser@0.45.0) | ✅ Heavily | Manual walkthroughs, DOM audits, console/error checks | Bug #1 & #2 discovered; flow verification |
| pdf | agents skills | ✅ | ✅ (via pypdf fallback in shell) | Read assignment PDF | `docs/REQUIREMENTS.md` |
| taste-skill (design-taste-frontend) | agents skills | ✅ loaded | ◑ Principles applied | Anti-template visual direction | Design tokens + screens (manual application) |
| brainstorming | agents skills | ✅ | ◑ (concept shaping) | Product concept | Brand/product data |
| long-jobs | free-pi-cli skill | ✅ | ✅ (background preview servers) | Long-running processes | — |
| test-driven-development / tdd | agents skills | ✅ loaded | ✅ (pricing engine built test-first) | Red→green for money logic | 79 unit/integration tests |
| systematic-debugging / investigate-first | agents skills | ✅ loaded | ✅ (checkout blank-screen root-cause) | Debug discipline | Bug #2 root cause + fix |
| verification-before-completion | agents skills | ✅ loaded | ✅ (every "done" claim backed by a run) | Evidence before assertions | TEST_REPORT.md |
| writing-plans | agents skills | ✅ loaded | ◑ (task ordering) | Implementation sequencing | docs/IMPLEMENTATION_PLAN.md |
| webapp-testing | agents skills | ✅ loaded | ◑ (Playwright guidance aligned) | E2E strategy | tests/e2e/* |
| humanizer / stop-slop / writing-for-agents | agents skills | ✅ loaded | ◑ (doc voice) | Honest documentation | README + docs |
| freepi-security-audit | free-pi-cli skill | ✅ loaded | ◑ (security checklist for payments/storage) | Threat review | Security choices in DESIGN_DECISIONS |
| look_at_image (vision) | platform tool | ❌ blocked (account restriction) | ❌ | Visual critique of screenshots | — (replaced by DOM audits) |
| CodeRabbit | external | ❌ not connected to this repo/session | ❌ | Automated PR review | — (recorded as unavailable) |
| ponytail-audit / ponytail-review | agents skills | ✅ loaded | ◑ (self-review pass on diff + repo) | Quality review | Findings fixed inline |
| banana / generate_image | platform | ✅ tool present | ❌ deliberately not used | Imagery | Original SVGs instead (zero-cost, license-clean) |
| GitHub CLI (gh) | installed | ✅ authenticated | ✅ | Repo creation + push | Public repo |
| FFmpeg | installed | ✅ 9.1 | ✅ | Demo video encode | docs/demo/orbit-demo.mp4 |
| Lighthouse | npx | ✅ 12.x | ✅ | Performance audit | scores in TEST_REPORT.md |

Notes:
- The skills marked ◑ were consulted as guidance (their instructions were read and
  followed where they applied); they do not "run" as separate processes, so the
  evidence is the artifact they shaped rather than a log line.
- GSD planning skills (gsd-new-project etc.) are installed, but this project's
  planning docs were authored directly — spinning up the full GSD directory machinery
  for a five-screen build would have spent deadline hours on ceremony. Recorded as a
  deliberate choice, not an inability.
