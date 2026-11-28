// Bundles the site into dist/ for GitHub Pages. The Flagsmith client key is baked in at
// build time (it is a public browser key); the admin API key is never read here.
import { build } from 'esbuild';
import { copyFileSync, cpSync, mkdirSync, rmSync } from 'node:fs';
import { clientKey, target } from './env.js';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');

await build({
  entryPoints: ['src/main.js'],
  outfile: 'dist/planfirst.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  sourcemap: true,
  define: { __FLAGSMITH_KEY__: JSON.stringify(clientKey) },
  logLevel: 'warning',
});
// Generic SDK and the owner tools: separate bundles, so dist/planfirst.js stays exactly as before.
// These pages take the key from the page or the owner, so nothing is baked in.
await build({
  entryPoints: { 'planfirst-sdk': 'src/sdk-entry.js', setup: 'src/setup.js', check: 'src/check.js' },
  outdir: 'dist',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  sourcemap: true,
  logLevel: 'warning',
});
for (const f of ['index.html', 'demo.html', 'install.html', 'results.html', 'results.json', 'setup.html', 'check.html', 'site.css']) copyFileSync(f, `dist/${f}`);
cpSync('fonts', 'dist/fonts', { recursive: true }); // self-hosted Geist (OFL), allowed by default-src 'self'

console.log(`dist/ built (${target})`);
