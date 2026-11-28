// Owner tools: check a flag with the client key, and compare two versions' numbers.
// The key stays in this tab: it is sent only to Flagsmith, never stored.
import { NAME_RE } from './logic.js';
import { compare, MIN_VISITORS, MIN_CONVERSIONS } from './stats.js';

const $ = (id) => document.getElementById(id);
const API = 'https://edge.api.flagsmith.com/api/v1/flags/';

function say(ok, text) {
  const el = document.createElement('li');
  el.textContent = `${ok === true ? '✅' : ok === false ? '❌' : '⚠️'} ${text}`;
  $('checks').append(el);
}

async function runCheck() {
  $('checks').replaceChildren();
  const key = $('key').value.trim();
  const flag = $('cflag').value.trim();
  const variants = $('cvariants').value.split(',').map((v) => v.trim()).filter(Boolean);
  if (!key) return say(false, 'Paste your client-side key first.');
  if (key.startsWith('ser.')) return say(false, 'That is a server key. Don’t put it in a web page; rotate it if it was ever public. Use the client-side key.');
  if (!NAME_RE.test(flag)) return say(false, 'Flag name: letters, numbers, - or _ only.');

  $('run').disabled = true;
  try {
    const res = await fetch(API, { headers: { 'X-Environment-Key': key }, signal: AbortSignal.timeout(5000) });
    if (res.status === 401 || res.status === 403) return say(false, 'Flagsmith rejected the key. Check you copied the client-side key for the right environment.');
    if (!res.ok) return say(false, `Flagsmith answered ${res.status}. Try again in a minute.`);
    say(true, 'Key works.');
    const found = (await res.json()).find((f) => f.feature?.name === flag);
    if (!found) return say(false, `No flag called “${flag}” in this environment. Names are case-sensitive.`);
    say(true, `Flag “${flag}” exists.`);
    say(found.enabled ? true : null, found.enabled ? 'It is on.' : 'It is off. PlanFirst still reads its value, but check it is meant to be off.');
    const v = found.feature_state_value;
    if (variants.includes(v)) say(true, `Default value “${v}” is one of your versions.`);
    else say(false, `Default value is “${v ?? 'empty'}”, not one of ${variants.join(', ')}. Visitors would see “${variants[0]}”.`);
    say(null, 'The 50/50 split and the experiment can only be seen in Flagsmith itself: check the experiment is running.');
  } catch {
    say(false, 'Couldn’t reach Flagsmith (offline, blocked, or timed out).');
  } finally {
    $('run').disabled = false;
  }
}

const pct = (x) => `${(x * 100).toFixed(1)}%`;
function renderStats() {
  const n = (id) => Number($(id).value);
  const a = $('aname').value || 'A';
  const b = $('bname').value || 'B';
  const r = compare({ aVisitors: n('av'), aConversions: n('ac'), bVisitors: n('bv'), bConversions: n('bc') });
  const text = {
    invalid: 'Enter whole numbers, with conversions no bigger than visitors.',
    'too-early': `Too early to call. Wait for ${MIN_VISITORS}+ visitors and ${MIN_CONVERSIONS}+ conversions per version.`,
    'a-ahead': `${a} is ahead.`,
    'b-ahead': `${b} is ahead.`,
    'no-clear-winner': 'No clear winner yet. The gap could be chance.',
  }[r.verdict];
  $('verdict').textContent = text;
  $('detail').textContent = r.verdict === 'invalid' ? '' :
    `${a} ${pct(r.pa)} · ${b} ${pct(r.pb)} · difference ${pct(r.diff)} (95% range ${pct(r.ci[0])} to ${pct(r.ci[1])})` +
    (Number.isFinite(r.lift) ? ` · lift ${pct(r.lift)}` : '') + ` · p = ${r.pValue.toFixed(3)}`;
}

$('run').addEventListener('click', runCheck);
for (const id of ['aname', 'bname', 'av', 'ac', 'bv', 'bc']) $(id).addEventListener('input', renderStats);
renderStats();
