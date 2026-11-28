// Browser build of the PlanFirst SDK (dist/planfirst-sdk.js).
// <script type="module" src=".../planfirst-sdk.js" data-planfirst-key="CLIENT_KEY"
//         data-flags="hero_text:a,b"></script>
// Tag variants with data-pf-flag / data-pf-variant (start them `hidden`) and goals with data-pf-track.
// Also exposes window.PlanFirst for custom code: await PlanFirst.ready; PlanFirst.variant(...).
import flagsmith from '@flagsmith/flagsmith';
import { createPlanFirst } from './sdk.js';

function safeStorage() {
  try { const s = localStorage; s.setItem('planfirst_probe', '1'); s.removeItem('planfirst_probe'); return s; } catch { return null; }
}

const script = [...document.querySelectorAll('script[data-planfirst-key]')].find((s) => s.src === import.meta.url)
  || document.querySelector('script[data-planfirst-key]');
const key = script?.dataset.planfirstKey;
const storage = safeStorage();

// Blocked storage is treated like Flagsmith being down: fallbacks shown, nothing recorded.
const pf = createPlanFirst({ sdk: flagsmith, storage: storage || { getItem: () => { throw new Error('no storage'); }, setItem() {} } });

const flags = (script?.dataset.flags || '').split(';').map((s) => s.trim()).filter(Boolean).map((s) => {
  const [flag, list = ''] = s.split(':');
  const variants = list.split(',').map((v) => v.trim()).filter(Boolean);
  return { flag: flag.trim(), variants };
});

const ready = (async () => {
  const usable = key && key !== 'THEIR_KEY' && storage;
  if (!usable) console.warn('PlanFirst: no client key (or storage blocked); showing fallbacks, recording nothing.');
  await (usable ? pf.init({ key }) : Promise.resolve(false));
  for (const { flag, variants } of flags) pf.apply(flag, { variants });
  pf.bindTracking();
  return pf.ready;
})();

window.PlanFirst = { ready, variant: pf.variant, track: pf.track, apply: pf.apply, get userId() { return pf.userId; } };
