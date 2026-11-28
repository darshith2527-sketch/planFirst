// <planfirst-pricing>-style widget: renders the pricing cards inside a Shadow DOM
// and runs the default_plan experiment. The SDK is passed in so tests can stub it.
import { FLAG, EVENT, FALLBACK, pickPlan, visitorId, claimConversion } from './logic.js';

const PLANS = [
  { id: 'free', name: 'Free', price: 0, perks: ['1 project', 'Community support'] },
  { id: 'starter', name: 'Starter', price: 9, perks: ['5 projects', 'Email support', 'Basic analytics'] },
  { id: 'pro', name: 'Pro', price: 29, perks: ['Unlimited projects', 'Priority support', 'Advanced analytics'] },
];

const CSS = `
  :host { --ink:#1a202c; --muted:#6b7280; --line:#e5e7eb; --accent:#4f46e5; display:block; font-family:system-ui,sans-serif; color:var(--ink); }
  * { box-sizing:border-box; }
  .plans { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:1rem; max-width:820px; margin:0 auto; }
  .plan { background:#fff; border:1px solid var(--line); border-radius:14px; padding:1.5rem; position:relative; transition:transform .15s; }
  .plan.highlight { border:2px solid var(--accent); transform:translateY(-6px); box-shadow:0 10px 30px rgba(79,70,229,.15); }
  .badge { display:none; position:absolute; top:-12px; left:50%; transform:translateX(-50%); background:var(--accent); color:#fff; font-size:.75rem; padding:.2rem .7rem; border-radius:999px; }
  .plan.highlight .badge { display:block; }
  h3 { margin:0; }
  .price { font-size:2rem; font-weight:700; margin:.5rem 0; }
  .price small { font-size:.9rem; color:var(--muted); font-weight:400; }
  ul { padding-left:1.1rem; color:var(--muted); min-height:5.5rem; }
  button { width:100%; padding:.8rem; font-size:1rem; border-radius:8px; border:1px solid var(--accent); background:#fff; color:var(--accent); cursor:pointer; }
  .plan.highlight button { background:var(--accent); color:#fff; }
  button:disabled { opacity:.5; cursor:default; }
  .status { text-align:center; min-height:1.5rem; margin-top:2rem; }
`;

function card(p) {
  const btn = p.id === 'free'
    ? '<button disabled>Current plan</button>'
    : `<button class="upgrade" data-plan="${p.id}" disabled>Upgrade to ${p.name}</button>`;
  return `<div class="plan" data-plan="${p.id}"><span class="badge">Recommended</span>
    <h3>${p.name}</h3><div class="price">$${p.price}<small>/mo</small></div>
    <ul>${p.perks.map((x) => `<li>${x}</li>`).join('')}</ul>${btn}</div>`;
}

const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

/**
 * Mounts the widget into `host`. Resolves to { plan, tracked } where tracked is false
 * when Flagsmith could not be reached (fallback shown, no exposure, so no conversions sent).
 */
export async function mountPricing(host, { sdk, environmentKey, storage, timeoutMs = 3000 }) {
  const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS}</style><div class="plans">${PLANS.map(card).join('')}</div><p class="status" role="status"></p>`;

  let plan = FALLBACK;
  let tracked = false;
  let userId = null;
  try {
    if (!environmentKey) throw new Error('no Flagsmith key');
    // Reading localStorage throws when the browser blocks storage; treat that like Flagsmith being down.
    storage ??= window.localStorage;
    userId = visitorId(storage);
    await withTimeout(sdk.init({ environmentID: environmentKey, enableEvents: true }), timeoutMs);
    await withTimeout(sdk.identify(userId), timeoutMs);
    plan = pickPlan(sdk.getExperimentFlag(FLAG)?.value); // logs the exposure
    tracked = true;
  } catch (err) {
    console.warn('[planfirst] Flagsmith unavailable, showing control:', err?.message);
  }

  root.querySelector(`.plan[data-plan="${plan}"]`).classList.add('highlight');
  host.dataset.plan = plan;
  if (userId) host.dataset.visitor = userId;

  const status = root.querySelector('.status');
  const buttons = root.querySelectorAll('button.upgrade');
  for (const btn of buttons) {
    btn.disabled = false;
    btn.addEventListener('click', async () => {
      buttons.forEach((b) => (b.disabled = true));
      // One conversion per visitor: the flag is claimed before the event is sent.
      if (tracked && claimConversion(storage)) {
        sdk.trackEvent(EVENT);
        try { await sdk.flushEvents(); } catch { /* queued events retry on pagehide */ }
      }
      status.textContent = `Upgraded to ${btn.dataset.plan[0].toUpperCase() + btn.dataset.plan.slice(1)} ✔`;
    });
  }
  if (tracked) window.addEventListener('pagehide', () => { Promise.resolve().then(() => sdk.flushEvents()).catch(() => {}); });

  return { plan, tracked, userId };
}
