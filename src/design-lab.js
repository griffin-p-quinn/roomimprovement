import { annexOptions } from './annex-data.js';
import { livingRefreshOptions } from './living-refresh.js';
import { assemblyRange, estimateLayout, purchaseTotal } from './walk-estimates.js';

const rooms = {
  bedroom2: {
    title: 'Bedroom 2', floor: '02', posters: ['bedroom', 'bedroom-after', 'bedroom'],
    layouts: ['bedroom-2-current', 'bedroom-2-tucked', 'bedroom-2-desk-cart']
      .map((key) => annexOptions.find((option) => option.key === key)),
    pieces: [
      ['Bed', 'Bed', 'Check the headboard against the window AC after rotating the bed.'],
      ['Dresser', 'Dresser', 'Allow room in front for the drawers and for someone to stand there.'],
      ['Desk chair', 'Chair', 'The chair can tuck partway in. Compare the remaining path beside it.'],
    ],
  },
  living: {
    title: 'Living room', floor: '01', posters: ['living', 'shifted', 'living'],
    layouts: [
      { key: 'living-current', name: 'Current living room', shopping: [], stats: [['~7 in', 'Sofa-to-table gap']],
        description: 'The measured reconstruction of the entry and seating area.', note: 'Verify smaller furnishings in person.' },
      ...['living-open-center', 'living-warm-reset'].map((key) => livingRefreshOptions.find((option) => option.key === key)),
    ],
    pieces: [
      ['Coffee table', 'Coffee table', 'Moving the table trades room at the TV for a wider gap at the sofa.'],
      ['Sectional sofa', 'Sectional', 'Keep the hall end open so you can reach the seating from the entry.'],
      ['Living room TV', 'Screen', 'Check the view from the chaise and the route in front of the TV.'],
    ],
  },
};
const systems = {
  roomstack: { name: 'Roomstack', caption: 'Navigate by room', nav: ['Building', 'Floor layouts', 'Enter room'] },
  registration: { name: 'Registration', caption: 'Navigate by change', nav: ['Change log', 'Overlay', 'Eye level'] },
  parts: { name: 'Parts Counter', caption: 'Navigate by object', nav: ['Index', 'On the bench', 'In the room'] },
  sunroom: { name: 'Sunroom', caption: 'Navigate by hour', nav: ['Today', 'Light study', 'Spend a minute'] },
};
const palettes = { electric: 'Electric', forest: 'Forest & Brass', chalk: 'Chalk & Vermilion' };
const paletteParams = { primary: 'palette', secondary: 'againstPalette' };
const former = { threshold: 'roomstack', evidence: 'registration', exchange: 'parts', field: 'sunroom' };
const screens = ['home', 'plan', 'walk'];
const byId = (id) => document.getElementById(id);
const container = byId('comparison');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const search = new URLSearchParams(location.search);
const embedded = search.get('embed') === '1';
const roomstackPage = document.documentElement.dataset.experience === 'roomstack';
const slots = roomstackPage || embedded ? ['primary'] : ['primary', 'secondary'];
const demo = embedded && search.get('demo') === '1';
const previews = new Map();
let scene, referenceOnly = !window.WebGL2RenderingContext;

function systemFrom(key, otherwise) {
  const value = search.get(key);
  return Object.hasOwn(systems, value) ? value : Object.hasOwn(former, value) ? former[value] : otherwise;
}

function paletteFrom(slot, fallback) {
  const value = search.get(paletteParams[slot]);
  return Object.hasOwn(palettes, value) ? value : fallback;
}

const room = Object.hasOwn(rooms, search.get('room')) ? search.get('room') : 'bedroom2';
const layout = rooms[room].layouts.find(({ key }) => key === search.get('layout')) || rooms[room].layouts[1];
const state = {
  room, layout: layout.key,
  primary: roomstackPage ? 'roomstack' : systemFrom('system', 'roomstack'),
  secondary: systemFrom('against', 'registration'),
  colors: { primary: roomstackPage ? 'forest' : paletteFrom('primary', 'forest'), secondary: paletteFrom('secondary', 'electric') },
  screen: screens.includes(search.get('screen')) ? search.get('screen') : 'home',
  view: roomstackPage || embedded || search.get('view') === 'solo' ? 'solo' : 'pair',
  device: !roomstackPage && search.get('device') === 'phone' ? 'phone' : 'desktop',
};
document.documentElement.classList.toggle('embedded', embedded);

const resize = new ResizeObserver(() => scene?.invalidate());
const intersects = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const view = previews.get(target.dataset.slot);
    if (view?.stage === target) view.visible = isIntersecting;
  }
  scene?.invalidate();
});
const clip = (value, min, max) => Math.max(min, Math.min(max, value));
const description = {
  roomstack: 'An apartment you navigate like a building.',
  registration: 'One viewpoint. Two layouts. Move the seam.',
  parts: 'Start with the piece that gets in the way.',
  sunroom: 'See how the same room feels across the day.',
};
const hours = [[7, 'Morning'], [12, 'Noon'], [17, 'Golden hour'], [22, 'Night']];

function nav(system) {
  return `<nav aria-label="${systems[system].name} screens">${systems[system].nav.map((label, index) =>
    roomstackPage && index === 2 ? `<a class="launch-walk">${label} ↗</a>`
      : `<button type="button" data-screen="${screens[index]}">${label}</button>`).join('')}</nav>`;
}

function stage(slot, system) {
  const copy = {
    roomstack: '<div class="ruler" aria-hidden="true"></div>',
    registration: `<div class="wipe-layer"><canvas class="before" aria-hidden="true"></canvas><div class="before-poster"></div></div>
      <span class="before-label">Original</span><span class="after-label">Proposed</span>
      <input class="wipe" type="range" min="0" max="100" value="47" aria-label="Position of the original and proposed divider">
      <div class="seam" aria-hidden="true"><b>‹ ›</b></div>`,
    parts: '<div class="bench-lines" aria-hidden="true"></div><span class="object-stamp"></span>',
    sunroom: '<div class="solar-dial" aria-hidden="true"><span></span></div><output class="clock" aria-hidden="true"></output>',
  };
  return `<figure class="stage" data-slot="${slot}">
    <div class="poster"></div><canvas class="frame" aria-hidden="true"></canvas>${copy[system]}
    <figcaption class="camera-label"></figcaption>
  </figure>`;
}

function receipt() {
  return `<aside class="receipt"><dl>
    <div><dt class="fit-label"></dt><dd class="fit-value"></dd></div>
    <div><dt>New purchases</dt><dd class="cost"></dd></div>
    <div><dt>Est. assembly</dt><dd class="assembly"></dd></div>
  </dl><p class="note"></p><a class="production"></a></aside>`;
}

function floorButtons() {
  return Object.entries(rooms).map(([key, { floor, title }]) =>
    `<button type="button" data-room="${key}"><b>${floor}</b><span>${title}</span></button>`).join('');
}

const templates = {
  roomstack: (slot) => `
    <div class="building-banner"><span>Apartment Study</span><strong>ROOM<span>STACK</span></strong></div>
    <div class="tower-layout">
      <aside class="elevator"><div class="floor-buttons" aria-label="Select a floor">${floorButtons()}</div>${nav('roomstack')}</aside>
      ${stage(slot, 'roomstack')}
      <div class="floor-name"><span class="eyebrow">Selected room</span><h2></h2><p class="description"></p></div>
      <div class="building-info">
        <label>Layout <select class="arrangements"></select></label>
        ${receipt()}
        ${roomstackPage ? '<p class="estimate-scope">Before tax and delivery. Assembly excludes moving furniture.</p>' : ''}
      </div>
    </div>`,
  registration: (slot) => `
    <div class="registration-bar"><span class="reg-mark" aria-hidden="true">⨁</span><span>Apartment Study<br><b>Change log</b></span>${nav('registration')}</div>
    <header class="proof-header"><b class="change-number" aria-hidden="true"></b><div><h2></h2><p class="description"></p></div></header>
    ${stage(slot, 'registration')}
    <div class="file-footer"><label>Change to compare <select class="arrangements"></select></label>${receipt()}</div>`,
  parts: (slot) => `
    <div class="counter-sign"><b>PARTS <span>COUNTER</span></b><small>Apartment Study<br>Furniture index</small></div>
    <div class="counter-nav">${nav('parts')}<label>Arrangement <select class="arrangements"></select></label></div>
    <div class="bench">
      <div class="part-index" aria-label="Select a piece"></div>${stage(slot, 'parts')}
      <div class="part-ticket"><p class="eyebrow">Working note / <span class="room-title"></span></p><h2></h2><p class="description"></p><div class="bench-buttons">
        <button type="button" data-spread>Separate parts</button><button type="button" data-context>Show in layout</button>
      </div></div>
    </div>${receipt()}`,
  sunroom: (slot) => `
    <div class="sun-header"><span>Apartment Study</span>${nav('sunroom')}</div>
    <div class="sun-title"><span class="eyebrow">Ambient light study</span><h2></h2><p class="description"></p></div>
    ${stage(slot, 'sunroom')}
    <section class="time-panel" aria-label="Time of day">
      <div class="hour-stops">${hours.map(([hour, label]) => `<button type="button" data-hour="${hour}"><b>${hour}:00</b><span>${label}</span></button>`).join('')}</div>
      <label for="${slot}-hours" class="sr-only">Time of day</label>
      <input id="${slot}-hours" class="hour-range" type="range" min="6" max="23" step=".25" value="17">
    </section>
    <div class="sun-details"><label>Room arrangement <select class="arrangements"></select></label>${receipt()}</div>`,
};

function options(select, records, current) {
  if (!select) return;
  select.replaceChildren(...records.map(([key, title]) => new Option(title, key, false, current === key)));
}

function pointStage(view) {
  const { stage } = view;
  const registration = view.system === 'registration';
  function move(event, pointer) {
    if (referenceOnly || reduce.matches) return;
    view.targetX = clip(pointer.x + (event.clientX - pointer.startX) / 120, -1.15, 1.15);
    view.targetY = clip(pointer.y + (event.clientY - pointer.startY) / 125, -1, 1);
    scene?.invalidate();
  }
  let drag;
  stage.addEventListener('pointerdown', (event) => {
    if (event.target.closest('input, button') || registration || reduce.matches || referenceOnly) return;
    drag = { x: view.targetX, y: view.targetY, startX: event.clientX, startY: event.clientY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', (event) => { if (drag) move(event, drag); });
  stage.addEventListener('pointerleave', () => {
    if (!drag && view.system === 'roomstack') {
      view.targetX = view.targetY = 0;
      scene?.invalidate();
    }
  });
  for (const key of ['pointercancel', 'pointerup']) stage.addEventListener(key, () => { drag = null; });
  const arrows = { ArrowRight: [.27, 0], ArrowLeft: [-.27, 0], ArrowUp: [0, -.24], ArrowDown: [0, .24] };
  stage.addEventListener('keydown', (event) => {
    if (event.target !== stage || reduce.matches || referenceOnly || !Object.hasOwn(arrows, event.key)) return;
    event.preventDefault();
    const [x, y] = arrows[event.key];
    view.targetX = clip(view.targetX + x, -1.15, 1.15);
    view.targetY = clip(view.targetY + y, -1, 1);
    scene?.invalidate();
  });
}

function mount(slot) {
  const viewport = container.querySelector(`[data-preview="${slot}"]`);
  const prior = previews.get(slot);
  if (prior) {
    resize.unobserve(prior.stage);
    intersects.unobserve(prior.stage);
  }
  const system = state[slot];
  viewport.innerHTML = `<article class="shell" data-system="${system}" aria-label="${systems[system].name}">${templates[system](slot)}</article>`;
  const shell = viewport.firstElementChild;
  const stage = shell.querySelector('.stage');
  const view = { shell, stage, system, canvas: stage.querySelector('.frame'), before: stage.querySelector('.before'),
    visible: true, x: 0, y: 0, targetX: 0, targetY: 0, spread: 0, targetSpread: 0,
    time: 17, targetTime: 17, inRoom: false, objectIndex: 0, wipe: 47 };
  const caption = viewport.previousElementSibling?.querySelector('[data-caption]');
  if (caption) caption.textContent = systems[system].caption;
  previews.set(slot, view);
  resize.observe(stage);
  intersects.observe(stage);
  pointStage(view);
}

function applyPalette(slot, view) {
  const picker = byId(`${slot}-palettes`);
  const isRoomstack = view.system === 'roomstack';
  if (picker) picker.hidden = !isRoomstack;
  if (!isRoomstack) return;
  view.shell.dataset.palette = state.colors[slot];
  if (!picker) return;
  for (const button of picker.children) {
    button.setAttribute('aria-pressed', button.dataset.paletteChoice === state.colors[slot]);
  }
}

function wipeTo(view, percent) {
  const input = view.shell.querySelector('.wipe');
  view.wipe = Math.round(percent);
  input.value = view.wipe;
  view.stage.style.setProperty('--wipe', `${view.wipe}%`);
  input.setAttribute('aria-valuetext', `${view.wipe}% original, ${100 - view.wipe}% proposed`);
}

function daylight(view) {
  const hour = view.targetTime;
  const time = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.round((hour % 1) * 60)).padStart(2, '0')}`;
  view.shell.querySelector('.clock').textContent = time;
  view.shell.querySelector('.hour-range').value = hour;
  view.shell.querySelector('.hour-range').setAttribute('aria-valuetext', time);
  view.shell.style.setProperty('--hour-progress', (hour - 6) / 17);
  view.shell.dataset.light = hour < 10 ? 'morning' : hour < 16 ? 'noon' : hour < 20 ? 'golden' : 'night';
  for (const btn of view.shell.querySelectorAll('[data-hour]')) btn.setAttribute('aria-pressed', Number(btn.dataset.hour) === hour);
}

function update() {
  const data = rooms[state.room];
  const index = data.layouts.findIndex(({ key }) => state.layout === key);
  const layout = data.layouts[index];
  const estimate = estimateLayout(layout);
  const otherRoom = state.room === 'bedroom2' ? 'living' : 'bedroom2';
  const baseline = data.layouts[0].key;
  const metric = layout.key === 'bedroom-2-tucked' ? ['~5 in', 'AC clearance']
    : layout.stats.find(([value]) => !value.includes('$')) || layout.stats[0];
  container.dataset.view = state.view;
  container.dataset.device = state.device;
  if (!roomstackPage) {
    byId('room').value = state.room;
    options(byId('layout'), data.layouts.map(({ key, name }) => [key, name]), state.layout);
    byId('secondary').disabled = state.view === 'solo';
  }
  for (const button of document.querySelectorAll('.lab-tools button')) {
    button.setAttribute('aria-pressed', button.dataset.view === state.view || button.dataset.device === state.device);
  }
  const colorComparison = state.primary === 'roomstack' && state.secondary === 'roomstack';
  for (const element of document.querySelectorAll('[data-color-copy]')) element.hidden = !colorComparison;
  for (const element of document.querySelectorAll('[data-design-copy]')) element.hidden = colorComparison;
  for (const slot of slots) {
    if (previews.get(slot)?.system !== state[slot]) mount(slot);
    const view = previews.get(slot);
    applyPalette(slot, view);
    const { shell, system, stage } = view;
    const q = (selector) => shell.querySelector(selector);
    const copy = (selector, value) => { const target = q(selector); if (target) target.textContent = value; };
    const part = data.pieces[view.objectIndex];
    view.object = part[0];
    shell.dataset.screen = state.screen;
    stage.dataset.ready = referenceOnly ? 'false' : stage.dataset.ready || 'false';
    stage.tabIndex = referenceOnly || reduce.matches ? -1 : 0;
    stage.setAttribute('aria-label', `${data.title}, ${layout.name}`);
    copy('.room-title', data.title);
    copy('h2', system === 'parts' ? part[1] : system === 'registration' ? layout.name
      : system === 'sunroom' && state.screen === 'home' ? 'Rooms in the light.' : data.title);
    copy('.description', system === 'parts' ? part[2] : state.screen === 'home' && !roomstackPage ? description[system] : layout.description);
    copy('.object-stamp', view.inRoom || state.screen === 'walk' ? data.title : part[1]);
    copy('.change-number', String(index).padStart(2, '0'));
    copy('.camera-label', referenceOnly ? 'Room reference' : system === 'registration' ? 'Drag the seam' : reduce.matches ? '' : 'Drag to look · arrow keys also work');
    copy('.fit-value', metric[0]);
    copy('.fit-label', metric[1]);
    copy('.cost', purchaseTotal(estimate));
    copy('.assembly', assemblyRange(estimate));
    copy('.note', layout.note);
    const open = q('.production');
    open.textContent = state.screen === 'walk' ? 'Full walkthrough ↗' : 'Full planner ↗';
    open.href = state.screen === 'walk' ? `walkthrough.html#room=${state.room}&layout=${state.layout}`
      : `index.html#layout=${state.layout}&access=1`;
    if (embedded) open.target = '_top';
    if (roomstackPage) q('.launch-walk').href = `walkthrough.html#room=${state.room}&layout=${state.layout}`;
    options(q('.arrangements'), data.layouts.map(({ key, name }) => [key, name]), state.layout);
    q('.poster').style.backgroundImage = `url("assets/design/${data.posters[index]}.webp")`;
    for (const button of shell.querySelectorAll('[data-screen]')) {
      button.setAttribute('aria-pressed', button.dataset.screen === state.screen);
    }
    for (const button of shell.querySelectorAll('[data-room]')) {
      button.setAttribute('aria-pressed', button.dataset.room === state.room);
    }
    if (system === 'parts') {
      const indexBar = q('.part-index');
      if (indexBar.dataset.room !== state.room) {
        indexBar.dataset.room = state.room;
        indexBar.replaceChildren(...data.pieces.map(([, name], i) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.object = i;
          const number = document.createElement('b');
          number.textContent = String(i + 1).padStart(2, '0');
          number.setAttribute('aria-hidden', 'true');
          button.append(number, name);
          return button;
        }));
      }
      for (const btn of indexBar.children) btn.setAttribute('aria-pressed', Number(btn.dataset.object) === view.objectIndex);
      q('[data-spread]').hidden = referenceOnly || state.screen === 'walk';
      q('[data-context]').hidden = referenceOnly || state.screen === 'walk';
      q('[data-spread]').textContent = view.targetSpread ? 'Assemble parts' : 'Separate parts';
      q('[data-context]').textContent = view.inRoom ? 'Back to the bench' : 'Show in layout';
    }
    if (system === 'sunroom') {
      daylight(view);
      q('.time-panel').hidden = referenceOnly;
    }
    if (system === 'registration') {
      q('.before-poster').style.backgroundImage = `url("assets/design/${data.posters[0]}.webp")`;
      wipeTo(view, view.wipe);
    }
  }
  byId('selection').textContent = `${data.title}, ${layout.name}, ${['Home', 'Planner', 'Walkthrough'][screens.indexOf(state.screen)]}`;
  scene?.setState({ ...state, baseline, otherRoom, otherLayout: rooms[otherRoom].layouts[0].key });
  if (!embedded) {
    const url = new URL(location.href);
    const params = { room: state.room, layout: state.layout, screen: state.screen };
    if (!roomstackPage) {
      Object.assign(params, { system: state.primary, against: state.secondary, view: state.view, device: state.device });
      for (const [slot, name] of Object.entries(paletteParams)) params[name] = state.colors[slot];
    }
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    history.replaceState(history.state, '', url);
  }
}

function chooseRoom(value) {
  if (state.room === value) return;
  state.room = value;
  state.layout = rooms[value].layouts[1].key;
  for (const view of previews.values()) {
    view.objectIndex = 0;
    view.targetSpread = 0;
  }
}

if (!roomstackPage) {
  const entries = Object.entries(systems).map(([key, config]) => [key, config.name]);
  for (const slot of ['primary', 'secondary']) {
    options(byId(slot), entries, state[slot]);
    byId(slot).addEventListener('change', (event) => { state[slot] = event.target.value; update(); });
    const picker = byId(`${slot}-palettes`);
    for (const [key, label] of Object.entries(palettes)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.paletteChoice = key;
      button.textContent = label;
      picker.append(button);
    }
    picker.addEventListener('click', (event) => {
      const button = event.target.closest('[data-palette-choice]');
      if (!button) return;
      state.colors[slot] = button.dataset.paletteChoice;
      update();
    });
  }
  options(byId('room'), Object.entries(rooms).map(([key, data]) => [key, data.title]), state.room);
  byId('room').addEventListener('change', (event) => { chooseRoom(event.target.value); update(); });
  byId('layout').addEventListener('change', (event) => { state.layout = event.target.value; update(); });
  for (const button of document.querySelectorAll('.lab-tools button')) button.addEventListener('click', () => {
    Object.assign(state, button.dataset);
    update();
  });
}
container.addEventListener('change', ({ target }) => {
  if (!target.classList.contains('arrangements')) return;
  state.layout = target.value;
  update();
});
container.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  const viewport = button?.closest('[data-preview]');
  if (!viewport) return;
  const view = previews.get(viewport.dataset.preview);
  if (button.dataset.screen) state.screen = button.dataset.screen;
  if (button.dataset.room) chooseRoom(button.dataset.room);
  if (button.dataset.object) {
    view.objectIndex = Number(button.dataset.object);
    view.inRoom = false;
  }
  if (button.hasAttribute('data-spread')) {
    view.inRoom = false;
    view.targetSpread = view.targetSpread ? 0 : 1;
  }
  if (button.hasAttribute('data-context')) view.inRoom = !view.inRoom;
  if (button.dataset.hour) view.targetTime = Number(button.dataset.hour);
  update();
});
container.addEventListener('input', ({ target }) => {
  if (target.type !== 'range') return;
  const view = previews.get(target.closest('[data-preview]').dataset.preview);
  if (target.classList.contains('wipe')) {
    wipeTo(view, Number(target.value));
  } else {
    view.targetTime = Number(target.value);
    daylight(view);
    scene?.invalidate();
  }
});

function showcase() {
  if (!demo || reduce.matches || referenceOnly) return;
  const view = previews.get('primary');
  setTimeout(() => {
    if (document.hidden || reduce.matches) return;
    if (view.system === 'roomstack') chooseRoom(state.room === 'living' ? 'bedroom2' : 'living');
    if (view.system === 'parts') view.targetSpread = 1;
    if (view.system === 'sunroom') view.targetTime = 22;
    if (view.system === 'registration') {
      const initial = view.wipe;
      const started = performance.now();
      function sweep(now) {
        if (reduce.matches || view.stage.matches(':focus-within')) return;
        const amount = Math.min(1, (now - started) / 900);
        wipeTo(view, initial + (78 - initial) * (1 - (1 - amount) ** 3));
        if (amount < 1) requestAnimationFrame(sweep);
      }
      requestAnimationFrame(sweep);
    }
    update();
  }, 1000);
}

if (embedded) window.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.target.closest('a, button, select, input') || !['Space', 'ArrowLeft', 'ArrowRight'].includes(event.code)) return;
  event.preventDefault();
  window.parent.postMessage({ deckDirection: event.shiftKey || event.code === 'ArrowLeft' ? -1 : 1 }, location.origin);
});
reduce.addEventListener('change', update);
update();
if (!referenceOnly) import('./design-lab-scenes.js').then(({ makeScenes }) => {
  scene = makeScenes(() => previews.values(), reduce, () => {
    referenceOnly = true;
    update();
  }, () => {
    referenceOnly = false;
    update();
  });
  update();
  showcase();
}).catch(() => {
  referenceOnly = true;
  update();
});
