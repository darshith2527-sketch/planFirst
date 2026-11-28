import flagsmith from '@flagsmith/flagsmith';
import { mountPricing } from './widget.js';

// Which Flagsmith key to use:
// - the snippet's data-flagsmith-key, when it holds a real key (an owner's own site);
// - no key (Starter, nothing recorded) when the attribute is empty or still the placeholder;
// - the built-in key only on PlanFirst's own pages, so other sites never feed PlanFirst's experiment.
const PLACEHOLDER = 'THEIR_KEY';
const tag = [...document.scripts].find((s) => s.src === import.meta.url)
  ?? document.querySelector('script[data-flagsmith-key]');
const attr = tag?.getAttribute('data-flagsmith-key');

let environmentKey = null;
if (attr != null) {
  const key = attr.trim();
  if (key && key !== PLACEHOLDER) environmentKey = key;
  else console.warn('[planfirst] Set data-flagsmith-key to your Flagsmith client key. Showing Starter, recording nothing.');
} else if (new URL(import.meta.url).origin === location.origin) {
  environmentKey = __FLAGSMITH_KEY__;
} else {
  console.warn('[planfirst] Missing data-flagsmith-key on the script tag. Showing Starter, recording nothing.');
}

const { plan, tracked, userId } = await mountPricing(document.getElementById('pricing'), {
  sdk: flagsmith,
  environmentKey,
});

const who = document.getElementById('who');
if (who) who.textContent = `${userId ?? 'no visitor ID (storage blocked)'} · highlighted: ${plan}${tracked ? '' : ' (fallback)'}`;
