import { products } from './apartment.js';
import { usd } from './living-refresh.js';

export const PRICE_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const BASE_CAPTION = 'Jan–Nov prices are simulated. December uses the saved catalog price or offer.';

// Documented IKEA Family Dec 1–21, 2026 promotions from product notes.
const IKEA_FAMILY_DEALS = {
  chairs: { regularCents: 3500, promoCents: 2800 },
  gunde: { regularCents: 1499, promoCents: 1199 },
  vihals: { regularCents: 2500, promoCents: 2000 },
  upholsteredFrosvi: { regularCents: 5000, promoCents: 4000 },
  sandsbergChair: { regularCents: 1500, promoCents: 1200 },
  haugaChair: { regularCents: 4500, promoCents: 3600 },
  teodoresChair: { regularCents: 5500, promoCents: 4400 },
};

// Retailer-realistic 12-month relative curves (percent offsets from regular anchor).
const RETAILER_PROFILES = {
  IKEA: [
    // Winter/holiday dip at year-end (current Dec price is at 12-mo low)
    [0.06, 0.08, 0.08, 0.05, 0.08, 0.10, 0.10, 0.06, 0.08, 0.08, 0.04, 0.0],
    // Steady catalog price with spring & back-to-school Family dips
    [0.0, 0.0, -0.08, -0.08, 0.0, 0.0, 0.0, -0.06, -0.06, 0.0, 0.0, 0.0],
    // Modest mid-year catalog step up; summer was lower
    [-0.08, -0.08, -0.08, -0.05, -0.05, -0.08, -0.08, -0.05, 0.0, 0.0, 0.0, 0.0],
    // Brief fall promo followed by regular Q4 pricing
    [0.04, 0.04, 0.0, 0.0, 0.04, 0.04, 0.04, -0.05, -0.05, 0.0, 0.0, 0.0],
  ],
  Walmart: [
    // Rollback dip in Q4 holding into Dec
    [0.10, 0.08, 0.04, 0.10, 0.12, 0.06, 0.04, 0.10, 0.12, 0.08, 0.02, 0.0],
    // Summer Rollback low, normal winter price
    [0.0, -0.04, -0.06, 0.0, 0.02, -0.10, -0.10, -0.04, 0.02, -0.04, -0.06, 0.0],
    // Steady value pricing with mild seasonal wave
    [0.04, 0.02, -0.04, -0.04, 0.02, 0.04, -0.06, -0.02, 0.02, 0.04, -0.02, 0.0],
  ],
  Target: [
    // Target Circle / home storage cycles (Jan, Jul, Nov dips)
    [-0.08, 0.0, 0.04, 0.06, 0.06, 0.02, -0.10, 0.02, 0.04, 0.04, -0.08, 0.0],
  ],
  Wayfair: [
    // Dynamic online pricing with Way Day Apr/Oct and holiday swings
    [0.10, 0.14, 0.06, -0.12, 0.12, 0.16, 0.08, 0.12, 0.10, -0.10, -0.06, 0.0],
  ],
};

function hashId(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function roundRetailCents(rawCents, anchorCents) {
  const safe = Math.max(99, rawCents);
  if (anchorCents < 1000) {
    // Keep authentic cent endings (.49 / .98 / .99) in $0.50 steps for sub-$10 items.
    const step = 50;
    const snapped = anchorCents + Math.round((safe - anchorCents) / step) * step;
    return Math.max(99, Math.round(snapped));
  }
  const ending = anchorCents % 100;
  if (ending === 99 || ending === 98 || ending === 97) {
    const dollars = Math.max(1, Math.round((safe - ending) / 100));
    return dollars * 100 + ending;
  }
  const unit = anchorCents >= 8000 ? 500 : 100;
  return Math.max(100, Math.round(safe / unit) * unit);
}

function buildMonthlyCents(id, item) {
  const deal = IKEA_FAMILY_DEALS[id];
  const hash = hashId(id);

  if (deal) {
    // Anchor Jan–Nov to the regular catalog price, with Dec at the IKEA Family promo price.
    const reg = item.cents || deal.regularCents;
    const springDip = roundRetailCents(reg * 0.9, reg);
    const months = PRICE_MONTHS.map((_, i) => {
      if (i === 11) return deal.promoCents;
      if ((hash % 2 === 0 && (i === 3 || i === 4)) || (hash % 2 === 1 && i === 7)) {
        return Math.max(deal.promoCents + 100, springDip);
      }
      return reg;
    });
    return { months, currentCents: deal.promoCents, regularCents: reg, promoCents: deal.promoCents };
  }

  const decCents = item.cents;
  const profiles = RETAILER_PROFILES[item.store] || RETAILER_PROFILES.IKEA;
  const profile = profiles[hash % profiles.length];
  const jitterPhase = (hash >> 3) % 11;

  const months = PRICE_MONTHS.map((_, i) => {
    if (i === 11) return decCents;
    const baseOffset = profile[i];
    // Subtle per-product deterministic variation so sibling items at the same store stay distinct.
    const micro = ((i + jitterPhase) % 5 === 0 ? 0.02 : (i + jitterPhase) % 7 === 0 ? -0.02 : 0);
    const computed = roundRetailCents(decCents * (1 + baseOffset + micro), decCents);
    return computed;
  });

  return { months, currentCents: decCents, regularCents: decCents, promoCents: null };
}

export function getPriceHistory(id) {
  if (!Object.hasOwn(products, id)) return null;
  const item = products[id];

  const { months, currentCents, regularCents, promoCents } = buildMonthlyCents(id, item);
  const points = PRICE_MONTHS.map((month, i) => ({
    month,
    label: `${month} 2026`,
    cents: Math.max(1, Math.round(months[i])),
  }));

  const centsList = points.map((p) => p.cents);
  const minCents = Math.min(...centsList);
  const maxCents = Math.max(...centsList);
  const avgCents = Math.round(centsList.reduce((sum, c) => sum + c, 0) / centsList.length);
  const pctVsAvg = Math.round(((currentCents - avgCents) / avgCents) * 100);

  let signal;
  let signalTone;
  if (promoCents !== null) {
    signal = 'Saved IKEA Family offer';
    signalTone = 'good';
  } else if (currentCents <= minCents) {
    signal = 'At simulated low';
    signalTone = 'good';
  } else if (pctVsAvg <= -4) {
    signal = 'Below simulated average';
    signalTone = 'good';
  } else if (
    pctVsAvg >= 4
    || (maxCents > minCents && (currentCents - minCents) / (maxCents - minCents) >= 0.78 && currentCents > avgCents)
  ) {
    signal = 'Above simulated low';
    signalTone = 'wait';
  } else {
    signal = 'Near simulated average';
    signalTone = 'fair';
  }

  const caption = promoCents !== null
    ? `${BASE_CAPTION} · IKEA Family Dec 1–21 (${usd(promoCents)} vs ${usd(regularCents)} reg)`
    : BASE_CAPTION;

  return {
    id,
    store: item.store,
    points,
    currentCents,
    regularCents,
    promoCents,
    minCents,
    maxCents,
    avgCents,
    pctVsAvg,
    signal,
    signalTone,
    caption,
  };
}

function pointCoords(points, minCents, maxCents, { left, right, top, bottom }) {
  const span = maxCents - minCents;
  const count = points.length;
  const stepX = count > 1 ? (right - left) / (count - 1) : 0;
  return points.map((pt, i) => {
    const x = left + i * stepX;
    const ratio = span > 0 ? (pt.cents - minCents) / span : 0.5;
    const y = bottom - ratio * (bottom - top);
    return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), pt };
  });
}

export function sparklineSvg(history, { width = 56, height = 18 } = {}) {
  if (!history?.points?.length) return '';
  const coords = pointCoords(history.points, history.minCents, history.maxCents, {
    left: 2.5,
    right: width - 2.5,
    top: 3,
    bottom: height - 3,
  });
  const polylinePoints = coords.map(({ x, y }) => `${x},${y}`).join(' ');
  const last = coords[coords.length - 1];
  return `<svg class="price-sparkline" data-tone="${history.signalTone}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" focusable="false"><polyline fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" points="${polylinePoints}" /><circle cx="${last.x}" cy="${last.y}" r="2.2" fill="currentColor" /></svg>`;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, String(val));
  }
  return el;
}

export function renderPriceHistoryChart(container, history) {
  if (!container) return;
  container.replaceChildren();
  if (!history?.points?.length) return;

  const header = document.createElement('div');
  header.className = 'price-history-head';

  const badge = document.createElement('span');
  badge.className = 'price-badge';
  badge.dataset.tone = history.signalTone;
  badge.textContent = history.signal;

  const readout = document.createElement('span');
  readout.className = 'price-readout';
  readout.setAttribute('aria-live', 'polite');

  header.append(badge, readout);

  const bounds = { left: 10, right: 270, top: 12, bottom: 86 };
  const coords = pointCoords(history.points, history.minCents, history.maxCents, bounds);
  const span = history.maxCents - history.minCents;
  const avgRatio = span > 0 ? (history.avgCents - history.minCents) / span : 0.5;
  const avgY = Number((bounds.bottom - avgRatio * (bounds.bottom - bounds.top)).toFixed(2));

  const svg = svgEl('svg', {
    class: 'price-chart-svg',
    'data-tone': history.signalTone,
    viewBox: '0 0 280 108',
    role: 'group',
    'aria-label': `Simulated price trend with a saved December price of ${usd(history.currentCents)}`,
  });

  // Subtle horizontal grid lines
  for (const y of [bounds.top, Number(((bounds.top + bounds.bottom) / 2).toFixed(2)), bounds.bottom]) {
    svg.append(svgEl('line', {
      class: 'price-chart-grid',
      x1: bounds.left,
      y1: y,
      x2: bounds.right,
      y2: y,
    }));
  }

  // Dashed average reference line
  svg.append(svgEl('line', {
    class: 'price-chart-avg',
    x1: bounds.left,
    y1: avgY,
    x2: bounds.right,
    y2: avgY,
    'stroke-dasharray': '3 3',
  }));

  // Soft shaded area under the curve
  const lineD = coords.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
  const areaD = `${lineD} L${coords[coords.length - 1].x},${bounds.bottom} L${coords[0].x},${bounds.bottom} Z`;
  svg.append(svgEl('path', { class: 'price-chart-area', d: areaD }));
  svg.append(svgEl('path', {
    class: 'price-chart-line',
    d: lineD,
    fill: 'none',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  }));

  // Axis month anchors
  for (const [idx, anchor] of [[0, 'start'], [5, 'middle'], [11, 'end']]) {
    const label = svgEl('text', {
      class: 'price-chart-axis',
      x: coords[idx].x,
      y: 102,
      'text-anchor': anchor,
    });
    label.textContent = history.points[idx].month;
    svg.append(label);
  }

  const markers = [];
  const defaultIdx = coords.length - 1;

  const setActive = (idx) => {
    const { pt } = coords[idx];
    readout.textContent = `${pt.label} · ${usd(pt.cents)} ${idx === defaultIdx ? '(saved)' : '(simulated)'}`;
    for (let i = 0; i < markers.length; i += 1) {
      const { group, dot } = markers[i];
      const active = i === idx;
      group.dataset.active = active ? 'true' : 'false';
      dot.setAttribute('r', active ? '4.4' : '2.5');
    }
  };

  coords.forEach(({ x, y, pt }, idx) => {
    const group = svgEl('g', {
      class: 'price-chart-point',
      tabindex: '0',
      role: 'button',
      'aria-label': `${pt.label}: ${usd(pt.cents)} ${idx === defaultIdx ? '(saved)' : '(simulated)'}`,
      'data-index': idx,
    });
    const hit = svgEl('circle', {
      class: 'price-chart-hit',
      cx: x,
      cy: y,
      r: '9',
      fill: 'transparent',
    });
    const dot = svgEl('circle', {
      class: 'price-chart-dot',
      cx: x,
      cy: y,
      r: idx === defaultIdx ? '4.4' : '2.5',
    });
    group.append(hit, dot);
    group.addEventListener('pointerenter', () => setActive(idx));
    group.addEventListener('click', () => setActive(idx));
    group.addEventListener('focus', () => setActive(idx));
    group.addEventListener('blur', (e) => {
      const next = e.relatedTarget;
      if (!next || !svg.contains(next)) setActive(defaultIdx);
    });
    group.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && idx < markers.length - 1) {
        e.preventDefault();
        markers[idx + 1].group.focus();
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        e.preventDefault();
        markers[idx - 1].group.focus();
      }
    });
    svg.append(group);
    markers.push({ group, dot });
  });

  svg.addEventListener('pointerleave', () => {
    const focused = markers.findIndex(({ group }) => group === document.activeElement);
    setActive(focused >= 0 ? focused : defaultIdx);
  });

  setActive(defaultIdx);

  const stats = document.createElement('dl');
  stats.className = 'price-stats';
  for (const [labelText, val] of [
    ['Simulated low', usd(history.minCents)],
    ['Simulated avg', usd(history.avgCents)],
    ['Simulated high', usd(history.maxCents)],
  ]) {
    const cell = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = labelText;
    const dd = document.createElement('dd');
    dd.textContent = val;
    cell.append(dt, dd);
    stats.append(cell);
  }

  const caption = document.createElement('p');
  caption.className = 'price-caption';
  caption.textContent = history.caption;

  container.append(header, svg, stats, caption);
}
