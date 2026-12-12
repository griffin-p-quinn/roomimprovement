import test from 'node:test';
import assert from 'node:assert/strict';
import { heads, defaults, point, simulate } from '../src/shower-model.js';

test('the current-head gag and a downward adjustment hit different targets', () => {
  const hits = angle => simulate(heads[0], { ...defaults, angle }).map(ray => ray.hit);
  assert.ok(hits(defaults.angle).includes('face'));
  assert.ok(!hits(50).includes('face'));
  assert.ok(hits(50).includes('jacket'));
});

test('all three replacements have distinct spray previews and linked product data', () => {
  assert.equal(new Set(heads.map(h => h.id)).size, 4);
  const signatures = new Set();
  for (const head of heads.slice(1)) {
    assert.ok(head.sku && head.gpm && head.url.startsWith('https://'));
    const rays = simulate(head, defaults);
    assert.deepEqual(simulate(head, defaults), rays);
    signatures.add(JSON.stringify(rays.map(ray => point(ray, ray.end))));
  }
  assert.equal(signatures.size, 3);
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
