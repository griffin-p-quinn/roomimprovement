const slides = [...document.querySelectorAll('.slide')];
const count = document.querySelector('#slide-count');
const dots = document.querySelector('#slide-dots');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const media = document.querySelector('#room-demo');
const caption = document.querySelector('#demo-caption');
const play = document.querySelector('.demo-play');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let clip;
let mediaJob = 0;
let mediaUrl;
let playbackTimer;
let endFrame = false;

const frameSource = (after) => `assets/design/bedroom${after ? '-after' : ''}.webp`;

function showFrame(after) {
  clearTimeout(playbackTimer);
  mediaJob++;
  if (mediaUrl) URL.revokeObjectURL(mediaUrl);
  mediaUrl = undefined;
  endFrame = after;
  media.src = frameSource(after);
  media.alt = after ? 'Bedroom 2 with the bed turned lengthwise' : 'Bedroom 2 in its original layout';
  caption.textContent = after ? 'Bed lengthwise' : 'Scan baseline';
  play.textContent = reducedMotion.matches
    ? (after ? 'Show baseline' : 'Show changed layout')
    : (after ? 'Replay layout change ↻' : 'Play layout change ▶');
}

async function playChange() {
  if (reducedMotion.matches) {
    showFrame(!endFrame);
    return;
  }
  showFrame(false);
  const job = ++mediaJob;
  try {
    clip ||= fetch('assets/design/bedroom-turn.webp').then((response) => {
      if (!response.ok) throw new Error('Layout clip unavailable');
      return response.blob();
    });
    const blob = await clip;
    if (job !== mediaJob) return;
    mediaUrl = URL.createObjectURL(blob);
    const url = mediaUrl;
    const ready = new Image();
    ready.src = url;
    await ready.decode();
    if (job !== mediaJob) return;
    media.src = url;
    media.alt = 'The bed and dresser move into the lengthwise layout';
    caption.textContent = 'Turning the bed';
    play.textContent = 'Restart layout change ↻';
    playbackTimer = setTimeout(() => showFrame(true), 1800);
  } catch {
    clip = undefined;
    if (job === mediaJob) showFrame(true);
  }
}

function show(index, focus = true) {
  const target = slides[index];
  if (!target) return;
  if (slides[current].id === 'room-in-motion') showFrame(false);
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
  window.scrollTo(0, 0);
  if (focus) target.querySelector('h1, h2').focus({ preventScroll: true });
}

function showById(id, focus) {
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

for (const button of document.querySelectorAll('[data-slide]')) {
  button.addEventListener('click', () => showById(button.dataset.slide));
}
previous.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
play.addEventListener('click', playChange);
reducedMotion.addEventListener('change', () => showFrame(false));
document.querySelector('.sample-button').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const isTurned = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!isTurned));
  document.querySelector('.measured').classList.toggle('bed-turned', !isTurned);
  button.textContent = isTurned ? 'Rotate bed' : 'Restore layout';
});
window.addEventListener('hashchange', () => showById(location.hash.slice(1)));
window.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
  if (event.code === 'Space' && !event.target.closest('button, a, input, select')) {
    event.preventDefault();
    show(current + (event.shiftKey ? -1 : 1));
  } else if (event.code === 'ArrowRight' || event.code === 'ArrowLeft') {
    event.preventDefault();
    show(current + (event.code === 'ArrowRight' ? 1 : -1));
  }
});
showFrame(false);
showById(location.hash.slice(1), false);
