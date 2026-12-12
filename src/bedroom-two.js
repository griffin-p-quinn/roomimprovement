import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Interior dimensions in meters, fitted to the December 1 scan.
export const dimensions = {
  width: 2.44,
  depth: 3.12,
  height: 2.39,
  entry: { left: 0.11, right: 0.86, depth: 0.34 },
  window: { left: 0.72, right: 1.61, sill: 0.70, head: 2.15 },
};

const { width, depth, height, entry, window: windowOpening } = dimensions;
const wall = .09;
const finish = (color, roughness = .78) => new THREE.MeshStandardMaterial({ color, roughness });
const plaster = finish('#ece7dc');
const trim = finish('#faf5e9', .56);
const ash = finish('#b88755');
const walnut = finish('#805738');
const white = finish('#e3dbcb', .53);
const metal = finish('#353b39', .51);

function group(parent, name, position = [0, 0, 0]) {
  const item = new THREE.Group();
  item.name = name;
  item.position.set(...position);
  parent.add(item);
  return item;
}

function box(parent, size, center, material, radius = 0) {
  const geometry = radius ? new RoundedBoxGeometry(...size, 2, radius) : new THREE.BoxGeometry(...size);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...center);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, radius, height, center, material, upperRadius = radius) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(upperRadius, radius, height, 24), material);
  mesh.position.set(...center);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function wallPanel(parent, left, right, bottom, top, z) {
  box(parent, [right - left, top - bottom, wall], [(left + right) / 2, (bottom + top) / 2, z], plaster).userData.surface = 'wall';
}

function floorBoards(parent, x1, x2, z1, z2) {
  const tones = ['#b18458', '#ae7d51', '#be9569', '#a8774f', '#c5996c'].map((c) => finish(c, .68));
  box(parent, [x2 - x1, .078, z2 - z1], [(x1 + x2) / 2, -.041, (z1 + z2) / 2], walnut).userData.surface = 'floor';
  const count = Math.ceil((x2 - x1) / .132);
  const plankWidth = (x2 - x1) / count;
  for (let col = 0; col < count; col++) {
    let from = z1;
    let row = 0;
    while (from < z2 - .003) {
      const length = row === 0 ? .30 + col * .23 % .81 : .98 + col * .13 % .22;
      const to = Math.min(from + length, z2);
      const plank = box(parent, [plankWidth - .0012, .009, to - from - .0012],
        [x1 + (col + .5) * plankWidth, -.0045, (from + to) / 2], tones[(col * 7 + row * 3) % tones.length]);
      plank.castShadow = false;
      plank.userData.surface = 'floor';
      from = to;
      row++;
    }
  }
}

function buildShell(root) {
  const floor = group(root, 'Oak floor');
  floorBoards(floor, 0, width, 0, depth);
  floorBoards(floor, entry.left, entry.right, depth, depth + entry.depth);

  const left = group(root, 'West wall');
  box(left, [wall, height, depth + wall], [-wall / 2, height / 2, (depth - wall) / 2], plaster).userData.surface = 'wall';
  box(left, [.022, .094, depth], [.011, .047, depth / 2], trim);

  const right = group(root, 'East wall');
  box(right, [wall, height, depth + wall], [width + wall / 2, height / 2, (depth - wall) / 2], plaster).userData.surface = 'wall';
  box(right, [.022, .094, depth], [width - .011, .047, depth / 2], trim);

  const near = group(root, 'Entry wall and doorway');
  wallPanel(near, 0, entry.left, 0, height, depth + wall / 2);
  wallPanel(near, entry.right, width, 0, height, depth + wall / 2);
  // The scan shows the opening and part of the return; its door swing is obscured.
  for (const x of [entry.left, entry.right]) {
    box(near, [.068, 2.07, .035], [x, 1.035, depth - .013], trim);
    box(near, [wall, height, entry.depth], [x + (x === entry.left ? -wall / 2 : wall / 2), height / 2, depth + entry.depth / 2], plaster).userData.surface = 'wall';
  }
  wallPanel(near, entry.left, entry.right, 2.03, height, depth + wall / 2);
  box(near, [entry.right - entry.left + .10, .061, .035], [(entry.left + entry.right) / 2, 2.061, depth - .013], trim);

  const far = group(root, 'Window wall');
  const { left: lo, right: hi, sill, head } = windowOpening;
  wallPanel(far, 0, lo, 0, height, -wall / 2);
  wallPanel(far, hi, width, 0, height, -wall / 2);
  wallPanel(far, lo, hi, 0, sill, -wall / 2);
  wallPanel(far, lo, hi, head, height, -wall / 2);
  box(far, [width, .094, .022], [width / 2, .047, .011], trim);
  const mid = (lo + hi) / 2;
  const glass = new THREE.MeshStandardMaterial({ color: '#849fa5', roughness: .32, metalness: .12 });
  box(far, [hi - lo, head - sill, .018], [mid, (sill + head) / 2, -.05], glass);
  for (const x of [lo, hi]) box(far, [.061, head - sill + .08, .06], [x, (sill + head) / 2, .004], trim);
  box(far, [hi - lo + .10, .052, .12], [mid, sill, .022], trim);
  box(far, [hi - lo + .05, .068, .055], [mid, head, .019], trim);
  box(far, [hi - lo, .033, .03], [mid, 1.38, .004], trim);
  const blinds = finish('#e6d6b8');
  for (let i = 0; i < 32; i++) box(far, [hi - lo - .057, .028, .022],
    [mid, head - .050 - .032 * i, .04], blinds).rotation.x = -.16;

  const ac = group(far, 'Window AC', [mid, sill + .036, .012]);
  box(ac, [.48, .31, .166], [0, .155, 0], white, .012);
  box(ac, [.38, .168, .013], [.025, .117, .086], finish('#69685d', .68));
  for (let i = 0; i < 9; i++) box(ac, [.346, .006, .010], [.023, .050 + .014 * i, .094], white);
  cylinder(ac, .021, .015, [-.182, .12, .091], metal).rotation.x = Math.PI / 2;
  return { left, right, near, far };
}

function buildFurniture(root) {
  const bed = group(root, 'Bed', [1.03, 0, .852]);
  const linen = finish('#f3eadd', .97);
  const warmLinen = finish('#e2dac8', .96);
  const blanket = finish('#797f73', .96);
  box(bed, [1.99, .105, 1.36], [0, .205, 0], ash, .012).userData.surface = 'woodwork';
  for (const x of [-.90, .90]) for (const z of [-.59, .59]) box(bed, [.083, .18, .083], [x, .09, z], ash, .008).userData.surface = 'woodwork';
  box(bed, [.063, .75, 1.37], [-.967, .395, 0], ash, .015).userData.surface = 'woodwork';
  box(bed, [1.91, .223, 1.31], [.022, .366, 0], linen, .064).userData.surface = 'textile';
  box(bed, [1.825, .065, 1.28], [.052, .505, 0], warmLinen, .028).userData.surface = 'textile';
  for (const z of [-.29, .29]) {
    const pillow = box(bed, [.43, .104, .52], [-.68, .581, z], linen, .045);
    pillow.userData.surface = 'textile';
    pillow.rotation.y = z < 0 ? .07 : -.07;
  }
  const throwPiece = box(bed, [.70, .060, 1.29], [.54, .544, -.004], blanket, .021);
  throwPiece.userData.surface = 'textile';
  for (let i = 0; i < 5; i++) {
    box(throwPiece, [.012, .012, 1.23], [-.29 + .022 * i, .029, 0], finish('#85897d'), .004);
  }

  const dresser = group(root, 'Dresser', [.27, 0, 1.94]);
  box(dresser, [.418, .61, .67], [-.007, .321, 0], white, .009);
  box(dresser, [.444, .036, .716], [0, .644, 0], ash, .009);
  for (let i = 0; i < 3; i++) {
    box(dresser, [.026, .165, .633], [.210, .146 + .169 * i, 0], white, .005);
    box(dresser, [.023, .016, .104], [.234, .154 + .169 * i, 0], metal, .007);
  }

  const lamp = group(root, 'Dresser lamp', [.25, .662, 1.76]);
  cylinder(lamp, .064, .024, [0, .012, 0], metal);
  cylinder(lamp, .011, .24, [0, .130, 0], metal);
  const glow = new THREE.MeshStandardMaterial({ color: '#f9edd2', emissive: '#eea35c', emissiveIntensity: .20 });
  cylinder(lamp, .105, .16, [0, .267, 0], glow, .081);

  const desk = group(root, 'Desk', [2.165, 0, 2.14]);
  box(desk, [.48, .037, 1.07], [0, .719, 0], walnut, .006);
  for (const x of [-.191, .191]) for (const z of [-.478, .478]) {
    box(desk, [.036, .704, .036], [x, .352, z], metal);
  }
  box(desk, [.029, .054, .965], [.195, .154, 0], metal);

  const screen = group(root, 'Desk monitor', [2.22, .738, 2.04]);
  box(screen, [.18, .017, .24], [0, .009, 0], metal, .005);
  box(screen, [.023, .15, .058], [0, .083, 0], metal);
  box(screen, [.039, .288, .47], [0, .242, 0], metal, .009);
  box(screen, [.005, .257, .442], [-.021, .245, 0], finish('#23343a', .32));

  const chair = group(root, 'Desk chair', [1.66, 0, 2.20]);
  const fabric = finish('#a39381', .94);
  box(chair, [.42, .070, .398], [0, .432, 0], fabric, .026);
  box(chair, [.080, .36, .40], [-.173, .645, 0], fabric, .032).rotation.z = .10;
  cylinder(chair, .029, .365, [0, .224, 0], metal);
  for (let i = 0; i < 5; i++) {
    const arm = group(chair, 'Base arm');
    arm.rotation.y = 2 * Math.PI * i / 5;
    box(arm, [.265, .032, .032], [.132, .061, 0], metal, .008);
    cylinder(arm, .029, .024, [.253, .032, 0], metal).rotation.x = Math.PI / 2;
  }

  const rug = group(root, 'Area rug', [1.21, 0, 2.27]);
  rug.userData.walkThrough = true;
  rug.userData.surface = 'rug';
  const body = finish('#b9b6a8', .995);
  const border = finish('#96998b', .995);
  box(rug, [1.54, .013, 1.49], [0, .0065, 0], border, .005);
  box(rug, [1.46, .006, 1.41], [0, .014, 0], body, .003);
  const thread = finish('#c7c3b4', .995);
  for (let i = 0; i < 24; i++) {
    box(rug, [1.39 - .054 * (i % 4), .0012, .012], [0, .017, -.651 + i * .056], thread);
  }
  for (const piece of rug.children) piece.castShadow = false;
}

function storageCart(root) {
  const cart = group(root, 'RÅSKOG utility cart', [2.228, 0, 2.72]);
  const enamel = finish('#e7e3d9', .49);
  const width = .2794;
  const depth = .381;
  for (const y of [.105, .329, .553]) {
    box(cart, [width, .016, depth], [0, y, 0], enamel, .007);
    for (const x of [-.13, .13]) box(cart, [.014, .056, .351], [x, y + .027, 0], enamel, .007);
    for (const z of [-.181, .181]) box(cart, [width, .056, .015], [0, y + .027, z], enamel, .006);
  }
  for (const x of [-.113, .113]) {
    for (const z of [-.15, .15]) {
      box(cart, [.021, .537, .021], [x, .307, z], enamel, .004);
      cylinder(cart, .024, .019, [x, .024, z], metal).rotation.z = Math.PI / 2;
    }
  }
}

function arrangeFurniture(furniture, key) {
  const move = (name, x, y, z, yaw = 0) => {
    const item = furniture.getObjectByName(name);
    item.position.set(x, y, z);
    item.rotation.y = yaw;
  };
  if (key === 'bedroom-2-tucked') {
    move('Bed', .71, 0, 1.245, -Math.PI / 2);
    move('Dresser', 2.19, 0, .88, Math.PI);
    move('Dresser lamp', 2.18, .662, .71);
    move('Desk chair', 1.91, 0, 2.31);
    move('Area rug', 1.17, 0, 2.32);
  }
  if (key === 'bedroom-2-desk-swap' || key === 'bedroom-2-desk-cart') {
    move('Desk', .281, 0, 2.135, Math.PI);
    move('Desk monitor', .226, .738, 2.035, Math.PI);
    move('Desk chair', .77, 0, 2.22, Math.PI);
    move('Dresser', 2.19, 0, 1.96, Math.PI);
    move('Dresser lamp', 2.18, .662, 1.82);
  }
  if (key === 'bedroom-2-desk-cart') storageCart(furniture);
  if (key === 'bedroom-2-window-desk') {
    move('Bed', 1.73, 0, 1.265, Math.PI / 2);
    move('Desk', .281, 0, .72, Math.PI);
    move('Desk monitor', .226, .738, .62, Math.PI);
    move('Desk chair', .76, 0, .75, Math.PI);
    move('Area rug', 1.17, 0, 2.31);
  }
  if (key === 'bedroom-2-entry-desk') {
    move('Bed', 1.41, 0, .852, Math.PI);
    move('Desk', 1.79, 0, 2.84, -Math.PI / 2);
    move('Desk monitor', 1.89, .738, 2.895, -Math.PI / 2);
    move('Desk chair', 1.79, 0, 2.31, -Math.PI / 2);
  }
  if (key === 'bedroom-2-door-chest') {
    move('Dresser', 1.36, 0, 2.855, Math.PI / 2);
    move('Dresser lamp', 1.54, .662, 2.875);
  }
}

export function bedroomTwo(key) {
  const root = new THREE.Group();
  root.name = 'Bedroom 2';
  const shell = group(root, 'Fixed room features');
  const furniture = group(root, 'Movable furnishings');
  const walls = buildShell(shell);
  buildFurniture(furniture);
  arrangeFurniture(furniture, key);
  return { root, furniture, walls };
}
