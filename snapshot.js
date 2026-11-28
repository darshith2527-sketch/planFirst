// Local only: snapshots Flagsmith experiment results into results.json for the static results page.
// Uses the `flagsmith` CLI and its own stored login. No admin key is read, printed or written here.
// Usage: node snapshot.js            (Development, experiment 1656)
//        PF_ENV=production node snapshot.js   (Production, experiment 609)
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const ENVS = {
  development: { clientKey: 'ZqNgUwWEGtk56jXRz77QTT', experimentId: 1656, metricId: 1685 },
  production: { clientKey: '7jXmtGhLfdknohQoY6QyBA', experimentId: 609, metricId: 602 },
};
const environment = process.env.PF_ENV === 'production' ? 'production' : 'development';
const { clientKey, experimentId, metricId } = ENVS[environment];
const base = `api/v1/environments/${clientKey}/experiments/${experimentId}/results/`;

const api = (path, post) =>
  JSON.parse(execFileSync('flagsmith', ['api', path, ...(post ? ['--method', 'POST', '--input', '-'] : [])],
    { input: post ? '{}' : undefined, encoding: 'utf8' }));

// Refresh is rate-limited (429 for a few minutes after the last one); then use the latest computed results.
let requested = '';
try { requested = api(`${base}refresh/`, true).results.refresh_requested_at; }
catch (e) { if (!String(e.stderr).includes('429')) throw e; console.warn('Refresh rate-limited; using latest computed results.'); }
let r;
for (let i = 0; i < 20; i++) {
  r = api(base).results;
  if (r?.as_of && r.as_of >= requested) break;
  await new Promise((ok) => setTimeout(ok, 3000));
}
if (!r?.payload) throw new Error('No results payload yet; try again shortly.');

const sum = (points, key) => points.reduce((acc, p) => {
  for (const [v, n] of Object.entries(p[key] ?? {})) acc[v] = (acc[v] ?? 0) + n;
  return acc;
}, {});
const metric = r.payload.metrics.find((m) => m.metric_id === metricId) ?? r.payload.metrics[0];
const exposures = sum(r.payload.exposures_timeseries?.points ?? [], 'new_identities');
const conversions = sum(metric?.conversions_timeseries?.points ?? [], 'converted_identities');

const snapshot = {
  environment,
  experiment_id: experimentId,
  metric_id: metricId,
  as_of: r.as_of,
  is_final: r.is_final,
  srm_p_value: r.payload.srm_p_value,
  inference: metric?.inference ?? {},
  variants: Object.fromEntries([...new Set([...Object.keys(exposures), ...Object.keys(conversions)])]
    .map((v) => [v, { visitors: exposures[v] ?? 0, converted: conversions[v] ?? 0 }])),
};
writeFileSync('results.json', JSON.stringify(snapshot, null, 2) + '\n');
console.log(`results.json written (${environment}, experiment ${experimentId}, as of ${r.as_of})`);
