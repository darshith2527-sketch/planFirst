# PlanFirst

An A/B test of which plan a pricing page highlights by default, run with Flagsmith Experiments.
Built for the WeMakeDevs × Flagsmith hackathon.

- **Hypothesis:** highlighting Pro instead of Starter by default increases upgrade clicks.
- **Flag:** `default_plan` (multivariate). Control is `starter`; the variant is `pro`, split 50/50.
- **Metric:** `plan_upgrade_click`, sent at most once per visitor (see [Limitations](#limitations)).
- **Fallback:** if Flagsmith is unreachable within 3 s, Starter is highlighted and nothing is recorded.

## Experiments

| Environment | Experiment | Metric | Status |
|---|---|---|---|
| Development | 1656 | 1685 | Running. Test traffic only. |
| Production | 609 | 602 | **Running** since 2026-11-28 18:54 IST. Real visitors to the live site. |

## Pages

- `index.html`: home page, with a short story of how a team uses PlanFirst.
- `demo.html`: the NoteNest demo pricing page running the experiment, with a "Behind the scenes" panel.
- `install.html`: setup guide. Step 1 Flagsmith, Step 2 the snippet (Option A) or the Flagsmith SDK (Option B), Step 3 reading results and rolling out.
- `results.html`: renders `results.json`, a snapshot of Flagsmith's computed results, with a plain-words key.

### Snippet key rules

`planfirst.js` reads `data-flagsmith-key` from its own `<script>` tag:
- A real key: used as the Flagsmith client key.
- Empty or the `THEIR_KEY` placeholder: no Flagsmith calls; the page shows Starter and records nothing.
- No attribute on this site: the built-in key. No attribute on another site: treated like the placeholder, so other sites never feed this project's experiment.

Loading the script from another site needs GitHub Pages to allow cross-origin module loads (CORS); not yet checked.

`results.json` currently holds **Development** test data from manual clicks and e2e runs (2 visitors, both in the Starter control). It is not evidence for or against the hypothesis.

## Run it

```bash
npm install
npm start            # builds dist/ and serves http://localhost:8081
npm test             # unit tests (node:test)
npm run test:e2e     # builds, then Playwright e2e against dist/ in system Chrome
node snapshot.js     # refreshes results.json from Flagsmith (needs the flagsmith CLI, logged in)
```

`PF_ENV` selects the Flagsmith environment for `build.js`, `snapshot.js` and `simulate.js`:
`development` (the default) or `production`.

## Configuration

Copy `.env.example` to `.env` and set the client-side environment keys:

- `FLAGSMITH_DEV_ENVIRONMENT_KEY`: used when `PF_ENV` is unset or `development`.
- `FLAGSMITH_ENVIRONMENT_KEY`: used when `PF_ENV=production`.

`env.js` reads `process.env` first (for CI), then `planfirst/.env`, then the parent folder's `.env`.
These are Flagsmith **client** keys: public by design, and baked into the browser bundle at build time.
Repo code never reads the admin key; `snapshot.js` uses the flagsmith CLI's existing login. `.env` is gitignored; never commit an admin key.

## How it works

1. `src/main.js` mounts the widget (`src/widget.js`) into `#pricing` inside a Shadow DOM.
2. The widget gives the visitor a stable ID in `localStorage`, then calls `flagsmith.init`, `identify` and `getExperimentFlag('default_plan')`, which logs the exposure.
3. The matching plan card is highlighted. Unknown flag values fall back to Starter (`src/logic.js`).
4. The first Upgrade click per visitor sends `trackEvent('plan_upgrade_click')` and flushes it. Later clicks send nothing.
5. Flagsmith compares the conversion rate of the two variants. `snapshot.js` copies those results into `results.json`.

## Simulation

`simulate.js` sends synthetic visitors with the Node SDK, using made-up click rates (Starter 8%, Pro 13%).
Its output is illustrative, not real data.

> It refuses to run unless the target is Development: with `PF_ENV=production` it exits with an error before sending anything,
> so synthetic traffic can't reach Production experiment 609.

```bash
npm run simulate -- 300   # Development only
```

## Limitations

- Deduplication is per browser, not per person: clearing storage or switching browsers creates a new visitor.
- Only Chrome has been tested end to end.
- Live at https://darshith2527-sketch.github.io/planFirst/ (GitHub Pages, deployed by `.github/workflows/pages.yml` on every push to `main`, built with the Production key). Production experiment 609 is running, so live visits are counted.

## Project docs

- `TASKS.md`: what is done, pending and out of scope.
- `CHANGELOG.md`: changes.
- `docs/PRODUCTION_READINESS.md`: the 15-category checklist with evidence.
