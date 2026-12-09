import * as THREE from 'three';
import { scanPlace } from './apartment.js';
import { bedroomTwo, dimensions } from './bedroom-two.js';
import { living } from './common-measurements.js';
import { shiftedCoffee } from './living-refresh.js';
import { livingFurnishings, livingObjects, modeledLiving } from './furniture.js';
import { matchFurniture } from './walk-motion.js';

function roomModel(room, key) {
  if (room === 'bedroom2') {
    const { root, furniture, walls: { left, right, near, far } } = bedroomTwo(key);
    return { root, furniture, walls: [left, right, near, far], center: new THREE.Vector3(1.22, 0, 1.57),
      eye: new THREE.Vector3(.69, 1.32, 2.89), look: new THREE.Vector3(1.22, .88, .74), span: 3.65,
      marker: key === 'bedroom-2-tucked' ? new THREE.Vector3(
        (dimensions.window.left + dimensions.window.right) / 2, .80, .18) : null };
  }
  const { root, westWall, eastWall, tvWall, northWall } = modeledLiving();
  const furniture = new THREE.Group();
  furniture.add(...livingFurnishings(key), ...livingObjects(key));
  root.add(furniture);
  const { floor: { west, east, south, north }, floorZ } = living;
  return { root, furniture, walls: [tvWall, northWall, eastWall, westWall],
    center: new THREE.Vector3(...scanPlace((west + east) / 2, (south + north) / 2, floorZ)),
    eye: new THREE.Vector3(...scanPlace(-1.06, -2.63, floorZ + 1.35)),
    look: new THREE.Vector3(...scanPlace(.51, -1.65, floorZ + .89)), span: 6.12,
    marker: key === 'living-open-center' ? new THREE.Vector3(...scanPlace(shiftedCoffee.x,
      (shiftedCoffee.y + living.coffee.depth / 2 + living.sofa.seatFront) / 2, floorZ + .035)) : null };
}

export function makeScenes(getViews, motion, drawFallback, recover) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    drawFallback();
    return null;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    drawFallback();
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    recover();
    invalidate();
  });

  const world = new THREE.Scene();
  const sky = new THREE.HemisphereLight('#ffead5', '#766d86', 2.05);
  const keyLight = new THREE.DirectionalLight('#fff2d8', 2.3);
  keyLight.position.set(-4, 7, 3);
  const rim = new THREE.DirectionalLight('#ccdfff', 1.05);
  rim.position.set(4, 3, -5);
  world.add(sky, keyLight, rim);

  const orthographic = new THREE.OrthographicCamera(-1, 1, 1, -1, .02, 75);
  const perspective = new THREE.PerspectiveCamera(59, 1, .024, 75);
  const target = new THREE.Vector3();
  const point = new THREE.Vector3();
  const projection = new THREE.Vector3();
  const models = new Map();
  let active, roomKey, layoutKey, movement, comparison, start = performance.now(), frame = 0, last = 0;

  function getModel(room, key) {
    if (!models.has(key)) models.set(key, roomModel(room, key));
    return models.get(key);
  }

  function finishMovement() {
    movement?.pose(1);
    movement = null;
  }

  function clearComparison() {
    comparison?.pose(1);
    comparison = null;
  }

  function show(room, layout, baseline) {
    if (room === roomKey && layout === layoutKey) return;
    finishMovement();
    clearComparison();
    const next = getModel(room, layout);
    world.add(next.root);
    if (active && room === roomKey && !motion.matches) {
      movement = { pose: matchFurniture(active.furniture, next.furniture), started: performance.now() };
    }
    if (active) world.remove(active.root);
    if (layout !== baseline) {
      comparison = { pose: matchFurniture(getModel(room, baseline).furniture, next.furniture) };
    }
    movement?.pose(0);
    if (room !== roomKey) start = performance.now();
    active = next;
    roomKey = room;
    layoutKey = layout;
    invalidate();
  }

  function replay() {
    if (!comparison || motion.matches) return;
    movement = { pose: comparison.pose, started: performance.now() };
    invalidate();
  }

  function stageCamera(view, aspect, progress, arrival) {
    const { system, screen, x, y } = view;
    const { center, eye, look, span, walls } = active;
    const isWalk = screen === 'walk';
    const isPlan = system === 'evidence' && !isWalk;
    const isInside = isWalk || (system === 'threshold' && screen === 'home');
    for (const wall of walls) wall.visible = isInside;
    if (isInside) {
      perspective.aspect = aspect;
      perspective.fov = aspect < .94 ? 68 : 56;
      perspective.updateProjectionMatrix();
      target.copy(look);
      target.x += x * .35;
      target.y -= y * .32;
      perspective.position.copy(eye).lerp(look, arrival * .10);
      perspective.position.x += x * .14;
      perspective.position.y += y * .10;
      perspective.lookAt(target);
      return perspective;
    }

    const reach = span * (isPlan ? 1.23 : 1.12);
    const scale = reach / 2 * Math.max(1, 1 / aspect);
    orthographic.left = -scale * aspect;
    orthographic.right = scale * aspect;
    orthographic.top = scale;
    orthographic.bottom = -scale;
    orthographic.updateProjectionMatrix();
    target.copy(center);
    target.y += isPlan ? .3 : .54;
    const azimuth = isPlan ? -.12 : system === 'exchange' ? .82 : -.72 + progress * .31;
    const angle = azimuth + x * .23 + arrival * .22;
    const distance = isPlan ? .12 : span * 1.05;
    point.set(Math.sin(angle) * distance, isPlan ? 9.5 : span * (.74 + y * .13), Math.cos(angle) * distance);
    orthographic.position.copy(target).add(point);
    orthographic.lookAt(target);
    if (!isPlan) {
      walls[3].visible = true;
      walls[angle < 0 ? 1 : 0].visible = true;
    }
    return orthographic;
  }

  function render(timestamp) {
    frame = 0;
    if (!active || document.hidden || renderer.getContext().isContextLost()) return;
    const elapsed = last ? timestamp - last : 16;
    const ease = (value) => 1 - (1 - value) ** 3;
    const arrived = motion.matches ? 1 : Math.min(1, (timestamp - start) / 1050);
    last = timestamp;
    let pending = arrived < 1;
    const moveProgress = !movement || motion.matches ? 1 : Math.min(1, (timestamp - movement.started) / 850);
    if (moveProgress === 1) finishMovement();
    else pending = true;

    for (const view of getViews()) {
      const { canvas, context, stage } = view;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height || !view.visible) continue;

      const follow = motion.matches ? 1 : Math.min(1, elapsed / 95);
      view.x += (view.pointerX - view.x) * follow;
      view.y += (view.pointerY - view.y) * follow;
      if (Math.abs(view.x - view.pointerX) + Math.abs(view.y - view.pointerY) > .004) pending = true;
      stage.style.setProperty('--depth-x', view.x);
      stage.style.setProperty('--depth-y', view.y);
      const ratio = Math.min(devicePixelRatio || 1, width < 420 ? 1.25 : 1.5);
      const pixelsWide = Math.round(width * ratio);
      const pixelsHigh = Math.round(height * ratio);
      if (renderer.domElement.width !== pixelsWide || renderer.domElement.height !== pixelsHigh) {
        renderer.setSize(pixelsWide, pixelsHigh, false);
      }
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
        canvas.width = pixelsWide;
        canvas.height = pixelsHigh;
      }

      const progress = moveProgress < 1 ? ease(moveProgress) : view.scrub;
      if (moveProgress < 1) movement.pose(ease(moveProgress));
      else comparison?.pose(progress);
      renderer.toneMappingExposure = view.system === 'threshold' ? .84 : 1.02;
      const camera = stageCamera(view, width / height, progress, 1 - ease(arrived));
      renderer.render(world, camera);
      const markVisible = active.marker && view.system === 'evidence' && view.screen !== 'walk' && progress === 1;
      stage.dataset.mark = Boolean(markVisible);
      if (markVisible) {
        projection.copy(active.marker).project(camera);
        stage.style.setProperty('--mark-x', `${(projection.x + 1) * 50}%`);
        stage.style.setProperty('--mark-y', `${(1 - projection.y) * 50}%`);
      }
      context.clearRect(0, 0, pixelsWide, pixelsHigh);
      context.drawImage(renderer.domElement, 0, 0);
      stage.dataset.ready = 'true';
    }
    if (moveProgress === 1) comparison?.pose(1);
    if (pending) invalidate();
  }

  function invalidate() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }

  document.addEventListener('visibilitychange', invalidate);
  return { show, replay, invalidate };
}
