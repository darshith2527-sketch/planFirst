# Architecture

PlanFirst is a static site on GitHub Pages. There is no PlanFirst server or database: Flagsmith stores flags, assignments and events.

## Pieces

| File | Built to | What it does |
|---|---|---|
| `src/main.js`, `src/widget.js` | `dist/planfirst.js` | Pricing widget (Free/Starter/Pro). Key baked in at build time; `data-flagsmith-key` overrides it. |
| `src/sdk.js`, `src/sdk-entry.js` | `dist/planfirst-sdk.js` | Generic SDK: any flag, any versions, any event. Key comes from the page (`data-planfirst-key`). |
| `src/setup.js` + `setup.html` | `dist/setup.js` | Setup wizard: builds the Flagsmith steps and a paste-in snippet. Runs only in the browser. |
| `src/check.js` + `check.html` | `dist/check.js` | Key checker (calls the Flagsmith edge API) and a two-version stats calculator. |
| `src/logic.js` | shared | `pickVariant`, `claimOnce`, `NAME_RE`. |
| `src/stats.js` | shared | Two-proportion z-test, 95% range, verdict. |

## Request flow (SDK)

1. The page loads `planfirst-sdk.js` with `data-planfirst-key` and `data-flags="flag:a,b"`.
2. `init` creates a visitor ID in `localStorage`, then `flagsmith.init` and `identify`, all inside a 3 s timeout.
3. `variant(flag)` calls `getExperimentFlag` (logs the exposure) and returns the value if it is one of the listed versions, otherwise the first version.
4. `apply` shows the element whose `data-pf-variant` matches and hides the rest.
5. A click on `[data-pf-track]` claims `planfirst_done_<event>` in storage, then calls `trackEvent` and `flushEvents`.

If any step fails or times out, the page shows the first version and sends nothing.

## Build and deploy

`node build.js` runs two esbuild builds so `dist/planfirst.js` is unchanged by the SDK work. A push to `main` runs `npm ci`, `npm test`, `node build.js` with the Production key secret, and deploys `dist/` to Pages.
