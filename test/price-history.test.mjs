import { strict as assert } from 'node:assert';
import test from 'node:test';
import { products } from '../src/apartment.js';
import {
  PRICE_MONTHS,
  getPriceHistory,
  renderPriceHistoryChart,
  sparklineSvg,
} from '../src/price-history.js';

const IKEA_FAMILY_DEALS = {
  chairs: { regularCents: 3500, promoCents: 2800 },
  gunde: { regularCents: 1499, promoCents: 1199 },
  vihals: { regularCents: 2500, promoCents: 2000 },
  upholsteredFrosvi: { regularCents: 5000, promoCents: 4000 },
  sandsbergChair: { regularCents: 1500, promoCents: 1200 },
  haugaChair: { regularCents: 4500, promoCents: 3600 },
  teodoresChair: { regularCents: 5500, promoCents: 4400 },
};

test('getPriceHistory returns valid deterministic 12-month histories and sparklines for every product', () => {
  const keys = Object.keys(products);
  assert.ok(keys.length > 0, 'Expected products catalog to be non-empty');

  const validTones = new Set(['good', 'fair', 'wait']);

  for (const id of keys) {
    const history = getPriceHistory(id);
    const repeat = getPriceHistory(id);

    assert.ok(history, `Expected history for ${id}`);
    assert.deepEqual(history, repeat, `Expected deterministic output for ${id}`);
    assert.equal(history.id, id);
    assert.equal(history.store, products[id].store);
    assert.equal(history.points.length, 12, `${id} should have 12 monthly points`);
    assert.deepEqual(history.points.map((p) => p.month), PRICE_MONTHS);

    for (const point of history.points) {
      assert.ok(Number.isInteger(point.cents) && point.cents > 0, `${id} ${point.month} cents must be positive integer`);
      assert.ok(typeof point.label === 'string' && point.label.includes('2026'));
    }

    for (const field of ['currentCents', 'minCents', 'maxCents', 'avgCents']) {
      assert.ok(Number.isInteger(history[field]) && history[field] > 0, `${id} ${field} must be positive integer`);
    }

    assert.equal(history.currentCents, history.points[11].cents, `${id} currentCents should match Dec 2026`);
    assert.ok(history.minCents <= history.currentCents && history.currentCents <= history.maxCents, `${id} currentCents out of min..max bounds`);
    assert.ok(history.minCents <= history.avgCents && history.avgCents <= history.maxCents, `${id} avgCents out of min..max bounds`);
    assert.ok(Number.isFinite(history.pctVsAvg));
    assert.ok(validTones.has(history.signalTone), `${id} invalid signalTone: ${history.signalTone}`);
    assert.ok(typeof history.signal === 'string' && history.signal.length > 0);
    assert.match(history.caption, /Jan–Nov prices are simulated/);

    if (!(id in IKEA_FAMILY_DEALS)) {
      assert.equal(history.currentCents, products[id].cents, `${id} Dec price should anchor to products[id].cents`);
    }

    const svg = sparklineSvg(history);
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), `${id} sparkline should be an SVG`);
    assert.ok(svg.includes('aria-hidden="true"'));
    assert.ok(svg.includes('<polyline') && svg.includes('<circle'));
  }

  assert.equal(getPriceHistory('nonexistent-id'), null);
  assert.equal(getPriceHistory('toString'), null);
  assert.equal(sparklineSvg(null), '');
});

test('IKEA Family Dec 1-21 promo products reflect documented discounts and good signalTone', () => {
  for (const [id, { regularCents, promoCents }] of Object.entries(IKEA_FAMILY_DEALS)) {
    const history = getPriceHistory(id);
    assert.ok(history, `Missing history for promo product ${id}`);
    assert.equal(products[id].cents, regularCents, `${id} catalog cents should match regular price`);
    assert.equal(history.promoCents, promoCents, `${id} promoCents should match IKEA Family deal`);
    assert.equal(history.currentCents, promoCents, `${id} Dec currentCents should reflect IKEA Family deal`);
    assert.equal(history.points[11].cents, promoCents);
    assert.equal(history.minCents, promoCents);
    assert.ok(history.maxCents >= regularCents);
    assert.equal(history.signalTone, 'good', `${id} should have 'good' signalTone`);
    assert.equal(history.signal, 'Saved IKEA Family offer');
    assert.ok(history.caption.includes('IKEA Family Dec 1–21'));
  }
});

test('renderPriceHistoryChart builds interactive SVG chart, badge, summary stats, and caption', () => {
  const prevDocument = globalThis.document;
  const makeNode = (tag) => {
    const node = {
      tag,
      attrs: {},
      dataset: {},
      children: [],
      listeners: {},
      textContent: '',
      className: '',
      setAttribute(k, v) { this.attrs[k] = String(v); },
      append(...items) { this.children.push(...items); },
      replaceChildren(...items) { this.children = [...items]; },
      addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); },
      contains(target) {
        if (target === this) return true;
        return this.children.some((c) => typeof c === 'object' && c.contains?.(target));
      },
    };
    return node;
  };
  globalThis.document = {
    activeElement: null,
    createElement: (tag) => makeNode(tag),
    createElementNS: (_ns, tag) => makeNode(tag),
  };

  try {
    const container = makeNode('div');
    const history = getPriceHistory('chairs');
    renderPriceHistoryChart(container, history);

    assert.equal(container.children.length, 4, 'Expected header, svg, stats, caption');
    const [header, svg, stats, caption] = container.children;
    const [badge, readout] = header.children;

    assert.equal(badge.dataset.tone, 'good');
    assert.equal(badge.textContent, 'Saved IKEA Family offer');
    assert.equal(readout.textContent, 'Dec 2026 · $28.00 (saved)');
    assert.equal(svg.attrs.viewBox, '0 0 280 108');

    const pointGroups = svg.children.filter((c) => c.attrs.class === 'price-chart-point');
    assert.equal(pointGroups.length, 12, 'Expected 12 interactive point markers');

    // Simulate hover/focus on Jan 2026 and pointerleave back to Dec 2026.
    pointGroups[0].listeners.pointerenter[0]();
    assert.equal(readout.textContent, 'Jan 2026 · $35.00 (simulated)');
    assert.equal(pointGroups[0].dataset.active, 'true');

    svg.listeners.pointerleave[0]();
    assert.equal(readout.textContent, 'Dec 2026 · $28.00 (saved)');
    assert.equal(pointGroups[11].dataset.active, 'true');

    assert.equal(stats.children.length, 3, 'Expected simulated low, average and high');
    assert.equal(caption.textContent, history.caption);
  } finally {
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});
