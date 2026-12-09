import { annexOptions } from './annex-data.js';
import { livingRefreshOptions, usd } from './living-refresh.js';
import { assemblyRange, estimateLayout } from './walk-estimates.js';

const byId = (id) => document.getElementById(id);
const container = byId('comparison');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const previews = new Map();
const labels = { bedroom2: 'Bedroom 2', living: 'Living room' };
const rooms = {
  bedroom2: ['bedroom-2-current', 'bedroom-2-tucked', 'bedroom-2-desk-cart']
    .map((key) => annexOptions.find((option) => option.key === key)),
  living: [{ key: 'living-current', name: 'Current living room', shopping: [],
    description: 'A measured reconstruction of the sectional, entry, window bar and hall tables.',
    note: 'The shell and large furniture are measured. Check smaller objects and placements in person.',
    stats: [['~7 in', 'Sofa-to-table gap']] },
    ...['living-open-center', 'living-warm-reset'].map((key) => livingRefreshOptions.find((option) => option.key === key))],
};

const systems = {
  threshold: { name: 'Threshold', caption: 'Playable front door', title: 'Come on in.', sub: 'A playable apartment at full scale.',
    nav: ['Entrance', 'Layouts', 'Explore'], stage: 'Look around', action: 'Step inside' },
  evidence: { name: 'Evidence Room', caption: 'Architectural drawing set', title: 'A room, on record.', sub: 'Measured rooms, working clearances and a record of the changes.',
    nav: ['Project', 'Drawing set', 'Eye level'], stage: 'Measured model', action: 'Open drawing set' },
  field: { name: 'Field Notes', caption: 'Interactive design journal', title: 'The space between.', sub: 'A journal of ordinary rooms and the changes that make them easier to live in.',
    nav: ['Cover', 'Read the room', 'On location'], stage: 'Before / after', action: 'Read the first chapter' },
  exchange: { name: 'Layout Exchange', caption: 'Room editions and costs', title: 'Make it fit.', sub: 'An index of room arrangements you can price, test and walk through.',
    nav: ['Index', 'Compare options', 'Try it'], stage: 'Room viewer', action: 'Browse the editions' },
};
const screenKeys = ['home', 'plan', 'walk'];
const query = new URLSearchParams(location.search);
const initialRoom = Object.hasOwn(rooms, query.get('room')) ? query.get('room') : 'bedroom2';
const initialLayout = rooms[initialRoom].some(({ key }) => query.get('layout') === key)
  ? query.get('layout') : rooms[initialRoom][0].key;
const state = {
  room: initialRoom, layout: initialLayout, scrub: 1,
  screen: screenKeys.includes(query.get('screen')) ? query.get('screen') : 'home',
  primary: Object.hasOwn(systems, query.get('system')) ? query.get('system') : 'threshold',
  secondary: Object.hasOwn(systems, query.get('against')) ? query.get('against') : 'evidence',
  view: query.get('view') === 'solo' ? 'solo' : 'pair',
  device: query.get('device') === 'phone' ? 'phone' : 'desktop',
};

const posters = {
  'bedroom-2-current': 'bedroom', 'bedroom-2-tucked': 'bedroom-after', 'bedroom-2-desk-cart': 'bedroom',
  'living-current': 'living', 'living-open-center': 'shifted', 'living-warm-reset': 'living',
};
const hero = {
  threshold: ['The apartment', 'Choose a layout', 'Inside the room'],
  evidence: ['Project abstract', 'Fit & clearance', 'View at eye level'],
  field: ['A case study', 'Furniture in motion', 'The room at eye level'],
  exchange: ['Layout index', 'Compare editions', 'Try this edition'],
};
const cameraHints = {
  threshold: 'Drag or use arrow keys to look around',
  evidence: 'Drag or use arrow keys to adjust the view',
  field: 'Drag or scrub to shift the camera',
  exchange: 'Drag or use arrow keys to turn the room',
};

function selectOptions(select, options, value) {
  select.replaceChildren(...options.map(([key, label]) => new Option(label, key, false, value === key)));
}

const resize = new ResizeObserver(() => scenes?.invalidate());
const intersects = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const preview = previews.get(entry.target.dataset.slot);
    if (preview?.stage === entry.target) preview.visible = entry.isIntersecting;
  }
  scenes?.invalidate();
});
let scenes;
let fallback = typeof WebGL2RenderingContext === 'undefined';

function addCameraInput(preview) {
  const { stage } = preview;
  let drag;
  function aim(event) {
    if (motion.matches || fallback) return;
    const rect = stage.getBoundingClientRect();
    const clamp = (value) => Math.min(1, Math.max(-1, value));
    preview.pointerX = clamp(drag ? drag.x + (event.clientX - drag.startX) / 115
      : ((event.clientX - rect.left) / rect.width - .5) * 2);
    preview.pointerY = clamp(drag ? drag.y + (event.clientY - drag.startY) / 115
      : ((event.clientY - rect.top) / rect.height - .5) * 2);
    scenes?.invalidate();
  }
  const arrow = { ArrowLeft: [-.35, 0], ArrowRight: [.35, 0], ArrowUp: [0, -.3], ArrowDown: [0, .3] };
  stage.addEventListener('keydown', (event) => {
    if (motion.matches || fallback || !Object.hasOwn(arrow, event.key)) return;
    event.preventDefault();
    const [x, y] = arrow[event.key];
    preview.pointerX = Math.min(1, Math.max(-1, preview.pointerX + x));
    preview.pointerY = Math.min(1, Math.max(-1, preview.pointerY + y));
    scenes?.invalidate();
  });
  stage.addEventListener('pointerdown', (event) => {
    if (event.target.closest('a, button, input')) return;
    drag = { x: preview.pointerX, y: preview.pointerY, startX: event.clientX, startY: event.clientY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', (event) => {
    if (drag || event.pointerType === 'mouse') aim(event);
  });
  for (const name of ['pointerup', 'pointercancel']) {
    stage.addEventListener(name, () => { drag = null; });
  }
  stage.addEventListener('pointerleave', () => {
    if (drag) return;
    preview.pointerX = 0;
    preview.pointerY = 0;
    scenes?.invalidate();
  });
}

function renderPreview(slot) {
  const system = state[slot];
  const config = systems[system];
  const viewport = container.querySelector(`[data-preview="${slot}"]`);
  const old = previews.get(slot);
  if (old) {
    resize.unobserve(old.stage);
    intersects.unobserve(old.stage);
  }

  viewport.innerHTML = `
    <article class="shell" data-system="${system}" data-screen="${state.screen}" aria-label="${config.name}">
      <header class="frame-head">
        <span class="brand"><i aria-hidden="true"></i>Apartment Study</span>
        <nav aria-label="${config.name} pages">${config.nav.map((page, i) =>
          `<button data-screen-button="${screenKeys[i]}" type="button">${page}</button>`).join('')}</nav>
      </header>
      <div class="body-grid">
        <div class="headline">
          <p class="eyebrow"></p>
          <h2></h2>
          <p class="intro"></p>
          <button class="enter" type="button" data-enter>${config.action} <span aria-hidden="true">↗</span></button>
        </div>
        <figure class="stage" data-slot="${slot}">
          <div class="stage-poster"></div>
          <canvas aria-hidden="true"></canvas>
          <div class="depth-frame" aria-hidden="true"></div>
          <div class="stage-tag"><i aria-hidden="true"></i><span></span></div>
          <div class="stage-mark" aria-hidden="true"></div>
          <figcaption class="camera-hint">${cameraHints[system]}</figcaption>
        </figure>
        <div class="choices" aria-label="${config.name} layout choices">
          <span class="choice-label"></span>
          <div class="layout-buttons"></div>
          <div class="timeline">
            <label for="${slot}-scrub">Original <span>Proposed</span></label>
            <input id="${slot}-scrub" type="range" min="0" max="100" value="100" aria-label="Scrub between original and proposed layout">
          </div>
        </div>
        <aside class="inspector">
          <p class="inspector-title"></p>
          <dl class="metrics">
            <div><dt class="fit-label"></dt><dd class="fit-value"></dd></div>
            <div><dt>New purchases</dt><dd class="cost"></dd></div>
            <div><dt>Assembly</dt><dd class="assembly"></dd></div>
          </dl>
          <p class="fit-note"></p>
          <a class="production-link"></a>
        </aside>
      </div>
    </article>`;
  const shell = viewport.firstElementChild;
  const stage = shell.querySelector('.stage');
  const canvas = stage.querySelector('canvas');
  const preview = { shell, system, stage, canvas, context: canvas.getContext('2d'),
    screen: state.screen, visible: true, x: 0, y: 0, pointerX: 0, pointerY: 0, scrub: state.scrub };
  viewport.previousElementSibling.querySelector('[data-caption]').textContent = config.caption;
  previews.set(slot, preview);
  resize.observe(stage);
  intersects.observe(stage);
  addCameraInput(preview);
}

function refresh() {
  const layouts = rooms[state.room];
  const layout = layouts.find(({ key }) => key === state.layout);
  const baseline = layouts[0].key;
  const fit = layout.key === 'bedroom-2-tucked' ? ['~5 in', 'AC clearance'] : layout.stats[0];
  const estimate = estimateLayout(layout);
  state.scrub = layout.key === baseline ? 1 : state.scrub;
  container.dataset.view = state.view;
  container.dataset.device = state.device;
  byId('secondary').disabled = state.view === 'solo';
  byId('play-change').disabled = !scenes || fallback || motion.matches;
  selectOptions(byId('layout'), layouts.map(({ key, name }) => [key, name]), state.layout);
  for (const button of document.querySelectorAll('[data-view], [data-device]')) {
    button.setAttribute('aria-pressed', button.dataset.view === state.view || button.dataset.device === state.device);
  }

  for (const slot of ['primary', 'secondary']) {
    if (previews.get(slot)?.system !== state[slot]) renderPreview(slot);
    const preview = previews.get(slot);
    const { shell, system, stage } = preview;
    const config = systems[system];
    preview.screen = state.screen;
    preview.scrub = state.scrub;
    shell.dataset.screen = state.screen;
    const screenIndex = screenKeys.indexOf(state.screen);
    const setText = (selector, value) => { shell.querySelector(selector).textContent = value; };
    setText('.eyebrow', state.screen === 'home' ? hero[system][0] : `${labels[state.room]} / ${hero[system][screenIndex]}`);
    setText('h2', state.screen === 'home' ? config.title : state.screen === 'walk' ? labels[state.room] : layout.name);
    setText('.intro', state.screen === 'home' ? config.sub : layout.description);
    setText('.stage-tag span', `${config.stage} · ${labels[state.room]}`);
    setText('.stage-mark', fit[0]);
    setText('.choice-label', system === 'exchange' ? 'Room editions' : 'Room layouts');
    setText('.inspector-title', state.screen === 'home' ? layout.name : 'Layout details');
    setText('.fit-label', fit[1]);
    setText('.fit-value', fit[0]);
    setText('.cost', estimate.cents ? usd(estimate.cents) : '$0');
    setText('.assembly', assemblyRange(estimate));
    setText('.fit-note', layout.note);
    const open = shell.querySelector('.production-link');
    open.textContent = state.screen === 'walk' ? 'Open the full walkthrough ↗' : 'Open the full planner ↗';
    open.href = state.screen === 'walk'
      ? `walkthrough.html#room=${state.room}&layout=${state.layout}`
      : `index.html#layout=${state.layout}&access=1`;
    shell.querySelector('.enter').hidden = state.screen !== 'home';
    for (const button of shell.querySelectorAll('[data-screen-button]')) {
      button.setAttribute('aria-pressed', button.dataset.screenButton === state.screen);
    }

    const buttons = shell.querySelector('.layout-buttons');
    if (buttons.dataset.room !== state.room) {
      buttons.dataset.room = state.room;
      buttons.replaceChildren(...layouts.map(({ key, name }, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.layout = key;
        const index = document.createElement('span');
        index.textContent = String(i + 1).padStart(2, '0');
        index.setAttribute('aria-hidden', 'true');
        button.append(index, name);
        return button;
      }));
    }
    for (const button of buttons.children) button.setAttribute('aria-pressed', button.dataset.layout === state.layout);
    shell.querySelector('.timeline').hidden = layout.key === baseline || system !== 'field' || fallback;
    shell.querySelector('input').value = Math.round(state.scrub * 100);
    shell.querySelector('input').setAttribute('aria-valuetext', `${Math.round(state.scrub * 100)}% toward proposed layout`);
    stage.querySelector('.stage-poster').style.backgroundImage = `url("assets/design/${posters[layout.key]}.webp")`;
    stage.dataset.ready = fallback ? 'false' : stage.dataset.ready || 'false';
    stage.tabIndex = fallback || motion.matches || !scenes ? -1 : 0;
    stage.setAttribute('aria-label', `${labels[state.room]}, ${layout.name}`);
    setText('.camera-hint', fallback ? 'Room reference image' : motion.matches ? 'Reduced motion' : cameraHints[system]);
  }

  byId('selection').textContent = `${labels[state.room]}, ${layout.name}, ${state.screen === 'plan' ? 'Planner' : state.screen === 'walk' ? 'Walkthrough' : 'Home'}`;
  scenes?.show(state.room, state.layout, baseline);
  scenes?.invalidate();
  const url = new URL(location.href);
  for (const [key, value] of Object.entries({ system: state.primary, against: state.secondary, room: state.room,
    layout: state.layout, screen: state.screen, view: state.view, device: state.device })) {
    url.searchParams.set(key, value);
  }
  history.replaceState(history.state, '', url);
}

selectOptions(byId('room'), Object.entries(labels), state.room);
const systemOptions = Object.entries(systems).map(([key, { name }]) => [key, name]);
for (const slot of ['primary', 'secondary']) selectOptions(byId(slot), systemOptions, state[slot]);
for (const key of ['primary', 'secondary', 'room', 'layout']) {
  byId(key).addEventListener('change', (event) => {
    state[key] = event.currentTarget.value;
    if (key === 'room') state.layout = rooms[state.room][0].key;
    state.scrub = 1;
    refresh();
  });
}
for (const button of document.querySelectorAll('[data-view], [data-device]')) {
  button.addEventListener('click', () => {
    Object.assign(state, button.dataset);
    refresh();
  });
}
byId('play-change').addEventListener('click', () => {
  if (state.layout === rooms[state.room][0].key) state.layout = rooms[state.room][1].key;
  state.scrub = 1;
  refresh();
  scenes?.replay();
});
container.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.screenButton) state.screen = button.dataset.screenButton;
  if (button.dataset.layout && button.dataset.layout !== state.layout) {
    state.layout = button.dataset.layout;
    state.scrub = 1;
  }
  if (button.hasAttribute('data-enter')) {
    state.screen = button.closest('.shell').dataset.system === 'threshold' ? 'walk' : 'plan';
    refresh();
    button.closest('.shell').querySelector('[aria-pressed="true"]').focus();
    return;
  }
  refresh();
});
container.addEventListener('input', (event) => {
  state.scrub = Number(event.target.value) / 100;
  for (const preview of previews.values()) {
    preview.scrub = state.scrub;
    const range = preview.shell.querySelector('input');
    range.value = event.target.value;
    range.setAttribute('aria-valuetext', `${range.value}% toward proposed layout`);
  }
  scenes?.invalidate();
});
motion.addEventListener('change', () => {
  for (const preview of previews.values()) preview.pointerX = preview.pointerY = 0;
  refresh();
});

refresh();
if (!fallback) {
  import('./design-lab-scenes.js').then(({ makeScenes }) => {
    scenes = makeScenes(() => previews.values(), motion, () => {
      fallback = true;
      refresh();
    }, () => {
      fallback = false;
      refresh();
    });
    refresh();
  }).catch(() => {
    fallback = true;
    refresh();
  });
}
