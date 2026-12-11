import * as THREE from 'three';
import { scanPlace } from './apartment.js';
import { dimensions } from './bedroom-two.js';
import { bath, living } from './common-measurements.js';
import { movePlayer, rect, walkable } from './walk-physics.js';

const radius = .115;
const cell = .12;
const getBounds = (box) => rect(box.min.toArray(), box.max.toArray());

function floorAreas(room) {
  if (room === 'bedroom') {
    return [
      rect([0, 0, 0], [3.25, 0, 1.02]),
      rect([0, 0, 1.02], [3.46, 0, 1.93]),
      rect([.41, 0, 1.93], [3.46, 0, 2.78]),
    ];
  }
  if (room === 'bedroom2') {
    const { width, depth, entry } = dimensions;
    return [rect([0, 0, 0], [width, 0, depth]),
      rect([entry.left, 0, depth], [entry.right, 0, depth + entry.depth])];
  }
  if (room === 'bath') {
    const { envelope: { entry, back, vanityWall, aisleLeft }, floorZ } = bath;
    return [rect(scanPlace(entry, vanityWall, floorZ), scanPlace(back, aisleLeft, floorZ))];
  }
  const { west, east, north, south, jogY, hallEast } = living.floor;
  return [rect(scanPlace(west, south, living.floorZ), scanPlace(east, jogY, living.floorZ)),
    rect(scanPlace(west, jogY, living.floorZ), scanPlace(hallEast, north, living.floorZ))];
}

function obstacleAreas(model) {
  model.furniture.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3();
  const pieces = [];
  const floorY = model.center.y;
  for (const item of model.furniture.children) {
    if (/rug|entry mat|runner/i.test(item.name) || item.name === 'Under-bed bins' || item.userData.nonObstacle) continue;
    if (item.name === 'Sectional sofa') {
      item.traverse((mesh) => {
        if (!mesh.isMesh) return;
        bounds.setFromObject(mesh);
        if (bounds.min.y < floorY + .46 && bounds.max.y > floorY + .035) pieces.push(getBounds(bounds));
      });
      continue;
    }
    bounds.setFromObject(item);
    if (!bounds.isEmpty() && bounds.min.y < floorY + .46 && bounds.max.y > floorY + .035) pieces.push(getBounds(bounds));
  }
  return pieces;
}

function chooseRoute(floors, obstacles, eye) {
  const points = new Map();
  const key = (x, z) => `${x},${z}`;
  for (const floor of floors) {
    for (let x = Math.ceil(floor.minX / cell); x <= Math.floor(floor.maxX / cell); x++) {
      for (let z = Math.ceil(floor.minZ / cell); z <= Math.floor(floor.maxZ / cell); z++) {
        if (walkable(x * cell, z * cell, radius + .025, floors, obstacles)) points.set(key(x, z), { x, z });
      }
    }
  }
  const near = (p) => Math.hypot(p.x * cell - eye.x, p.z * cell - eye.z);
  const starts = [...points.values()].sort((a, b) => near(a) - near(b));
  // Path lengths are taken from connected walkable cells so the goal doesn't land behind furniture.
  for (const start of starts.slice(0, 12)) {
    const found = new Set([key(start.x, start.z)]);
    const queue = [start];
    let goal = start;
    for (const current of queue) {
      const reach = (p) => Math.hypot(p.x - start.x, p.z - start.z);
      if (reach(current) > reach(goal)) goal = current;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nextKey = key(current.x + dx, current.z + dz);
        if (found.has(nextKey) || !points.has(nextKey)) continue;
        const next = points.get(nextKey);
        if (!walkable((current.x + next.x) * cell / 2, (current.z + next.z) * cell / 2, radius, floors, obstacles)) continue;
        found.add(nextKey);
        queue.push(next);
      }
    }
    if (Math.hypot(goal.x - start.x, goal.z - start.z) > 3) {
      return { player: { x: start.x * cell, z: start.z * cell }, goal: { x: goal.x * cell, z: goal.z * cell } };
    }
  }
  return null;
}

function capsule(radius, length, color, position) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 5, 10),
    new THREE.MeshStandardMaterial({ color, roughness: .68 }));
  mesh.position.set(...position);
  return mesh;
}

export function makePlayRig() {
  const avatar = new THREE.Group();
  const left = capsule(.036, .13, '#202e2b', [-.045, .12, 0]);
  const right = capsule(.036, .13, '#202e2b', [.045, .12, 0]);
  avatar.add(left, right, capsule(.084, .13, '#f6c155', [0, .277, 0]),
    capsule(.064, .027, '#ffdcaa', [0, .437, -.014]),
    capsule(.067, .017, '#27443d', [0, .493, -.014]));

  const target = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.21, .015, 8, 36),
    new THREE.MeshBasicMaterial({ color: '#fff0ac', depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  const dot = new THREE.Mesh(new THREE.OctahedronGeometry(.106), new THREE.MeshBasicMaterial({ color: '#ffd076' }));
  target.add(ring, dot);

  let session;
  let stride = 0;
  const world = new THREE.Group().add(avatar, target);
  world.visible = false;

  function start(room, model) {
    world.visible = false;
    const floors = floorAreas(room);
    const obstacles = obstacleAreas(model);
    const route = chooseRoute(floors, obstacles, model.eye);
    if (!route) return false;
    session = { ...route, floors, obstacles, height: model.center.y, arrived: false };
    avatar.position.set(route.player.x, session.height, route.player.z);
    avatar.rotation.y = 0;
    target.position.set(route.goal.x, session.height + .012, route.goal.z);
    target.visible = true;
    world.visible = true;
    stride = 0;
    return true;
  }

  function walk(dx, dz, elapsed, now, animate) {
    const { player, goal, floors, obstacles, height } = session;
    const length = Math.hypot(dx, dz);
    const beforeX = player.x;
    const beforeZ = player.z;
    if (length) {
      const strideLength = elapsed * 1.35 / length;
      movePlayer(player, dx * strideLength, dz * strideLength, radius, floors, obstacles);
      avatar.rotation.y = Math.atan2(-dx, -dz);
    }
    const moving = Math.hypot(player.x - beforeX, player.z - beforeZ) > .001;
    if (moving) stride += elapsed * 15;
    left.rotation.x = moving && animate ? Math.sin(stride) * .48 : 0;
    right.rotation.x = -left.rotation.x;
    avatar.position.set(player.x, height + (moving && animate ? Math.abs(Math.sin(stride)) * .018 : 0), player.z);
    dot.position.y = .21 + (animate ? Math.sin(now / 300) * .045 : 0);
    target.rotation.y = animate ? now * .0018 : 0;
    if (!session.arrived && Math.hypot(player.x - goal.x, player.z - goal.z) < .18) {
      target.visible = false;
      session.arrived = true;
      return true;
    }
    return false;
  }

  function stop() {
    world.visible = false;
    session = null;
  }
  return { world, start, walk, stop };
}
