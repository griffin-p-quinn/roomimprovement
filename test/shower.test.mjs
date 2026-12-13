import test from 'node:test';
import assert from 'node:assert/strict';
import { heads, groups, defaults, point, simulate, ratedUse } from '../src/shower-model.js';

test('the current-head gag and a downward adjustment hit different targets', () => {
  const hits = angle => simulate(heads[0], { ...defaults, angle }).map(ray => ray.hit);
  assert.ok(hits(defaults.angle).includes('face'));
  assert.ok(!hits(50).includes('face'));
  assert.ok(hits(50).includes('jacket'));
});

test('only the two Attune light modes share a preview, every replacement has a product link and category', () => {
  assert.equal(new Set(heads.map(h => h.id)).size, heads.length);
  assert.deepEqual(new Set(Object.values(groups).flat()), new Set(heads.slice(1).map(h=>h.id)));
  const signatures = new Set();
  for (const head of heads.slice(1)) {
    assert.ok(head.sku && head.gpm && head.url.startsWith('https://'));
    const rays = simulate(head, defaults);
    assert.deepEqual(simulate(head, defaults), rays);
    signatures.add(JSON.stringify(rays.map(ray => point(ray, ray.end))));
  }
  const light = id => simulate(heads.find(h => h.id === id), defaults);
  assert.deepEqual(light('attune'), light('hand'));
  assert.equal(signatures.size, heads.length-2);
});

test('shopping filters distinguish fixed heads, handhelds, Amazon and Walmart offers', () => {
  for (const head of heads.slice(1)) {
    assert.equal(Boolean(head.handheld),groups.Handhelds.includes(head.id));
    if (groups.Amazon.includes(head.id)) assert.match(head.asin || head.url,/B[A-Z0-9]{9}$/);
    if (groups['Walmart+'].includes(head.id)) assert.match(head.url,/^https:\/\/www\.walmart\.com\/ip\//);
  }
});

test('volume comparisons use the reported 2.5 GPM rating independent of spray shape', () => {
  assert.deepEqual(ratedUse(heads[0]), {gallons:25,reduction:0});
  assert.deepEqual(ratedUse(heads.find(h=>h.id==='attune')), {gallons:17.5,reduction:30});
  assert.deepEqual(ratedUse(heads.find(h=>h.id==='elegante')), {gallons:18,reduction:28});
});

test('streams terminate and stay within the particle budget at every control extreme', () => {
  for (const head of heads) for (const height of [145,195]) for (const mount of [155,210])
    for (const angle of [15,70]) for (const distance of [20,45]) {
      const rays = simulate(head,{height,mount,angle,distance});
      assert.ok(rays.length * 12 <= 2400);
      for (const ray of rays) {
        assert.ok(['face','hair','jacket','stall'].includes(ray.hit));
        assert.ok(ray.end > 0 && point(ray,ray.end).every(Number.isFinite));
      }
    }
});
