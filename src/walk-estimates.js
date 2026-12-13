import { getPriceHistory } from './price-data.js';
import { products } from './apartment.js';
import { usd } from './living-refresh.js';

export const assemblySource = 'https://www.taskrabbit.com/blog/ikea-furniture-assembly-cost/';

// Approximate active assembly and installation minutes per retail unit.
// BESTÅ's range includes the doors, hinge packs and shelves in its bundle.
const assemblyMinutes = {
  drona: [1, 3], roedalm: [5, 15], solhetta: [1, 2], fado: [4, 8],
  kalkstuff: [5, 10], stand: [25, 45], bestaFrame: [60, 120], nysjoen: [45, 90],
  sandsbergChair: [10, 20], haugaChair: [15, 25], teodoresChair: [10, 20],
  raskog: [15, 30], tiskenBasket: [3, 5], tiskenHooks: [2, 5], enudden: [3, 5],
  bambooOtt: [45, 90], slattedOtt: [45, 90], froesjoen: [30, 60],
  storklintaDark: [60, 120], brimnesWardrobe: [60, 120], mackapaerRack: [30, 60],
  kleppstadWardrobe: [60, 120], storklinta3White: [60, 120],
  storklinta6Wide: [90, 150], storklinta3Dark: [60, 120], storklinta4White: [60, 120], ivarCabinet: [30, 60],
  kyrreStool: [8, 15],
  tobiasChair: [10, 20], odgerChair: [5, 10], lisaboChair: [10, 20],
  nilsoveChair: [10, 20], perjohanStool: [15, 30], gladomTable: [8, 15], lautersLamp: [15, 25],
  mulig: [10, 20], dropFront: [1, 5], grejig: [1, 5],
  // Sold ready to use, or accounted for by the BESTÅ frame estimate above.
  bins: [0, 0], kuggis: [0, 0], humlemott: [0, 0], alsedaPouf: [0, 0],
  chairs: [0, 0], gunde: [0, 0], vihals: [0, 0], paddedChairs: [0, 0], upholsteredFrosvi: [0, 0],
  bestaDoors: [0, 0], bestaHinges: [0, 0], bestaShelves: [0, 0],
};

// Never substitute a discontinued product's archival price for its planning budget.
export function unitPrice(id, lookup = getPriceHistory) {
  const product = products[id];
  const history = lookup(id, product.url);
  const useBudget = !history?.latest || history.latest.source === 'archive';
  return {
    cents: useBudget ? product.cents : history.currentCents,
    unverified: useBudget || !history.ok,
    budget: useBudget,
  };
}

export function estimateLayout(option, lookup = getPriceHistory) {
  const estimate = { cents: 0, min: 0, max: 0, includesUnverified: false, missingAssembly: false, lines: [] };
  for (const { id, label, quantity = 1 } of option.shopping) {
    const { url } = products[id];
    const { cents, unverified } = unitPrice(id, lookup);
    const time = assemblyMinutes[id];
    const [min, max] = time || [0, 0];
    estimate.missingAssembly ||= !time;
    estimate.cents += cents * quantity;
    estimate.min += min * quantity;
    estimate.max += max * quantity;
    estimate.includesUnverified ||= unverified;
    estimate.lines.push({ id, label, quantity, unitCents: cents, cents: cents * quantity, url, unverified });
  }
  return estimate;
}

export function purchaseTotal({ cents }) {
  return cents ? usd(cents) : '$0';
}

export function assemblyRange({ min, max, missingAssembly }) {
  if (missingAssembly) return 'Not estimated';
  if (!max) return 'None';
  const floor = Math.max(1, Math.floor(min / 5) * 5);
  const ceil = Math.ceil(max / 5) * 5;
  if (floor % 60 === 0 && ceil % 60 === 0) return `${floor / 60}–${ceil / 60} hr`;
  return floor === ceil ? `~${ceil} min` : `${floor}–${ceil} min`;
}
