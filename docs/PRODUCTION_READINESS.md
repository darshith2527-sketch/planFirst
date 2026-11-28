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
| Secrets out of source control | VERIFIED | `.gitignore` covers `.env`, `.env.*`, `flagsmith.env`, `*.pem`, `*.key`. First commit `eb1728f` scanned before push: no admin keys. Production client key comes from the `FLAGSMITH_ENVIRONMENT_KEY` repository secret. |
| Only client keys in the bundle | IMPLEMENTED | `env.js` reads only `FLAGSMITH_DEV_ENVIRONMENT_KEY` / `FLAGSMITH_ENVIRONMENT_KEY` (client keys, public by design). Repo code never reads the admin key; `snapshot.js` uses the flagsmith CLI's existing login. |
| No personal data collected | IMPLEMENTED | Visitor ID is a random `user_<uuid>`; no names, emails or IPs stored by the app. |
| Security response headers | BLOCKED | GitHub Pages doesn't let the site set response headers. |
| CSP via `<meta http-equiv>` | VERIFIED | All 4 pages: `default-src 'self'`, `connect-src 'self' https://*.flagsmith.com`, `style-src 'self' 'unsafe-inline'` (Shadow DOM and page styles), `object-src`/`base-uri`/`form-action 'none'`. `results.html` allows its inline script by `sha256` hash: re-hash it after any edit. e2e: no CSP console errors on any page, and test 1 still reaches real Flagsmith. `frame-ancestors` can't be set by meta tag. |
| Dependency audit | VERIFIED | `npm audit`: 0 vulnerabilities (2026-11-28). |
| Forged experiment data | NOT APPLICABLE (accepted risk) | The client key is public, so anyone can send fake exposures or events to experiment 609. Inherent to client-side experiments; note it when reading results. |
| CI supply chain | IMPLEMENTED | Actions pinned to major-version tags (`@v4`, `@v3`), not commit SHAs; workflow permissions are minimal. |

## 6. Frontend

| Item | Status | Evidence / reason |
|---|---|---|
| Assigned plan highlighted | VERIFIED | e2e test 1: `data-plan` is starter/pro and exactly one `.highlight` matches it. |
| Fallback when Flagsmith is down | VERIFIED | e2e test 2: Flagsmith blocked → Starter, "fallback" shown, no events. |
| Fallback when storage is blocked | VERIFIED | e2e test 3: `localStorage` throws → Starter, "fallback" shown, no Flagsmith requests. |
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
| Hosting, TLS, CDN | VERIFIED | GitHub Pages over HTTPS: https://darshith2527-sketch.github.io/planFirst/ returns 200; deployed `planfirst.js` contains the Production client key; live demo got `pro` from Flagsmith (not the fallback). |

## 9. CI/CD

| Item | Status | Evidence / reason |
|---|---|---|
| Git workflow | IMPLEMENTED | Public repo github.com/darshith2527-sketch/planFirst, single `main` branch. No branch protection or PR review. |
| Build + deploy pipeline | VERIFIED | `.github/workflows/pages.yml`: on push to `main`, `npm ci`, `npm test`, Production build, deploy to Pages. First run deployed the live site. |

## 10. Testing

| Item | Status | Evidence / reason |
|---|---|---|
| Unit tests | VERIFIED | `npm test`: 5/5 pass. |
| E2E tests | VERIFIED | `npm run test:e2e`: 10/10 pass (assignment, Flagsmith down, storage blocked, CSP on 4 pages, snippet key, `THEIR_KEY` placeholder, other origin with no key) in system Chrome against real Development Flagsmith (event POSTs answered locally, so no test conversions are recorded; exposures are recorded in experiment 1656). |
| One conversion per visitor | VERIFIED | Unit test `claimConversion` and e2e reload check: exactly 1 event. |
| Tests in CI | IMPLEMENTED | Workflow runs unit tests (`npm test`) before building; e2e tests are not run in CI. |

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
| Hosting availability | IMPLEMENTED | Served by GitHub Pages' CDN; no SLA, no uptime monitoring. |

## 14. Legal, business and launch

| Item | Status | Evidence / reason |
|---|---|---|
| Data integrity: no simulated data in Production | VERIFIED | `simulate.js` exits 1 unless the target is Development; `PF_ENV=production node simulate.js 1` printed the refusal and sent nothing. |
| Production experiment started | VERIFIED | Started 2026-11-28 13:24 UTC; Flagsmith reports `status: running`. |
| Privacy notice / cookie banner | NOT STARTED | `localStorage` use is not disclosed on the pages. |

## 15. Post-launch operations

| Item | Status | Evidence / reason |
|---|---|---|
| Results refresh | IMPLEMENTED | `PF_ENV=production node snapshot.js` (rate-limited by Flagsmith, 429 on rapid refresh). |
| Decision rule for ending the experiment | NOT STARTED | Not defined. |
