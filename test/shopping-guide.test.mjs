import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { reviseOptions } from '../src/apartment.js';
import { listings } from '../src/price-listings.js';
import photos from '../src/product-photos.json' with { type:'json' };
import { heads } from '../src/shower-model.js';
import { guide, basket, defaults, features, presets, historyFor, showerIds } from '../src/shopping-guide.js';

const window = {};
runInNewContext(await readFile(new URL('../site/assets/layouts.js', import.meta.url), 'utf8'), { window });
const plans = reviseOptions(window.roomData.options);

test('each showerhead has photos, linked offers and feature rows independent of the animation', () => {
  assert.deepEqual(new Set(Object.keys(features)), new Set(heads.slice(1).map(h=>h.id)));
  for (const id of showerIds) {
    const head = listings[id].shower;
    assert.ok(photos[head]?.every(url => url.startsWith('https://')));
    assert.equal(new Set(photos[head]).size, photos[head].length);
    assert.ok(photos[head].length >= (head === 'hansgrohe' ? 1 : 2));
    assert.equal(features[head].length,4);
    assert.ok(features[head].every(s => s.length > 4));
    assert.equal(historyFor(id).url, listings[id].url);
  }
  for (const trio of Object.values(presets)) {
    assert.equal(new Set(trio).size,3);
    assert.ok(trio.every(id => showerIds.includes(id)));
  }
});

test('shortlist tracks exact variants, quantities and valid layouts across all choices', () => {
  const groups = guide(plans,defaults);
  for (const group of groups) {
    assert.ok(group.choices.some(c => c.id === defaults[group.id]));
    for (const choice of group.choices) {
      if (choice.layout) assert.ok(plans.some(p => p.key === choice.layout));
      for (const line of choice.lines) assert.ok(historyFor(line.id));
    }
  }
  const estimate = basket(groups, defaults);
  assert.deepEqual(estimate.lines.map(l=>l.id), ['bins','grejig','hand']);
  const selection = {...defaults, storage:'suite', bins:'all', shoes:'boxes', hanging:'mulig', shower:'attune-amazon'};
  const plan = basket(guide(plans,selection),selection);
  assert.equal(plan.combined,'living-entry-boxes-rail');
  assert.ok(plans.some(p => p.key === plan.combined));
  assert.deepEqual(plan.lines.map(l => [l.id,l.quantity]), [['storklinta3Dark',1],['storklintaDark',1],['bins',2],['mulig',1],['dropFront',2],['attune-amazon',1]]);
  assert.equal(plan.total, plan.lines.reduce((sum,l) => sum + historyFor(l.id).currentCents * l.quantity,0));
  for (const [storage,qty] of [['keep',3], ['wide',3], ['tall',2], ['suite',2]]) {
    selection.storage = storage;
    const b = basket(guide(plans,selection),selection);
    assert.equal(b.lines.find(l => l.id === 'bins').quantity,qty);
  }
});
