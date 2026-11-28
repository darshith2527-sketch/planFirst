# Implementation plan

## Done (hackathon, 2026-11-28)
1. Generic SDK (`src/sdk.js`) with timeout, fallback and once-per-visitor tracking.
2. Setup wizard (`setup.html`).
3. Integration checker and stats calculator (`check.html`, `src/stats.js`).
4. Docs: this file, ARCHITECTURE, SECURITY, PRODUCT_SPEC.

The pricing widget and Production experiment 609 are unchanged.

## Next (before submission, 29 Nov)
- Refresh `results.json` from experiment 609.
- Check the SDK snippet loads cross-origin from GitHub Pages.
- Submission write-up.

## Roadmap (after the hackathon)
| Phase | Work | Needs |
|---|---|---|
| 1 | Pull experiment results into the stats page via a small backend (admin key stays server-side). | Serverless function, secret storage |
| 2 | Accounts and saved experiments. | Auth, database |
| 3 | Team roles (owner, editor, viewer) and an audit log. | RBAC |
| 4 | Visual editor: pick an element on your page and define versions without code. | Browser extension or editor page |
| 5 | More than two versions and sequential testing in stats. | Stats work |
