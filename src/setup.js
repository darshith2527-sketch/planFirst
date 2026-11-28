// Setup wizard: turns a flag name, versions and a goal event into Flagsmith steps and a snippet.
// Everything is built with textContent, so nothing typed here can inject markup.
import { NAME_RE } from './logic.js';

const $ = (id) => document.getElementById(id);
const SDK_URL = 'https://darshith2527-sketch.github.io/planFirst/planfirst-sdk.js';

function li(parts) {
  const el = document.createElement('li');
  for (const p of parts) {
    if (typeof p === 'string') el.append(p);
    else { const c = document.createElement('code'); c.textContent = p.code; el.append(c); }
  }
  return el;
}

function render() {
  const flag = $('flag').value.trim();
  const variants = $('variants').value.split(',').map((v) => v.trim()).filter(Boolean);
  const event = $('event').value.trim();
  const bad = [];
  if (!NAME_RE.test(flag)) bad.push('flag name');
  if (variants.length < 2 || new Set(variants).size !== variants.length || !variants.every((v) => NAME_RE.test(v))) bad.push('versions (at least two, all different)');
  if (!NAME_RE.test(event)) bad.push('goal event');
  $('error').hidden = bad.length === 0;
  $('error').textContent = bad.length ? `Use letters, numbers, - or _ only (max 64) for: ${bad.join(', ')}.` : '';
  if (bad.length) return;

  const split = Math.floor(100 / variants.length);
  $('steps').replaceChildren(
    li(['Create a feature called ', { code: flag }, '. Make it multivariate with the values ', ...variants.flatMap((v, i) => [i ? ', ' : '', { code: v }]), `, about ${split}% each.`]),
    li(['Create a metric that counts the event ', { code: event }, ', and start an experiment on ', { code: flag }, ' with that metric.']),
    li(['Copy the ', 'client-side', ' key from SDK Keys. Never use a key starting with ', { code: 'ser.' }, ' in a web page.']),
  );

  const blocks = variants.map((v) => `<div data-pf-flag="${flag}" data-pf-variant="${v}" hidden>\n  Version ${v}: your content here\n</div>`).join('\n');
  $('snippet').textContent = `${blocks}\n<button data-pf-track="${event}">Your goal button</button>\n\n<script type="module"\n  src="${SDK_URL}"\n  data-planfirst-key="THEIR_KEY"\n  data-flags="${flag}:${variants.join(',')}"></script>`;
  $('flag2').textContent = flag;
  $('event2').textContent = event;
}

for (const id of ['flag', 'variants', 'event']) $(id).addEventListener('input', render);
render();
