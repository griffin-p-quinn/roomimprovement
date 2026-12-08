import * as THREE from 'three';
import { buildWalkHome, fromScan, walkFloorY, walkStarts } from './walk-home.js';
import { movePlayer, nearestWalkable, shimmyRadius, walkable, walkRadius } from './walk-physics.js';
import { walkAvatar, walkPhone } from './walk-avatar.js';
import { annexWorld } from './annex.js';
import { apartmentSurfaces, floorContact } from './walk-materials.js';
import { walkAudio } from './walk-audio.js';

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
if (!canvas.requestPointerLock || mobile) byId('lock').hidden = true;

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: mobile ? 'low-power' : 'high-performance' });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#5b6365');
  scene.fog = new THREE.Fog('#7d817d', 7.5, 21);
  const camera = new THREE.PerspectiveCamera(mobile ? 64 : 60, 1, .028, 38);
  const ambient = new THREE.HemisphereLight('#e7ebec', '#655347', 1.06);
  const daylight = new THREE.DirectionalLight('#c0d4e5', .67);
  daylight.position.set(-3.7, 5, -6);
  const fill = new THREE.DirectionalLight('#f4c694', .32);
  fill.position.set(3.4, 2.5, 5);
  const practical = new THREE.PointLight('#ffd6a5', 8, 5.2, 2);
  const practicalTarget = new THREE.Vector3();
  const roomLights = {
    living: { location: fromScan(-.62, -1.80, 1.67), color: '#ffd4a2', intensity: 8.8 },
    hall: { location: fromScan(-.59, 1.25, 2.13), color: '#f7cb98', intensity: 8.4 },
    bedroom: { location: [1.13, 2.14, 1.22], color: '#eadbc9', intensity: 9.6 },
    bedroom2: { location: annexWorld('bedroom2', .81, 1.82, 2.02), color: '#ffd4a1', intensity: 10.3 },
    kitchen: { location: annexWorld('kitchen', .32, 1.78, 1.70), color: '#ffdfb4', intensity: 5.1 },
    bath: { location: fromScan(1.72, .13, 1.96), color: '#e8e6cf', intensity: 8.3 },
  };
  const lightColor = new THREE.Color();
  let currentLight = roomLights.living;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.00;
  scene.add(ambient, daylight, fill, practical);

  const surfaces = apartmentSurfaces();
  const audio = walkAudio();
  const home = buildWalkHome(scene, surfaces);
  const { floors, obstacles, interactions, foregroundDepth, animateProps } = home;
  const avatar = walkAvatar(surfaces);
  const contact = floorContact(surfaces.shadow, 0, 0, 0, .64, .49);
  scene.add(avatar.root, contact);
  const phone = walkPhone();
  const phoneOverlay = new THREE.Scene().add(phone, new THREE.HemisphereLight('#ffffff', '#626e74', 1.85));
  const phoneCamera = new THREE.PerspectiveCamera(mobile ? 64 : 60, 1, .02, 3);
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
  const figure = { x: 0, z: 0, yaw: 0 };
  const velocity = { x: 0, z: 0 };
  const photoDialog = byId('walk-photo');
  const cameraLook = new THREE.Vector3();
  const firstLook = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const back = new THREE.Vector3();
  let third = false;
  let toggleShimmy = false;
  let seated = null;
  let interactTarget;
  let positionBeforeSit;
  let frame = null;
  let previous = 0;
  let stride = 0;
  let strideStrength = 0;
  let floorLevel = 0;
  let sitBlend = 0;
  let seatPose = null;
  let snap = true;
  let timeout;
  let stickId;
  let look;
  let lastRoom;
  let phonePhase;
  let phoneStart = 0;
  let phoneBlend = 0;
  const capture = byId('capture-photo');

  const note = (text) => {
    status.textContent = text;
    clearTimeout(timeout);
    timeout = setTimeout(() => { status.textContent = ''; }, 2500);
  };

  function wake() {
    if (frame === null && !document.hidden && !photoDialog.open) {
      previous = 0;
      frame = requestAnimationFrame(render);
    }
  }

  function reset(room) {
    clearInput();
    const roomId = Object.hasOwn(walkStarts, room) ? room : 'living';
    const start = walkStarts[roomId];
    const [x, , z] = start.point;
    const safe = nearestWalkable({ x, z }, floors.filter((floor) => floor.room === roomId), floors, obstacles);
    if (safe) Object.assign(player, safe);
    player.yaw = start.yaw;
    player.pitch = roomId === 'living' ? -.14 : -.075;
    roomPicker.value = roomId;
    seated = seatPose = null;
    toggleShimmy = false;
    sitBlend = strideStrength = 0;
    snap = true;
    velocity.x = velocity.z = 0;
    wake();
  }

  function use() {
    if (phonePhase) return;
    if (seated) {
      if (!walkable(positionBeforeSit.x, positionBeforeSit.z, shimmyRadius, floors, obstacles)) {
        note('There is something in the way of standing up.');
        return;
      }
      Object.assign(player, positionBeforeSit);
      seated = null;
      audio.interact('seat');
      note('Stood up.');
    } else if (interactTarget?.seat) {
      positionBeforeSit = { x: player.x, z: player.z, yaw: player.yaw };
      seated = seatPose = interactTarget.seat;
      velocity.x = velocity.z = 0;
      audio.interact('seat');
      [player.x, , player.z] = seated.position;
      player.yaw = -seated.yaw;
      player.pitch = 0;
      note(`Sitting on ${interactTarget.name}.`);
    } else if (interactTarget) {
      const message = interactTarget.activate(player);
      if (!message.startsWith('Step clear')) audio.interact(interactTarget.kind);
      note(message);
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

  function turn(yaw, pitch) {
    player.yaw += yaw;
    player.pitch = THREE.MathUtils.clamp(player.pitch + pitch, -1.19, 1.06);
  }

  function lookBy(dx, dy) {
    turn(dx * .0041, -dy * .0035);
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
    const hip = seatPose?.position[1] ?? floorLevel;
    const faceY = THREE.MathUtils.lerp(floorLevel + 1.67 * scale, hip + .78 * scale, sitBlend);
    const headMotion = reduced ? 0 : Math.cos(stride * 2) * .008 * strideStrength;
    const sin = Math.sin(player.yaw);
    const cos = Math.cos(player.yaw);
    const pitchCos = Math.cos(player.pitch);
    eye.set(figure.x, faceY + headMotion, figure.z);
    firstLook.set(eye.x + sin * pitchCos, eye.y + Math.sin(player.pitch), eye.z - cos * pitchCos);
    avatar.root.visible = contact.visible = third;
    camera.position.copy(eye);
    if (third) {
      const pitchSin = Math.sin(player.pitch);
      back.set(-sin + .075 * cos, .30 - .47 * pitchSin, cos + .075 * sin).normalize();
      camera.position.addScaledVector(back, mobile ? 1.54 : 1.73);
      cameraLook.set(eye.x + sin * .58, faceY - .61 + pitchSin * .75, eye.z - cos * .58);
      forward.copy(cameraLook).sub(camera.position).normalize();
      foregroundDepth.value = forward.dot(eye) - forward.dot(camera.position) - .33;
    } else {
      foregroundDepth.value = 0;
      cameraLook.copy(firstLook);
    }
    camera.lookAt(cameraLook);
    const fov = third ? (mobile ? 70 : 68) : (mobile ? 64 : 60);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }

  function render(now) {
    frame = null;
    if (photoDialog.open) return;
    const dt = previous ? Math.min((now - previous) / 1000, .045) : .016;
    const immediate = snap || reduced;
    const damping = (value, goal, rate) => immediate ? goal : THREE.MathUtils.damp(value, goal, rate, dt);
    const axis = (...codes) => codes.some((c) => pressed.has(c)) ? 1 : 0;
    const keyYaw = axis('ArrowRight') - axis('ArrowLeft');
    const keyPitch = axis('ArrowUp') - axis('ArrowDown');
    if (!phonePhase) turn(keyYaw * dt * 1.85, keyPitch * dt * 1.30);
    const raising = phonePhase === 'raising';
    const lowering = phonePhase === 'lowering';
    if (raising || lowering) {
      const progress = reduced ? 1 : THREE.MathUtils.smoothstep(now - phoneStart, 0, raising ? 465 : 275);
      phoneBlend = raising ? progress : 1 - progress;
    }
    let x = movement.x + axis('KeyD') - axis('KeyA');
    let z = movement.y + axis('KeyS') - axis('KeyW');
    const magnitude = Math.hypot(x, z);
    if (magnitude > 1) { x /= magnitude; z /= magnitude; }
    const slim = !seated && (toggleShimmy || axis('ShiftLeft', 'ShiftRight') || !walkable(player.x, player.z, walkRadius, floors, obstacles));
    const speed = seated || phonePhase ? 0 : slim ? .84 : 1.58;
    const sin = Math.sin(player.yaw);
    const cos = Math.cos(player.yaw);
    velocity.x = damping(velocity.x, (cos * x - sin * z) * speed, magnitude > .055 ? 16 : 23);
    velocity.z = damping(velocity.z, (sin * x + cos * z) * speed, magnitude > .055 ? 16 : 23);
    let distance = 0;
    if (!seated && Math.hypot(velocity.x, velocity.z) > .029) {
      const beforeX = player.x;
      const beforeZ = player.z;
      movePlayer(player, velocity.x * dt, velocity.z * dt, slim ? shimmyRadius : walkRadius, floors, obstacles);
      distance = Math.hypot(player.x - beforeX, player.z - beforeZ);
    }
    const nextStride = stride + distance * (slim ? 8.7 : 5.65);
    if (Math.floor(nextStride / Math.PI) !== Math.floor(stride / Math.PI)) audio.step(lastRoom, slim);
    stride = nextStride;
    const walkAmount = distance / (Math.max(.5, speed) * dt);
    strideStrength = damping(strideStrength, Math.min(walkAmount, 1), 12);

    let currentRoom = floors.find((a) => player.x >= a.minX && player.x <= a.maxX && player.z >= a.minZ && player.z <= a.maxZ)?.room;
    if (currentRoom === 'living' && player.x > -2.73) currentRoom = 'hall';
    if (currentRoom && currentRoom !== lastRoom) {
      byId('walk-room').textContent = currentRoom === 'hall' ? 'Hall' : walkStarts[currentRoom].label;
      lastRoom = currentRoom;
      currentLight = roomLights[currentRoom];
      practicalTarget.set(...currentLight.location);
      lightColor.set(currentLight.color);
      if (immediate) {
        practical.position.copy(practicalTarget);
        practical.color.copy(lightColor);
      }
    }
    practical.position.lerp(practicalTarget, immediate ? 1 : Math.min(1, dt * 7));
    practical.color.lerp(lightColor, immediate ? 1 : Math.min(1, dt * 9));
    practical.intensity = damping(practical.intensity, currentLight.intensity, 8);
    const floorTarget = walkFloorY[lastRoom] ?? 0;
    floorLevel = damping(floorLevel, floorTarget, 12);

    const stanceLabel = seated ? 'Seated' : slim ? 'Shimmying' : 'Walking';
    const mode = byId('walk-mode');
    if (mode.textContent !== stanceLabel) mode.textContent = stanceLabel;
    if (stance.getAttribute('aria-pressed') !== String(Boolean(slim))) stance.setAttribute('aria-pressed', String(Boolean(slim)));
    interactTarget = focusInteraction();
    const label = seated ? 'Stand up' : interactTarget?.seat ? `Sit · ${interactTarget.name}` : interactTarget?.label();
    if (hint.textContent !== (label || '')) hint.textContent = label || '';
    hint.hidden = !label;
    const verb = seated ? 'Stand' : interactTarget?.seat ? 'Sit' : 'Use';
    if (action.textContent !== verb) action.textContent = verb;
    action.disabled = !label;

    const sitGoal = seated ? 1 : 0;
    sitBlend = damping(sitBlend, sitGoal, 13);
    if (Math.abs(sitBlend - sitGoal) < .004) {
      sitBlend = sitGoal;
      if (!seated) seatPose = null;
    }
    figure.x = seatPose ? damping(figure.x, player.x, 16) : player.x;
    figure.z = seatPose ? damping(figure.z, player.z, 16) : player.z;
    figure.yaw = player.yaw;
    contact.position.set(figure.x, floorLevel + .014, figure.z);
    const scale = Number(byId('eye-height').value) / 72;
    avatar.pose(figure, seatPose, sitBlend, slim, stride, reduced ? 0 : strideStrength, scale, floorLevel, phoneBlend);
    updateCamera(scale);
    const movingProps = animateProps(dt, immediate);
    renderer.render(scene, camera);
    if (!third && phoneBlend > 0) {
      phone.position.set(.091 + .054 * (1 - phoneBlend), -.077 - .28 * (1 - phoneBlend), -.27);
      phone.rotation.set(.05 * phoneBlend, -.09 * (1 - phoneBlend), -.48 * (1 - phoneBlend));
      if (phoneCamera.aspect !== camera.aspect) {
        phoneCamera.aspect = camera.aspect;
        phoneCamera.updateProjectionMatrix();
      }
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(phoneOverlay, phoneCamera);
      renderer.autoClear = true;
    }
    if (raising && phoneBlend === 1) {
      phonePhase = 'waiting';
      showStudio();
    }
    if (lowering && phoneBlend === 0) {
      phonePhase = undefined;
      capture.disabled = false;
    }
    const easing = movingProps || sitBlend !== sitGoal || phonePhase === 'raising' || phonePhase === 'lowering' ||
      practical.position.distanceToSquared(practicalTarget) > .001 || Math.abs(floorLevel - floorTarget) > .001;
    if (!document.hidden && (easing || keyYaw || keyPitch || !seated && (magnitude > .055 || strideStrength > .012))) {
      previous = now;
      frame = requestAnimationFrame(render);
    }
    snap = false;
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
  byId('sound').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const enabled = await audio.toggle();
      button.textContent = enabled ? 'Sound on' : 'Sound off';
      button.setAttribute('aria-pressed', String(enabled));
    } catch {
      note('Sound is unavailable in this browser.');
    } finally {
      button.disabled = false;
    }
  });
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
    'ShiftLeft', 'ShiftRight', 'KeyE', 'KeyV', 'KeyC', 'KeyP']);
  window.addEventListener('keydown', (event) => {
    if (phonePhase || !handledKeys.has(event.code) || event.altKey || event.ctrlKey || event.metaKey ||
        event.target instanceof Element && event.target.closest('select, input, textarea, [contenteditable="true"]')) return;
    event.preventDefault();
    pressed.add(event.code);
    if (!event.repeat) {
      if (event.code === 'KeyE') use();
      if (event.code === 'KeyV') changeView();
      if (event.code === 'KeyC') changeStance();
      if (event.code === 'KeyP') capture.click();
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
    const oldPointer = stickId;
    stickId = undefined;
    movement.x = movement.y = 0;
    velocity.x = velocity.z = 0;
    thumb.style.transform = '';
    if (oldPointer !== undefined && stick.hasPointerCapture(oldPointer)) stick.releasePointerCapture(oldPointer);
    wake();
  }

  stick.addEventListener('pointerdown', (event) => {
    if (phonePhase || stickId !== undefined || event.button !== 0) return;
    stickId = event.pointerId;
    stick.setPointerCapture(stickId);
    drive(event);
  });
  stick.addEventListener('pointermove', (event) => {
    if (stickId !== event.pointerId) return;
    if (event.buttons & 1) drive(event);
    else stopStick();
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (phonePhase || look || document.pointerLockElement === canvas || event.button !== 0) return;
    look = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (look?.id !== event.pointerId) return;
    if (!(event.buttons & 1)) {
      look = null;
      return;
    }
    lookBy(event.clientX - look.x, event.clientY - look.y);
    look.x = event.clientX;
    look.y = event.clientY;
  });
  function finishPointer(event) {
    if (stickId === event.pointerId) stopStick();
    if (look?.id === event.pointerId) look = null;
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    window.addEventListener(type, finishPointer, { capture: true });
  }
  for (const type of ['touchend', 'touchcancel']) {
    window.addEventListener(type, (event) => {
      if (!event.touches.length && (stickId !== undefined || look)) clearInput();
    }, { capture: true, passive: true });
  }

  function clearInput() {
    const oldLook = look;
    look = null;
    if (oldLook && canvas.hasPointerCapture(oldLook.id)) canvas.releasePointerCapture(oldLook.id);
    pressed.clear();
    stopStick();
  }
  window.addEventListener('blur', clearInput);
  window.addEventListener('pagehide', clearInput);
  screen.orientation?.addEventListener('change', clearInput);
  document.addEventListener('visibilitychange', clearInput);
  touchToggle.addEventListener('click', () => {
    clearInput();
    showTouch(touchToggle.getAttribute('aria-pressed') !== 'true');
  });

  function releasePhone() {
    clearInput();
    phonePhase = 'lowering';
    phoneStart = performance.now();
    wake();
  }

  function eyeView() {
    updateCamera(Number(byId('eye-height').value) / 72);
    const first = new THREE.PerspectiveCamera(mobile ? 64 : 60, camera.aspect, camera.near, camera.far);
    first.position.copy(eye);
    first.lookAt(firstLook);
    return { scene, camera: first, practical, excluded: new Set([avatar.root, contact]) };
  }

  function applyLayout(option, furniture) {
    const { room, key } = option;
    const added = home.prepareLayout(room, furniture);
    const replaced = new Set(home.furnishings[room]);
    const other = obstacles.filter((item) => !replaced.has(item));
    const roomFloors = floors.filter((floor) => floor.room === room);
    const position = seated ? positionBeforeSit : player;
    const safe = nearestWalkable(position, roomFloors, floors, [...other, ...added]);
    if (!safe) throw new Error('There is no clear place to stand in that layout.');
    const moved = Math.hypot(player.x - safe.x, player.z - safe.z) > .01;
    home.installLayout(room, key, furniture, added);
    Object.assign(player, safe);
    figure.x = player.x;
    figure.z = player.z;
    seated = seatPose = null;
    sitBlend = strideStrength = 0;
    avatar.pose(figure, null, 0, false, stride, 0, Number(byId('eye-height').value) / 72, floorLevel, phoneBlend);
    updateCamera(Number(byId('eye-height').value) / 72);
    renderer.render(scene, camera);
    return moved;
  }

  async function showStudio() {
    const room = !lastRoom || lastRoom === 'hall' ? 'living' : lastRoom;
    try {
      const { openWalkStudio } = await import('./walk-studio.js');
      openWalkStudio({
        room, roomName: walkStarts[room].label, getView: eyeView, applyLayout,
        currentLayout: () => home.layoutKeys[room], close: releasePhone, mobile,
        standardPhoto: async (photoCamera) => {
          const { renderWalkPhoto } = await import('./walk-photo.js');
          const oldFade = foregroundDepth.value;
          const wasVisible = avatar.root.visible;
          foregroundDepth.value = 0;
          avatar.root.visible = contact.visible = false;
          try {
            return renderWalkPhoto(renderer, scene, photoCamera, practical, mobile);
          } finally {
            foregroundDepth.value = oldFade;
            avatar.root.visible = contact.visible = wasVisible;
          }
        },
      });
    } catch {
      note('Photo mode could not open. Try taking the photo again.');
      releasePhone();
    }
  }

  capture.disabled = false;
  capture.addEventListener('click', () => {
    if (phonePhase) return;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    clearInput();
    capture.disabled = true;
    phonePhase = 'raising';
    phoneStart = performance.now();
    wake();
  });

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
