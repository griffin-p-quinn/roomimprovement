import { rooms } from './roomstack-layouts.js';
import { assemblyRange, estimateLayout, purchaseTotal } from './walk-estimates.js';

const order = [
  ['bedroom-storklinta-wide', 'assets/current-elevated.webp'],
  ['bath-bamboo', 'assets/design/stack-bath-bamboo.webp'],
  ['living-bistro-lounge', 'assets/previews/living-bistro-lounge.jpg'],
  ['bedroom-storklinta4-brimnes', 'assets/design/bedroom-after.webp'],
  ['bath-current', 'assets/design/stack-bath-current.webp'],
  ['living-open-host', 'assets/previews/living-open-host.jpg'],
  ['bedroom-ivar-slim', 'assets/design/bedroom.webp'],
  ['living-reading-corner', 'assets/previews/living-reading-corner.jpg'],
  ['bedroom-twin-dark-oak', 'assets/current-bed.webp'],
  ['living-open-center', 'assets/design/stack-living-open.jpg'],
];
const byId = (id) => document.getElementById(id);
const records = Object.entries(rooms).flatMap(([room, { title, layouts }]) => layouts.map((layout) => ({ room, title, layout })));
const scenes = order.map(([key, image]) => ({
  ...records.find(({ layout }) => key === layout.key), image,
}));
const url = new URL(location.href);
const requestedRoom = url.searchParams.get('room');
let active = scenes.findIndex(({ layout }) => layout.key === url.searchParams.get('layout'));
if (active < 0) active = Math.max(0, scenes.findIndex(({ room }) => room === requestedRoom));

const theatre = byId('theatre');
const canvas = byId('stack-canvas');
const pane = byId('view');
const instructions = byId('view-instructions');
const list = byId('scene-list');
const heroLinks = [...document.querySelectorAll('.hero-rooms a')];
const galleryButton = [...document.querySelectorAll('#previous-scene, #next-scene')];
const arrows = [...document.querySelectorAll('[data-turn], #reset-camera')];
const playButton = document.querySelector('[data-play]');
const playLabel = playButton.querySelector('[data-play-label]');
const movePad = document.querySelector('.move-controls');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const moveKeys = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  a: 'left', d: 'right', w: 'up', s: 'down',
};
const turnKeys = {
  ArrowLeft: [-.27, 0], ArrowRight: [.27, 0], ArrowUp: [0, .17], ArrowDown: [0, -.17],
};
let stage, playing = false, ready = false, completed = false;
let paused = motion.matches;
let scrollTimer;
let choosing = false;
let drag;
let swipe;
let swipedAt = -Infinity;

const buttons = scenes.map(({ title, layout, image }, index) => {
  const li = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  const thumbnail = new Image();
  thumbnail.src = image;
  thumbnail.alt = '';
  thumbnail.draggable = false;
  thumbnail.loading = 'lazy';
  const room = document.createElement('small');
  room.textContent = title;
  const name = document.createElement('b');
  name.textContent = layout.name;
  button.append(thumbnail, room, name);
  li.append(button);
  list.append(li);
  button.addEventListener('click', (event) => {
    if (event.detail === 0 || performance.now() - swipedAt > 320) choose(index, true);
  });
  return button;
});

function announce(message) {
  byId('scene-status').textContent = message;
}

function showControls() {
  playButton.disabled = !ready;
  playButton.setAttribute('aria-pressed', String(playing));
  playLabel.textContent = playing ? 'Exit play mode' : 'Play the cutaway';
  theatre.dataset.playing = String(playing);
  movePad.hidden = !playing;
  for (const control of arrows) control.disabled = !ready;
  instructions.textContent = !ready ? 'Room reference · browse layouts below'
    : playing ? completed ? 'Marker reached. Try another layout.' : 'Arrow keys, WASD or touch · reach the brass marker'
      : 'Drag to rotate · arrows also work';
}

function setMotion(value) {
  paused = value;
  document.documentElement.dataset.motion = paused ? 'paused' : 'active';
  const control = byId('motion');
  control.textContent = paused ? 'Resume motion' : 'Pause motion';
  control.setAttribute('aria-pressed', String(paused));
  stage?.pause(paused);
}

function centerCard(immediate = false) {
  if (list.scrollWidth <= list.clientWidth + 1) return;
  const frame = list.getBoundingClientRect();
  const card = buttons[active].getBoundingClientRect();
  choosing = true;
  list.scrollTo({ left: list.scrollLeft + card.left + card.width / 2 - (frame.left + frame.width / 2),
    behavior: paused || immediate ? 'instant' : 'smooth' });
}

function choose(index, scroll) {
  const next = (index + scenes.length) % scenes.length;
  if (next !== active) completed = false;
  active = next;
  const { room, title, layout, image } = scenes[active];
  const estimate = estimateLayout(layout);
  byId('scene-room').textContent = title;
  byId('detail-room').textContent = title;
  byId('scene-layout').textContent = layout.name;
  byId('detail-title').textContent = layout.name;
  byId('detail-description').textContent = layout.description + (layout.tvPreview ? ' TV shown for sightlines only. Support rating unverified.' : '');
  byId('poster').src = image;
  byId('stack-cost').textContent = purchaseTotal(estimate) + (estimate.includesUnverified ? '*' : '');
  byId('stack-history').href = estimate.lines.length ? 'prices.html?layout=' + layout.key : 'prices.html';
  byId('stack-history').textContent = (estimate.includesUnverified ? '* Saved price · ' : '') + (estimate.lines.length ? 'Price history ↗' : 'All prices ↗');
  byId('stack-time').textContent = assemblyRange(estimate);
  byId('planner-renders').href = 'index.html#layout=' + layout.key + '&tab=renders';
  byId('plan-layout').href = `index.html#layout=${layout.key}&access=1`;
  byId('walk-layout').href = `walkthrough.html#room=${room}&layout=${layout.key}`;
  pane.setAttribute('aria-label', `${title}, ${layout.name}`);
  for (const link of heroLinks) {
    if (link.dataset.room === room) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  for (const [i, button] of buttons.entries()) button.setAttribute('aria-pressed', String(i === active));
  if (stage && !stage.select(room, layout.key) && playing) {
    stage.play(false);
    playing = false;
  }
  showControls();
  if (scroll) centerCard();
  url.searchParams.set('room', room);
  url.searchParams.set('layout', layout.key);
  history.replaceState(history.state, '', url);
  announce(`${title}. ${layout.name}. ${purchaseTotal(estimate)}. Assembly: ${assemblyRange(estimate)}.`);
}

function step(delta) {
  choose(active + delta, true);
}

function releaseMoves() {
  for (const name of Object.values(moveKeys)) stage?.move(name, false);
}

function togglePlay() {
  if (!ready) return;
  completed = false;
  playing = stage.play(!playing);
  showControls();
  if (playing) {
    pane.focus({ preventScroll: true });
    announce('Play mode. Walk to the brass marker using arrow keys, WASD or the touch controls.');
  } else {
    playButton.focus({ preventScroll: true });
    announce('Room rotation available.');
  }
}

galleryButton[0].addEventListener('click', () => step(-1));
galleryButton[1].addEventListener('click', () => step(1));
for (const link of heroLinks) {
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const room = link.dataset.room;
    if (scenes[active].room !== room) choose(scenes.findIndex((scene) => scene.room === room), true);
  });
}
byId('reset-camera').addEventListener('click', () => stage?.reset());
byId('motion').addEventListener('click', () => setMotion(!paused));
motion.addEventListener('change', (event) => setMotion(event.matches));
playButton.addEventListener('click', togglePlay);
for (const control of document.querySelectorAll('[data-turn]')) {
  control.addEventListener('click', () => stage?.orbit(Number(control.dataset.turn) * .40, 0));
}
list.addEventListener('keydown', (event) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  step(event.key === 'ArrowLeft' ? -1 : 1);
  buttons[active].focus({ preventScroll: true });
});
list.addEventListener('wheel', () => { choosing = false; }, { passive: true });
list.addEventListener('pointerdown', (event) => {
  choosing = false;
  if (event.button !== 0 || !event.isPrimary) return;
  swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, left: list.scrollLeft, dragging: false };
});
list.addEventListener('pointermove', (event) => {
  if (!swipe || event.pointerId !== swipe.id) return;
  const x = event.clientX - swipe.x;
  if (!swipe.dragging) {
    if (Math.abs(x) < 9 || Math.abs(x) < Math.abs(event.clientY - swipe.y)) return;
    swipe.dragging = true;
    list.dataset.dragging = 'true';
    choosing = true;
    list.setPointerCapture(event.pointerId);
  }
  list.scrollLeft = swipe.left - x;
});
for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  list.addEventListener(eventName, (event) => {
    if (!swipe || event.pointerId !== swipe.id || eventName === 'lostpointercapture' && event.target !== list) return;
    const drag = swipe;
    swipe = null;
    if (!drag.dragging) return;
    delete list.dataset.dragging;
    swipedAt = performance.now();
    const distance = event.clientX - drag.x;
    if (eventName === 'pointerup' && Math.abs(distance) > 35) step(distance < 0 ? 1 : -1);
    else centerCard();
  });
}
list.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  if (choosing) return;
  scrollTimer = setTimeout(() => {
    const bounds = list.getBoundingClientRect();
    const midpoint = bounds.left + bounds.width / 2;
    let nearest = active;
    let distance = Infinity;
    for (const [index, button] of buttons.entries()) {
      const { left, width } = button.getBoundingClientRect();
      const offset = Math.abs(midpoint - left - width / 2);
      if (offset < distance) {
        nearest = index;
        distance = offset;
      }
    }
    if (nearest !== active) choose(nearest, false);
  }, 105);
}, { passive: true });

pane.addEventListener('pointerdown', (event) => {
  if (!ready || playing || event.button !== 0 || !event.isPrimary) return;
  drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
  pane.setPointerCapture(event.pointerId);
});
pane.addEventListener('pointermove', (event) => {
  if (!drag || event.pointerId !== drag.id) return;
  stage?.orbit((drag.x - event.clientX) * .0115, (event.clientY - drag.y) * .006);
  drag.x = event.clientX;
  drag.y = event.clientY;
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  pane.addEventListener(name, () => { drag = null; });
}
for (const button of movePad.querySelectorAll('button')) {
  const direction = button.dataset.move;
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    stage?.move(direction, true);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(name, () => stage?.move(direction, false));
  }
  button.addEventListener('click', (event) => {
    if (event.detail !== 0) return;
    stage?.move(direction, true);
    setTimeout(() => stage?.move(direction, false), 165);
  });
}
window.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (playing && event.key === 'Escape') {
    event.preventDefault();
    togglePlay();
    return;
  }
  if (playing && (event.target === pane || movePad.contains(event.target)) && Object.hasOwn(moveKeys, event.key)) {
    event.preventDefault();
    stage?.move(moveKeys[event.key], true);
  } else if (!playing && event.target === pane && Object.hasOwn(turnKeys, event.key)) {
    event.preventDefault();
    stage?.orbit(...turnKeys[event.key]);
  }
});
window.addEventListener('keyup', (event) => {
  if (Object.hasOwn(moveKeys, event.key)) stage?.move(moveKeys[event.key], false);
});
pane.addEventListener('blur', releaseMoves);
window.addEventListener('blur', releaseMoves);
new ResizeObserver(() => centerCard(true)).observe(list);
setMotion(paused);
choose(active, false);
if (window.WebGL2RenderingContext) import('./roomstack-stage.js').then(({ createStage }) => {
  stage = createStage(canvas, pane, {
    fallback: () => {
      ready = playing = false;
      theatre.dataset.ready = 'false';
      showControls();
    },
    recovered: () => {
      if (ready) return;
      ready = true;
      theatre.dataset.ready = 'true';
      showControls();
    },
    result: () => {
      completed = true;
      showControls();
      announce('Brass marker reached. Choose another layout or keep exploring.');
    },
  });
  stage?.pause(paused);
  const { room, layout } = scenes[active];
  stage?.select(room, layout.key);
}).catch(() => {
  ready = false;
  showControls();
});
