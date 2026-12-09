import * as THREE from 'three';

export const inch = .0254;

// Photo-based approximations, in the bedroom model's inch grid.
export const dryingRackBounds = [101, 15, 25, 15];
const [rx, rz, rw, rd] = dryingRackBounds;
const surface = (color, roughness = .62) => new THREE.MeshStandardMaterial({ color, roughness });

function box(root, name, size, center, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size.map((v) => v * inch)), material);
  mesh.name = name;
  mesh.position.set(...center.map((v) => v * inch));
  mesh.castShadow = mesh.receiveShadow = true;
  root.add(mesh);
  return mesh;
}

function tube(root, name, a, b, radius, material) {
  const from = new THREE.Vector3(...a).multiplyScalar(inch);
  const to = new THREE.Vector3(...b).multiplyScalar(inch);
  const delta = to.clone().sub(from);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * inch, radius * inch, delta.length(), 10), material);
  mesh.name = name;
  mesh.position.copy(from).lerp(to, .5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  mesh.castShadow = mesh.receiveShadow = true;
  root.add(mesh);
}

export function deskDisplays() {
  const setup = new THREE.Group();
  setup.name = 'Displays and monitor arms';
  const black = surface('#222529', .39);
  const glass = surface('#304351', .22);
  const bracket = surface('#c9cccb', .43);
  const darkBracket = surface('#51575b', .47);
  const displays = [
    { name: 'Main monitor', x: 40.2, z: 9.8, y: 41.1, w: 21.2, h: 12.6, yaw: -.11, clamp: 49.5, arm: bracket },
    { name: 'Secondary monitor', x: 23.6, z: 6.7, y: 42.2, w: 12.4, h: 17.6, yaw: .27, clamp: 20.8, arm: darkBracket },
  ];
  for (const { name, x, z, y, w, h, yaw, clamp, arm } of displays) {
    const panel = new THREE.Group();
    panel.name = name;
    panel.position.set(x * inch, y * inch, z * inch);
    panel.rotation.y = yaw;
    box(panel, name + ' case', [w, h, .83], [0, 0, 0], black);
    box(panel, name + ' screen', [w - .75, h - .68, .12], [0, 0, .42], glass);
    box(panel, name + ' mount', [3.6, 3.6, .42], [0, 0, -.57], arm);
    setup.add(panel);
    const elbow = [(clamp + x) / 2, y - 4.1, 2.7];
    const base = [clamp, 34.1, 3.7];
    const mount = [x, y, z - .72];
    box(setup, name + ' desktop clamp', [2.1, .65, 3.1], [clamp, 30.0, 3.7], arm);
    box(setup, name + ' clamp jaw', [1.5, .58, 2.1], [clamp, 27.9, 3.05], black);
    box(setup, name + ' mount riser', [1.08, 4.6, 1.08], [clamp, 32.3, 3.7], arm);
    tube(setup, name + ' lower arm', base, elbow, .43, arm);
    tube(setup, name + ' upper arm', elbow, mount, .38, arm);
    for (const joint of [base, elbow]) box(setup, name + ' pivot joint', [.94, .98, .94], joint, darkBracket);
  }
  box(setup, 'Laptop keyboard deck', [11.5, .43, 7.1], [17.8, 29.95, 16.2], black);
  const laptopScreen = new THREE.Group();
  laptopScreen.position.set(17.8 * inch, 30.08 * inch, 12.75 * inch);
  laptopScreen.rotation.x = -.24;
  box(laptopScreen, 'Laptop lid', [11.5, 6.85, .36], [0, 3.4, 0], black);
  box(laptopScreen, 'Laptop screen', [10.8, 6.07, .07], [0, 3.4, .20], glass);
  setup.add(laptopScreen);
  return setup;
}

export function makeDryingRack() {
  const rack = new THREE.Group();
  rack.name = 'Drying rack';
  rack.position.set((rx + rw / 2) * inch, 0, (rz + rd / 2) * inch);
  const frame = surface('#41464a', .48);
  const steel = surface('#a1a9aa', .42);
  const fabrics = ['#a65760', '#3e4858', '#a3b6bc'].map((color) => surface(color, .94));
  for (const x of [-11.9, 11.9]) {
    for (const direction of [-1, 1]) {
      tube(rack, 'Crossed rack leg', [x, .6, direction * 6.9], [x, 35.5, -direction * 6.9], .52, frame);
    }
  }
  for (const z of [-6.9, -4.6, -2.3, 0, 2.3, 4.6, 6.9]) {
    tube(rack, 'Drying rail', [-11.9, 35.5, z], [11.9, 35.5, z], Math.abs(z) > 6 ? .51 : .26, steel);
  }
  for (const [i, [x, z, width, length]] of [[-3, 6.95, 13.4, 23], [7.1, 2.3, 8.8, 29.5], [-8.5, -4.6, 5.75, 26]].entries()) {
    box(rack, 'Hanging garment', [width, length, .26], [x, 35.5 - length / 2, z], fabrics[i]);
    box(rack, 'Draped fold', [width, 4.5, .28], [x, 33.5, z - .54], fabrics[i]);
  }
  return rack;
}

const meshBounds = (mesh) => new THREE.Box3().setFromObject(mesh, true);
const axisSpan = (bounds, axis) => {
  const middle = bounds.getCenter(new THREE.Vector3()).dot(axis);
  const size = bounds.getSize(new THREE.Vector3());
  const half = (Math.abs(axis.x) * size.x + Math.abs(axis.z) * size.z) / 2;
  return [middle - half, middle + half];
};

export function measureChairTuck(root, blockers) {
  const desk = root.getObjectByName('Desk & monitors');
  const chair = root.getObjectByName('Desk chair');
  if (!desk || !chair) return null;
  const deck = desk.getObjectByName('Standing desktop');
  if (!deck) return null;
  root.updateWorldMatrix(true, true);
  const towardRoom = new THREE.Vector3(0, 0, 1).applyQuaternion(desk.getWorldQuaternion(new THREE.Quaternion()));
  towardRoom.y = 0;
  towardRoom.normalize();
  const [chairFront, chairBack] = axisSpan(meshBounds(chair), towardRoom);
  const [, deskFront] = axisSpan(meshBounds(deck), towardRoom);
  const alreadyUnder = Math.min(chairBack - chairFront, Math.max(0, deskFront - chairFront));
  const desiredTravel = Math.max(0, (chairBack - chairFront) / 2 - alreadyUnder);
  const solidParts = blockers.filter(({ name }) => name !== chair.name && name !== 'Under-bed bins')
    .flatMap(({ name, box, meshBoxes }) => (meshBoxes?.length ? meshBoxes : [box]).map((bounds) => ({ name, bounds })));
  const chairParts = [];
  chair.traverse((mesh) => { if (mesh.isMesh) chairParts.push(meshBounds(mesh)); });
  const offset = new THREE.Vector3();
  const shifted = new THREE.Box3();
  let travel = 0;
  let blockedBy;
  const samples = Math.ceil(desiredTravel / (.25 * inch));
  for (let step = 1; step <= samples; step++) {
    const distance = desiredTravel * step / samples;
    offset.copy(towardRoom).multiplyScalar(-distance);
    blockedBy = solidParts.find(({ bounds }) => chairParts.some((part) =>
      shifted.copy(part).translate(offset).expandByScalar(-.002).intersectsBox(bounds)));
    if (blockedBy) break;
    travel = distance;
  }
  const worldTarget = chair.getWorldPosition(new THREE.Vector3()).addScaledVector(towardRoom, -travel);
  return { chair, position: chair.parent.worldToLocal(worldTarget), travel, overlap: alreadyUnder + travel,
    halfDepth: (chairBack - chairFront) / 2, blocker: blockedBy?.name };
}
