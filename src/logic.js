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
