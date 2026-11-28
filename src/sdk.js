// PlanFirst SDK core: A/B test anything with a Flagsmith multivariate flag.
//   const pf = createPlanFirst({ sdk: flagsmith, storage: localStorage });
//   await pf.init({ key });
//   const v = pf.variant('hero_text', { variants: ['a', 'b'], fallback: 'a' });
//   pf.track('signup_click');
// Same safety rules as the pricing widget: if Flagsmith (or storage) fails within the timeout,
// variant() returns the fallback and track() records nothing, so a bad day never skews results.
import { visitorId, pickVariant, claimOnce } from './logic.js';

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

export function createPlanFirst({ sdk, storage, doc = globalThis.document }) {
  let ready = false;
  let userId = null;
  const exposed = new Map(); // flag -> variant seen by this visitor

  async function init({ key, timeoutMs = 3000 } = {}) {
    if (!key) return false;
    try {
      userId = visitorId(storage);
      await withTimeout((async () => {
        await sdk.init({ environmentID: key, enableEvents: true });
        await sdk.identify(userId);
      })(), timeoutMs);
      ready = true;
    } catch {
      ready = false;
    }
    if (ready && typeof addEventListener === 'function') {
      addEventListener('pagehide', () => { sdk.flushEvents?.().catch?.(() => {}); });
    }
    return ready;
  }

  /** The variant for this visitor. Logs the exposure in Flagsmith (once per flag per page). */
  function variant(flag, { variants, fallback } = {}) {
    const fb = fallback ?? (Array.isArray(variants) ? variants[0] : null);
    if (!ready) return fb;
    if (exposed.has(flag)) return exposed.get(flag);
    let value = fb;
    try { value = pickVariant(sdk.getExperimentFlag(flag)?.value, variants, fb); } catch { value = fb; }
    exposed.set(flag, value);
    return value;
  }

  /** Records a conversion. Counted once per visitor per event unless { once: false }. */
  async function track(event, { once = true } = {}) {
    if (!ready || !event) return false;
    try {
      if (once && !claimOnce(storage, `planfirst_done_${event}`)) return false;
      sdk.trackEvent(event);
      await sdk.flushEvents?.();
      return true;
    } catch {
      return false;
    }
  }

  /** Shows only elements tagged for the visitor's variant: <div data-pf-flag="f" data-pf-variant="b" hidden>. */
  function apply(flag, options) {
    const value = variant(flag, options);
    if (!doc) return value;
    for (const el of doc.querySelectorAll(`[data-pf-flag="${CSS.escape(flag)}"]`)) {
      el.hidden = el.dataset.pfVariant !== value;
    }
    return value;
  }

  /** Wires clicks on <button data-pf-track="event"> to track(). */
  function bindTracking(root = doc) {
    if (!root) return;
    root.addEventListener('click', (e) => {
      const el = e.target.closest?.('[data-pf-track]');
      if (el) track(el.dataset.pfTrack);
    });
  }

  return { init, variant, track, apply, bindTracking, get ready() { return ready; }, get userId() { return userId; } };
}
