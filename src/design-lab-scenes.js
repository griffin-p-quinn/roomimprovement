import * as THREE from 'three';
import { scanPlace } from './apartment.js';
import { bedroomTwo } from './bedroom-two.js';
import { living } from './common-measurements.js';
import { livingFurnishings, livingObjects, modeledLiving } from './furniture.js';

function buildRoom(room, key) {
  if (room === 'bedroom2') {
    const { root, furniture, walls: { left, right, near, far } } = bedroomTwo(key);
    return { root, furniture, walls: [left, right, near, far],
      center: new THREE.Vector3(1.22, 0, 1.57), span: 3.5,
      eye: new THREE.Vector3(.68, 1.37, 2.90), look: new THREE.Vector3(1.28, .83, .67) };
  }
  const { root, westWall, eastWall, tvWall, northWall } = modeledLiving();
  const furniture = new THREE.Group();
  furniture.add(...livingFurnishings(key), ...livingObjects(key));
  root.add(furniture);
  const { floor: { west, east, south, north }, floorZ } = living;
  return { root, furniture, walls: [tvWall, northWall, eastWall, westWall], span: 6,
    center: new THREE.Vector3(...scanPlace((west + east) / 2, (south + north) / 2, floorZ)),
    eye: new THREE.Vector3(...scanPlace(-1.04, -2.75, floorZ + 1.37)),
    look: new THREE.Vector3(...scanPlace(.54, -1.68, floorZ + .89)) };
}

const ease = (t) => t * t * (3 - 2 * t);
const daybreak = new THREE.Color('#b9c9ff');
const daylight = new THREE.Color('#fff2d6');
const sunset = new THREE.Color('#ff974b');
const night = new THREE.Color('#6379ef');
const indoor = new THREE.Color('#ffce98');
const neutral = new THREE.Color('#fff5e5');

export function makeScenes(getViews, reduce, lost, recovered) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    lost();
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.addEventListener('webglcontextlost', (event) => { event.preventDefault(); lost(); });
  renderer.domElement.addEventListener('webglcontextrestored', recovered);
  const world = new THREE.Scene();
  const sky = new THREE.HemisphereLight('#e6ebff', '#8d7170', 2);
  const sun = new THREE.DirectionalLight('#ffecd8', 2.8);
  const lamp = new THREE.PointLight('#ffc28b', 0, 6, 1.6);
  const rim = new THREE.DirectionalLight('#a7bbff', .8);
  rim.position.set(5, 3, -4);
  world.add(sky, sun, rim, lamp);

  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 80);
  const perspective = new THREE.PerspectiveCamera(57, 1, .025, 80);
  const focus = new THREE.Vector3();
  const directionalOffset = new THREE.Vector3();
  const models = new Map();
  const products = new WeakMap();
  const display = new THREE.Group();
  world.add(display);

  let state, roomTravel, frame = 0;

  function getRoom(room, key) {
    if (!models.has(key)) models.set(key, buildRoom(room, key));
    return models.get(key);
  }

  function setState(next) {
    if (state?.room !== next.room) roomTravel = performance.now();
    state = next;
    invalidate();
  }

  function drawRoom(model, walls, position) {
    const { root } = model;
    root.position.copy(position);
    for (const [i, wall] of model.walls.entries()) wall.visible = walls.includes(i);
    display.add(root);
  }

  function orbit(aspect, center, size, bearing, pitch) {
    const aperture = size * Math.max(1, 1 / aspect) / 2;
    ortho.left = -aperture * aspect;
    ortho.right = aperture * aspect;
    ortho.top = aperture;
    ortho.bottom = -aperture;
    ortho.updateProjectionMatrix();
    ortho.position.copy(center).add(directionalOffset.set(Math.sin(bearing) * 8, pitch, Math.cos(bearing) * 8));
    ortho.lookAt(center);
    return ortho;
  }

  function eyeLevel(aspect, model, view, offset = 0) {
    perspective.fov = aspect < 1 ? 67 : 54;
    perspective.aspect = aspect;
    perspective.updateProjectionMatrix();
    focus.copy(model.look);
    focus.x += view.x * .43 + offset;
    focus.y -= view.y * .32;
    perspective.position.copy(model.eye);
    perspective.position.x += view.x * .14;
    perspective.position.z -= offset * .26;
    perspective.lookAt(focus);
    drawRoom(model, [0, 1, 2, 3], directionalOffset.set(0, 0, 0));
    return perspective;
  }

  function lighting(view, model) {
    sky.color.copy(neutral);
    sky.intensity = 2.0;
    sun.color.copy(neutral);
    sun.intensity = 2.65;
    sun.position.set(-4, 7, 2);
    rim.intensity = .65;
    lamp.intensity = 0;
    renderer.toneMappingExposure = 1;
    if (view.system === 'roomstack') {
      sky.color.copy(daybreak);
      rim.intensity = 1.6;
    }
    if (view.system === 'sunroom') {
      const hour = view.time;
      const day = Math.sin(Math.PI * THREE.MathUtils.clamp((hour - 6) / 15, 0, 1));
      const warmth = Math.max(0, 1 - Math.abs(hour - 18) / 4);
      const dusk = THREE.MathUtils.smoothstep(hour, 17, 22);
      sky.color.copy(daybreak).lerp(night, dusk * .8);
      sky.intensity = .42 + day * 1.6;
      sun.color.copy(daylight).lerp(sunset, warmth);
      sun.intensity = day * 3.6 + .035;
      sun.position.copy(model.center).add(directionalOffset.set((hour - 12) * .86, 1 + day * 7, -2.6));
      rim.intensity = .22 + day * .48;
      lamp.position.copy(model.center).add(directionalOffset.set(.82, 1.35, .35));
      lamp.color.copy(indoor);
      lamp.intensity = dusk * 18;
      renderer.toneMappingExposure = 1.14;
    }
  }

  function stack(view, aspect, model, other, travel) {
    const selected = state.room === 'living' ? 1 : 0;
    const currentLevel = 1 - selected;
    const step = 2.88;
    for (const [room, level] of [[model, currentLevel], [other, selected]]) {
      const position = new THREE.Vector3(-room.center.x, level * step - room.center.y, -room.center.z);
      drawRoom(room, [0, 3], position);
    }
    const height = THREE.MathUtils.lerp(selected * step + .45, currentLevel * step + .45, travel);
    focus.set(0, state.screen === 'home' ? height * .33 + 1.58 : height, 0);
    const size = state.screen === 'home' ? 7.55 : 6.85;
    return orbit(aspect, focus, size, .56 + view.x * .31 + (travel - 1) * .38, 3.25 + view.y * 1.5);
  }

  function getProduct(model, name) {
    if (!products.has(model)) products.set(model, new Map());
    const shelf = products.get(model);
    if (shelf.has(name)) return shelf.get(name);
    const item = model.furniture.getObjectByName(name);
    if (!item) return null;
    const object = item.clone();
    object.position.set(0, 0, 0);
    object.quaternion.identity();
    object.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(object);
    const center = bounds.getCenter(new THREE.Vector3());
    const span = bounds.getSize(new THREE.Vector3()).length();
    object.position.copy(center).multiplyScalar(-1);
    const parts = object.children.map((part, i) => {
      const pivot = new THREE.Box3().setFromObject(part).getCenter(new THREE.Vector3());
      const vector = pivot.sub(center);
      const angle = i * 2.399963;
      if (vector.lengthSq() < .0064) vector.set(Math.cos(angle), .3, Math.sin(angle));
      vector.normalize().multiplyScalar(.25 + (i % 4) * .065);
      return { part, base: part.position.clone(), vector };
    });
    const stage = new THREE.Group();
    stage.add(object);
    const product = { stage, parts, span };
    shelf.set(name, product);
    return product;
  }

  function draw(view, model, aspect, travel, oldModel) {
    lighting(view, model);
    display.clear();
    let camera;
    if (view.system === 'roomstack' && state.screen !== 'walk') {
      camera = stack(view, aspect, model, oldModel, travel);
    } else if (view.system === 'parts' && state.screen !== 'walk' && !view.inRoom) {
      const product = getProduct(model, view.object);
      if (product) {
        for (const { part, base, vector } of product.parts) part.position.copy(base).addScaledVector(vector, view.spread);
        display.add(product.stage);
        camera = orbit(aspect, focus.set(0, 0, 0), product.span * (1.18 + view.spread * .68),
          .55 + view.x * .95, 3.8 + view.y * 2.4);
      }
    }

    if (!camera && (state.screen === 'walk' || view.system === 'sunroom' && state.screen === 'home')) {
      camera = eyeLevel(aspect, model, view, view.system === 'sunroom' ? (view.time - 12) / 44 : 0);
    }
    if (!camera) {
      const isSplit = view.system === 'registration';
      const angle = isSplit ? .63 + view.x * .32 : -.70 + view.x * .55;
      focus.copy(model.center);
      focus.y += .48;
      camera = orbit(aspect, focus, model.span * 1.25, angle, 6.1 + view.y * 1.9);
      drawRoom(model, [angle < 0 ? 1 : 0, 3], directionalOffset.set(0, 0, 0));
    }
    renderer.render(world, camera);
  }

  function paint(canvas, drawFrame) {
    if (!canvas) return;
    if (canvas.width !== renderer.domElement.width || canvas.height !== renderer.domElement.height) {
      canvas.width = renderer.domElement.width;
      canvas.height = renderer.domElement.height;
    }
    drawFrame();
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(renderer.domElement, 0, 0);
  }

  function render(now) {
    frame = 0;
    if (!state || document.hidden || renderer.getContext().isContextLost()) return;
    const model = getRoom(state.room, state.layout);
    let pending = false;
    for (const view of getViews()) {
      const { stage, canvas, before } = view;
      if (!view.visible || !stage.clientWidth || !stage.clientHeight) continue;
      const t = reduce.matches ? 1 : Math.min(1, (now - roomTravel) / 950);
      const ratio = Math.min(devicePixelRatio, stage.clientWidth < 420 ? 1.2 : 1.45);
      const width = Math.round(stage.clientWidth * ratio);
      const height = Math.round(stage.clientHeight * ratio);
      if (renderer.domElement.width !== width || renderer.domElement.height !== height) renderer.setSize(width, height, false);
      for (const [key, target] of [['x', view.targetX], ['y', view.targetY], ['spread', view.targetSpread], ['time', view.targetTime]]) {
        const delta = target - view[key];
        view[key] += Math.abs(delta) < .004 || reduce.matches ? delta : delta * .19;
        pending ||= !reduce.matches && Math.abs(delta) > .004;
      }
      stage.style.setProperty('--pan-x', view.x);
      stage.style.setProperty('--pan-y', view.y);
      const stackVisible = view.system === 'roomstack' && state.screen !== 'walk';
      const other = stackVisible ? getRoom(state.otherRoom, state.otherLayout) : null;
      pending ||= stackVisible && t < 1;
      paint(canvas, () => draw(view, model, width / height, ease(t), other));
      if (before) paint(before, () => draw(view, getRoom(state.room, state.baseline), width / height, 1, null));
      stage.dataset.ready = 'true';
    }
    if (pending) invalidate();
  }

  function invalidate() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }

  document.addEventListener('visibilitychange', invalidate);
  return { setState, invalidate };
}
