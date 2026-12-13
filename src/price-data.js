import feed from '../site/prices.json' with { type: 'json' };

export const checkedAt = feed.checkedAt;
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const dateLabel = date => dateFormat.format(new Date(date));
export const sourceNames = {
  listing: 'Retailer listing', archive: 'Archived listing', catalog: 'Saved catalog',
  regular: 'Saved regular price', indexed: 'Cached listing', deal: 'Reported deal', total: 'Complete basket',
};

export function pointUrl(history, point) {
  if (point.source === 'archive') return 'https://web.archive.org/web/' + point.ref + '/' + history.url;
  if (point.source === 'catalog') return 'https://github.com/griffin-p-quinn/roomimprovement/tree/' + point.ref;
  if (point.source === 'deal' || point.source === 'regular') return point.ref;
  return history.url;
}

export function summarize(id, points, url, ok) {
  const latest = points.at(-1);
  const values = points.map(p => p.cents);
  const change = latest ? latest.cents - values[0] : null;
  return {
    id, url, ok, points, latest, currentCents: latest?.cents ?? null,
    minCents: latest ? Math.min(...values) : null,
    maxCents: latest ? Math.max(...values) : null,
    avgCents: latest ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null,
    signalTone: change < 0 ? 'good' : change > 0 ? 'wait' : 'fair',
    signal: !latest ? 'No recorded price' : points.length === 1 ? 'First price'
      : !change ? (values.every(value => value === values[0]) ? 'Unchanged' : 'Back to start')
        : (change < 0 ? '↓ ' : '↑ ') + (Math.abs(change) * 100 / values[0]).toFixed(1) + '% since start',
  };
}

export function getPriceHistory(id, url, book = feed) {
  if (!Object.hasOwn(book.offers, id)) return null;
  const offer = book.offers[id];
  if (url && url !== offer.url) return null;
  return summarize(id, offer.points, offer.url, offer.ok);
}

// A historical basket requires a price for every line on the same date.
export function basketHistory(lines, book = feed) {
  if (!lines.length) return null;
  const series = lines.map(line => getPriceHistory(line.id, line.url, book));
  if (series.some(h => !h)) return null;
  const prices = series.map(h => new Map(h.points.map(p => [p.date, p.cents])));
  const points = series[0].points.filter(p => prices.every(map => map.has(p.date))).map(({ date }) => ({
    date, source: 'total',
    cents: lines.reduce((sum, line, i) => sum + prices[i].get(date) * (line.quantity ?? 1), 0),
  }));
  return summarize('basket', points, null, series.every(h => h.ok));
}
