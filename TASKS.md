# Tasks

Deadline: hacking ends 29 Nov 20:00 IST; target submission 18:00 IST.

## Done (Track A)

- [x] Flagsmith flag `default_plan` (starter/pro) and event metric `plan_upgrade_click`.
- [x] Development experiment 1656 running; Production experiment 609 running since 2026-11-28 18:54 IST.
- [x] Pricing widget with exposure logging, one conversion per visitor, and Starter fallback.
- [x] esbuild bundle with the client key injected at build time (`PF_ENV` picks the environment).
- [x] Landing, demo and results pages.
- [x] Unit tests (11) and Playwright e2e tests (10) passing.
- [x] Product site: home, demo, install guide, results explained; snippet key rules.
- [ ] Check cross-origin loading of the snippet from GitHub Pages (CORS).
- [x] Phase 10 review fixes: blocked-storage fallback, `pagehide` flush catch, CSP meta tags; `npm audit` clean.
- [x] `.gitignore` covers `.env*`, `flagsmith.env`, keys, `node_modules/` and `dist/`.
- [x] README, TASKS, CHANGELOG and production-readiness checklist.
- [x] `simulate.js` refuses any target but Development (checked: `PF_ENV=production` exits 1 before sending).
- [x] First commit pushed to github.com/darshith2527-sketch/planFirst.
- [x] Deployed to GitHub Pages through GitHub Actions with the Production key from a repository secret: https://darshith2527-sketch.github.io/planFirst/

- [x] Generic SDK (`planfirst-sdk.js`), setup wizard (`setup.html`), checker and stats (`check.html`).
- [x] Docs: `docs/ARCHITECTURE.md`, `SECURITY.md`, `PRODUCT_SPEC.md`, `IMPLEMENTATION_PLAN.md`.

## Pending

- [ ] Check `.env.example` lists both `FLAGSMITH_DEV_ENVIRONMENT_KEY=` and `FLAGSMITH_ENVIRONMENT_KEY=` with empty values.
- [ ] Refresh `results.json` with `PF_ENV=production node snapshot.js` once 609 has visitors.
- [ ] Review prompts / submission write-up.

## Not started (docs listed in the master prompt)

- [ ] `docs/DATABASE_SCHEMA.md` (likely N/A: no database)
- [ ] `docs/API_DOCUMENTATION.md` (likely N/A: no backend API)
- [ ] `docs/DEPLOYMENT.md`
- [ ] `docs/TESTING_STRATEGY.md`

## Track B (pending, not part of this submission)

Full production maturity (see `docs/IMPLEMENTATION_PLAN.md` roadmap): accounts and RBAC, database backups, CI/CD, security scanning, monitoring and alerts, load testing, disaster recovery, privacy/legal, billing, advanced analytics, multi-framework widget integrations.
Not started; most items don't apply to a static site. CI/CD (Phase 8) is done: test, build and deploy on push to `main`.
