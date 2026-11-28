import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickPlan, visitorId, claimConversion, FALLBACK, USER_KEY, CONVERTED_KEY } from '../src/logic.js';

const memStorage = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), map: m };
};

test('pickPlan keeps known variants', () => {
  assert.equal(pickPlan('starter'), 'starter');
  assert.equal(pickPlan('pro'), 'pro');
});

test('pickPlan falls back for unknown or missing values', () => {
  for (const v of [undefined, null, '', 'free', 'PRO', 42]) assert.equal(pickPlan(v), FALLBACK);
  assert.equal(FALLBACK, 'starter');
});

test('visitorId creates once, then reuses the stored ID', () => {
  const s = memStorage();
  let calls = 0;
  const make = () => `user_${++calls}`;
  assert.equal(visitorId(s, make), 'user_1');
  assert.equal(visitorId(s, make), 'user_1');
  assert.equal(calls, 1);
  assert.equal(s.map.get(USER_KEY), 'user_1');
});

test('visitorId default IDs look like user_<uuid>', () => {
  assert.match(visitorId(memStorage()), /^user_[0-9a-f-]{36}$/);
});

test('claimConversion is true only the first time per visitor', () => {
  const s = memStorage();
  assert.equal(claimConversion(s), true);
  assert.equal(claimConversion(s), false);
  assert.equal(claimConversion(s), false);
  assert.ok(s.map.has(CONVERTED_KEY));
});
