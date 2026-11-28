// Bundle entry. __FLAGSMITH_KEY__ is replaced by build.js.
import flagsmith from '@flagsmith/flagsmith';
import { mountPricing } from './widget.js';

const { plan, tracked, userId } = await mountPricing(document.getElementById('pricing'), {
  sdk: flagsmith,
  environmentKey: __FLAGSMITH_KEY__,
});
document.getElementById('who').textContent = `${userId ?? 'no visitor ID (storage blocked)'} · highlighted: ${plan}${tracked ? '' : ' (fallback)'}`;
