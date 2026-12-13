import photos from './product-photos.json' with { type:'json' };
import { listings } from './price-listings.js';
import { dateLabel } from './price-data.js';
import { usd } from './living-refresh.js';
import { features, presets, showerIds, historyFor, defaults, guide, basket, subtotal, layoutKeys } from './shopping-guide.js';
import { sparklineSvg } from './price-history.js';

const storageKey = 'roomstack.shortlist.v1';
const title = id => listings[id].name;
const link = (url,label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
const product = id => listings[id].shower || id;
const photo = (id,index=0) => photos[product(id)]?.[index];
const money = cents => cents == null ? 'Check price' : usd(cents);
const historyLink = id => `<a class="history-jump" aria-label="Price history for ${title(id)}" href="prices.html?item=${id}">${sparklineSvg(historyFor(id))} History</a>`;
const image = (id,i=0,alt=title(id)) => `<img loading="lazy" referrerpolicy="no-referrer" src="${photo(id,i)}" alt="${alt}">`;
const picture = (id,i=0) => `<button type="button" class="photo" data-photo="${id}" data-index="${i}" aria-label="Enlarge ${title(id)} photo ${i+1}">${image(id,i)}</button>`;
function quote(id, dated=false) {
  const h = historyFor(id);
  return money(h.currentCents) + (id === 'hansgrohe' ? ' list' : '') + (h.ok ? '' : ' saved')
    + (dated && h.latest ? ' · ' + dateLabel(h.latest.date) : '');
}
function cost(lines) {
  const price = subtotal(lines);
  return money(price) + (lines.some(l => !historyFor(l.id).ok) ? ' saved' : '');
}
function read(options) {
  let stored;
  try { stored = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  const result = {...defaults};
  for (const {id,choices} of guide(options,stored || defaults)) {
    if (choices.some(c => c.id === stored?.[id])) result[id] = stored[id];
  }
  return result;
}
function save(selection) {
  try { localStorage.setItem(storageKey,JSON.stringify(selection)); return true; }
  catch { return false; }
}

function gallery(root) {
  const modal = root.querySelector('dialog');
  const close = modal.querySelector('button');
  close.onclick = () => modal.close();
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  root.onclick = e => {
    const trigger = e.target.closest('[data-photo]');
    if (!trigger) return;
    const id = trigger.dataset.photo;
    const page = +trigger.dataset.index;
    const source = listings[product(id)];
    modal.querySelector('div').innerHTML = `<h2>${title(id)}</h2>${image(id,page)}
      <div class="gallery-row">${photos[product(id)].map((_,i) => picture(id,i)).join('')}</div>
      <p>Photos from ${link(source.url,source.store)} · ${source.sku || source.name}</p>`;
    if (!modal.open) modal.showModal();
    close.focus({preventScroll:true});
  };
  root.addEventListener('error', onBrokenPhoto, true);
}

function onBrokenPhoto(e) {
  const b = e.target.closest('[data-photo]');
  if (b) b.outerHTML = link(listings[product(b.dataset.photo)].url,'View photo');
}

function comparison(root, current, selection, key) {
  let ids = [...presets['Top picks']];
  const target = root.querySelector('.comparison-content');
  if (showerIds.includes(current)) ids = [current,...ids.filter(id => product(id) !== product(current))].slice(0,3);
  let compact = matchMedia('(max-width: 580px)').matches;
  function draw() {
    const fields = [
      ['Spray settings', (p,f) => f[0]],
      ['Mount & hose', (p,f) => f[1]],
      ['Face & finish', (p,f) => f[2]],
      ['Why choose it', (p,f) => f[3]],
      ['Rated maximum', p => p.gpm + ' GPM'],
      ['References', p => link(p.url,p.store) + (p.spec ? ' · ' + link(p.spec,'Specs') : '')],
    ];
    const selected = Object.keys(presets).find(k => presets[k].join() === ids.join());
    target.innerHTML = `<div class="buy-row sets">${Object.keys(presets).map(k =>
      `<button data-set="${k}" aria-pressed="${k === selected}">${k}</button>`).join('')}</div>
      <button type="button" class="compact-switch">${compact?'Larger photos':'Two side by side'} ⇄</button>
      <div class="compare-track ${compact?'compact':''}">${ids.map((id,i) => {
        const p = listings[id];
        const f = features[p.shower];
        return `<article class="head-col">
          <select aria-label="Showerhead ${i+1}" data-slot="${i}">${showerIds.map(k =>
            `<option value="${k}" ${k === id ? 'selected' : ''}>${title(k)}${product(k)==='attune'?' · '+listings[k].store:''}</option>`).join('')}</select>
          <div class="main-photo">${picture(id)}<span>${p.handheld?'Handheld':'Fixed'}</span></div>
          <div class="gallery-row">${photos[p.shower].map((_,j) => picture(id,j)).join('')}<small>${listings[p.shower].store} photos</small></div>
          <div class="model"><b class="phone-model">${p.name}</b><b>${p.sku}</b><small>${p.store}</small></div>
          <div class="offer"><a href="${p.url}" target="_blank" rel="noopener noreferrer">${quote(id,true)} ↗</a>${historyLink(id)}</div>
          <button class="choose" aria-label="Use ${p.name} from ${p.store} on shortlist" data-add="${id}">${selection.shower === id ? '✓ On shortlist' : 'Add to shortlist'}</button>
          ${fields.map(([label,get]) => `<div class="spec-row"><small>${label}</small>${get(p,f)}</div>`).join('')}
        </article>`;
      }).join('')}</div>
      <p class="buy-note">Pick a model in each column or tap a photo to enlarge it. Listed maximum flow cannot predict spray comfort. Prices marked saved need a fresh check. Tax and shipping are extra.</p>
      <details><summary>See all ${Object.keys(features).length} replacement models</summary><div class="all-heads">
        ${Object.keys(features).map(id=>`<button data-first="${id}">${image(id)}<b>${title(id)}</b>${quote(id)}<small>${listings[id].mode}</small></button>`).join('')}
      </div></details>
      <details><summary>Current Symmons &amp; optional animation</summary>
        <p>Keep the current head for $0. Its reported 2.5 GPM marking doesn’t identify the model. Try aiming lower if it swivels. The animation uses illustrative speeds, heights and spray shapes. ${link('https://www.epa.gov/watersense/showerheads','EPA on flow and coverage')}</p>
        <a href="shower.html?demo=1#${ids[0]}">Open the spray illustration →</a>
      </details>`;
    target.querySelector('.compact-switch').onclick = () => { compact = !compact; draw(); };
    target.querySelectorAll('[data-set]').forEach(b => b.onclick = () => {
      ids = [...presets[b.dataset.set]]; draw();
    });
    target.querySelectorAll('select').forEach(s => s.onchange = () => {
      const i = +s.dataset.slot, other = ids.indexOf(s.value);
      if (other > -1) ids[other] = ids[i];
      ids[i] = s.value;
      draw();
      const select = target.querySelectorAll('select')[i];
      select.focus({preventScroll:true});
      select.scrollIntoView({block:'nearest',inline:'nearest'});
    });
    target.querySelectorAll('[data-first]').forEach(b => b.onclick = () => {
      ids = [b.dataset.first,...ids.filter(k => k !== b.dataset.first)].slice(0,3);
      draw();
      target.scrollIntoView({block:'start'});
    });
    target.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
      selection.shower = b.dataset.add;
      if (save(selection)) location.hash = 'layout=' + key + '&tab=buy&section=shower';
      else b.textContent = 'Storage unavailable · use retailer link';
    });
    const hash = new URLSearchParams(location.hash.slice(1));
    hash.set('item',ids[0]);
    history.replaceState(null,'','#'+hash);
  }
  draw();
}

function shopping(root, options, selection, key) {
  const sections = root.querySelector('.buy-sections');
  const summary = root.querySelector('.receipt');
  const navigation = root.querySelector('.buy-jumps');
  const back = '#layout=' + key + '&tab=buy';
  const area = (id) => root.querySelector('#choice-'+id);
  const windowTrials = new Set(['tied','schottis','portable','allesin']);
  let bedroom = options.find(o => o.key === key)?.room === 'bedroom' ? key : layoutKeys[selection.storage];
  function draw() {
    const groups = guide(options,selection);
    const { lines,total,combined } = basket(groups,selection);
    const amount = money(total);
    const chosenCurtains = windowTrials.has(selection.window) ? selection.window : null;
    const hasSaved = lines.some(l => !historyFor(l.id).ok);
    navigation.innerHTML = groups.map(g => `<button data-jump="${g.id}">${({storage:'Drawers',bins:'Bins',hanging:'Clothes',shoes:'Entry',window:'Curtains',decor:'Decor',living:'Shelves',shower:'Shower'})[g.id]}</button>`).join('')
      + `<button data-jump="summary">List · ${amount}</button>`;
    navigation.querySelectorAll('button').forEach(b => b.onclick = () => {
      area(b.dataset.jump).scrollIntoView({block:'start'});
      history.replaceState(null,'', '',back+'&section='+b.dataset.jump);
    });
    sections.innerHTML = groups.map(({id,title,sub,choices},i) => `
      <section id="choice-${id}">
        <small>0${i+1} / 08</small><h2>${title}</h2><p>${sub}</p>
        <div class="options">${choices.map(c => {
          const chosen = selection[id] === c.id;
          const pics = c.lines.filter(l => photo(l.id));
          const windowTrial = id === 'window' && windowTrials.has(c.id);
          const trial = windowTrial ? bedroom + '&curtains=' + c.id : c.layout;
          const withCurtains = id === 'storage' && chosenCurtains ? '&curtains=' + chosenCurtains : '';
          const preview = trial ? '<a href="#layout='+trial+withCurtains+'">View in 3D →</a>' : '';
          const render = ['suite','wide','boxes','grejig','mulig'].includes(c.id) ? '<a href="#layout='+c.layout+'&tab=renders'+(withCurtains === '&curtains=tied' ? withCurtains : '')+'">Render →</a>' : '';
          return `<div class="pick ${chosen?'picked':''}">
            <label><input type="radio" name="${id}" value="${c.id}" ${chosen?'checked':''}>
              <b>${c.title}</b><strong>${cost(c.lines)}</strong></label>
            ${c.note?'<p>'+c.note+'</p>':''}
            ${c.lines.length || preview ? `<div class="pick-links">${pics.map(l => picture(l.id)).join('')}${preview}${render}
              ${c.lines.length===1?link(listings[c.lines[0].id].url,listings[c.lines[0].id].store):''}</div>` : ''}
          </div>`;
        }).join('')}</div>
        ${id === 'window' ? '<a class="action" href="#room=bedroom&tab=renders&grid=1">Compare oak and white with curtains →</a>' : ''}
        ${id === 'shower' ? '<a class="action" href="#room=bath&tab=shower&item='+selection.shower+'">Compare showerheads &amp; photos →</a>' : ''}
        ${id === 'shoes' && combined ? '<a class="action" href="#layout='+combined+'">See both the shoes and rail in 3D →</a>':''}
        ${id === 'storage' ? '<a class="action" href="#layout=bedroom-storklinta-wide&tab=renders&measure=1">Check your drawer measurements →</a>' : ''}
      </section>`).join('');
    summary.innerHTML = `<small>Before tax &amp; delivery</small><h2 aria-live="polite">${amount}</h2>
      ${selection.window === 'tied' ? '<p><b>Includes four tiebacks only.</b> Add the cost of panels and mounting separately.</p>' : ''}
      <p>${hasSaved?'Includes saved prices. Confirm them with each store.':'Estimate from recorded prices.'} Nothing has been ordered.</p>
      ${lines.map(({id,quantity}) => `<div class="line"><b>${quantity>1?quantity+' × ':''}${title(id)}</b>
        <div>${link(listings[id].url,listings[id].store)} · ${quote(id,true)} ${quantity>1?'each':''}</div>${historyLink(id)}</div>`).join('')}
      <div class="buy-row"><button id="starter">Starter picks</button><button id="clear-list">Clear</button></div>
      <p id="local-status">Selections stay in this browser. Room illustrations are concepts. Tap a product photo for its source.</p>`;
    function update() {
      const saved = save(selection);
      draw();
      if (!saved) summary.querySelector('#local-status').textContent = 'Your browser blocked saving. Selections will reset when you leave.';
    }
    sections.onchange = e => {
      const input = e.target;
      const group = area(input.name);
      const inset = group.getBoundingClientRect().top;
      selection[input.name] = input.value;
      if (input.name === 'storage') bedroom = layoutKeys[input.value];
      update();
      const section = area(input.name);
      const delta = section.getBoundingClientRect().top - inset;
      if (root.scrollHeight > root.clientHeight) root.scrollTop += delta;
      else window.scrollBy({top:delta,behavior:'instant'});
      section.querySelector('input:checked').focus({preventScroll:true});
    };
    summary.querySelector('#starter').onclick = () => { Object.assign(selection,defaults); update(); };
    summary.querySelector('#clear-list').onclick = () => {
      for (const id of Object.keys(defaults)) selection[id] = id === 'storage'?'keep':'none';
      update();
    };
  }
  draw();
}

export function showBuying(root, tab, params, options, key) {
  const selection = read(options);
  const bathKey = options.find(o=>o.key === key)?.room === 'bath' ? key : 'bath-current';
  const shower = tab === 'shower';
  root.innerHTML = `<div class="buy-inner">
    <div class="buy-row buy-nav"><a href="#layout=${key}">← Room planner</a>
      <a href="#layout=${key}&tab=buy" aria-current="${!shower}">My shortlist</a>
      <a href="#layout=${bathKey}&tab=shower" aria-current="${shower}">Showerheads</a></div>
    ${shower ? `<div class="buy-intro"><div><small>Bathroom / side by side</small>
      <h1>Choose a showerhead</h1></div>
      <p><b>My pick is the Attune handheld.</b> Direct the rinse below eye level and use Full Coverage Light. Pick the fixed Attune to spend less, or Engage for a magnetic dock.</p></div>
      <div class="comparison-content"></div>` :
      `<div class="buy-intro"><div><small>Bedroom / living room / bath</small>
        <h1>My shortlist</h1></div>
        <p>Start with one bin, a shoe rack and the handheld. Test the fit at home before committing to the bigger pieces. Choose one option per section.</p></div>
      <nav class="buy-row buy-jumps" aria-label="Shopping sections"></nav>
      <div class="buy-grid"><div class="buy-sections"></div><aside id="choice-summary" class="receipt"></aside></div>`}
    <dialog aria-label="Product photos"><button type="button">Close ×</button><div></div></dialog>
  </div>`;
  gallery(root);
  if (shower) comparison(root,params.get('item'),selection,key);
  else shopping(root,options,selection,key);
  root.focus({preventScroll:true});
  root.scrollTop = 0;
  window.scrollTo({top:0,behavior:'instant'});
  const section = params.get('section');
  if (!shower && (section === 'summary' || Object.hasOwn(defaults,section))) {
    root.querySelector('#choice-'+section).scrollIntoView({block:'start',behavior:'instant'});
  }
}
