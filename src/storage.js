// US IKEA "Storage capacity" in cubic feet for each exact article. Keep nominal
// bin capacity separate. Existing drawer interiors have only survey estimates.
const volume = { storklinta3Dark: 4.2, storklinta3White: 4.2, storklinta4White: 5.6,
  storklintaDark: 6.8, storklinta6Wide: 8.4 };
export const baseline = { oak: [4, 5.4], tower: [1.3, 2.6] };

export function drawerSpace(layout, {oak, tower} = baseline) {
  const added = layout.shopping.reduce((sum, {id, quantity = 1}) => sum + (volume[id] || 0) * quantity, 0);
  const total = [0,1].map(i => added + (layout.replacesOak ? 0 : oak[i]) + (layout.replacesFabric ? 0 : tower[i]));
  // Subtract only removed pieces. Retained drawers have the same capacity in both rooms.
  const change = [1,0].map(i => added - (layout.replacesOak ? oak[i] : 0) - (layout.replacesFabric ? tower[i] : 0));
  return { added, total, change };
}

export function range([a,b], signs = false) {
  const format = n => (signs && n > .049 ? '+' : '') + n.toFixed(1);
  return format(a) + (a.toFixed(1) === b.toFixed(1) ? '' : '–' + format(b));
}

export function drawerLabel(layout, measures) {
  const {total, change} = drawerSpace(layout, measures);
  return range(total) + ' ft³ · ' + (change.every(n => Math.abs(n) < .05) ? 'same as today' : range(change, true) + ' ft³ vs today');
}

export function wideFit(layout, airBottom = 32) {
  const dresser = layout.parts.find(p => p.product === 'storklinta6Wide').bounds;
  const desk = layout.parts.find(p => p.name === 'Desk').bounds;
  const bed = layout.parts.find(p => p.name === 'Bed').bounds;
  const closed = bed[1] - dresser[1] - dresser[3];
  return { closed, open: closed - 10.875, left: dresser[0] - (desk[0] + desk[2]), air: airBottom - 29.5 };
}

export const measures = { ...baseline, airBottom: 32 };

export function mountStorage(node, options, open, preview) {
  const choices = [
    ['current', 'Today'], ['bedroom-twin-dark-oak', 'Dark oak · 9'],
    ['bedroom-storklinta-wide', 'Wide white · 6'], ['dresser-storklinta', 'Keep oak + 6'],
  ].map(([key,name]) => [options.find(item => item.key === key), name]);
  const wide = choices[2][0];
  node.innerHTML = `<span class="group-label">Total drawer storage</span>
    <strong aria-live="polite"></strong><div class="volume-list"></div>
    <details><summary>What counts &amp; measurements</summary>
      <p>All drawers, including the bedside tower. Existing interiors are estimated. IKEA publishes the capacity of each STORKLINTA. Rails, shelves, the eight cubes and bins are separate.</p>
      <p>The dark pair holds 4.2 + 6.8 ft³. White holds 8.4 ft³. With white, three accessible 28 qt bins could add about 2.8 ft³ of nominal bin space. Four are priced, but the fourth pull meets the tower. Test one under the bed first.</p>
      <p>Replace either estimate with your own measurements. Add up each drawer’s inside width × depth × usable height in inches, then divide the sum by 1,728. Clear a field to reset.</p>
      <p>These values apply until you reload the planner.</p>
      <label>Oak drawers (ft³) <input type="number" step="any" min="0" placeholder="4.0–5.4" name="oak"></label>
      <label>Bedside tower (ft³) <input type="number" step="any" min="0" placeholder="1.3–2.6" name="tower"></label>
      <label>AC underside (in) <input type="number" step="any" min="0" placeholder="32" name="ac"></label>
    </details>
    <div class="wide-fit"></div><button type="button" class="human-pill-btn" id="check-wide">Preview the white drawers open</button>`;
  node.querySelector('#check-wide').onclick = () => preview(wide);
  const inputs = node.querySelectorAll('input');
  let selected;
  function draw() {
    node.hidden = selected?.room !== 'bedroom';
    if (node.hidden) return;
    node.querySelector('strong').textContent = drawerLabel(selected, measures);
    node.querySelector('.volume-list').replaceChildren(...choices.map(([item, label]) => {
      const button = document.createElement('button');
      const [min,max] = drawerSpace(item, measures).total;
      button.innerHTML = '<span>' + label + '</span><span>' + range([min,max]) + ' ft³</span>';
      button.style.setProperty('--volume', Math.min(100,max/15*100)+'%');
      button.setAttribute('aria-current', String(item.key === selected.key));
      button.onclick = () => open(item);
      return button;
    }));
    const fit = node.querySelector('.wide-fit');
    fit.hidden = selected.key !== wide.key && selected.key !== 'bedroom-twin-dark-oak';
    node.querySelector('#check-wide').hidden = fit.hidden;
    const {closed,open,left,air} = wideFit(wide, measures.airBottom);
    fit.textContent = 'Wide white · ' + closed.toFixed(1) + '″ to bed closed, ' + open.toFixed(1)
      + '″ at full pull. ' + left.toFixed(1) + '″ to shifted desk. '
      + (air <= 0 ? 'AC conflict. Do not use this position.' : air.toFixed(1) + '″ below AC. Verify airflow and standing room.');
  }
  for (const input of inputs) input.oninput = () => {
    const v = input.valueAsNumber;
    if (input.name === 'ac') measures.airBottom = v >= 0 ? v : 32;
    else measures[input.name] = v >= 0 ? [v,v] : baseline[input.name];
    draw();
  };
  return layout => { selected = layout; draw(); };
}
