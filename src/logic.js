// Pure logic shared by the widget and the unit tests. No DOM, no SDK.

export const FLAG = 'default_plan';
export const EVENT = 'plan_upgrade_click'; // must match the experiment metric's event name
export const VARIANTS = ['starter', 'pro'];
export const FALLBACK = 'starter'; // control: shown when Flagsmith is unreachable or returns junk
export const USER_KEY = 'planfirst_user_id';
export const CONVERTED_KEY = 'planfirst_converted';

/** Maps a flag value to a plan we can render. Anything unexpected falls back to control. */
export function pickPlan(value) {
  return VARIANTS.includes(value) ? value : FALLBACK;
}

/** Returns the stable visitor id, creating one on first visit. */
export function visitorId(storage, makeId = () => 'user_' + crypto.randomUUID()) {
  let id = storage.getItem(USER_KEY);
  if (!id) {
    id = makeId();
    storage.setItem(USER_KEY, id);
  }
  return id;
}

/**
 * Claims this visitor's single conversion. Returns true the first time only.
 * The metric counts every occurrence, so the flag is set before trackEvent is called.
 */
export function claimConversion(storage) {
  if (storage.getItem(CONVERTED_KEY)) return false;
  storage.setItem(CONVERTED_KEY, '1');
  return true;
}

// ---- Generic helpers for the PlanFirst SDK (any flag, any variants, any event) ----

/** Returns `value` when it is one of `variants` (or any non-empty string when no list is given), else `fallback`. */
export function pickVariant(value, variants, fallback) {
  if (typeof value !== 'string' || value === '') return fallback;
  if (Array.isArray(variants) && variants.length) return variants.includes(value) ? value : fallback;
  return value;
}

/** Claims a one-time action (e.g. one conversion per visitor per event). True the first time only. */
export function claimOnce(storage, key) {
  if (storage.getItem(key)) return false;
  storage.setItem(key, '1');
  return true;
}

/** Flag, variant and event names the setup tools accept: letters, digits, underscore, dash. */
export const NAME_RE = /^[A-Za-z0-9_-]{1,64}$/;
