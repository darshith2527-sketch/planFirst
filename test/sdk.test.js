import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlanFirst } from '../src/sdk.js';
import { pickVariant, claimOnce } from '../src/logic.js';
import { compare } from '../src/stats.js';

const memStorage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const fakeSdk = (value, { hang = false, fail = false } = {}) => ({
  events: [],
  init: () => (hang ? new Promise(() => {}) : fail ? Promise.reject(new Error('down')) : Promise.resolve()),
  identify: () => Promise.resolve(),
  getExperimentFlag: () => ({ value }),
  trackEvent(e) { this.events.push(e); },
  flushEvents: () => Promise.resolve(),
});

test('pickVariant keeps known values and falls back otherwise', () => {
  assert.equal(pickVariant('b', ['a', 'b'], 'a'), 'b');
  assert.equal(pickVariant('zzz', ['a', 'b'], 'a'), 'a');
  assert.equal(pickVariant(undefined, ['a', 'b'], 'a'), 'a');
  assert.equal(pickVariant('free', undefined, 'x'), 'free');
});

test('claimOnce is true only the first time', () => {
  const s = memStorage();
  assert.equal(claimOnce(s, 'k'), true);
  assert.equal(claimOnce(s, 'k'), false);
});

test('SDK returns the flag value and tracks each event once', async () => {
  const sdk = fakeSdk('b');
  const pf = createPlanFirst({ sdk, storage: memStorage(), doc: null });
  assert.equal(await pf.init({ key: 'k' }), true);
  assert.equal(pf.variant('hero', { variants: ['a', 'b'] }), 'b');
  assert.equal(await pf.track('signup'), true);
  assert.equal(await pf.track('signup'), false);
  assert.deepEqual(sdk.events, ['signup']);
});

for (const [name, opts] of [['times out', { hang: true }], ['fails', { fail: true }]]) {
  test(`SDK shows the fallback and records nothing when Flagsmith ${name}`, async () => {
    const sdk = fakeSdk('b', opts);
    const pf = createPlanFirst({ sdk, storage: memStorage(), doc: null });
    assert.equal(await pf.init({ key: 'k', timeoutMs: 20 }), false);
    assert.equal(pf.variant('hero', { variants: ['a', 'b'] }), 'a');
    assert.equal(await pf.track('signup'), false);
    assert.deepEqual(sdk.events, []);
  });
}

test('compare: invalid, too early, winner, no clear winner', () => {
  assert.equal(compare({ aVisitors: 0, aConversions: 0, bVisitors: 10, bConversions: 1 }).verdict, 'invalid');
  assert.equal(compare({ aVisitors: 10, aConversions: 11, bVisitors: 10, bConversions: 1 }).verdict, 'invalid');
  assert.equal(compare({ aVisitors: 50, aConversions: 5, bVisitors: 50, bConversions: 9 }).verdict, 'too-early');
  const win = compare({ aVisitors: 1000, aConversions: 50, bVisitors: 1000, bConversions: 90 });
  assert.equal(win.verdict, 'b-ahead');
  assert.ok(win.pValue < 0.05 && win.ci[0] > 0);
  assert.equal(compare({ aVisitors: 1000, aConversions: 50, bVisitors: 1000, bConversions: 55 }).verdict, 'no-clear-winner');
});
