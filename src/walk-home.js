import * as THREE from 'three';
import { matchFurniture, movableFurniture } from './walk-motion.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kitchenPlan } from './annex-data.js';
import { annexScene, annexWorld, scanMeters } from './annex.js';
import { living, LIVING_TV_SHELF_NAME } from './common-measurements.js';
import { applyTexturedMaterial, classifyMaterialSurface, floorContact, projectSurface } from './walk-materials.js';
import { livingFurnishings, makeSecretlabTitanChair, makeStandingDesk, modeledBathroom, modeledLiving } from './furniture.js';
import { rect, shimmyRadius, walkable } from './walk-physics.js';
import { createTim } from './walk-tim.js';

const wood = new THREE.MeshStandardMaterial({ color: '#ad8057', roughness: .75 });
const walls = new THREE.MeshStandardMaterial({ color: '#ebe4d4', roughness: .93 });
const ceiling = new THREE.MeshStandardMaterial({ color: '#e9e3d8', roughness: .90, emissive: '#645a4e', emissiveIntensity: .14 });
const white = new THREE.MeshStandardMaterial({ color: '#eee9de', roughness: .85 });
const dark = new THREE.MeshStandardMaterial({ color: '#30383a', roughness: .73 });
const linen = new THREE.MeshStandardMaterial({ color: '#aab7ae', roughness: .95 });
const wallTrim = new THREE.MeshStandardMaterial({ color: '#d8d4c9', roughness: .73 });
const glass = new THREE.MeshStandardMaterial({ color: '#839d9a', roughness: .33, metalness: .06,
  emissive: '#8caba8', emissiveIntensity: .21 });
const lampShade = new THREE.MeshStandardMaterial({ color: '#f4c58e', roughness: .92,
  emissive: '#e3a269', emissiveIntensity: .44 });
export const walkFloorY = { living: -.009, hall: -.009, bedroom: 0, bedroom2: -.054, kitchen: -.044, bath: -.049 };

export const fromScan = (x, y, h = 0) => {
  const [wx, , wz] = scanMeters(x, y, -1.24);
  return [wx, h, wz];
};
const bedroom2 = (x, y, z) => annexWorld('bedroom2', x, y, z);
const kitchen = (x, y, z) => annexWorld('kitchen', x, y, z);
const bathScale = .75;
const bathOffset = -.47;
const fromBath = (x, y, h = 0) => fromScan(x, y * bathScale + bathOffset, h);
const startingPoint = (point, look) => ({ point, yaw: Math.atan2(look[0] - point[0], point[2] - look[2]) });

export const walkStarts = {
  living: { label: 'Living room', ...startingPoint(fromScan(-1.19, -2.65), fromScan(.62, -2.05)) },
  bedroom: { label: 'Bedroom 1', ...startingPoint([.44, 0, 1.54], [2.46, 0, 1.71]) },
  bedroom2: { label: 'Bedroom 2', ...startingPoint(bedroom2(.78, 0, 2.70), bedroom2(1.25, 0, 1.32)) },
  kitchen: { label: 'Kitchen', ...startingPoint(kitchen(.305, 0, .79), kitchen(.326, 0, 2.3)) },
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
    { room: 'kitchen', ...localRect(kitchen, kitchenPlan.west, kitchenPlan.east, 0, kitchenPlan.back) },
    { room: 'bath', ...localRect((x, _, z) => fromBath(x, z), 1.022, 2.48, .055, 1.52) },
    { room: 'bath', ...scanRect(.994, 1.034, .138, .707) },
  ];
  // The bath bridge spans the small alignment seam and ends at the existing door jamb.
  const fitted = [
    scanRect(-.40, 2.53, -1.61, -.55), scanRect(1.54, 2.53, -2.42, -1.61),
    scanRect(west, -1.72, north - .025, north + .055),
    scanRect(-1.00, .16, north - .025, north + .055),
    scanRect(.92, hallEast, north - .025, north + .055),
    scanRect(1.495, 1.536, south - .038, south + .032),
    localRect(kitchen, kitchenPlan.fridgeFace - .043, kitchenPlan.east, kitchenPlan.fridgeStart, kitchenPlan.fridgeEnd),
    localRect(kitchen, kitchenPlan.counterFace - .038, kitchenPlan.east, kitchenPlan.counterStart, kitchenPlan.landing),
    localRect(kitchen, kitchenPlan.west, kitchenPlan.east, kitchenPlan.landing - .038, kitchenPlan.back),
    localRect((x, _, z) => fromBath(x, z), 1.065, 1.675, .065, .55),
    localRect((x, _, z) => fromBath(x, z), 1.85, 2.18, .18, .65),
    rect([0, 0, 1.931], [.406, 0, 2.775]),
  ];
  const furnishings = {
    living: [
      scanRect(.06, 1.29, -2.515, -1.78), scanRect(.065, 1.55, -3.427, -3.021),
      scanRect(-1.88, -1.46, -2.13, -1.79), scanRect(-1.83, -1.51, -1.53, -.70),
      scanRect(-1.81, -1.32, -.20, .84), scanRect(-1.751, -1.30, 1.367, 2.21),
      scanRect(-.687, .096, 1.228, 2.01),
    ],
    bedroom: [
      rect([.045, 0, .015], [1.57, 0, .62]), rect([.765, 0, .356], [1.425, 0, .975]),
      rect([.851, 0, 1.295], [1.242, 0, 2.769]), rect([1.38, 0, 1.27], [3.452, 0, 2.754]),
      rect([1.60, 0, .035], [2.50, 0, .45]), rect([.089, 0, .660], [.521, 0, .958]),
    ],
    bedroom2: [
      localRect(bedroom2, .045, 2.02, .16, 1.54),
      localRect(bedroom2, .043, .49, 1.58, 2.30),
      localRect(bedroom2, 1.925, 2.41, 1.60, 2.68),
      localRect(bedroom2, 1.41, 1.91, 1.98, 2.43),
    ],
    kitchen: [],
    bath: [],
  };
  const obstacles = [...fitted, ...Object.values(furnishings).flat()];
  return { floors, obstacles, furnishings };
}

function originalBedroom(root, furnishings) {
  mesh(root, wood, 1.73, -.039, 1.385, 3.46, .072, 2.77).userData.surface = 'floor';
  for (const z of [.018, 2.752]) mesh(root, wallTrim, 1.73, .047, z, 3.46, .094, .027);
  mesh(root, wallTrim, 3.443, .047, 1.385, .028, .094, 2.77);
  mesh(root, walls, 1.73, 1.18, -.048, 3.52, 2.36, .095);
  mesh(root, walls, 1.73, 1.18, 2.812, 3.52, 2.36, .083);
  mesh(root, walls, 3.502, 1.18, 1.385, .084, 2.36, 2.84);
  mesh(root, walls, -.036, 1.18, .614, .073, 2.36, 1.228);
  mesh(root, walls, -.036, 1.18, 2.353, .073, 2.36, .844);
  mesh(root, walls, -.036, 2.216, 1.578, .073, .288, .70);
  // Built-in SW closet alcove (x = 0..0.406 m, z = 1.931..2.775 m) with shelf, rod, and bifold doors
  mesh(root, walls, .203, 1.18, 1.931, .406, 2.36, .055);
  mesh(root, walls, .406, 2.17, 2.353, .055, .38, .844);
  mesh(root, wallTrim, .412, .99, 1.956, .048, 1.98, .048);
  mesh(root, wallTrim, .412, .99, 2.667, .048, 1.98, .048);
  mesh(root, wallTrim, .412, 1.98, 2.312, .052, .052, .76);
  mesh(root, white, .19, 1.72, 2.35, .34, .03, .76);
  mesh(root, dark, .20, 1.62, 2.35, .022, .022, .76);
  const closetHinge = new THREE.Group();
  closetHinge.position.set(.406, 0, 2.667);
  root.add(closetHinge);
  const closetFold = new THREE.Group();
  closetFold.position.z = -.355;
  closetHinge.add(closetFold);
  for (const leaf of [closetHinge, closetFold]) {
    mesh(leaf, white, 0, .99, -.177, .028, 1.96, .351);
    mesh(leaf, wallTrim, .016, .99, -.177, .006, 1.76, .27);
  }
  mesh(closetFold, wood, .024, .98, -.28, .02, .02, .02);
  mesh(root, white, 2.04, 1.409, .013, 1.06, 1.24, .063);
  mesh(root, glass, 2.04, 1.42, .051, .94, 1.06, .018);
  mesh(root, white, 2.04, 1.49, .063, .94, .052, .021);
  mesh(root, wallTrim, 2.04, .793, .086, 1.13, .043, .15);
  mesh(root, white, 2.04, 2.038, .065, 1.18, .043, .04);
  for (let i = 0; i < 15; i++) mesh(root, wallTrim, 2.04, 1.996 - i * .039, .066, .94, .026, .019);
  mesh(furnishings, linen, .995, .010, 1.84, 1.63, .019, 1.40).userData.surface = 'rug';
  const bed = new THREE.Group();
  bed.name = 'Bedroom 1 bed';
  furnishings.add(bed);
  mesh(bed, wood, 2.418, .21, 2.022, 2.071, .22, 1.47);
  mesh(bed, white, 2.427, .418, 2.022, 2.04, .23, 1.46);
  mesh(bed, linen, 2.015, .552, 2.022, 1.15, .043, 1.44);
  mesh(bed, white, 3.143, .588, 2.022, .39, .099, .78);
  mesh(bed, wood, 3.428, .462, 2.022, .056, .86, 1.477);
  furnishings.add(makeStandingDesk(), makeSecretlabTitanChair());
  mesh(furnishings, wood, 2.05, .469, .235, .900, .938, .415);
  for (let i = 0; i < 4; i++) {
    mesh(furnishings, wood, 2.05, .139 + .206 * i, .457, .834, .173, .048);
    mesh(furnishings, dark, 2.05, .150 + .206 * i, .489, .138, .014, .021);
  }
  mesh(furnishings, white, 1.046, .386, 2.032, .391, .772, 1.473);
  for (const zOff of [-.51, -.17, .17, .51]) mesh(furnishings, dark, 1.04, .21, 2.032 + zOff, .32, .30, .31);
  mesh(furnishings, wood, .305, .33, .809, .43, .66, .297);
  return { closetHinge, closetFold };
}

// Bake static geometry into material batches per room. Interactive leaves and screens stay separate.
function batchStatic(zone, dynamic, surfaces, floorMaterials, room = zone.userData.room || '') {
  zone.updateWorldMatrix(true, true);
  const toLocal = zone.matrixWorld.clone().invert();
  const batches = new Map();
  const materialCache = new Map();
  const wallMaterials = new Map();
  const removable = [];
  const world = new THREE.Vector3();
  const floorY = walkFloorY[room] || 0;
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
    geometry.computeBoundingBox();
    const size = geometry.boundingBox.getSize(world);
    const floor = object.userData.surface === 'floor' ||
      room !== 'bath' && size.y <= .082 && size.x > .08 && size.z > .08 &&
      geometry.boundingBox.max.y <= floorY + .006;
    const kind = floor ? 'floor' : classifyMaterialSurface(object, object.material, size, floorY, room);
    let material = object.material;
    if (floor) {
      material = surfaces.floor;
      projectSurface(geometry, 'floor');
      floorMaterials.add(material);
    } else if (kind === 'wall' || (material === walls || size.y > 2.0 && Math.min(size.x, size.z) < .20) &&
             material.isMeshStandardMaterial && !material.map) {
      const baseWall = applyTexturedMaterial(material, 'wall', surfaces, materialCache);
      if (!wallMaterials.has(baseWall)) {
        const shaded = baseWall === material ? material.clone() : baseWall;
        shaded.vertexColors = true;
        wallMaterials.set(baseWall, shaded);
      }
      material = wallMaterials.get(baseWall);
      const points = geometry.attributes.position;
      const colors = new Float32Array(points.count * 3);
      for (let i = 0; i < points.count; i++) {
        const low = THREE.MathUtils.clamp((points.getY(i) - floorY) / 2.36, 0, 1);
        const fill = .79 + .20 * Math.sin(low * 2.52);
        colors.set([fill, fill * .99, fill * .96], i * 3);
      }
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      projectSurface(geometry, 'wall');
    } else if (kind) {
      material = applyTexturedMaterial(material, kind, surfaces, materialCache);
      projectSurface(geometry, kind);
      if (kind === 'rug' || object.userData.nonObstacle && geometry.boundingBox.max.y < .08) {
        floorMaterials.add(material);
      }
    } else if (object.userData.nonObstacle && geometry.boundingBox.max.y < .08) {
      floorMaterials.add(material);
    }
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(geometry);
    removable.push(object);
  });
  removable.forEach((object) => object.removeFromParent());
  for (const [material, geometries] of batches) {
    const batch = mergeGeometries(geometries);
    for (const geometry of geometries) geometry.dispose();
    zone.add(new THREE.Mesh(batch, material));
  }
}

export function buildWalkHome(scene, surfaces) {
  const navigation = homeNavigation();
  const { floors, obstacles, furnishings } = navigation;
  const dynamic = new Set();
  const interactions = [];
  const hinges = [];
  let version = 0;
  const zone = (name, room) => {
    const root = new THREE.Group();
    root.name = name;
    root.userData.room = room;
    scene.add(root);
    return root;
  };

  const livingRoot = zone('Living room', 'living');
  const livingFurniture = zone('Living room furnishings', 'living');
  livingRoot.add(modeledLiving().root);
  livingFurniture.add(...livingFurnishings('living-warm-reset'));
  const b1 = zone('Bedroom 1', 'bedroom');
  const b1Furniture = zone('Bedroom 1 furnishings', 'bedroom');
  const b1Closet = originalBedroom(b1, b1Furniture);
  const b2 = zone('Bedroom 2', 'bedroom2');
  const b2Parts = annexScene('bedroom2', 'bedroom-2-current');
  b2.add(b2Parts.shell);
  b2Parts.furniture.userData.room = 'bedroom2';
  scene.add(b2Parts.furniture);
  const kitchenRoot = zone('Kitchen', 'kitchen');
  const kitchenParts = annexScene('kitchen', 'kitchen-current');
  kitchenRoot.add(kitchenParts.shell, kitchenParts.fridge);
  const tray = zone('Kitchen counter tray', 'kitchen');
  tray.add(kitchenParts.furniture.getObjectByName('Counter tray'));
  const bathRoot = zone('Bathroom', 'bath');
  bathRoot.add(modeledBathroom().root);
  bathRoot.scale.x = bathScale;
  bathRoot.position.x = .98 * (bathOffset + 2.70 * (bathScale - 1));
  const bathFurniture = zone('Bathroom furnishings', 'bath');
  const layoutRoots = { living: livingFurniture, bedroom: b1Furniture, bedroom2: b2Parts.furniture, kitchen: tray, bath: bathFurniture };
  const layoutKeys = { living: 'living-warm-reset', bedroom: 'current', bedroom2: 'bedroom-2-current', kitchen: 'kitchen-current', bath: 'bath-current' };

  const ceilingLight = fromScan(-.62, -1.80, 2.297);
  mesh(livingRoot, wallTrim, ...ceilingLight, .27, .045, .27);
  const diffuser = new THREE.Mesh(new THREE.SphereGeometry(.124, 24, 12), lampShade);
  diffuser.scale.y = .36;
  diffuser.position.set(ceilingLight[0], ceilingLight[1] - .033, ceilingLight[2]);
  livingRoot.add(diffuser);

  const art = new THREE.MeshStandardMaterial({ color: '#fff7e8', map: surfaces.print, roughness: .82 });
  function framedPrint(parent, [x, y, z], rotation, width, height) {
    const frame = new THREE.Group();
    frame.position.set(x, y, z);
    frame.rotation.y = rotation;
    parent.add(frame);
    mesh(frame, wood, 0, 0, 0, width, height, .025);
    mesh(frame, white, 0, 0, .014, width - .034, height - .034, .004);
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(width - .079, height - .079), art);
    picture.position.z = .017;
    frame.add(picture);
  }
  framedPrint(b1, [2.06, 1.56, 2.764], Math.PI, .31, .43);
  framedPrint(b2, bedroom2(.035, 1.54, 1.86), Math.PI / 2, .36, .49);

  const tiles = new THREE.MeshStandardMaterial({ color: '#e7eae4', roughness: .42 });
  const backsplash = new THREE.Mesh(new THREE.PlaneGeometry(1.13, .66), tiles);
  backsplash.userData.surface = 'ceramic';
  backsplash.position.set(...kitchen(.437, 1.23, 2.61));
  backsplash.rotation.y = Math.PI / 2;
  kitchenRoot.add(backsplash);
  // The undershelf and window trim carry light even when the room is viewed from its doorway.
  const glowBar = new THREE.Mesh(new THREE.BoxGeometry(.50, .016, .025), lampShade);
  glowBar.position.set(...kitchen(.45, 1.637, 2.303));
  glowBar.rotation.y = -Math.PI / 2;
  kitchenRoot.add(glowBar);

  const shadow = (parent, y, names) => {
    parent.updateWorldMatrix(true, true);
    const local = parent.matrixWorld.clone().invert();
    for (const name of names) {
      const item = parent.getObjectByName(name);
      if (!item) continue;
      const bounds = new THREE.Box3().setFromObject(item);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3()).applyMatrix4(local);
      parent.add(floorContact(surfaces.shadow, center.x, y, center.z, size.x * 1.19 + .28, size.z * 1.19 + .20));
    }
  };
  const shadowNames = {
    living: ['Sectional sofa', 'Coffee table', 'Round hall table', LIVING_TV_SHELF_NAME],
    bedroom: ['Bedroom 1 bed', 'Bed'],
    bedroom2: ['Bed', 'Dresser', 'Desk chair', 'Desk'],
  };
  function groundDetails(root, room) {
    const tableTop = root.getObjectByName('Coffee table')?.children[0] ??
      (room === 'bedroom2' ? root.getObjectByName('Desk')?.children[0] : null);
    if (tableTop) tableTop.userData.surface = 'woodwork';
    if (shadowNames[room]) shadow(root, walkFloorY[room] + .022, shadowNames[room]);
  }
  for (const [room, root] of Object.entries(layoutRoots)) groundDetails(root, room);
  shadow(kitchenRoot, walkFloorY.kitchen + .010, ['Fridge']);

  function addSeat(room, name, spot, sit, yaw) {
    interactions.push({ room, name, point: spot, seat: { position: sit, yaw } });
  }

  addSeat('living', 'Sectional', fromScan(-.68, -1.28), fromScan(.09, -1.24, .42), Math.PI / 2);
  addSeat('bedroom', 'Bedroom 1 bed', [1.75, 0, 1.05], [1.75, .53, 1.48], Math.PI);
  addSeat('bedroom2', 'Bedroom 2 bed', bedroom2(1.23, 0, 1.88), bedroom2(1.33, .54, 1.36), Math.PI / 2);
  addSeat('bedroom2', 'Desk chair', bedroom2(1.18, 0, 2.25), bedroom2(1.66, .46, 2.20), Math.PI);

  const power = new Map();
  function powered(room, name, point, object, predicate, onColor, offColor) {
    if (!object) return;
    let target;
    object.traverse((o) => { if (o.isMesh && predicate(o)) target = o; });
    if (!target) return;
    target.material = target.material.clone();
    const lightMaterial = target.material;
    const set = (on) => {
      power.set(name, on);
      version++;
      lightMaterial.color.set(on ? onColor : offColor);
      lightMaterial.emissive.set(on ? onColor : 0);
      lightMaterial.emissiveIntensity = on ? .55 : 0;
    };
    if (power.has(name)) set(power.get(name));
    interactions.push({
      room, name, point, label: () => 'Turn ' + (power.get(name) ? 'off ' : 'on ') + name,
      activate: () => {
        const on = !power.get(name);
        set(on);
        return name + (on ? ' on.' : ' off.');
      },
    });
  }

  function addLights(room, root) {
    if (room === 'living') {
      powered(room, 'TV', fromScan(.39, -2.77), root.getObjectByName('Living room TV'),
        (o) => o.geometry.parameters?.width < .015 && o.geometry.parameters?.height > .45, '#527692', '#192226');
      powered(room, 'round-table lamp', fromScan(-.30, 1.14), root.getObjectByName('Existing table lamp'),
        (o) => o.geometry.parameters?.height > .14 && o.geometry.parameters?.radiusTop > .05, '#f9c787', '#eee1cb');
      const globe = root.getObjectByName('FADO globe lamp');
      if (globe) {
        powered(room, 'globe lamp', fromScan(-1.35, .61), globe,
          (o) => o.geometry.type === 'SphereGeometry', '#ffcf8b', '#e6ded0');
      }
      const floorLamp = root.getObjectByName('LAUTERS floor lamp');
      if (floorLamp) {
        powered(room, 'floor lamp', fromScan(.15, -.18), floorLamp,
          (o) => o.geometry.type === 'CylinderGeometry' && o.geometry.parameters?.radiusTop > .12, '#ffcf8b', '#ede4d5');
      }
    }
    if (room === 'bedroom2') {
      const lamp = root.getObjectByName('Dresser lamp');
      const point = lamp?.getWorldPosition(new THREE.Vector3()).toArray();
      powered(room, 'dresser lamp', point, lamp,
        (o) => o.geometry.parameters?.radiusTop > .06 && o.geometry.parameters?.height > .09, '#ffcc87', '#f9edd2');
    }
  }
  addLights('living', livingFurniture);
  addLights('bedroom2', b2Parts.furniture);

  const hingeTarget = (object) => {
    const data = { object, angle: object.rotation.y };
    hinges.push(data);
    dynamic.add(object);
    return data;
  };
  let fridgeOpen = false;
  const fridgeMotion = hingeTarget(kitchenParts.fridgeDoor);
  const setFridgeOpen = (open) => {
    const next = Boolean(open);
    if (fridgeOpen === next) return;
    fridgeOpen = next;
    fridgeMotion.angle = fridgeOpen ? -1.12 : 0;
    version++;
  };
  const fridgeSweep = localRect(kitchen, -.064, .59, .107, .411);
  obstacles.push({ ...fridgeSweep, active: () => fridgeOpen });
  interactions.push({
    name: 'Fridge', kind: 'hinge', point: kitchen(.29, 0, .62), label: () => `${fridgeOpen ? 'Close' : 'Open'} fridge`,
    activate: ({ x, z }) => {
      if (!fridgeOpen && !walkable(x, z, shimmyRadius, floors, [...obstacles, fridgeSweep])) {
        return 'Step clear of the fridge door to open it.';
      }
      setFridgeOpen(!fridgeOpen);
      return `Fridge ${fridgeOpen ? 'open' : 'closed'}.`;
    },
  });

  const makeDoor = (name, rawX, rawY, doorWidth, openFlat = false) => {
    const hinge = new THREE.Group();
    const p = fromScan(rawX, rawY);
    hinge.position.set(...p);
    hinge.rotation.y = Math.PI / 2;
    mesh(hinge, wood, -doorWidth / 2, .997, 0, doorWidth, 1.994, .039);
    mesh(hinge, dark, -doorWidth + .083, .94, .028, .071, .036, .04);
    livingRoot.add(hinge);
    const closedBox = rect([p[0] - .033, 0, p[2]], [p[0] + .034, 0, p[2] + doorWidth]);
    const openAngle = openFlat ? Math.PI * 1.46 : Math.PI;
    const openBox = openFlat
      ? rect([p[0] - .02, 0, p[2] - doorWidth], [p[0] + .10, 0, p[2] + .02])
      : rect([p[0], 0, p[2] - .032], [p[0] + doorWidth, 0, p[2] + .032]);
    let open = true;
    hinge.rotation.y = openAngle;
    const motion = hingeTarget(hinge);
    const settled = () => Math.abs(hinge.rotation.y - motion.angle) < .05;
    obstacles.push({ ...closedBox, active: () => !open || !settled() }, { ...openBox, active: () => open || !settled() });
    interactions.push({
      name, kind: 'hinge', point: fromScan(rawX + doorWidth * .46, rawY - .18), label: () => `${open ? 'Close' : 'Open'} ${name}`,
      activate: (player) => {
        if (Math.hypot(player.x - p[0], player.z - p[2]) < doorWidth + .14 &&
            player.x > p[0] - .25 && player.z > p[2] - .18) return 'Step clear of the door to move it.';
        open = !open;
        motion.angle = open ? openAngle : Math.PI / 2;
        version++;
        return `${name} ${open ? 'open' : 'closed'}.`;
      },
    });
  };
  makeDoor('Bedroom 1 door', -1.70, 2.685, .68, true);
  makeDoor('Bedroom 2 door', .179, 2.659, .72);

  let closetOpen = false;
  const closetLeafMotion = hingeTarget(b1Closet.closetHinge);
  const closetFoldMotion = hingeTarget(b1Closet.closetFold);
  const closetOpenBox = rect([.406, 0, 2.40], [.76, 0, 2.69]);
  obstacles.push({ ...closetOpenBox, active: () => closetOpen });
  interactions.push({
    name: 'Bedroom 1 closet', kind: 'hinge', point: [.56, 0, 2.31], label: () => `${closetOpen ? 'Close' : 'Open'} Bedroom 1 closet`,
    activate: ({ x, z }) => {
      if (!closetOpen && !walkable(x, z, shimmyRadius, floors, [...obstacles, closetOpenBox])) {
        return 'Step clear of the closet door to open it.';
      }
      closetOpen = !closetOpen;
      closetLeafMotion.angle = closetOpen ? Math.PI * .42 : 0;
      closetFoldMotion.angle = closetOpen ? -Math.PI * .84 : 0;
      version++;
      return `Bedroom 1 closet ${closetOpen ? 'open' : 'closed'}.`;
    },
  });

  const ceilings = zone('Ceilings');
  const ceilingCenter = { living: 2.325, bedroom: 2.371, bedroom2: 2.296, kitchen: 2.295, bath: 2.182 };
  const roots = { living: livingRoot, bedroom: b1, bedroom2: b2, kitchen: kitchenRoot, bath: bathRoot };
  for (const floor of floors) {
    if (floor.maxX - floor.minX < .30 || floor.maxZ - floor.minZ < .22) {
      segment(ceilings, floor, wood, -.028, .037).userData.surface = 'floor';
      continue;
    }
    segment(ceilings, floor, ceiling, ceilingCenter[floor.room], .05).userData.surface = 'wall';
  }
  const foregroundDepth = { value: 0 };
  const floorMaterials = new Set();
  const applyCutaway = (shader) => {
    shader.uniforms.foregroundDepth = foregroundDepth;
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>',
      '#include <common>\nuniform float foregroundDepth;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <clipping_planes_fragment>', `
      #include <clipping_planes_fragment>
      if (vViewPosition.z < foregroundDepth) {
        float coverage = smoothstep(foregroundDepth - 0.12, foregroundDepth, vViewPosition.z);
        float threshold = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if (coverage <= threshold) discard;
      }
    `);
  };
  function finishZone(root, layout = false) {
    // Batch each movable piece on its own so its transform survives scene optimization.
    const pieces = layout ? movableFurniture(root) : [];
    for (const item of pieces) batchStatic(item, dynamic, surfaces, floorMaterials, root.userData.room);
    const separate = pieces.length ? new Set([...dynamic, ...pieces]) : dynamic;
    batchStatic(root, separate, surfaces, floorMaterials);
    root.traverse((object) => {
      const material = object.material;
      if (object.isMesh && material?.isMeshStandardMaterial && !floorMaterials.has(material)) {
        material.onBeforeCompile = applyCutaway;
      }
    });
  }
  for (const root of [...Object.values(roots), ceilings]) finishZone(root);
  for (const root of Object.values(layoutRoots)) finishZone(root, true);
  const tim = createTim({ fromScan, fromBath, bedroom2, kitchen, walkFloorY, layoutRoots, setFridgeOpen });
  scene.add(tim.root);
  interactions.push(tim.interaction);

  function prepareLayout(room, root) {
    root.userData.room = room;
    if (room === 'bath') {
      root.scale.copy(bathRoot.scale);
      root.position.copy(bathRoot.position);
    }
    root.updateMatrixWorld(true);
    const floorY = walkFloorY[room];
    const bounds = new THREE.Box3();
    const added = [];
    const addBox = (item) => {
      bounds.setFromObject(item);
      if (bounds.max.y < floorY + .15 || bounds.min.y > floorY + 1.66) return;
      if (bounds.max.x - bounds.min.x < .025 || bounds.max.z - bounds.min.z < .025) return;
      added.push(rect(bounds.min.toArray(), bounds.max.toArray()));
    };
    if (room === 'bath') {
      root.traverse((item) => { if (item.isMesh) addBox(item); });
    } else if (room !== 'kitchen') {
      for (const item of root.children) {
        if (item.userData.walkThrough || item.name === 'Sectional sofa' || item.name === 'Under-bed bins') continue;
        if (item.name === 'Round-table chairs') {
          for (const chair of item.children) addBox(chair);
        } else {
          addBox(item);
        }
      }
    }
    return added;
  }

  function addFurnitureSeats(room, root) {
    if (room === 'living') {
      const roundChairs = root.getObjectByName('Round-table chairs');
      if (roundChairs) {
        const tableCenter = fromScan(living.round.x, living.round.y);
        for (let i = 0; i < roundChairs.children.length; i++) {
          const seatObj = roundChairs.children[i];
          const b = new THREE.Box3().setFromObject(seatObj);
          const c = b.getCenter(new THREE.Vector3());
          const probes = [[c.x - .42, c.z], [c.x + .42, c.z], [c.x, c.z - .42], [c.x, c.z + .42]];
          const approach = probes.find(([px, pz]) => walkable(px, pz, shimmyRadius, floors, obstacles));
          if (!approach) continue;
          const yaw = -Math.atan2(tableCenter[0] - c.x, c.z - tableCenter[2]);
          const label = roundChairs.children.length > 1 ? `Round-table seat ${i + 1}` : 'Round-table seat';
          addSeat(room, label, [approach[0], 0, approach[1]], [c.x, walkFloorY[room] + .45, c.z], yaw);
        }
      }
      return;
    }
    if (room !== 'bedroom' && room !== 'bedroom2') return;
    for (const [name, label] of [['Bed', walkStarts[room].label + ' bed'], ['Desk chair', 'Desk chair']]) {
      const item = root.getObjectByName(name);
      if (!item) continue;
      const bounds = new THREE.Box3().setFromObject(item);
      const center = bounds.getCenter(new THREE.Vector3());
      const bed = name === 'Bed';
      const side = (bounds.max.x - bounds.min.x) > (bounds.max.z - bounds.min.z);
      const probes = bed
        ? [[bounds.min.x - .30, center.z], [bounds.max.x + .30, center.z], [center.x, bounds.min.z - .30], [center.x, bounds.max.z + .30]]
        : [[center.x - .48, center.z], [center.x + .48, center.z], [center.x, center.z - .48], [center.x, center.z + .48]];
      if (bed && !side) probes.push(...probes.splice(0, 2));
      const approach = probes.find(([x, z]) => walkable(x, z, shimmyRadius, floors, obstacles));
      if (!approach) continue;
      const [x, z] = approach;
      const yaw = -Math.atan2(x - center.x, center.z - z);
      const sit = [center.x, walkFloorY[room] + (bed ? .53 : .44), center.z];
      if (bed && x !== center.x) sit[0] = x < center.x ? bounds.min.x + .12 : bounds.max.x - .12;
      if (bed && z !== center.z) sit[2] = z < center.z ? bounds.min.z + .12 : bounds.max.z - .12;
      addSeat(room, label, [x, 0, z], sit, yaw);
    }
  }

  function prepareLayoutMotion(room, root) {
    return matchFurniture(layoutRoots[room], root);
  }

  function installLayout(room, key, root, added) {
    const old = layoutRoots[room];
    const removed = new Set(furnishings[room]);
    const nextObstacles = obstacles.filter((item) => !removed.has(item)).concat(added);
    obstacles.splice(0, obstacles.length, ...nextObstacles);
    furnishings[room] = added;
    if (room === 'living' || room === 'bedroom' || room === 'bedroom2') {
      for (let i = interactions.length - 1; i >= 0; i--) {
        const item = interactions[i];
        if (item.room === room && item.name !== 'Sectional' && item !== tim.interaction) interactions.splice(i, 1);
      }
    }
    addLights(room, root);
    addFurnitureSeats(room, root);
    groundDetails(root, room);
    finishZone(root, true);
    scene.add(root);
    old.removeFromParent();
    const retained = new Set();
    const retainedTextures = new Set([
      surfaces.floor.map, surfaces.oak.map, surfaces.fabric, surfaces.ceramic, surfaces.print, surfaces.shadow.map,
      ...Object.values(surfaces.maps || {}),
    ].filter(Boolean));
    const collect = (mat) => {
      if (!mat) return;
      retained.add(mat);
      for (const tex of [mat.map, mat.bumpMap, mat.roughnessMap]) if (tex) retainedTextures.add(tex);
    };
    scene.traverse((item) => {
      if (Array.isArray(item.material)) item.material.forEach(collect);
      else collect(item.material);
    });
    const disposeMat = (mat) => {
      if (!mat || retained.has(mat)) return;
      for (const tex of [mat.map, mat.bumpMap, mat.roughnessMap]) {
        if (tex && !retainedTextures.has(tex)) tex.dispose();
      }
      mat.dispose();
    };
    old.traverse((item) => {
      item.geometry?.dispose();
      if (Array.isArray(item.material)) item.material.forEach(disposeMat);
      else disposeMat(item.material);
    });
    layoutRoots[room] = root;
    layoutKeys[room] = key;
    tim.syncLayout(room, root);
    version++;
  }

  function animateProps(dt, immediate) {
    let moving = false;
    for (const { object, angle } of hinges) {
      const current = object.rotation.y;
      if (Math.abs(current - angle) < .003 || immediate) object.rotation.y = angle;
      else {
        object.rotation.y = THREE.MathUtils.damp(current, angle, 13, dt);
        moving = true;
      }
    }
    return moving;
  }
  return {
    floors, obstacles, interactions, furnishings, layoutKeys, tim,
    ceilingHeights: ceilingCenter,
    get version() { return version; },
    prepareLayout, prepareLayoutMotion, installLayout, foregroundDepth, animateProps,
  };
}
