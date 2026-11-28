# Production readiness

Status as of 2026-11-28. Statuses: NOT STARTED, IN PROGRESS, IMPLEMENTED, VERIFIED, BLOCKED, NOT APPLICABLE.
IMPLEMENTED means the code exists; VERIFIED means it was observed working, with the evidence named.

PlanFirst is a static site (HTML + one JS bundle) that talks only to Flagsmith. There is no backend, database or login.

## 1. Planning and architecture

| Item | Status | Evidence / reason |
|---|---|---|
| Hypothesis, flag, metric defined | VERIFIED | Flag `default_plan`, metric `plan_upgrade_click`; experiments 1656 (Dev) and 609 (Prod) exist in Flagsmith. |
| Architecture documented | IN PROGRESS | README "How it works"; `docs/SYSTEM_ARCHITECTURE.md` not started. |

## 2. Code quality

| Item | Status | Evidence / reason |
|---|---|---|
| Pure logic separated from DOM | IMPLEMENTED | `src/logic.js` (plan pick, visitor ID, conversion claim) vs `src/widget.js`. |
| Linting / formatting | NOT STARTED | No linter configured. |

## 3. Database

| Item | Status | Evidence / reason |
|---|---|---|
| All | NOT APPLICABLE | No database. Only `localStorage` keys `planfirst_user_id` and `planfirst_converted`. |

## 4. Authentication and authorization

| Item | Status | Evidence / reason |
|---|---|---|
| All | NOT APPLICABLE | No user accounts. Visitors are anonymous IDs. |

## 5. Security and privacy

| Item | Status | Evidence / reason |
|---|---|---|
| Secrets out of source control | IMPLEMENTED | `.gitignore` covers `.env`, `.env.*`, `flagsmith.env`, `*.pem`, `*.key`. No commits yet, so not verified against history. |
| Only client keys in the bundle | IMPLEMENTED | `env.js` reads only `FLAGSMITH_DEV_ENVIRONMENT_KEY` / `FLAGSMITH_ENVIRONMENT_KEY` (client keys, public by design). Repo code never reads the admin key; `snapshot.js` uses the flagsmith CLI's existing login. |
| No personal data collected | IMPLEMENTED | Visitor ID is a random `user_<uuid>`; no names, emails or IPs stored by the app. |
| Security response headers | BLOCKED | GitHub Pages doesn't let the site set response headers. |
| CSP via `<meta http-equiv>` | NOT STARTED | Possible on Pages; not added. |
| Dependency audit | NOT STARTED | `npm audit` not run. |

## 6. Frontend

| Item | Status | Evidence / reason |
|---|---|---|
| Assigned plan highlighted | VERIFIED | e2e test 1: `data-plan` is starter/pro and exactly one `.highlight` matches it. |
| Fallback when Flagsmith is down | VERIFIED | e2e test 2: Flagsmith blocked → Starter, "fallback" shown, no events. |
| Cross-browser | NOT STARTED | Only Chrome tested. |
| Accessibility | NOT STARTED | Not audited. |
| Core Web Vitals | NOT STARTED | Not measured. |

## 7. Backend and APIs

| Item | Status | Evidence / reason |
|---|---|---|
| All | NOT APPLICABLE | No backend; Flagsmith's hosted API is used through its SDK. |

## 8. Infrastructure

| Item | Status | Evidence / reason |
|---|---|---|
| Hosting, TLS, CDN | NOT STARTED | GitHub Pages deploy pending (Phase 8). |

## 9. CI/CD

| Item | Status | Evidence / reason |
|---|---|---|
| Git workflow | NOT STARTED | Repo initialised on `main`, no commits. |
| Build + deploy pipeline | NOT STARTED | GitHub Actions workflow not written. |

## 10. Testing

| Item | Status | Evidence / reason |
|---|---|---|
| Unit tests | VERIFIED | `npm test`: 5/5 pass. |
| E2E tests | VERIFIED | `npm run test:e2e`: 2/2 pass in system Chrome against real Development Flagsmith (event POSTs answered locally, so no test conversions are recorded; exposures are recorded in experiment 1656). |
| One conversion per visitor | VERIFIED | Unit test `claimConversion` and e2e reload check: exactly 1 event. |
| Tests in CI | NOT STARTED | No CI yet. |

## 11. Load and stress testing

| Item | Status | Evidence / reason |
|---|---|---|
| All | NOT APPLICABLE | Static files on a CDN; load is borne by GitHub Pages and Flagsmith. |

## 12. Monitoring

| Item | Status | Evidence / reason |
|---|---|---|
| Experiment results | IMPLEMENTED | `snapshot.js` → `results.json` → `results.html`. Currently Development test data only (2 visitors). |
| Error monitoring | NOT STARTED | No client error reporting. |

## 13. Scalability and availability

| Item | Status | Evidence / reason |
|---|---|---|
| Degrades if Flagsmith is unavailable | VERIFIED | See 6, fallback test. |
| Hosting availability | NOT STARTED | Depends on Phase 8 deploy. |

## 14. Legal, business and launch

| Item | Status | Evidence / reason |
|---|---|---|
| Data integrity: no simulated data in Production | VERIFIED | `simulate.js` exits 1 unless the target is Development; `PF_ENV=production node simulate.js 1` printed the refusal and sent nothing. |
| Production experiment started | NOT STARTED | 609 awaits explicit approval. |
| Privacy notice / cookie banner | NOT STARTED | `localStorage` use is not disclosed on the pages. |

## 15. Post-launch operations

| Item | Status | Evidence / reason |
|---|---|---|
| Results refresh | IMPLEMENTED | `PF_ENV=production node snapshot.js` (rate-limited by Flagsmith, 429 on rapid refresh). |
| Decision rule for ending the experiment | NOT STARTED | Not defined. |
