import * as THREE from 'three';
import { reviseOptions } from './apartment.js';
import { annexScene } from './annex.js';
import { bathProducts, livingFurnishings, livingObjects } from './furniture.js';
import { bedroomLayoutModel } from './room-model.js';
import { assemblyRange, assemblySource, estimateLayout, purchaseTotal } from './walk-estimates.js';
import { getPriceHistory, sparklineSvg } from './price-history.js';
import { usd } from './living-refresh.js';

let catalog;
export function walkLayouts() {
  if (!catalog) {
    catalog = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('assets/layouts.js', document.baseURI).href;
      script.onload = () => {
        script.remove();
        if (window.roomData?.options) resolve(reviseOptions(window.roomData.options).map((option) => ({
          ...option, estimate: estimateLayout(option),
        })));
        else reject(new Error('Room layouts are unavailable.'));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('Could not load the room layouts.'));
      };
      document.head.append(script);
    });
    catalog.catch(() => { catalog = undefined; });
  }
  return catalog;
}

function disposeTree(object) {
  object?.traverse((item) => {
    item.geometry?.dispose();
    if (Array.isArray(item.material)) item.material.forEach((m) => m?.dispose());
    else item.material?.dispose();
  });
}

export async function layoutFurniture({ room, key, ...option }) {
  if (room === 'bedroom') return (await bedroomLayoutModel({ room, key, ...option })).root;
  if (room === 'living') return new THREE.Group().add(...livingFurnishings(key), ...livingObjects(key));
  if (room === 'bath') {
    const items = bathProducts(key);
    const group = new THREE.Group();
    if (items.length) group.add(...items);
    return group;
  }
  const parts = annexScene(room, key);
  disposeTree(parts.shell);
  if (room === 'bedroom2') return parts.furniture;
  const tray = parts.furniture.getObjectByName('Counter tray');
  disposeTree(parts.fridge);
  return new THREE.Group().add(tray);
}

export function renderWalkEstimate(estimate, { panel, total, assembly, details, list, note, reference }) {
  panel.hidden = !estimate;
  if (!estimate) return;
  total.textContent = purchaseTotal(estimate);
  assembly.textContent = assemblyRange(estimate);
  details.open = false;
  details.hidden = !estimate.lines.length;
  note.textContent = estimate.includesUnverified
    ? 'Includes a saved price*. Before tax and delivery. Assembly excludes moving furniture.'
    : 'Latest recorded US prices. Confirm stock and cost. Before tax and delivery. Assembly excludes moving furniture.';
  reference.href = assemblySource;
  list.replaceChildren(...estimate.lines.map(({ id, url, label, quantity, cents, unverified }) => {
    const row = document.createElement('li');
    const link = document.createElement('a');
    const meta = document.createElement('a');
    meta.href = 'prices.html?item=' + id;
    meta.setAttribute('aria-label', 'Price history for ' + label + ', ' + usd(cents));
    const value = document.createElement('span');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = quantity > 1 ? `${quantity} × ${label}` : label;
    meta.className = 'estimate-item-meta';
    const history = id ? getPriceHistory(id, url) : null;
    if (history) {
      const spark = document.createElement('span');
      spark.className = 'estimate-spark';
      spark.innerHTML = sparklineSvg(history, { width: 40, height: 14 });
      const signal = document.createElement('small');
      signal.className = 'estimate-signal';
      signal.dataset.tone = history.signalTone;
      signal.textContent = 'History';
      meta.title = 'Unit price history · ' + history.signal;
      meta.append(spark, signal);
    }
    value.className = 'estimate-item-price';
    value.textContent = `${usd(cents)}${unverified ? '*' : ''}`;
    meta.append(value);
    row.append(link, meta);
    return row;
  }));
}
