import feed from '../site/prices.json' with { type: 'json' };
import { reviseOptions, regions } from './apartment.js';
import { usd } from './living-refresh.js';
import { listings, windowOffers, extras } from './price-listings.js';
import { dateLabel, pointUrl, sourceNames, getPriceHistory, basketHistory, summarize } from './price-data.js';
import { renderPriceHistoryChart, sparklineSvg } from './price-history.js';

const $ = id => document.getElementById(id);
const layouts = reviseOptions(window.roomData.options).filter(option => option.shopping.length);
for (const layout of layouts) {
  $('layout').add(new Option(regions[layout.room].label + ' · ' + layout.name, layout.key));
}
for (const store of [...new Set(Object.values(listings).map(item => item.store))].sort()) {
  $('store').add(new Option(store, store));
}

const url = new URL(location.href);
$('layout').value = url.searchParams.get('layout') || '';
$('store').value = url.searchParams.get('store') || '';
let selected = url.searchParams.get('item') || ($('layout').value ? null : 'ivarCabinet');
let days = 0;
let book = feed;
let current;
const clean = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');

function node(tag, text, css) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (css) el.className = css;
  return el;
}

function draw() {
  const cutoff = Date.now() - days * 86400000;
  const history = current.history;
  const points = days ? history.points.filter(p => Date.parse(p.date) >= cutoff) : history.points;
  const chart = $('chart');
  if (days && !points.length) chart.textContent = 'No prices recorded in this period. Try All time.';
  else renderPriceHistoryChart(chart, summarize(history.id, points, history.url, history.ok),
    { large: chart.clientWidth >= 440 });
  for (const b of $('ranges').children) b.setAttribute('aria-pressed', +b.dataset.days === days);
  $('records').querySelector('summary').textContent = points.length + ' observations and sources';
  $('records').querySelector('tbody').replaceChildren(...points.slice().reverse().map(p => {
    const tr = document.createElement('tr');
    const source = node('td', '');
    const link = node(history.url ? 'a' : 'span', sourceNames[p.source]);
    if (history.url) { link.href = pointUrl(history, p); link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    source.append(link);
    tr.append(node('td', dateLabel(p.date)), node('td', usd(p.cents) + (p.member ? ' · Family ' + usd(p.member) : '')), source);
    return tr;
  }));
}

function select(entry) {
  current = entry;
  selected = entry.id;
  for (const key of ['layout', 'store', 'item']) {
    const value = key === 'item' ? selected : $(key).value;
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(null, '', url);
  for (const row of $('items').children) row.setAttribute('aria-pressed', row.dataset.id === selected);
  const { name, store, shower, history: h, layout } = entry;
  $('title').textContent = name;
  $('retailer').textContent = store + (entry.id === 'hansgrohe' ? ' · List price' : '');
  $('latest').textContent = h.latest ? usd(h.currentCents) : '—';
  $('date').textContent = h.latest ? (h.ok ? '' : 'Last recorded · ') + dateLabel(h.latest.date)
    + (h.latest.source === 'indexed' ? ' · Cached' : '') : 'No complete observation yet';
  $('open').textContent = shower ? 'Compare features ↗' : 'Planner ↗';
  const roomLayout = layout || layouts.find(item => item.shopping.some(line => line.id === selected));
  const section = extras[entry.id] ? (entry.id === 'closetDouble' ? 'hanging' : 'decor')
    : windowOffers[entry.id] && !['dunflaeta','sleepout'].includes(entry.id) ? 'window' : null;
  const target = shower ? '#room=bath&tab=shower&item=' + entry.id
    : section ? '#room=bedroom&tab=buy&section=' + section
    : windowOffers[entry.id] ? '#layout=bedroom-twin-dark-oak&tab=renders'
    : roomLayout ? '#layout=' + roomLayout.key : '';
  $('open').href = 'index.html' + target;
  const links = $('links');
  links.replaceChildren();
  if (h.url) {
    const link = node('a', 'View at ' + store + ' ↗', 'shop');
    link.href = h.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    links.append(link);
    if (store === 'Amazon') {
      const tracker = node('a', 'Keepa history ↗');
      tracker.href = 'https://keepa.com/#!product/1-' + h.url.split('/').at(-1);
      tracker.target = '_blank';
      tracker.rel = 'noopener noreferrer';
      links.append(tracker);
    }
  } else {
    links.textContent = layout.shopping.map(line => (line.quantity || 1) + ' × ' + line.label).join(' · ');
  }
  draw();
}

function render(scroll = false) {
  const mode = $('layout').value;
  const layout = layouts.find(item => item.key === mode);
  const query = clean($('query').value);
  const store = $('store').value;
  const entries = Object.entries(listings).filter(([id, item]) =>
    (!store || item.store === store) && (mode !== 'shower' || item.shower) && (mode !== 'home' || !item.shower)
    && (!layout || layout.shopping.some(line => line.id === id))
    && clean([item.name, item.store, item.sku, item.url].join(' ')).includes(query))
    .map(([id, item]) => ({ ...item, id, layout, history: getPriceHistory(id, item.url, book) || summarize(id, [], item.url, false) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  $('count').textContent = entries.length + (entries.length === 1 ? ' listing' : ' listings');
  if (layout && !query && !store) {
    const history = basketHistory(layout.shopping, book);
    if (history) entries.unshift({ id: 'basket', name: layout.name, store: 'Layout total', history, layout });
  }
  $('detail').hidden = !entries.length;
  $('empty').hidden = Boolean(entries.length);
  $('items').replaceChildren(...entries.map(entry => {
    const { id, name, store, history: h } = entry;
    const row = node('button', '', 'listing');
    row.dataset.id = id;
    const copy = node('span', '');
    copy.append(node('b', name), node('small', store + (h.ok ? '' : ' · Saved')));
    const spark = node('span', '');
    spark.innerHTML = sparklineSvg(h, { width: 65, height: 23 });
    row.append(copy, spark, node('strong', h.latest ? usd(h.currentCents) : '—'));
    row.onclick = () => {
      select(entry);
      if (matchMedia('(max-width: 800px)').matches) {
        $('detail').focus({ preventScroll: true });
        $('detail').scrollIntoView({ block: 'start' });
      }
    };
    return row;
  }));
  if (entries.length) {
    select(entries.find(item => item.id === selected) || entries[0]);
    if (scroll) {
      const row = $('items').querySelector('[aria-pressed=true]');
      $('items').scrollTop = row.offsetTop - $('items').clientHeight / 3;
    }
  } else current = null;
  const count = Object.values(book.offers).filter(o => o.ok).length;
  $('updated').textContent = 'Daily checks · ' + new Date(book.checkedAt).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }) + ' · ' + count + ' of ' + Object.keys(listings).length + ' matched directly';
}

$('layout').onchange = () => { selected = null; $('query').value = ''; $('store').value = ''; render(true); };
$('store').onchange = () => render(true);
$('query').oninput = () => render(true);
$('reset').onclick = () => { $('layout').value = ''; $('layout').onchange(); };
for (const b of $('ranges').children) b.onclick = () => { days = +b.dataset.days; draw(); };
matchMedia('(min-width: 540px)').addEventListener('change', () => { if (current) draw(); });
render(true);

// Keep an open price board current across a new Pages deployment.
async function refresh() {
  if (document.hidden) return;
  try {
    const response = await fetch('prices.json', { cache: 'no-cache' });
    if (!response.ok) return;
    const next = await response.json();
    if (next.checkedAt > book.checkedAt && next.offers) {
      book = next;
      render();
    }
  } catch { /* Keep the dated, bundled copy offline. */ }
}
document.addEventListener('visibilitychange', refresh);
setInterval(refresh, 15 * 60 * 1000);
refresh();
