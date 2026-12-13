import test from 'node:test';
import assert from 'node:assert/strict';
import feed from '../site/prices.json' with { type: 'json' };
import { listings } from '../src/price-listings.js';
import { getPriceHistory, sparklineSvg, renderPriceHistoryChart } from '../src/price-history.js';
import { basketHistory, summarize, pointUrl, sourceNames } from '../src/price-data.js';
import { readPrice, recordCheck } from '../scripts/price-reader.mjs';
import { estimateLayout } from '../src/walk-estimates.js';

const day = '2026-12-13';
const url = listings.chairs.url;
const offer = { '@type': 'Offer', price: '35', priceCurrency: 'USD' };
const page = (offers, sku = '105.343.18') => '<script type="application/ld+json">' +
  JSON.stringify({ '@type': 'Product', sku, offers }) + '</script>';

test('all store variants have a dated record or a disclosed gap, never generated months', () => {
  assert.deepEqual(Object.keys(feed.offers).sort(), Object.keys(listings).sort());
  assert.equal(Object.values(listings).filter(item => item.shower).length, 14);
  assert.notEqual(listings.attune.url, listings['attune-amazon'].url);
  for (const [id, item] of Object.entries(listings)) {
    const h = getPriceHistory(id, item.url);
    assert.ok(h, id);
    if (h.ok) assert.equal(h.latest.date, feed.checkedAt.slice(0,10));
    let previous = '';
    for (const p of h.points) {
      assert.equal(new Date(p.date).toISOString().slice(0,10), p.date);
      assert.ok(p.date > previous && p.date <= feed.checkedAt.slice(0,10));
      assert.ok(Number.isSafeInteger(p.cents) && p.cents > 0);
      assert.ok(sourceNames[p.source]);
      if (p.member) assert.ok(p.member < p.cents && p.through >= p.date);
      assert.equal(new URL(pointUrl(h, p)).protocol, 'https:');
      if (p.source === 'archive') assert.equal(p.ref.slice(0,8), p.date.replaceAll('-', ''));
      previous = p.date;
    }
    assert.doesNotMatch(sparklineSvg(h), /NaN|undefined|Infinity/);
  }
  assert.equal(getPriceHistory('toString'), null);
  assert.equal(getPriceHistory('chairs', listings.bins.url), null);
});

test('ignore incorrect products, redirects, ambiguous ranges, expired and non-US offers', () => {
  for (const document of [page(offer,'999.000.00'), page([offer, offer]), page({...offer, price:0}),
    page({...offer, priceCurrency:'CAD'}), page({...offer, availability:'https://schema.org/OutOfStock'}),
    page({...offer, priceValidUntil:'2026-10-03'}), 'Please verify $35']) {
    assert.equal(readPrice(url, url, document, day), null);
  }
  assert.equal(readPrice(url, listings.drona.url, page(offer), day), null);
  const family = {price:28, priceCurrency:'USD', validForMemberTier:{name:'IKEA Family'},
    validFrom:'2026-12-01Z', validThrough:'2026-12-21Z'};
  const html = page({...offer, priceSpecification:family});
  assert.deepEqual(readPrice(url, url, html, day), {cents:3500, member:2800, through:'2026-12-21'});
  assert.deepEqual(readPrice(url, url, html, '2026-12-22'), {cents:3500});
  assert.deepEqual(readPrice(url,url,page({'@type':'AggregateOffer',offers:[offer]}),day),{cents:3500});
});

test('main Amazon offer must refer to the requested ASIN', () => {
  const html = '<div id="corePriceDisplay_desktop_feature_div" data-csa-c-asin="B09WT5NVH6"><span id="apex-pricetopay-accessibility-label"> $19.95 with 20 percent savings </span></div>';
  const item = listings['attune-amazon'];
  assert.deepEqual(readPrice(item.url, item.url, html, day), {cents:1995});
  assert.equal(readPrice(listings.forte.url, listings.forte.url, html, day), null);
});

test('one daily price per variant, preserve history on a failed check, reset on SKU change', () => {
  const initial = recordCheck(null, url, day, { cents: 1699 });
  const updated = recordCheck(initial, url, day, { cents: 1599 });
  assert.equal(updated.points.length, 1);
  assert.equal(updated.points[0].cents, 1599);
  const failed = recordCheck(updated, url, '2026-12-14', null);
  assert.equal(failed.ok, false);
  assert.deepEqual(failed.points, updated.points);
  assert.deepEqual(recordCheck(initial, listings.bins.url, day, null).points, []);
  assert.equal(recordCheck(failed, url, '2026-12-15', {cents:1599}).points.length, 2);
});

test('layout totals preserve units and repeated lines and skip dates with missing prices', () => {
  const lines = [{id:'chairs', quantity:2}, {id:'bins'}, {id:'bins'}];
  const book = { offers: {
    chairs:recordCheck(null, url, day, { cents: 3500, member:2800 }),
    bins:recordCheck(recordCheck(null, listings.bins.url, '2026-12-10', {cents:500}),listings.bins.url,day,{cents:600}),
  }};
  const basket = basketHistory(lines, book);
  assert.deepEqual(basket.points, [{date:day, cents:8200, source:'total'}]);
  assert.equal(estimateLayout({ shopping:lines }, (id, link) => getPriceHistory(id, link, book)).cents, 8200);
  assert.equal(basketHistory([]), null);
});

test('a single observation is a dot, dates use elapsed time, and charts are keyboard accessible', () => {
  const make = tag => ({
    tag, children:[], dataset:{}, attrs:{}, listeners:{},
    append(...items){ this.children.push(...items); },
    replaceChildren(){ this.children=[]; },
    setAttribute(key,value){ this.attrs[key]=String(value); },
    addEventListener(type,fn){ this.listeners[type]=fn; },
  });
  const original = globalThis.document;
  globalThis.document = { createElement:make, createElementNS:(_,tag)=>make(tag) };
  try {
    const container = make('div');
    const points = [1,2,11].map((d,i)=>({date:'2026-11-'+String(d).padStart(2,'0'), cents:[1500,1600,1200][i],source:'listing'}));
    const history = summarize('chairs',points,url,true);
    assert.equal(history.avgCents,1433);
    const one = summarize('chairs',points.slice(0,1),url,true);
    assert.doesNotMatch(sparklineSvg(one), /polyline/);
    renderPriceHistoryChart(container,one);
    assert.ok(!container.children[1].children.some(c=>c.tag==='path'));
    renderPriceHistoryChart(container,history);
    const svg=container.children[1];
    assert.equal(svg.attrs.role,'slider');
    const dots=svg.children.filter(c=>c.attrs.class==='price-chart-dot');
    assert.ok(Math.abs((dots[1].attrs.cx-dots[0].attrs.cx)/(dots[2].attrs.cx-dots[0].attrs.cx)-.1)<1e-6);
    assert.match(svg.attrs['aria-valuetext'],/Nov 11.*12.00/);
    svg.listeners.keydown({key:'ArrowLeft',preventDefault(){},stopPropagation(){}});
    assert.match(svg.attrs['aria-valuetext'],/Nov 2.*16.00/);
    renderPriceHistoryChart(container,summarize('chairs',[],url,false));
    assert.equal(container.children.length,1);
  } finally { globalThis.document = original; }
});

test('motorized shade and blind controls use only the selected size and pack', () => {
  for (const id of ['allesin','blindTilt','sleepout']) {
    const { url } = listings[id];
    const other = { ...offer, url: url.replace(/\d+$/, '1234'), price: '1.00' };
    const one = { ...offer, url, price: '69.99' };
    const html = offers => '<script type="application/ld+json">' + JSON.stringify({ '@type':'ProductGroup',
      hasVariant:[{'@type':'Product',offers}] }) + '</script>';
    assert.equal(readPrice(url, url, html([other, one]), day).cents, 6999);
    assert.equal(readPrice(url, url, html([other]), day), null);
    assert.equal(readPrice(url, other.url, html([one]), day), null);
  }
});
