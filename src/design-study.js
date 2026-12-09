const slides = [...document.querySelectorAll('.slide')];
const dots = document.querySelector('#slide-dots');
const count = document.querySelector('#slide-count');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
const former = {
  threshold: 'roomstack', 'room-in-motion': 'roomstack', evidence: 'registration', measured: 'registration',
  'field-notes': 'sunroom', 'after-hours': 'sunroom', journal: 'sunroom',
  'layout-exchange': 'parts-counter', 'layout-index': 'parts-counter', recommendation: 'comparison',
};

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
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  video.addEventListener('error', label);
  label();
}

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
  current = index;
  for (const [i, slide] of slides.entries()) {
    slide.hidden = i !== current;
    const demo = slide.querySelector('iframe');
    if (demo) {
      if (i === index && !demo.hasAttribute('src')) demo.src = demo.dataset.src;
      else if (i !== index && demo.hasAttribute('src')) demo.removeAttribute('src');
    }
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
}

function showById(requested, focus) {
  const id = Object.hasOwn(former, requested) ? former[requested] : requested;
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
reduce.addEventListener('change', syncMotion);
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
window.addEventListener('message', (event) => {
  const demo = slides[current].querySelector('iframe');
  if (event.origin !== location.origin || !demo || event.source !== demo.contentWindow) return;
  const direction = event.data?.deckDirection;
  if (direction === 1 || direction === -1) show(current + direction);
});
showById(location.hash.slice(1), false);
