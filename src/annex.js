import * as THREE from 'three';
import { bedroomTwo } from './bedroom-two.js';
import { annexRooms, kitchenPlan } from './annex-data.js';

export const scanMeters = (x, y, z) => [0.98 * (y - 2.70), 0.98 * (z + 1.23), 0.98 * (x + 2.97)];

const finish = (color, roughness = .78) => new THREE.MeshStandardMaterial({ color, roughness });
const ivory = finish('#e7dfd2');
const plaster = finish('#dfdacf');
const trim = finish('#f4eee2');
const wood = finish('#a87b54');
const worktop = finish('#c7b6a1');
const steel = finish('#839292', .39);
const dark = finish('#393f3c');

function group(root, name, position = [0, 0, 0]) {
  const item = new THREE.Group();
  item.name = name;
  item.position.set(...position);
  root.add(item);
  return item;
}

function box(parent, size, center, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...center);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function pot(parent, radius, height, center, material) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * .88, height, 20), material);
  mesh.position.set(...center);
  parent.add(mesh);
  return mesh;
}

export function kitchen(key) {
  const { west: w, east: e, back: b, landing, counterFace: face, counterStart: start,
    counterHeight: top, fridgeFace, fridgeStart, fridgeEnd, stoveStart, stoveEnd } = kitchenPlan;
  const root = new THREE.Group();
  const furniture = new THREE.Group();
  furniture.name = 'Movable furnishings';
  const east = group(root, 'Cabinet wall');
  const west = group(root, 'Aisle wall');
  const near = group(root, 'Kitchen entry');
  const far = group(root, 'Sink wall');
  const walls = { left: west, right: east, near: far, far: near };

  const slab = (parent, x1, x2, z1, z2, y, height, material) =>
    box(parent, [x2 - x1, height, z2 - z1], [(x1 + x2) / 2, y, (z1 + z2) / 2], material);
  slab(root, w, e, 0, b, -.035, .07, wood).userData.surface = 'floor';
  const planks = [finish('#bb946f'), finish('#ad805a'), finish('#b48963')];
  for (let i = 0; i < 9; i++) {
    const width = (e - w) / 9;
    const p = slab(root, w + i * width, w + (i + 1) * width - .002, 0, b, -.002, .005, planks[i % 3]);
    p.castShadow = false;
    p.userData.surface = 'floor';
  }
  box(east, [.09, 2.38, b], [e + .045, 1.19, b / 2], plaster).userData.surface = 'wall';
  box(west, [.09, 2.38, b], [w - .045, 1.19, b / 2], plaster).userData.surface = 'wall';
  box(far, [e - w + .18, 2.38, .09], [(e + w) / 2, 1.19, b + .045], plaster).userData.surface = 'wall';
  box(near, [e - w + .13, .32, .08], [(e + w) / 2, 2.22, 0], plaster).userData.surface = 'wall';
  for (const x of [w, 1.015]) box(near, [.046, 2.08, .06], [x, 1.04, -.006], trim);
  box(near, [1.09, .048, .059], [.50, 2.08, -.012], trim);

  const fitted = group(root, 'Connected L cabinets and counter');
  const doorPaint = finish('#eee9df', .54);
  const handleMaterial = finish('#655a50', .49);
  const sideDoor = (name, lo, hi, y, height, front) => {
    const door = group(fitted, name);
    const center = (lo + hi) / 2;
    box(door, [.025, height, hi - lo - .009], [front, y, center], doorPaint);
    box(door, [.009, height - .043, hi - lo - .049], [front - .016, y, center], ivory);
    box(door, [.025, .095, .012], [front - .028, y + (height > .36 ? .09 : .0), hi - .050], handleMaterial);
  };
  const backDoor = (name, lo, hi, y, height, front) => {
    const door = group(fitted, name);
    const center = (lo + hi) / 2;
    box(door, [hi - lo - .009, height, .025], [center, y, front], doorPaint);
    box(door, [hi - lo - .053, height - .046, .009], [center, y, front - .016], ivory);
    box(door, [.013, .097, .025], [hi - .049, y + .077, front - .028], handleMaterial);
  };

  slab(fitted, face + .019, e - .01, start, stoveStart, .452, .80, ivory);
  slab(fitted, face + .019, e - .01, stoveEnd, landing, .452, .80, ivory);
  slab(fitted, w + .018, e - .012, landing, b - .013, .434, .826, ivory);
  slab(fitted, face + .075, e - .01, stoveEnd, landing, .055, .110, handleMaterial);
  slab(fitted, w + .031, e - .015, landing + .063, b - .015, .055, .11, handleMaterial);
  sideDoor('Side cabinet door', stoveEnd + .019, 1.78, .424, .57, face);
  sideDoor('Corner cabinet door', 1.79, landing - .026, .424, .57, face);
  sideDoor('Prep drawer front', stoveEnd + .012, landing - .025, .767, .134, face);
  backDoor('Left sink base door', .013, .39, .447, .66, landing);
  backDoor('Right sink base door', .398, .766, .447, .66, landing);
  backDoor('Return base door', .771, 1.098, .447, .66, landing);

  // Side worktops share the back return. The range sits flush between the two side sections.
  slab(fitted, face - .018, e, start, stoveStart, top - .021, .042, worktop).userData.surface = 'stone';
  slab(fitted, face - .018, e, stoveEnd, landing - .014, top - .021, .042, worktop).userData.surface = 'stone';
  const sinkX = .42;
  const basin = { left: .201, right: .639, near: 2.197, far: 2.511 };
  slab(fitted, w, basin.left, landing - .015, b, top - .021, .042, worktop).userData.surface = 'stone';
  slab(fitted, basin.right, e, landing - .015, b, top - .021, .042, worktop).userData.surface = 'stone';
  slab(fitted, basin.left, basin.right, landing - .015, basin.near, top - .021, .042, worktop).userData.surface = 'stone';
  slab(fitted, basin.left, basin.right, basin.far, b, top - .021, .042, worktop).userData.surface = 'stone';
  const sink = group(fitted, 'Sink');
  slab(sink, basin.left, basin.right, basin.near, basin.far, .856, .017, dark);
  for (const x of [basin.left, basin.right]) box(sink, [.024, .060, .336], [x, .878, 2.354], steel);
  for (const z of [basin.near, basin.far]) box(sink, [.448, .06, .024], [sinkX, .878, z], steel);
  pot(sink, .019, .147, [sinkX, 1.000, 2.54], steel);
  box(sink, [.028, .025, .11], [sinkX, 1.07, 2.485], steel);

  const stove = group(fitted, 'Range built into the counter run');
  const stoveMid = (stoveStart + stoveEnd) / 2;
  slab(stove, face - .009, e - .011, stoveStart, stoveEnd, .427, .854, doorPaint);
  slab(stove, face - .016, e - .011, stoveStart, stoveEnd, top - .012, .024, dark);
  box(stove, [.019, .41, .466], [face - .017, .386, stoveMid], dark);
  box(stove, [.022, .265, .377], [face - .029, .395, stoveMid], finish('#52605d', .40));
  box(stove, [.046, .024, .47], [face - .044, .57, stoveMid], steel);
  for (const x of [.77, .988]) for (const z of [stoveMid - .132, stoveMid + .132]) {
    pot(stove, .085, .006, [x, top + .003, z], steel);
    pot(stove, .066, .008, [x, top + .006, z], dark);
  }
  for (const z of [-.17, -.056, .056, .17]) {
    const dial = pot(stove, .017, .016, [face - .031, .754, stoveMid + z], steel);
    dial.rotation.z = Math.PI / 2;
  }

  slab(fitted, e - .314, e, .53, b - .32, 1.92, .64, ivory);
  for (const [lo, hi] of [[.55, .9], [1.51, 1.84], [1.846, 2.28]]) sideDoor('Side upper cabinet', lo, hi, 1.92, .575, e - .323);
  for (const [lo, hi] of [[.91, 1.195], [1.202, 1.49]]) {
    sideDoor('Upper cabinet above range hood', lo, hi, 1.982, .448, e - .323);
  }
  const hood = group(fitted, 'Range hood');
  box(hood, [.34, .101, .575], [e - .17, 1.57, stoveMid], ivory);
  box(hood, [.032, .037, .441], [e - .35, 1.563, stoveMid], steel);
  slab(fitted, w + .01, e, b - .32, b, 1.955, .69, ivory);
  for (const [lo, hi] of [[.002, .366], [.373, .741], [.748, 1.107]]) {
    backDoor('Sink upper cabinet', lo, hi, 1.955, .61, b - .332);
  }

  const fridge = group(furniture, 'Fridge', [(e + fridgeFace) / 2, 0, (fridgeStart + fridgeEnd) / 2]);
  box(fridge, [e - fridgeFace, 1.58, fridgeEnd - fridgeStart], [0, .79, 0], ivory);
  const hinge = group(fridge, 'Fridge door', [-(e - fridgeFace) / 2, 0, -(fridgeEnd - fridgeStart) / 2]);
  box(hinge, [.044, 1.54, fridgeEnd - fridgeStart - .011], [-.018, .786, (fridgeEnd - fridgeStart) / 2], trim);
  box(hinge, [.052, .229, .025], [-.048, 1.032, fridgeEnd - fridgeStart - .049], steel);
  box(hinge, [.052, .005, fridgeEnd - fridgeStart - .018], [-.021, 1.132, (fridgeEnd - fridgeStart) / 2], dark);

  const tray = group(furniture, 'Counter tray', key === 'kitchen-prep' ? [.105, top, 2.365] : [.887, top, 1.83]);
  box(tray, [.19, .019, .24], [0, .0095, 0], wood);
  pot(tray, .035, .078, [-.038, .052, .022], ivory);
  pot(tray, .029, .104, [.039, .068, -.064], finish('#767b5d'));
  return { shell: root, furniture, walls, fridge, fridgeDoor: hinge };
}

export function annexScene(room, key) {
  let parts;
  if (room === 'bedroom2') {
    const b = bedroomTwo(key);
    parts = { shell: b.root.getObjectByName('Fixed room features'), furniture: b.furniture, walls: b.walls };
  } else {
    parts = kitchen(key);
  }
  const frame = new THREE.Group();
  frame.position.set(...scanMeters(...annexRooms[room].origin));
  frame.rotation.y = -Math.PI / 2;
  frame.scale.setScalar(.98);
  frame.updateMatrix();
  parts.shell.applyMatrix4(frame.matrix);
  for (const item of parts.furniture.children) item.applyMatrix4(frame.matrix);
  return parts;
}

export function annexWorld(room, x, y, z) {
  const [rawX, rawY, rawZ] = annexRooms[room].origin;
  return scanMeters(rawX + x, rawY - z, rawZ + y);
}

export function cutawayAnnex(parts, room, eye, cutaway) {
  const local = parts.shell.worldToLocal(eye.clone());
  const { x, z } = annexRooms[room];
  parts.walls.left.visible = !cutaway || local.x >= x[0];
  parts.walls.right.visible = !cutaway || local.x <= x[1];
  parts.walls.near.visible = !cutaway || local.z <= z[1];
  parts.walls.far.visible = !cutaway || local.z >= z[0];
}

export function annexViewpoints(room, aspect) {
  const t = Math.max(1, 1.1 / aspect);
  const pose = (eye, target, fov) => [annexWorld(room, ...eye), annexWorld(room, ...target), fov];
  const { x, z } = annexRooms[room];
  const midX = (x[0] + x[1]) / 2;
  const midZ = (z[0] + z[1]) / 2;
  if (room === 'kitchen') return [
    pose([midX - 4.3 * t, 4.2 * t, midZ - 2.0 * t], [midX, .89, midZ], 40),
    pose([.26, 1.42, -.19], [.44, 1.17, 2.14], 70),
    pose([.29, 1.46, 2.02], [.64, 1.17, .27], 73),
    pose([midX, 5.0 * t, midZ + .01], [midX, .08, midZ], 40),
  ];
  return [
    pose([midX - 3.5 * t, 4.8 * t, midZ + 4.2 * t], [midX, .73, midZ], 42),
    pose([midX, 1.47, z[1] + 1.35 * t], [midX, .91, 0], 62),
    pose([midX, 5.1 * t, midZ + .01], [midX, .08, midZ], 46),
  ];
}
