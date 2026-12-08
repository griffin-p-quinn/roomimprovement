import * as THREE from 'three';
import { buildWalkHome, walkStarts } from './walk-home.js';
import { movePlayer, shimmyRadius, walkable, walkRadius } from './walk-physics.js';
import { walkAvatar } from './walk-avatar.js';

const byId = (id) => document.getElementById(id);
const canvas = byId('walk-canvas');
const mobile = matchMedia('(any-pointer: coarse)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touchToggle = byId('touch-toggle');
function showTouch(visible) {
  document.body.dataset.touch = String(visible);
  touchToggle.setAttribute('aria-pressed', String(visible));
}
showTouch(mobile);
touchToggle.addEventListener('click', () => showTouch(touchToggle.getAttribute('aria-pressed') !== 'true'));
if (!canvas.requestPointerLock || mobile) byId('lock').hidden = true;

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: mobile ? 'low-power' : 'high-performance' });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d2c8b8');
  const camera = new THREE.PerspectiveCamera(mobile ? 67 : 63, 1, .026, 40);
  const ambient = new THREE.HemisphereLight('#fff9ee', '#635a50', 2.05);
  const sun = new THREE.DirectionalLight('#fff1d9', 1.70);
  sun.position.set(-4, 7, 5);
  const bounce = new THREE.DirectionalLight('#cad8e2', .54);
  bounce.position.set(1, 4, -6);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.09;
  scene.add(ambient, sun, bounce);

  const { floors, obstacles, interactions, cameraSolids } = buildWalkHome(scene);
  const avatar = walkAvatar();
  scene.add(avatar.root);
  const crosshair = byId('crosshair');
  const roomPicker = byId('room-start');
  const status = byId('walk-status');
  const action = byId('use');
  const hint = byId('action-hint');
  const viewButton = byId('perspective');
  const stance = byId('stance');
  const stick = byId('stick');
  const thumb = byId('stick-thumb');
  const pressed = new Set();
  const movement = { x: 0, y: 0 };
  const player = { x: 0, z: 0, yaw: 0, pitch: 0 };
  const hit = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const ray = new THREE.Ray();
  const back = new THREE.Vector3();
  let third = false;
  let toggleShimmy = false;
  let seated = null;
  let interactTarget;
  let positionBeforeSit;
  let frame = null;
  let previous = 0;
  let stride = 0;
  let timeout;
  let stickId;
  let look;
  let lastRoom;

  const note = (text) => {
    status.textContent = text;
    clearTimeout(timeout);
    timeout = setTimeout(() => { status.textContent = ''; }, 2500);
  };

  function wake() {
    if (frame === null && !document.hidden) {
      previous = 0;
      frame = requestAnimationFrame(render);
    }
  }

  function reset(room) {
    const start = Object.hasOwn(walkStarts, room) ? walkStarts[room] : walkStarts.living;
    [player.x, , player.z] = start.point;
    player.yaw = start.yaw;
    player.pitch = 0;
    roomPicker.value = Object.keys(walkStarts).find((key) => walkStarts[key] === start);
    seated = null;
    toggleShimmy = false;
    wake();
  }

  function use() {
    if (seated) {
      if (!walkable(positionBeforeSit.x, positionBeforeSit.z, shimmyRadius, floors, obstacles)) {
        note('There is something in the way of standing up.');
        return;
      }
      Object.assign(player, positionBeforeSit);
      seated = null;
      note('Stood up.');
    } else if (interactTarget?.seat) {
      positionBeforeSit = { x: player.x, z: player.z, yaw: player.yaw };
      seated = interactTarget.seat;
      [player.x, , player.z] = seated.position;
      player.yaw = -seated.yaw;
      player.pitch = 0;
      note(`Sitting on ${interactTarget.name}.`);
    } else if (interactTarget) {
      note(interactTarget.activate(player));
    }
    wake();
  }

  function changeView() {
    third = !third;
    viewButton.textContent = third ? 'Third person' : 'First person';
    viewButton.setAttribute('aria-pressed', String(third));
    crosshair.hidden = third;
    wake();
  }

  function changeStance() {
    toggleShimmy = !toggleShimmy;
    wake();
  }

  function lookBy(dx, dy) {
    player.yaw += dx * .0041;
    player.pitch = THREE.MathUtils.clamp(player.pitch - dy * .0035, -1.19, 1.06);
    wake();
  }

  function focusInteraction() {
    if (seated) return null;
    let preferred = null;
    let best = Infinity;
    const dirX = Math.sin(player.yaw);
    const dirZ = -Math.cos(player.yaw);
    for (const item of interactions) {
      const dx = item.point[0] - player.x;
      const dz = item.point[2] - player.z;
      const distance = Math.hypot(dx, dz);
      if (distance > (item.seat ? .69 : .91)) continue;
      const score = distance - (dx * dirX + dz * dirZ) * .24;
      if (score < best) { best = score; preferred = item; }
    }
    return preferred;
  }

  function updateCamera(scale) {
    const faceY = seated ? seated.position[1] + .80 * scale : 1.69 * scale;
    const normalFov = mobile ? 67 : 63;
    let fov = normalFov;
    eye.set(player.x, faceY, player.z);
    const sin = Math.sin(player.yaw);
    const cos = Math.cos(player.yaw);
    const pitchCos = Math.cos(player.pitch);
    avatar.root.visible = third;
    camera.position.copy(eye);
    if (third) {
      back.set(-sin + .16 * cos, .32 + .43 * Math.sin(player.pitch), cos + .16 * sin).normalize();
      ray.set(eye, back);
      let length = mobile ? 1.77 : 2.26;
      for (const obstacle of cameraSolids) {
        if (obstacle.active && !obstacle.active()) continue;
        if (obstacle.box.containsPoint(eye)) continue;
        if (ray.intersectBox(obstacle.box, hit)) length = Math.min(length, Math.max(.50, hit.distanceTo(eye) - .13));
      }
      for (let d = .27; d < length; d += .10) {
        if (!walkable(eye.x + back.x * d, eye.z + back.z * d, 0, floors, [])) {
          length = Math.max(.43, d - .10);
          break;
        }
      }
      camera.position.addScaledVector(back, length);
      camera.lookAt(eye.x + sin * .72, faceY - .46 + Math.sin(player.pitch) * .77, eye.z - cos * .72);
      avatar.fade(length < .80);
      fov += Math.max(0, 1.35 - length) * 26;
    } else {
      avatar.fade(false);
      camera.lookAt(eye.x + sin * pitchCos, faceY + Math.sin(player.pitch), eye.z - cos * pitchCos);
    }
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }

  function render(now) {
    frame = null;
    const dt = previous ? Math.min((now - previous) / 1000, .045) : .016;
    const axis = (...codes) => codes.some((c) => pressed.has(c)) ? 1 : 0;
    let x = movement.x + axis('KeyD', 'ArrowRight') - axis('KeyA', 'ArrowLeft');
    let z = movement.y + axis('KeyS', 'ArrowDown') - axis('KeyW', 'ArrowUp');
    const magnitude = Math.hypot(x, z);
    if (magnitude > 1) { x /= magnitude; z /= magnitude; }
    const slim = !seated && (toggleShimmy || axis('ShiftLeft', 'ShiftRight') || !walkable(player.x, player.z, walkRadius, floors, obstacles));
    if (!seated && magnitude > .055) {
      const speed = (slim ? .88 : 1.73) * dt;
      const sin = Math.sin(player.yaw);
      const cos = Math.cos(player.yaw);
      movePlayer(player, (cos * x - sin * z) * speed, (sin * x + cos * z) * speed,
        slim ? shimmyRadius : walkRadius, floors, obstacles);
      stride += (slim ? 8 : 11) * dt;
    }

    let currentRoom = floors.find((a) => player.x >= a.minX && player.x <= a.maxX && player.z >= a.minZ && player.z <= a.maxZ)?.room;
    if (currentRoom === 'living' && player.x > -2.73) currentRoom = 'hall';
    if (currentRoom && currentRoom !== lastRoom) {
      byId('walk-room').textContent = currentRoom === 'hall' ? 'Hall' : walkStarts[currentRoom].label;
      lastRoom = currentRoom;
    }
    const stanceLabel = seated ? 'Seated' : slim ? 'Shimmying' : 'Walking';
    byId('walk-mode').textContent = stanceLabel;
    stance.setAttribute('aria-pressed', String(Boolean(slim)));
    interactTarget = focusInteraction();
    const label = seated ? 'Stand up' : interactTarget?.seat ? `Sit · ${interactTarget.name}` : interactTarget?.label();
    hint.textContent = label || '';
    hint.hidden = !label;
    action.textContent = seated ? 'Stand' : interactTarget?.seat ? 'Sit' : 'Use';
    action.disabled = !label;

    const scale = Number(byId('eye-height').value) / 72;
    avatar.pose(player, seated, slim, stride, reduced ? 0 : Math.min(1, magnitude), scale);
    updateCamera(scale);
    renderer.render(scene, camera);

    if (magnitude > .055 && !seated && !document.hidden) {
      previous = now;
      frame = requestAnimationFrame(render);
    }
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, mobile ? 1.18 : 1.55, Math.sqrt(1_500_000 / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    wake();
  }

  roomPicker.replaceChildren(...Object.entries(walkStarts).map(([id, data]) => new Option(data.label, id)));
  roomPicker.addEventListener('change', () => reset(roomPicker.value));
  const height = byId('eye-height');
  try {
    const saved = localStorage.getItem('apartment-walk-height');
    if ([...height.options].some((option) => option.value === saved)) height.value = saved;
  } catch {}
  height.addEventListener('change', () => {
    try { localStorage.setItem('apartment-walk-height', height.value); } catch {}
    wake();
  });
  byId('reset-walk').addEventListener('click', () => reset(roomPicker.value));
  viewButton.addEventListener('click', changeView);
  stance.addEventListener('click', changeStance);
  action.addEventListener('click', use);
  byId('lock').addEventListener('click', async () => {
    try {
      if (document.pointerLockElement === canvas) document.exitPointerLock();
      else await canvas.requestPointerLock();
    } catch {
      note('Drag the view to look around.');
    }
  });
  document.addEventListener('pointerlockerror', () => note('Drag the view to look around.'));
  document.addEventListener('pointerlockchange', () => {
    byId('lock').textContent = document.pointerLockElement === canvas ? 'Release mouse' : 'Capture mouse';
    clearInput();
  });
  document.addEventListener('mousemove', (event) => {
    if (document.pointerLockElement === canvas) lookBy(event.movementX, event.movementY);
  });

  const handledKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight',
    'ShiftLeft', 'ShiftRight', 'KeyE', 'KeyV', 'KeyC']);
  window.addEventListener('keydown', (event) => {
    if (!handledKeys.has(event.code) || event.altKey || event.ctrlKey || event.metaKey ||
        event.target instanceof Element && event.target.closest('select, input, textarea, [contenteditable="true"]')) return;
    event.preventDefault();
    pressed.add(event.code);
    if (!event.repeat) {
      if (event.code === 'KeyE') use();
      if (event.code === 'KeyV') changeView();
      if (event.code === 'KeyC') changeStance();
    }
    wake();
  });
  window.addEventListener('keyup', (event) => { pressed.delete(event.code); wake(); });

  function drive(event) {
    const box = stick.getBoundingClientRect();
    const radius = box.width * .35;
    const dx = (event.clientX - (box.left + box.width / 2)) / radius;
    const dy = (event.clientY - (box.top + box.height / 2)) / radius;
    const limit = Math.max(1, Math.hypot(dx, dy));
    movement.x = dx / limit;
    movement.y = dy / limit;
    thumb.style.transform = `translate(${movement.x * radius}px, ${movement.y * radius}px)`;
    wake();
  }

  function stopStick() {
    stickId = undefined;
    movement.x = movement.y = 0;
    thumb.style.transform = '';
    wake();
  }

  stick.addEventListener('pointerdown', (event) => {
    if (stickId !== undefined) return;
    stickId = event.pointerId;
    stick.setPointerCapture(stickId);
    drive(event);
  });
  stick.addEventListener('pointermove', (event) => { if (stickId === event.pointerId) drive(event); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stick.addEventListener(type, (event) => { if (stickId === event.pointerId) stopStick(); });
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (look || document.pointerLockElement === canvas || event.button !== 0) return;
    look = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (look?.id !== event.pointerId) return;
    lookBy(event.clientX - look.x, event.clientY - look.y);
    look.x = event.clientX;
    look.y = event.clientY;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, (event) => { if (look?.id === event.pointerId) look = null; });
  }

  function clearInput() {
    look = null;
    pressed.clear();
    stopStick();
  }
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', clearInput);

  new ResizeObserver(resize).observe(canvas);
  const initialRoom = new URLSearchParams(location.hash.slice(1)).get('room');
  reset(initialRoom);
  resize();
}

try {
  start();
} catch (error) {
  byId('walk-error').hidden = false;
  console.error(error);
}
