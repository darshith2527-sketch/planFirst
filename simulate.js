// Simulates N visitors on the pricing page for the default_plan experiment.
import { Flagsmith } from '@flagsmith/nodejs';
import { clientKey, target } from './env.js';

// Synthetic traffic must never reach Production experiment 609.
if (target !== 'development') {
  console.error(`Refusing to simulate against ${target}: simulate.js is Development only.`);
  process.exit(1);
}
console.log(`Simulating against ${target}`);
const N = Number(process.argv[2] ?? 300);
// Made-up upgrade-click rates so the demo shows a visible difference.
const RATE = { starter: 0.08, pro: 0.13 };

const flagsmith = new Flagsmith({ environmentKey: clientKey, enableEvents: true });
const runId = Date.now().toString(36);
const stats = {};

for (let i = 0; i < N; i++) {
  const identifier = `pf_${runId}_${i}`;
  const flag = await flagsmith.getExperimentFlag('default_plan', identifier); // exposure
  const plan = flag?.value ?? 'starter';
  const s = (stats[plan] ??= { visitors: 0, upgrade_clicks: 0 });
  s.visitors++;
  if (Math.random() < (RATE[plan] ?? RATE.starter)) {
    flagsmith.trackEvent('plan_upgrade_click', { identifier }); // conversion
    s.upgrade_clicks++;
  }
}

await flagsmith.close(); // flushes queued events
for (const s of Object.values(stats)) s.rate = (s.upgrade_clicks / s.visitors * 100).toFixed(1) + '%';
console.table(stats);
