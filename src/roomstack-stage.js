import * as THREE from 'three';
import { buildRoom } from './roomstack-models.js';
import { matchFurniture } from './walk-motion.js';
import { makePlayRig } from './roomstack-play.js';

const tau = Math.PI * 2;
const startBearing = .61;
const startPitch = .61;
const playPitch = .88;
const useAngle = THREE.MathUtils.euclideanModulo;
const ease = (t) => 1 - (1 - t) ** 3;

export function createStage(canvas, pane, { fallback, recovered, result }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    fallback();
    return null;
  }
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const world = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .025, 65);
  const sky = new THREE.HemisphereLight('#fff1d3', '#72877e', 2.05);
  const sun = new THREE.DirectionalLight('#ffe2ae', 2.72);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: .1, far: 18 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = .019;
  const bounce = new THREE.DirectionalLight('#c8e5dc', .83);
  bounce.position.set(-4, 4, 6);
  const game = makePlayRig();
  const cache = new Map();
  world.add(sky, bounce, sun, sun.target, game.world);
  const target = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const directions = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  const input = new Set();

  let active, room, animation, frame, quadrant, visible = true;
  let bearing = startBearing, pitch = startPitch, goalBearing = bearing, goalPitch = pitch;
  let paused = false, playing = false, selectedAt = 0, lastTime = 0;

  function invalidate() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function finishMotion() {
    animation?.pose(1);
    animation = null;
  }

  function select(roomId, key) {
    if (active?.key === key) return true;
    finishMotion();
    let next = cache.get(key);
    if (!next) {
      next = { ...buildRoom(roomId, key), key };
      const { min, max } = new THREE.Box3().setFromObject(next.root);
      next.corners = [];
      for (const x of [min.x, max.x]) {
        for (const y of [min.y, max.y]) {
          for (const z of [min.z, max.z]) next.corners.push(new THREE.Vector3(x, y, z));
        }
      }
      cache.set(key, next);
    }
    world.add(next.root);
    if (room === roomId && !paused && !playing) {
      animation = { pose: matchFurniture(active.furniture, next.furniture), start: performance.now() };
      animation.pose(0);
    }
    if (active) world.remove(active.root);
    active = next;
    room = roomId;
    selectedAt = performance.now();
    sun.target.position.copy(active.center);
    sun.position.copy(active.center).add(offset.set(-3.5, 6.3, 4));
    quadrant = undefined;
    input.clear();
    invalidate();
    return !playing || game.start(room, active);
  }

  function orbit(yaw, tilt) {
    if (playing) return;
    goalBearing += yaw;
    goalPitch = THREE.MathUtils.clamp(goalPitch + tilt, .29, 1.34);
    invalidate();
  }

  function reset() {
    if (paused) goalBearing = startBearing;
    else goalBearing += useAngle(startBearing - goalBearing + Math.PI, tau) - Math.PI;
    goalPitch = startPitch;
    invalidate();
  }

  function play(on) {
    finishMotion();
    input.clear();
    playing = on && active && game.start(room, active);
    if (!playing) game.stop();
    quadrant = undefined;
    invalidate();
    return playing;
  }

  function move(direction, pressed) {
    if (!playing || !Object.hasOwn(directions, direction)) return;
    if (pressed) input.add(direction);
    else input.delete(direction);
    invalidate();
  }

  function pause(value) {
    paused = value;
    if (paused) finishMotion();
    invalidate();
  }

  function draw(now) {
    frame = 0;
    if (!active || !visible || document.hidden || renderer.getContext().isContextLost()) return;
    const { width, height } = pane.getBoundingClientRect();
    if (width < 2 || height < 2) return;
    const elapsed = Math.min(.038, (now - (lastTime || now)) / 1000);
    lastTime = now;
    if (paused) {
      bearing = goalBearing;
      pitch = goalPitch;
    } else {
      bearing = THREE.MathUtils.lerp(bearing, goalBearing, .20);
      pitch = THREE.MathUtils.lerp(pitch, goalPitch, .20);
    }

    const yaw = playing ? startBearing : bearing;
    const tilt = playing ? playPitch : pitch;
    if (playing) {
      let x = 0, z = 0;
      for (const name of input) {
        x += directions[name][0];
        z += directions[name][1];
      }
      const dx = x * Math.cos(yaw) + z * Math.sin(yaw);
      const dz = -x * Math.sin(yaw) + z * Math.cos(yaw);
      if (game.walk(dx, dz, elapsed, now, !paused)) result();
    }

    if (animation) {
      const progress = Math.min(1, (now - animation.start) / 780);
      animation.pose(ease(progress));
      if (progress === 1) finishMotion();
      renderer.shadowMap.needsUpdate = true;
    }
    const arrival = paused || playing ? 1 : Math.min(1, (now - selectedAt) / 830);
    const aspect = width / height;
    target.copy(active.center);
    const yawWithArrival = yaw - .16 * (1 - ease(arrival));
    offset.set(Math.sin(yawWithArrival) * Math.cos(tilt), Math.sin(tilt), Math.cos(yawWithArrival) * Math.cos(tilt));
    camera.position.copy(target).addScaledVector(offset, 10);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity;
    for (const corner of active.corners) {
      projected.copy(corner).applyMatrix4(camera.matrixWorldInverse);
      left = Math.min(left, projected.x);
      right = Math.max(right, projected.x);
      bottom = Math.min(bottom, projected.y);
      top = Math.max(top, projected.y);
    }
    const span = Math.max(top - bottom, (right - left) / aspect) * (1.10 + .20 * (1 - ease(arrival))) / 2;
    const midX = (left + right) / 2;
    const midY = (top + bottom) / 2;
    Object.assign(camera, { left: midX - span * aspect, right: midX + span * aspect,
      top: midY + span, bottom: midY - span });
    camera.updateProjectionMatrix();
    const wallX = offset.x > 0 ? 0 : 1;
    const wallZ = offset.z > 0 ? 3 : 2;
    const wallKey = 4 * wallX + wallZ;
    if (wallKey !== quadrant) {
      for (const [index, wall] of active.walls.entries()) wall.visible = index === wallX || index === wallZ;
      renderer.shadowMap.needsUpdate = true;
      quadrant = wallKey;
    }

    const ratio = Math.min(devicePixelRatio || 1, width < 460 ? 1.25 : 1.55);
    const pixelsWide = Math.round(width * ratio);
    const pixelsHigh = Math.round(height * ratio);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) renderer.setSize(pixelsWide, pixelsHigh, false);
    renderer.render(world, camera);
    recovered();
    const settling = Math.abs(goalBearing - bearing) + Math.abs(goalPitch - pitch) > .001;
    if (arrival < 1 || settling || animation || (playing && (input.size || !paused))) invalidate();
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    play(false);
    fallback();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    quadrant = undefined;
    invalidate();
  });
  new ResizeObserver(invalidate).observe(pane);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) invalidate();
    else input.clear();
  }).observe(pane);
  document.addEventListener('visibilitychange', () => {
    input.clear();
    invalidate();
  });
  return { select, orbit, reset, play, move, pause };
}
