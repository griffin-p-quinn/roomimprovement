import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { annexScene, annexWorld, scanMeters } from './annex.js';
import { living, bath } from './common-measurements.js';
import { livingFurnishings, modeledBathroom, modeledLiving } from './furniture.js';
import { rect } from './walk-physics.js';

const wood = new THREE.MeshStandardMaterial({ color: '#ad8057', roughness: .75 });
const walls = new THREE.MeshStandardMaterial({ color: '#ebe4d4', roughness: .93 });
const white = new THREE.MeshStandardMaterial({ color: '#eee9de', roughness: .85 });
const dark = new THREE.MeshStandardMaterial({ color: '#30383a', roughness: .73 });
const linen = new THREE.MeshStandardMaterial({ color: '#c9d5d0', roughness: .95 });

export const fromScan = (x, y, h = 0) => {
  const [wx, , wz] = scanMeters(x, y, -1.24);
  return [wx, h, wz];
};
const bedroom2 = (x, y, z) => annexWorld('bedroom2', x, y, z);
const kitchen = (x, y, z) => annexWorld('kitchen', x, y, z);
const fromBath = (x, y, h = 0) => fromScan(x, y - .67, h);
const startingPoint = (point, look) => ({ point, yaw: Math.atan2(look[0] - point[0], point[2] - look[2]) });

export const walkStarts = {
  living: { label: 'Living room', ...startingPoint(fromScan(-1.19, -2.65), fromScan(.62, -2.05)) },
  bedroom: { label: 'Bedroom 1', ...startingPoint([.40, 0, 1.48], [2.46, 0, 1.71]) },
  bedroom2: { label: 'Bedroom 2', ...startingPoint(bedroom2(.78, 0, 2.70), bedroom2(1.25, 0, 1.32)) },
  kitchen: { label: 'Kitchen', ...startingPoint(kitchen(.62, 0, .40), kitchen(.52, 0, 2.3)) },
  bath: { label: 'Bathroom', ...startingPoint(fromBath(1.36, 0.91), fromBath(2.10, .64)) },
};

function mesh(root, material, x, y, z, w, h, d) {
  const piece = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  piece.position.set(x, y, z);
  root.add(piece);
  return piece;
}

function segment(root, area, material, y, height) {
  return mesh(root, material, (area.minX + area.maxX) / 2, y, (area.minZ + area.maxZ) / 2,
    area.maxX - area.minX, height, area.maxZ - area.minZ);
}

const scanRect = (x1, x2, y1, y2) => rect(fromScan(x1, y1), fromScan(x2, y2));
const localRect = (convert, x1, x2, z1, z2) => rect(convert(x1, 0, z1), convert(x2, 0, z2));

// Collision volumes approximate the furniture at body height. The shared room meshes carry the visual detail.
export function homeNavigation() {
  const { west, east, north, south, hallEast, jogY } = living.floor;
  const floors = [
    { room: 'living', ...scanRect(west, east, south, jogY) },
    { room: 'living', ...scanRect(west, hallEast, jogY, north) },
    { room: 'bedroom', ...rect([0, 0, 0], [3.46, 0, 2.77]) },
    { room: 'bedroom', ...rect([-.064, 0, 1.226], [.04, 0, 1.931]) },
    { room: 'bedroom2', ...localRect(bedroom2, 0, 2.44, 0, 3.12) },
    { room: 'bedroom2', ...localRect(bedroom2, .11, .86, 3.10, 3.47) },
    { room: 'kitchen', ...localRect(kitchen, -.45, 1.02, 0, 2.62) },
    { room: 'bath', ...localRect((x, _, z) => fromBath(x, z), 1.022, 2.48, .055, 1.52) },
    { room: 'bath', ...scanRect(.994, 1.034, .138, .707) },
  ];
  // The bath bridge spans the small alignment seam and ends at the existing door jamb.
  const obstacles = [
    scanRect(-.40, 2.53, -1.61, -.55), scanRect(1.54, 2.53, -2.42, -1.61),
    scanRect(.06, 1.29, -2.515, -1.78), scanRect(.065, 1.55, -3.427, -3.021),
    scanRect(-1.88, -1.46, -2.13, -1.79), scanRect(-1.83, -1.51, -1.53, -.70),
    scanRect(-1.81, -1.32, -.20, .84), scanRect(-1.751, -1.30, 1.367, 2.21),
    scanRect(-.687, .096, 1.228, 2.01),
    scanRect(west, -1.72, north - .025, north + .055),
    scanRect(-1.00, .16, north - .025, north + .055),
    scanRect(.92, hallEast, north - .025, north + .055),
    scanRect(1.51, 1.565, south - .073, south + .032),
    rect([.045, 0, .015], [1.57, 0, .62]), rect([.66, 0, .76], [1.18, 0, 1.20]),
    rect([1.38, 0, 1.27], [3.452, 0, 2.754]), rect([1.60, 0, .035], [2.50, 0, .45]),
    rect([2.852, 0, .037], [3.23, 0, .788]),
    localRect(bedroom2, .045, 2.02, .16, 1.54),
    localRect(bedroom2, .043, .49, 1.58, 2.30),
    localRect(bedroom2, 1.925, 2.41, 1.60, 2.68),
    localRect(bedroom2, 1.41, 1.91, 1.98, 2.43),
    localRect(kitchen, -.422, .083, .17, .789),
    localRect(kitchen, -.44, .04, 1.10, 1.98),
    localRect(kitchen, -.16, 1.01, 2.075, 2.62),
    localRect((x, _, z) => fromBath(x, z), 1.065, 1.675, .065, .55),
    localRect((x, _, z) => fromBath(x, z), 1.85, 2.18, .18, .65),
  ];
  return { floors, obstacles };
}

function originalBedroom(root) {
  mesh(root, wood, 1.73, -.039, 1.385, 3.46, .072, 2.77);
  for (let i = 0; i < 22; i++) mesh(root, wood, 1.73, -.002, .0628 + .1256 * i, 3.46, .005, .124);
  mesh(root, walls, 1.73, 1.18, -.048, 3.52, 2.36, .095);
  mesh(root, walls, 1.73, 1.18, 2.812, 3.52, 2.36, .083);
  mesh(root, walls, 3.502, 1.18, 1.385, .084, 2.36, 2.84);
  mesh(root, walls, -.036, 1.18, .614, .073, 2.36, 1.228);
  mesh(root, walls, -.036, 1.18, 2.353, .073, 2.36, .844);
  mesh(root, walls, -.036, 2.216, 1.578, .073, .288, .70);
  const glass = new THREE.MeshStandardMaterial({ color: '#859ea5', roughness: .48 });
  mesh(root, white, 2.04, 1.409, .013, 1.06, 1.24, .063);
  mesh(root, glass, 2.04, 1.42, .051, .94, 1.06, .018);
  mesh(root, white, 2.04, 1.49, .063, .94, .052, .021);
  const bed = new THREE.Group();
  bed.name = 'Bedroom 1 bed';
  root.add(bed);
  mesh(bed, wood, 2.418, .21, 2.022, 2.071, .22, 1.47);
  mesh(bed, white, 2.427, .418, 2.022, 2.04, .23, 1.46);
  mesh(bed, linen, 2.015, .552, 2.022, 1.15, .043, 1.44);
  mesh(bed, white, 3.143, .588, 2.022, .39, .099, .78);
  mesh(bed, wood, 3.428, .462, 2.022, .056, .86, 1.477);
  mesh(root, wood, .806, .734, .319, 1.52, .054, .602);
  for (const x of [.109, 1.506]) for (const z of [.089, .552]) mesh(root, dark, x, .35, z, .042, .7, .042);
  for (const x of [.584, 1.032]) mesh(root, dark, x, .954, .170, .41, .234, .064);
  mesh(root, wood, 2.05, .469, .235, .900, .938, .415);
  for (let i = 0; i < 4; i++) {
    mesh(root, wood, 2.05, .139 + .206 * i, .457, .834, .173, .048);
    mesh(root, dark, 2.05, .150 + .206 * i, .489, .138, .014, .021);
  }
  mesh(root, dark, .922, .411, .976, .46, .110, .42);
  mesh(root, dark, .922, .65, 1.16, .49, .55, .105);
  mesh(root, dark, .922, .189, .976, .075, .35, .077);
  mesh(root, white, 3.04, .50, .409, .385, 1.0, .745);
}

// Bake static geometry into material batches per room. Interactive leaves and screens stay separate.
function batchStatic(zone, dynamic) {
  zone.updateWorldMatrix(true, true);
  const toLocal = zone.matrixWorld.clone().invert();
  const batches = new Map();
  const removable = [];
  zone.traverseVisible((object) => {
    if (!object.isMesh || Array.isArray(object.material)) return;
    for (let ancestor = object; ancestor && ancestor !== zone; ancestor = ancestor.parent) {
      if (dynamic.has(ancestor)) return;
    }
    const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
    for (const attr of Object.keys(geometry.attributes)) {
      if (!['position', 'normal', 'uv'].includes(attr)) geometry.deleteAttribute(attr);
    }
    if (!geometry.attributes.normal) geometry.computeVertexNormals();
    if (!geometry.attributes.uv) geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count * 2), 2));
    geometry.applyMatrix4(toLocal.clone().multiply(object.matrixWorld));
    if (!batches.has(object.material)) batches.set(object.material, []);
    batches.get(object.material).push(geometry);
    removable.push(object);
  });
  removable.forEach((object) => object.removeFromParent());
  for (const [material, geometries] of batches) {
    const batch = mergeGeometries(geometries);
    for (const geometry of geometries) geometry.dispose();
    zone.add(new THREE.Mesh(batch, material));
  }
}

export function buildWalkHome(scene) {
  const navigation = homeNavigation();
  const { floors, obstacles } = navigation;
  const dynamic = new Set();
  const interactions = [];
  const zone = (name) => {
    const root = new THREE.Group();
    root.name = name;
    scene.add(root);
    return root;
  };

  const livingRoot = zone('Living room');
  livingRoot.add(modeledLiving().root, ...livingFurnishings('living-warm-reset'));
  const b1 = zone('Bedroom 1');
  originalBedroom(b1);
  const b2 = zone('Bedroom 2');
  const b2Parts = annexScene('bedroom2', 'bedroom-2-current');
  b2.add(b2Parts.shell, b2Parts.furniture);
  const kitchenRoot = zone('Kitchen');
  const kitchenParts = annexScene('kitchen', 'kitchen-current');
  kitchenRoot.add(kitchenParts.shell, kitchenParts.furniture);
  const bathRoot = zone('Bathroom');
  bathRoot.add(modeledBathroom().root);
  bathRoot.position.x = -.67 * .98;

  function addSeat(name, spot, sit, yaw) {
    interactions.push({ name, point: spot, seat: { position: sit, yaw } });
  }

  addSeat('Sectional', fromScan(-.68, -1.28), fromScan(.09, -1.24, .42), Math.PI / 2);
  addSeat('Bedroom 1 bed', [1.04, 0, 1.71], [1.54, .53, 1.76], Math.PI / 2);
  addSeat('Bedroom 2 bed', bedroom2(1.23, 0, 1.88), bedroom2(1.33, .54, 1.36), Math.PI / 2);
  addSeat('Desk chair', bedroom2(1.18, 0, 2.25), bedroom2(1.66, .46, 2.20), Math.PI);

  function powered(name, point, object, predicate, onColor, offColor) {
    let on = false;
    if (!object) return;
    let target;
    object.traverse((o) => { if (o.isMesh && predicate(o)) target = o; });
    if (!target) return;
    target.material = target.material.clone();
    const lightMaterial = target.material;
    interactions.push({
      name, point, label: () => `Turn ${on ? 'off' : 'on'} ${name}`,
      activate: () => {
        on = !on;
        lightMaterial.color.set(on ? onColor : offColor);
        lightMaterial.emissive.set(on ? onColor : 0);
        lightMaterial.emissiveIntensity = on ? .55 : 0;
        return `${name} ${on ? 'on' : 'off'}.`;
      },
    });
  }

  powered('TV', fromScan(.39, -2.77), livingRoot.getObjectByName('Living room TV'),
    (o) => o.geometry.parameters?.width < .015 && o.geometry.parameters?.height > .45, '#527692', '#192226');
  powered('round-table lamp', fromScan(-.30, 1.14), livingRoot.getObjectByName('Existing table lamp'),
    (o) => o.geometry.parameters?.height > .14 && o.geometry.parameters?.radiusTop, '#f9c787', '#eee1cb');
  powered('dresser lamp', bedroom2(.73, 0, 1.9), b2.getObjectByName('Dresser lamp'),
    (o) => o.geometry.parameters?.radiusTop > .06 && o.geometry.parameters?.height > .09, '#ffcc87', '#f9edd2');

  let fridgeOpen = false;
  dynamic.add(kitchenParts.fridgeDoor);
  const fridgeSweep = localRect(kitchen, .07, .72, .14, .22);
  obstacles.push({ ...fridgeSweep, active: () => fridgeOpen });
  interactions.push({
    name: 'Fridge', point: kitchen(.53, 0, .60), label: () => `${fridgeOpen ? 'Close' : 'Open'} fridge`,
    activate: () => {
      fridgeOpen = !fridgeOpen;
      kitchenParts.fridgeDoor.rotation.y = fridgeOpen ? 1.38 : 0;
      return `Fridge ${fridgeOpen ? 'open' : 'closed'}.`;
    },
  });

  const makeDoor = (name, rawX, rawY, doorWidth) => {
    const hinge = new THREE.Group();
    const p = fromScan(rawX, rawY);
    hinge.position.set(...p);
    hinge.rotation.y = Math.PI / 2;
    mesh(hinge, wood, -doorWidth / 2, .997, 0, doorWidth, 1.994, .039);
    mesh(hinge, dark, -doorWidth + .083, .94, .028, .071, .036, .04);
    livingRoot.add(hinge);
    dynamic.add(hinge);
    const closedBox = rect([p[0] - .033, 0, p[2]], [p[0] + .034, 0, p[2] + doorWidth]);
    const openBox = rect([p[0], 0, p[2] - .032], [p[0] + doorWidth, 0, p[2] + .032]);
    let open = true;
    hinge.rotation.y = Math.PI;
    obstacles.push({ ...closedBox, active: () => !open }, { ...openBox, active: () => open });
    interactions.push({
      name, point: fromScan(rawX + doorWidth * .46, rawY - .18), label: () => `${open ? 'Close' : 'Open'} ${name}`,
      activate: (player) => {
        if (Math.hypot(player.x - p[0], player.z - p[2]) < doorWidth + .14 &&
            player.x > p[0] - .25 && player.z > p[2] - .18) return 'Step clear of the door to move it.';
        open = !open;
        hinge.rotation.y = open ? Math.PI : Math.PI / 2;
        return `${name} ${open ? 'open' : 'closed'}.`;
      },
    });
  };
  makeDoor('Bedroom 1 door', -1.70, 2.685, .68);
  makeDoor('Bedroom 2 door', .179, 2.659, .72);

  const ceilings = zone('Ceilings');
  const roots = { living: livingRoot, bedroom: b1, bedroom2: b2, kitchen: kitchenRoot, bath: bathRoot };
  for (const floor of floors) {
    if (floor.maxX - floor.minX < .30 || floor.maxZ - floor.minZ < .22) {
      segment(ceilings, floor, wood, -.028, .037);
      continue;
    }
    segment(ceilings, floor, white, floor.room === 'bath' ? 2.19 : 2.37, .045);
  }
  const cameraSolids = [];
  for (const area of obstacles) {
    cameraSolids.push({
      ...area,
      box: new THREE.Box3(new THREE.Vector3(area.minX, -.09, area.minZ), new THREE.Vector3(area.maxX, 2.28, area.maxZ)),
    });
  }
  for (const root of [...Object.values(roots), ceilings]) batchStatic(root, dynamic);
  return { floors, obstacles, interactions, cameraSolids };
}
