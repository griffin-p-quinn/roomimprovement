import { usd } from './living-refresh.js';
import { dateLabel, pointUrl, sourceNames } from './price-data.js';
export { getPriceHistory } from './price-data.js';

function coordinates(history, left, right, top, bottom, members = false) {
  const { points, minCents, maxCents } = history;
  const start = Date.parse(points[0].date);
  const duration = Date.parse(points.at(-1).date) - start;
  const low = members ? Math.min(...points.map(p => p.member ?? p.cents)) : minCents;
  const y = price => maxCents === low ? (top + bottom) / 2
    : bottom - (price - low) / (maxCents - low) * (bottom - top);
  return points.map(p => ({
    x: duration ? left + (Date.parse(p.date) - start) / duration * (right - left) : (left + right) / 2,
    y: y(p.cents), memberY: p.member ? y(p.member) : null,
  }));
}

export function sparklineSvg(history, { width = 56, height = 18 } = {}) {
  if (!history?.points.length) return '';
  const coords = coordinates(history, 3, width - 3, 3, height - 3);
  const line = coords.map(p => p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(' ');
  const last = coords.at(-1);
  const path = coords.length > 1 ? '<polyline fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" points="' + line + '"/>' : '';
  return `<svg class="price-sparkline" data-tone="${history.signalTone}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${path}<circle cx="${last.x}" cy="${last.y}" r="2.4" fill="currentColor"/></svg>`;
}

function svgEl(tag, attrs, text) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  if (text) el.textContent = text;
  return el;
}

function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

export function renderPriceHistoryChart(container, history, { large = false } = {}) {
  container.replaceChildren();
  if (!history?.points.length) {
    container.append(element('p', 'price-caption', history?.id === 'basket'
      ? 'No date has a recorded price for every item yet.'
      : 'No verified price yet. Daily checks will continue.'));
    return;
  }
  const { points, signal, signalTone, minCents, maxCents, avgCents } = history;
  const hasMember = points.some(p => p.member);
  const low = Math.min(...points.map(p => p.member ?? p.cents));
  const last = points.length - 1;
  const header = element('div', 'price-history-head');
  const badge = element('span', 'price-badge', signal);
  badge.dataset.tone = signalTone;
  const readout = element('span', 'price-readout');
  header.append(badge, readout);
  const width = large ? 520 : 290;
  const left = large ? 61 : 48, right = width - 10, top = 13, bottom = large ? 159 : 86;
  const coords = coordinates(history, left, right, top, bottom, true);
  const svg = svgEl('svg', {
    class: 'price-chart-svg', 'data-tone': signalTone, viewBox: '0 0 ' + width + ' ' + (bottom + 28),
    role: 'slider', tabindex: 0, 'aria-label': 'Price history in US dollars. Use left or right arrow to inspect dates.',
    'aria-valuemin': 0, 'aria-valuemax': last,
  });
  const ticks = low === maxCents ? [0.5] : [0, 0.5, 1];
  for (const t of ticks) {
    const y = top + (bottom - top) * t;
    svg.append(svgEl('line', { class: 'price-chart-grid', x1: left, x2: right, y1: y, y2: y }));
    if (t !== 0.5 || ticks.length === 1) {
      svg.append(svgEl('text', { class: 'price-chart-axis', 'text-anchor': 'end', x: left - 8, y: y + 3 },
        usd(t === 1 ? low : maxCents)));
    }
  }
  const line = coords.map(({ x, y }, i) => (i ? 'L' : 'M') + x.toFixed(2) + ',' + y.toFixed(2)).join(' ');
  if (last) {
    svg.append(svgEl('path', { class: 'price-chart-area', d: line + ' L' + right + ',' + (bottom + 6) + ' H' + left + ' Z' }));
    svg.append(svgEl('path', { class: 'price-chart-line', d: line, fill: 'none', 'stroke-width': 2.1, 'stroke-linejoin': 'round' }));
  }
  const axis = last ? [[0, 'start'], [last, 'end']] : [[0, 'middle']];
  if (large && last > 1) {
    const mid = coords.findIndex(p => Math.abs((left + right) / 2 - p.x) < (right - left) * .14);
    if (mid >= 0) axis.push([mid, 'middle']);
  }
  for (const [i, anchor] of axis) {
    svg.append(svgEl('text', { class: 'price-chart-axis', 'text-anchor': anchor, x: coords[i].x, y: bottom + 23 }, dateLabel(points[i].date)));
  }
  const cursor = svgEl('line', { y1: top - 6, y2: bottom + 7, stroke: 'currentColor', opacity: '.38', 'stroke-dasharray': '3 3' });
  svg.append(cursor);
  for (const { x, y, memberY } of coords) {
    if (last < 80) svg.append(svgEl('circle', { class: 'price-chart-dot', cx: x, cy: y, r: 2.6 }));
    if (memberY !== null) svg.append(svgEl('circle', { class: 'price-member-dot', cx: x, cy: memberY, r: 3.5 }));
  }
  const dot = svgEl('circle', { r: 4.5, fill: 'currentColor', stroke: 'var(--md-sys-color-surface)', 'stroke-width': 1.5 });
  svg.append(dot);
  const source = element(history.url ? 'a' : 'span', 'price-source');
  if (history.url) { source.target = '_blank'; source.rel = 'noopener noreferrer'; }
  const member = element('span', 'price-member');
  const caption = element('div', 'price-caption');
  caption.append(source, member);
  const status = element('span', 'price-status');
  if (last === 0) status.textContent = 'One observation. The next check can add a second point.';
  if (!history.ok && history.url) status.textContent += ' Latest direct check unavailable.';
  if (history.id === 'basket') status.textContent = 'Only dates with a price for every item are plotted.';
  if (status.textContent) caption.append(status);
  let active;
  const inspect = (index) => {
    active = Math.max(0, Math.min(last, index));
    const p = points[active];
    const { x, y } = coords[active];
    cursor.setAttribute('x1', x);
    cursor.setAttribute('x2', x);
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', y);
    readout.textContent = dateLabel(p.date) + ' · ' + usd(p.cents);
    source.textContent = sourceNames[p.source] + (history.url ? ' ↗' : '');
    if (history.url) source.href = pointUrl(history, p);
    member.textContent = p.member ? '● IKEA Family ' + usd(p.member) + ' through ' + dateLabel(p.through)
      : hasMember ? '● IKEA Family' : '';
    svg.setAttribute('aria-valuenow', active);
    svg.setAttribute('aria-valuetext', [readout.textContent, sourceNames[p.source], member.textContent].join(' '));
  };
  const scrub = (event) => {
    const box = svg.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width * width;
    inspect(coords.reduce((best, p, i) => Math.abs(p.x - x) <= Math.abs(coords[best].x - x) ? i : best, 0));
  };
  svg.addEventListener('pointerdown', scrub);
  svg.addEventListener('pointermove', scrub);
  svg.addEventListener('keydown', e => {
    const next = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: last };
    if (Object.hasOwn(next, e.key)) { e.preventDefault(); e.stopPropagation(); inspect(next[e.key]); }
  });
  inspect(last);
  const stats = element('dl', 'price-stats');
  for (const [label, value] of [['Low', minCents], ['Average', avgCents], ['High', maxCents]]) {
    const cell = element('div', '');
    cell.append(element('dt', '', label), element('dd', '', usd(value)));
    stats.append(cell);
  }
  container.append(header, svg, stats, caption);
}
