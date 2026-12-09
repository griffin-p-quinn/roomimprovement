const slides = [...document.querySelectorAll('.slide')];
const dots = document.querySelector('#slide-dots');
const count = document.querySelector('#slide-count');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let phaseTimer;
let fieldTimer;
let animationFrame;
const legacy = { 'room-in-motion': 'threshold', journal: 'field-notes', measured: 'evidence',
  'after-hours': 'threshold', 'layout-index': 'layout-exchange' };

const videos = [...document.querySelectorAll('[data-film]')];
const manuallyPaused = new WeakSet();
for (const video of videos) {
  const section = video.closest('.slide');
  const toggle = section.querySelector('.film-toggle');
  const label = () => { toggle.textContent = video.paused ? 'Play video' : 'Pause video'; };
  const play = () => {
    video.muted = true;
    video.play().catch(label);
  };
  toggle.addEventListener('click', () => {
    if (video.paused) {
      manuallyPaused.delete(video);
      play();
    } else {
      manuallyPaused.add(video);
      video.pause();
    }
  });
  for (const button of section.querySelectorAll('[data-seek]')) {
    button.addEventListener('click', () => {
      manuallyPaused.add(video);
      video.pause();
      const seek = () => { video.currentTime = Number(button.dataset.seek); };
      if (video.readyState) seek();
      else {
        video.addEventListener('loadedmetadata', seek, { once: true });
        video.load();
      }
    });
  }
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  video.addEventListener('error', label);
  label();
}

const range = document.querySelector('#bed-turn');
const outline = document.querySelector('.plan-outline');
const phase = document.querySelector('#evidence-phase');

function setTurn(value) {
  range.value = value;
  outline.style.setProperty('--turn', String(value / 100));
  const state = value === 0 ? 'Original layout' : value === 100 ? 'Bed lengthwise' : 'Turning the bed';
  if (phase.textContent !== state) {
    phase.textContent = state;
    range.setAttribute('aria-valuetext', state);
  }
}

function animateTurn() {
  setTurn(0);
  phaseTimer = setTimeout(() => {
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1050);
      setTurn(Math.round(100 * t * t * (3 - 2 * t)));
      if (t < 1) animationFrame = requestAnimationFrame(tick);
    };
    animationFrame = requestAnimationFrame(tick);
  }, 440);
}

range.addEventListener('input', () => {
  clearTimeout(phaseTimer);
  cancelAnimationFrame(animationFrame);
  setTurn(Number(range.value));
});

const field = document.querySelector('#field-notes');
const fieldStage = document.querySelector('#field-stage');
const spreadButtons = [...document.querySelectorAll('[data-spread]')];
function changeSpread(stage) {
  field.dataset.spread = stage;
  fieldStage.textContent = stage === 'before' ? 'Before' : 'After';
  for (const button of spreadButtons) button.setAttribute('aria-pressed', String(button.dataset.spread === stage));
}
for (const button of spreadButtons) button.addEventListener('click', () => {
  clearTimeout(fieldTimer);
  changeSpread(button.dataset.spread);
});

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const samples = new Map([...document.querySelectorAll('[data-sample]')].map((card) => [card.dataset.sample, card]));
let pinned = ['shift', 'warm'];
function updateComparison() {
  const chosen = pinned.map((id) => samples.get(id));
  document.querySelector('#pinned-layouts').textContent = chosen.map((card) => card.querySelector('h3').textContent).join(' / ') || 'Choose two layouts';
  document.querySelector('#price-difference').textContent = chosen.length === 2
    ? `${currency.format(Math.abs(Number(chosen[0].dataset.price) - Number(chosen[1].dataset.price)))} difference`
    : 'Add a layout to compare';
  for (const [id, card] of samples) {
    const button = card.querySelector('[data-pin]');
    const isPinned = pinned.includes(id);
    button.setAttribute('aria-pressed', String(isPinned));
    button.textContent = isPinned ? 'Pinned' : 'Pin';
    button.setAttribute('aria-label', `${isPinned ? 'Unpin' : 'Pin'} ${card.querySelector('h3').textContent}`);
  }
}
for (const [id, card] of samples) card.querySelector('[data-pin]').addEventListener('click', () => {
  pinned = pinned.includes(id) ? pinned.filter((value) => value !== id) : [...pinned.slice(-1), id];
  updateComparison();
});
const filters = [...document.querySelectorAll('[data-filter]')];
for (const button of filters) button.addEventListener('click', () => {
  for (const other of filters) other.setAttribute('aria-pressed', String(button === other));
  for (const card of samples.values()) {
    const { filter } = button.dataset;
    card.hidden = filter === 'budget' && Number(card.dataset.price) >= 100 || filter === 'assembly' && Number(card.dataset.build) > 0;
  }
});
updateComparison();

function syncMotion() {
  const target = slides[current];
  for (const video of videos) {
    if (target.contains(video) && !reduce.matches && !document.hidden && !manuallyPaused.has(video)) video.play().catch(() => {});
    else video.pause();
  }
}

function show(index, focus = true) {
  const target = slides[index];
  if (!target) return;
  clearTimeout(phaseTimer);
  clearTimeout(fieldTimer);
  cancelAnimationFrame(animationFrame);
  current = index;
  for (const [i, slide] of slides.entries()) {
    slide.hidden = i !== current;
    if (i === current) dots.children[i].setAttribute('aria-current', 'step');
    else dots.children[i].removeAttribute('aria-current');
  }
  count.textContent = `${current + 1} / ${slides.length}`;
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  if (location.hash !== `#${target.id}`) history.replaceState(null, '', `#${target.id}`);
  if (focus) {
    window.scrollTo(0, 0);
    target.querySelector('h1, h2').focus({ preventScroll: true });
  }
  syncMotion();
  if (target.id === 'evidence') {
    if (reduce.matches) setTurn(0);
    else animateTurn();
  }
  if (target === field) {
    changeSpread('before');
    if (!reduce.matches) fieldTimer = setTimeout(() => changeSpread('after'), 1450);
  }
}

function showById(requested, focus) {
  const id = legacy[requested] || requested;
  const index = slides.findIndex((slide) => slide.id === id);
  show(index >= 0 ? index : 0, focus);
}

for (const [index, slide] of slides.entries()) {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', slide.querySelector('h1, h2').textContent.replace(/\s+/g, ' ').trim());
  dot.addEventListener('click', () => show(index));
  dots.append(dot);
}
for (const button of document.querySelectorAll('[data-jump]')) {
  button.addEventListener('click', () => showById(button.dataset.jump));
}
previous.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
reduce.addEventListener('change', () => {
  clearTimeout(phaseTimer);
  clearTimeout(fieldTimer);
  cancelAnimationFrame(animationFrame);
  syncMotion();
});
document.addEventListener('visibilitychange', syncMotion);
window.addEventListener('hashchange', () => showById(location.hash.slice(1)));
window.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
  const interactive = event.target.closest('button, a, input, select');
  if (event.code === 'Space' && !interactive) {
    event.preventDefault();
    show(current + (event.shiftKey ? -1 : 1));
  } else if ((event.code === 'ArrowRight' || event.code === 'ArrowLeft') && !event.target.closest('input, select')) {
    event.preventDefault();
    show(current + (event.code === 'ArrowRight' ? 1 : -1));
  }
});
showById(location.hash.slice(1), false);
