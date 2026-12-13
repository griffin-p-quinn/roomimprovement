import { drawerLabel, measures } from './storage.js';
import { products } from './apartment.js';
import { assemblyRange, purchaseTotal } from './walk-estimates.js';

export function layoutFitNote(option) {
  return [option.note,
    option.horizontalCube ? 'The direct modeled bed route is blocked. Test access from the desk side.' : '',
    !option.turn && option.closetConflicts?.length ? `Closet reserve overlaps: ${option.closetConflicts.join(', ')}.` : '',
    option.hamperConflicts?.length ? `Current hamper spot overlaps: ${option.hamperConflicts.join(', ')}.` : '',
  ].filter(Boolean).join(' ');
}

function fitDetails(option) {
  const list = document.createElement('ul');
  for (const [value, label] of option.stats) {
    if (!/\bin\b/.test(value)) continue;
    const item = document.createElement('li');
    item.textContent = `${value} · ${label}`;
    list.append(item);
  }
  const note = document.createElement('p');
  note.textContent = layoutFitNote(option);
  const details = document.createDocumentFragment();
  if (list.childElementCount) details.append(list);
  if (note.textContent) details.append(note);
  return details;
}

function retailerLinks({ estimate }) {
  if (!estimate.lines.length) return 'No purchase needed';
  const list = document.createElement('ul');
  for (const { id, label, quantity, url } of estimate.lines) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = `${quantity > 1 ? `${quantity} × ` : ''}${label} · ${products[id].store}`;
    const graph = document.createElement('a');
    graph.href = 'prices.html?item=' + id;
    graph.textContent = 'History';
    graph.setAttribute('aria-label', 'Price history for ' + label);
    item.append(link, ' · ', graph);
    list.append(item);
  }
  return list;
}

const criteria = [
  ['Total drawers', option => drawerLabel(option, measures)],
  ['Price', ({ estimate }) => `${purchaseTotal(estimate)}${estimate.includesUnverified ? ' (saved estimate)' : ''}`],
  ['With three bins', ({ estimate }) => {
    const bins = estimate.lines.find(line => line.id === 'bins');
    return bins ? purchaseTotal({ cents: estimate.cents - bins.unitCents }) : 'No bins in this layout';
  }],
  ['Retailer links', retailerLinks],
  ['TV support', ({ tvType, tvPreview }) => {
    if (tvType === 'floor') return 'Floor stand included. Check weight and VESA pattern.';
    return tvPreview ? 'Sightline preview only. Support rating unverified.' : 'BESTÅ TV unit. Verify the feet and 35 lb limit.';
  }],
  ['Fit', fitDetails],
  ['Look & storage', ({ description }) => description],
  ['Assembly', ({ estimate }) => assemblyRange(estimate)],
];

export function createBedroomComparison(layouts, selectedLayout, openLayout) {
  const trigger = document.getElementById('compare-bedroom');
  const dialog = document.getElementById('bedroom-comparison');
  const rows = document.getElementById('comparison-rows');
  const fields = [document.getElementById('compare-first'), document.getElementById('compare-second')];
  const names = [document.getElementById('compare-first-name'), document.getElementById('compare-second-name')];
  const previews = [document.getElementById('compare-view-first'), document.getElementById('compare-view-second')];
  const byKey = new Map(layouts.map((layout) => [layout.key, layout]));
  let choices;

  function compare(first, second) {
    choices = [first, second];
    const options = choices.map((key) => byKey.get(key));
    for (const [index, option] of options.entries()) {
      fields[index].value = option.key;
      names[index].textContent = option.name;
      previews[index].setAttribute('aria-label', `View ${option.name} in 3D`);
    }
    rows.replaceChildren(...criteria.map(([label, render]) => {
      const row = document.createElement('tr');
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = label;
      row.append(heading);
      for (const option of options) {
        const cell = document.createElement('td');
        cell.append(render(option));
        row.append(cell);
      }
      return row;
    }));
  }

  for (const [index, field] of fields.entries()) {
    field.replaceChildren(...layouts.map(({ name, key }) => new Option(name, key)));
    field.addEventListener('change', () => {
      const next = [...choices];
      if (field.value === next[1 - index]) next[1 - index] = next[index];
      next[index] = field.value;
      compare(...next);
    });
    previews[index].addEventListener('click', () => {
      dialog.close();
      openLayout(byKey.get(choices[index]));
    });
  }

  trigger.addEventListener('click', () => {
    const first = selectedLayout().key;
    const second = [choices?.[1], choices?.[0], 'bedroom-twin-dark-oak', 'bedroom-storklinta-wide', 'underbed', ...byKey.keys()]
      .find((key) => key !== first && byKey.has(key));
    compare(first, second);
    dialog.showModal();
  });

  return (visible) => {
    trigger.hidden = !visible;
    if (!visible && dialog.open) dialog.close();
  };
}
