// Resolves the Flagsmith client key. Values are never printed.
// Order: process.env (CI, e.g. GitHub Actions), then planfirst/.env, then the parent folder's .env.
// PF_ENV selects the Flagsmith environment: "development" (default) or "production".
import { existsSync, readFileSync } from 'node:fs';

const path = ['.env', '../.env'].find(existsSync);
export const env = path
  ? Object.fromEntries(
      readFileSync(path, 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#'))
        .map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; })
    )
  : {};
export const target = process.env.PF_ENV === 'production' ? 'production' : 'development';
const varName = target === 'production' ? 'FLAGSMITH_ENVIRONMENT_KEY' : 'FLAGSMITH_DEV_ENVIRONMENT_KEY';
export const clientKey = process.env[varName] || env[varName];
if (!clientKey) throw new Error(`${varName} not set (env var or ${path ?? '.env'})`);
