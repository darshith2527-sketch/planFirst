# Changelog

## Unreleased (2026-11-28)

### Added
- Generic SDK `dist/planfirst-sdk.js` (`window.PlanFirst`): any flag and versions via `data-flags`, `data-pf-variant` elements, `data-pf-track` clicks; same 3 s fallback and once-per-visitor rule.
- `setup.html` wizard that writes the Flagsmith steps and a snippet; `check.html` key checker and two-version stats (rates, lift, 95% range, p-value, verdict).
- `src/stats.js` and unit tests for the SDK and stats (11 in total).
- Docs: `docs/ARCHITECTURE.md`, `SECURITY.md`, `PRODUCT_SPEC.md`, `IMPLEMENTATION_PLAN.md`.
- Product-style site: shared `site.css`, new home page, `install.html` setup guide (snippet or SDK), plain-words key on `results.html`.
- `data-flagsmith-key` on the script tag sets the key; empty, `THEIR_KEY`, or a missing key on another origin falls back to Starter with no Flagsmith calls.
- e2e tests for the snippet key and the placeholder, and CSP on `install.html` (10 in total, including another origin with no key).
- Pricing widget (`src/widget.js`, `src/logic.js`) in a Shadow DOM: Free, Starter and Pro cards, with the Flagsmith-assigned plan highlighted.
- Exposure logging through `getExperimentFlag('default_plan')`; `plan_upgrade_click` sent once per visitor and flushed on click and `pagehide`.
- Fallback to Starter with no events when Flagsmith doesn't answer within 3 s.
- `build.js`: esbuild bundle to `dist/` with the client key injected; `env.js` selects it by `PF_ENV`.
- Pages: `index.html` (landing), `demo.html` (widget), `results.html` (renders `results.json`, labels Development data).
- `snapshot.js` to copy Flagsmith experiment results into `results.json`.
- `simulate.js` for illustrative synthetic traffic; refuses any target but Development.
- Unit tests (`node:test`) and Playwright e2e tests using system Chrome.
- GitHub Actions workflow (`.github/workflows/pages.yml`): runs `npm test`, builds with the Production key from the `FLAGSMITH_ENVIRONMENT_KEY` secret, deploys to GitHub Pages.

### Changed
- `npm start` now builds the bundle and serves `dist/` on port 8081 (previously wrote `config.js`).
- Default environment is Development; Production requires `PF_ENV=production`.
- Upgrade clicks are deduplicated per visitor (previously every click was counted).

### Fixed
- Blocked `localStorage` no longer breaks the widget: it falls back to an untracked Starter.
- A failed `flushEvents` on `pagehide` is caught instead of becoming an unhandled rejection.

### Security
- Content-Security-Policy meta tag on all pages (inline script on `results.html` allowed by hash).
- e2e tests for blocked storage and for CSP violations on each page (6 in total).
