# Security

## Keys
- Only the Flagsmith **client-side** environment key is used in browsers. It is public by design.
- The admin API key and `flagsmith.env` are never read by the build or placed in the repo. `.gitignore` covers `.env*`, `flagsmith.env` and key files.
- The Production key reaches the build only from the `FLAGSMITH_ENVIRONMENT_KEY` repository secret.
- `check.html` refuses keys starting with `ser.` (server keys) and stores nothing it is given.

## Browser
- Every page has a Content-Security-Policy: `script-src 'self'`, `connect-src 'self' https://*.flagsmith.com`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`. No inline scripts.
- The wizard and checker build output with `textContent` and DOM nodes, never `innerHTML` from input.
- Flag, version and event names must match `^[A-Za-z0-9_-]{1,64}$`. `apply` uses `CSS.escape` for selectors.

## Data integrity
- One conversion per visitor per event, claimed in storage before sending.
- Timeout, failure or blocked storage → fallback version and no events, so outages don't skew results.

## Tests
e2e tests check for CSP violations on each page, blocked storage, and that placeholder or missing keys never call Flagsmith.

## Not covered yet
Accounts, RBAC, audit logs and a backend are on the roadmap (see `IMPLEMENTATION_PLAN.md`). Report issues on the GitHub repository.
