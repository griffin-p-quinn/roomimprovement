import * as THREE from 'three';
import { bedroomTwo } from './bedroom-two.js';
import { annexRooms } from './annex-data.js';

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

function kitchen(key) {
  const root = new THREE.Group();
  const furniture = new THREE.Group();
  furniture.name = 'Movable furnishings';
  const east = group(root, 'East wall');
  const west = group(root, 'West wall');
  const near = group(root, 'Kitchen entry');
  const far = group(root, 'Sink wall');
  const walls = { left: west, right: east, near: far, far: near };
  box(root, [1.46, .072, 2.62], [.285, -.037, 1.31], wood);
  for (let i = 0; i < 11; i++) {
    box(root, [.131, .007, 2.62], [-.38 + .133 * i, -.0035, 1.31],
      finish(['#b68b62', '#b18156', '#ac7950'][i % 3])).castShadow = false;
  }
  box(east, [.09, 2.38, 2.62], [1.06, 1.19, 1.31], plaster);
  box(west, [.09, 2.38, 2.62], [-.48, 1.19, 1.31], plaster);
  box(far, [1.56, 2.38, .09], [.28, 1.19, 2.65], plaster);
  box(near, [1.55, .32, .08], [.28, 2.22, 0], plaster);
  box(near, [.44, 2.05, .08], [-.23, 1.025, 0], plaster);
  for (const x of [0, 1.01]) box(near, [.047, 2.08, .059], [x, 1.04, -.012], trim);
  box(near, [1.06, .048, .059], [.50, 2.08, -.012], trim);

  const sink = group(root, 'Sink and fitted cupboards');
  box(sink, [1.10, .86, .53], [.437, .43, 2.352], ivory);
  box(sink, [1.13, .045, .550], [.437, .885, 2.34], worktop);
  box(sink, [.49, .009, .34], [.52, .909, 2.35], steel);
  box(sink, [.39, .008, .27], [.52, .915, 2.35], dark);
  for (const x of [.18, .71]) {
    box(sink, [.48, .64, .03], [x, .43, 2.077], ivory);
    box(sink, [.019, .111, .02], [x + .16, .65, 2.055], dark);
    box(sink, [.48, .62, .33], [x, 1.97, 2.448], ivory);
    box(sink, [.025, .11, .024], [x + .16, 1.76, 2.267], dark);
  }
  pot(sink, .018, .15, [.53, .98, 2.51], steel);
  box(sink, [.029, .026, .112], [.53, 1.05, 2.455], steel);
  const base = group(root, 'Side prep cabinet');
  box(base, [.45, .86, .84], [-.205, .43, 1.545], ivory);
  box(base, [.47, .045, .86], [-.205, .88, 1.545], worktop);
  box(base, [.031, .52, .40], [.032, .40, 1.72], ivory);
  box(base, [.04, .022, .22], [.045, .68, 1.64], dark);

  const fridge = group(root, 'Fridge', [-.188, 0, .48]);
  box(fridge, [.46, 1.52, .61], [0, .76, 0], ivory);
  const hinge = group(fridge, 'Fridge door', [.239, 0, -.302]);
  box(hinge, [.048, 1.495, .600], [.017, .755, .299], trim);
  box(hinge, [.052, .22, .025], [.051, 1.07, .541], steel);
  box(hinge, [.052, .007, .590], [.026, 1.14, .303], dark);

  const tray = group(furniture, 'Counter tray', key === 'kitchen-prep' ? [.131, .915, 2.36] : [-.152, .906, 1.58]);
  box(tray, [.22, .019, .25], [0, .0095, 0], wood);
  pot(tray, .035, .078, [-.039, .052, .022], ivory);
  pot(tray, .029, .104, [.044, .068, -.064], finish('#767b5d'));
  return { shell: root, furniture, walls, fridge, fridgeDoor: hinge };
}

export function annexScene(room, key) {
  let parts;
  if (room === 'bedroom2') {
    const b = bedroomTwo();
    if (key === 'bedroom-2-tucked') {
      b.furniture.getObjectByName('Desk chair').position.x += .24;
      b.furniture.getObjectByName('Area rug').position.z -= .105;
    }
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
  return [
    pose([midX - 3.5 * t, 4.8 * t, midZ + 4.2 * t], [midX, .73, midZ], 42),
    pose([midX, 1.47, z[1] + 1.35 * t], [midX, .91, 0], 62),
    pose([midX, 5.1 * t, midZ + .01], [midX, .08, midZ], 46),
  ];
}
