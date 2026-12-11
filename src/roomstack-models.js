import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BEDROOM_LAYOUT_OVERRIDES, BEDSIDE_DRAWER, bedroomProposals, scanPlace } from './apartment.js';
import { bedroomTwo } from './bedroom-two.js';
import { bath, living } from './common-measurements.js';
import {
  applyBedroomLayout,
  bathProducts,
  enableShadows,
  interactiveGroup,
  livingFurnishings,
  livingObjects,
  makeBedroomDresser,
  makeCubeShelf,
  makeGamingPC,
  makeLaundryHamper,
  makeSecretlabTitanChair,
  makeStandingDesk,
  modeledBathroom,
  modeledLiving,
  placePivot,
  tvPedestal,
  windowBedroom,
} from './furniture.js';
import { rooms } from './roomstack-layouts.js';

const inch = 0.0254;
const unit = (n) => n * inch;
const finish = (color, roughness = .78, metalness = .02) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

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

function floorBoards(parent, x1, x2, z1, z2) {
  const tones = ['#b18458', '#ae7d51', '#be9569', '#a8774f', '#c5996c'].map((c) => finish(c, .68));
  const walnut = finish('#805738');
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

function addWindowUnit(parent, { axis, fixed, lo, hi, sill, head, facing }, { plaster, trim, glass, blinds }) {
  const mid = (lo + hi) / 2;
  const span = hi - lo;
  const height = head - sill;
  const yMid = (sill + head) / 2;
  const dir = facing;
  const isZ = axis === 'z';
  const size = (along, y, thick) => (isZ ? [along, y, thick] : [thick, y, along]);
  const pos = (along, y, depth) => (isZ ? [along, y, fixed + depth * dir] : [fixed + depth * dir, y, along]);

  box(parent, size(span, height, .018), pos(mid, yMid, -.02), glass);
  for (const edge of [lo, hi]) box(parent, size(.058, height + .08, .055), pos(edge, yMid, .005), trim);
  box(parent, size(span + .10, .048, .10), pos(mid, sill, .02), trim);
  box(parent, size(span + .06, .060, .055), pos(mid, head, .015), trim);
  const count = Math.floor(height / .042);
  for (let i = 0; i < count; i++) {
    const slat = box(parent, size(span - .05, .024, .018), pos(mid, head - .045 - i * .038, .022), blinds);
    if (isZ) slat.rotation.x = -.16 * dir;
    else slat.rotation.z = .16 * dir;
  }
  void plaster;
}

function buildBedroomOneShell(root) {
  const shell = group(root, 'Fixed room features');
  const W = 3.465;
  const D = 2.784;
  const H = 2.438;
  const T = .08;
  const neX = 3.251;
  const neZ = 1.016;
  const closetX = .406;
  const closetZ = 1.931;

  const plaster = finish('#ebe4d4', .90);
  const trim = finish('#f2ede2', .58);
  const white = finish('#eee9de', .76);
  const dark = finish('#30383a', .70);
  const wood = finish('#ad8057', .74);
  const glass = new THREE.MeshStandardMaterial({ color: '#849fa5', roughness: .30, metalness: .10, emissive: '#6e8c92', emissiveIntensity: .16 });
  const blinds = finish('#e6dcc6', .84);

  const floor = group(shell, 'Oak floor');
  floorBoards(floor, 0, W, 0, D);

  // 0 = -X (West entry + SW closet alcove)
  const westWall = group(shell, 'West wall');
  box(westWall, [T, H, 1.05 + T], [-T / 2, H / 2, (1.05 - T) / 2], plaster).userData.surface = 'wall';
  box(westWall, [.022, .094, 1.05], [.011, .047, 1.05 / 2], trim);
  box(westWall, [T, H - 2.04, 1.93 - 1.05], [-T / 2, (2.04 + H) / 2, (1.05 + 1.93) / 2], plaster).userData.surface = 'wall';
  for (const z of [1.05, 1.93]) box(westWall, [.064, 2.08, .042], [0, 1.04, z], trim);
  box(westWall, [.068, .058, 1.93 - 1.05 + .08], [0, 2.06, (1.05 + 1.93) / 2], trim);
  // SW closet alcove (x = 0..0.406, z = 1.931..2.784)
  box(westWall, [T, H, D - closetZ + T], [-T / 2, H / 2, (closetZ + D + T) / 2], plaster).userData.surface = 'wall';
  box(westWall, [closetX, H, .055], [closetX / 2, H / 2, closetZ], plaster).userData.surface = 'wall';
  box(westWall, [.055, H - 2.04, D - closetZ], [closetX, (2.04 + H) / 2, (closetZ + D) / 2], plaster).userData.surface = 'wall';
  box(westWall, [.052, 2.04, .048], [closetX, 1.02, 1.956], trim);
  box(westWall, [.052, 2.04, .048], [closetX, 1.02, 2.667], trim);
  box(westWall, [.056, .055, .78], [closetX, 2.03, 2.312], trim);
  box(westWall, [.34, .03, .76], [.19, 1.72, 2.35], white);
  box(westWall, [.022, .022, .76], [.20, 1.62, 2.35], dark);
  for (const zCenter of [2.134, 2.489]) {
    box(westWall, [.028, 1.96, .348], [closetX, .98, zCenter], white);
    box(westWall, [.008, 1.74, .26], [closetX + .015, .98, zCenter], trim);
  }
  box(westWall, [.02, .02, .02], [closetX + .024, .98, 2.38], wood);

  // 1 = +X (East headboard wall + NE structural corner jog)
  const eastWall = group(shell, 'East wall');
  box(eastWall, [W - neX + T, H, neZ + T], [(neX + W + T) / 2, H / 2, (neZ - T) / 2], plaster).userData.surface = 'wall';
  box(eastWall, [.022, .094, neZ], [neX - .011, .047, neZ / 2], trim);
  box(eastWall, [W - neX, .094, .022], [(neX + W) / 2, .047, neZ + .011], trim);
  // Main East wall from z = 1.016..2.784 with East window (z = 1.626..2.438, y = 1.245..2.235)
  box(eastWall, [T, H, 1.626 - neZ], [W + T / 2, H / 2, (neZ + 1.626) / 2], plaster).userData.surface = 'wall';
  box(eastWall, [T, H, D - 2.438 + T], [W + T / 2, H / 2, (2.438 + D + T) / 2], plaster).userData.surface = 'wall';
  box(eastWall, [T, 1.245, 2.438 - 1.626], [W + T / 2, 1.245 / 2, (1.626 + 2.438) / 2], plaster).userData.surface = 'wall';
  box(eastWall, [T, H - 2.235, 2.438 - 1.626], [W + T / 2, (2.235 + H) / 2, (1.626 + 2.438) / 2], plaster).userData.surface = 'wall';
  box(eastWall, [.022, .094, D - neZ], [W - .011, .047, (neZ + D) / 2], trim);
  addWindowUnit(eastWall, { axis: 'x', fixed: W, lo: 1.626, hi: 2.438, sill: 1.245, head: 2.235, facing: -1 },
    { plaster, trim, glass, blinds });

  // 2 = +Z (South wall behind foot of bed)
  const southWall = group(shell, 'South wall');
  box(southWall, [W - closetX + T, H, T], [(closetX + W + T) / 2, H / 2, D + T / 2], plaster).userData.surface = 'wall';
  box(southWall, [W - closetX, .094, .022], [(closetX + W) / 2, .047, D - .011], trim);
  box(southWall, [.31, .43, .025], [2.06, 1.56, D - .014], wood);
  box(southWall, [.27, .39, .006], [2.06, 1.56, D - .028], white);

  // 3 = -Z (North window wall + AC unit)
  const northWall = group(shell, 'North wall');
  const winY0 = 1.092;
  const winY1 = 2.235;
  const northSpans = [[0, .368], [1.168, 2.019], [2.794, neX]];
  for (const [x0, x1] of northSpans) {
    box(northWall, [x1 - x0, H, T], [(x0 + x1) / 2, H / 2, -T / 2], plaster).userData.surface = 'wall';
  }
  for (const [lo, hi] of [[.368, 1.168], [2.019, 2.794]]) {
    box(northWall, [hi - lo, winY0, T], [(lo + hi) / 2, winY0 / 2, -T / 2], plaster).userData.surface = 'wall';
    box(northWall, [hi - lo, H - winY1, T], [(lo + hi) / 2, (winY1 + H) / 2, -T / 2], plaster).userData.surface = 'wall';
    addWindowUnit(northWall, { axis: 'z', fixed: 0, lo, hi, sill: winY0, head: winY1, facing: 1 },
      { plaster, trim, glass, blinds });
  }
  box(northWall, [neX, .094, .022], [neX / 2, .047, .011], trim);
  // Window AC box in the East North window (bottom at 32 in = 0.813 m)
  const ac = group(northWall, 'Window AC', [2.46, .813, .045]);
  box(ac, [.44, .30, .18], [0, .15, 0], white, .010);
  box(ac, [.36, .16, .014], [.01, .12, .092], finish('#5e5f57', .68));
  for (let i = 0; i < 8; i++) box(ac, [.33, .006, .010], [.01, .055 + i * .015, .10], white);

  return [westWall, eastWall, southWall, northWall];
}

function buildBed() {
  const bed = interactiveGroup('Bed');
  const frameMat = finish('#1c1e22', .52, .35);
  const mattressMat = finish('#ebe7dc', .88);
  const sheetMat = finish('#d8d3c5', .92);
  const duvetMat = finish('#303b36', .92);
  const pillowMat = finish('#283c54', .90);

  const uMin = unit(54);
  const vMin = unit(49.5);
  const w = unit(82);
  const d = unit(59);
  const cx = uMin + w / 2;
  const cz = vMin + d / 2;

  const railH = .055;
  const railY = .24;
  const legW = .04;
  const frameParts = [];
  for (const dz of [-d / 2 + legW / 2, d / 2 - legW / 2]) {
    frameParts.push(box(bed, [w, railH, legW], [cx, railY, cz + dz], frameMat));
    frameParts.push(box(bed, [legW, .52, legW], [uMin + legW / 2, .26, cz + dz], frameMat));
    frameParts.push(box(bed, [legW, .94, legW], [uMin + w - legW / 2, .47, cz + dz], frameMat));
  }
  frameParts.push(box(bed, [legW, railH, d - legW], [uMin + legW / 2, railY, cz], frameMat));
  frameParts.push(box(bed, [legW, railH, d - legW], [uMin + w - legW / 2, railY, cz], frameMat));
  frameParts.push(box(bed, [legW, .05, d], [uMin + w - legW / 2, .92, cz], frameMat));
  frameParts.push(box(bed, [.03, .04, d - legW], [uMin + w - legW / 2, .64, cz], frameMat));
  for (let i = -3; i <= 3; i++) {
    frameParts.push(box(bed, [.022, .30, .022], [uMin + w - legW / 2, .77, cz + i * .19], frameMat));
  }
  for (const part of frameParts) part.userData.finish = 'Black powdercoat';

  box(bed, [w - .07, .22, d - .06], [cx - .01, .37, cz], mattressMat, .025).userData.surface = 'textile';
  box(bed, [w - .09, .05, d - .07], [cx - .01, .49, cz], sheetMat, .016).userData.surface = 'textile';

  const duvet = box(bed, [w * .66, .09, d - .02], [cx - w * .15, .51, cz], duvetMat, .028);
  duvet.userData.finish = 'Charcoal sage duvet';
  duvet.userData.surface = 'textile';

  for (const dz of [-.34, .34]) {
    const pillow = box(bed, [.42, .11, .58], [uMin + w - .30, .55, cz + dz], pillowMat, .035);
    pillow.userData.surface = 'textile';
  }
  return enableShadows(bed, true, true);
}

function buildOakDresser() {
  const dresser = interactiveGroup('Existing oak dresser');
  const oak = finish('#8d582b', .66);
  const trim = finish('#6e421e', .70);
  const handle = finish('#492c16', .50, .15);
  const w = unit(36);
  const d = unit(16.5);
  const h = .851;
  const cx = unit(63.1 + 18);
  const cz = unit(1.3 + 8.25);

  box(dresser, [w - .02, .055, d - .024], [cx, .0275, cz], trim);
  box(dresser, [w - .008, h - .075, d - .016], [cx, .055 + (h - .075) / 2, cz], oak);
  box(dresser, [w, .024, d], [cx, h - .012, cz], oak);
  const rowH = (h - .09) / 4;
  for (let row = 0; row < 4; row++) {
    const y = .065 + (row + .5) * rowH;
    box(dresser, [w - .032, rowH - .012, .018], [cx, y, cz + d / 2 - .004], oak, .003);
    box(dresser, [.12, .014, .016], [cx, y + .01, cz + d / 2 + .010], handle, .003);
  }
  return enableShadows(dresser, true, true);
}

function buildTvAndSupport() {
  const tv = interactiveGroup('TV & support');
  const frameMat = finish('#1c1e22', .44, .22);
  const screenMat = finish('#141d24', .22, .25);
  const w = unit(34.2);
  const d = unit(11.0);
  const cx = unit(63.4 + 34.2 / 2);
  const cz = unit(6.8 + 11.0 / 2);
  const baseY = .851;

  for (const sx of [-1, 1]) {
    const fx = cx + sx * .31;
    box(tv, [.036, .020, d], [fx, baseY + .010, cz], frameMat, .004);
    box(tv, [.030, .065, .036], [fx, baseY + .042, cz - .01], frameMat);
  }
  box(tv, [w, .50, .036], [cx, baseY + .305, cz - .01], frameMat, .008);
  box(tv, [w - .03, .465, .008], [cx, baseY + .305, cz + .010], screenMat);
  return enableShadows(tv, true, true);
}

function buildFabricDrawerTower() {
  const tower = interactiveGroup(BEDSIDE_DRAWER.name);
  const frameMat = finish('#1e2125', .48, .28);
  const topMat = finish('#8d6442', .64);
  const fabricMat = finish('#24272c', .90);
  const handleMat = finish('#14161a', .50, .35);
  const w = unit(BEDSIDE_DRAWER.depth);
  const d = unit(BEDSIDE_DRAWER.width);
  const h = .775;
  const cx = unit(113.5 + BEDSIDE_DRAWER.depth / 2);
  const cz = unit(38.55);

  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(tower, [.018, h - .02, .018], [cx + sx * (w / 2 - .01), (h - .02) / 2, cz + sz * (d / 2 - .01)], frameMat);
  }
  box(tower, [w, .020, d], [cx, h - .010, cz], topMat, .004);
  const rowH = (h - .055) / 4;
  for (let row = 0; row < 4; row++) {
    const y = .035 + (row + .5) * rowH;
    box(tower, [w - .028, rowH - .012, d - .028], [cx, y, cz], fabricMat, .004);
    box(tower, [.012, .016, .065], [cx - w / 2 + .005, y + .005, cz], handleMat);
  }
  return enableShadows(tower, true, true);
}

function buildUnderBedBins() {
  const bins = interactiveGroup('Under-bed bins');
  bins.userData.nonObstacle = true;
  const body = finish('#7c868a', .55);
  const lid = finish('#d9ddd9', .60);
  const [u, v, w, d] = BEDROOM_LAYOUT_OVERRIDES.underbed['Under-bed bins'];
  const bw = unit(23);
  const bd = unit(16.625);
  const bh = unit(5.875);
  for (const col of [0, 1]) {
    for (const row of [0, 1]) {
      const x = unit(u + w * (col === 0 ? .26 : .74));
      const z = unit(v + d * (row === 0 ? .26 : .74));
      box(bins, [bw, bh - .012, bd], [x, bh / 2 - .004, z], body, .008).userData.nonObstacle = true;
      box(bins, [bw + .008, .014, bd + .008], [x, bh - .007, z], lid, .005).userData.nonObstacle = true;
    }
  }
  return bins;
}

const allBedroomOptions = [
  ...rooms.bedroom.layouts,
  ...bedroomProposals,
];

function buildBedroomOne(key) {
  const option = allBedroomOptions.find((item) => item?.key === key) || rooms.bedroom.layouts[0];
  const root = new THREE.Group();
  root.name = 'Bedroom 1';
  const walls = buildBedroomOneShell(root);
  const furniture = group(root, 'Movable furnishings');

  furniture.add(
    buildBed(),
    buildTvAndSupport(),
    buildFabricDrawerTower(),
    makeStandingDesk(),
    makeGamingPC(),
    makeCubeShelf(option),
    makeSecretlabTitanChair(),
    makeLaundryHamper(),
    ...makeBedroomDresser(option),
  );
  if (!option.replacesOak) furniture.add(buildOakDresser());
  if (option.shopping?.some((item) => item.mesh === 'Under-bed bins')) furniture.add(buildUnderBedBins());

  furniture.children.forEach(placePivot);
  if (option.turn) windowBedroom(furniture, option);
  else applyBedroomLayout(furniture, option);
  if (option.tvType === 'floor') furniture.add(tvPedestal(option.tv));

  return {
    root,
    furniture,
    walls,
    center: new THREE.Vector3(1.73, 0, 1.39),
    span: 4.1,
    eye: new THREE.Vector3(.55, 1.42, 1.55),
    look: new THREE.Vector3(2.15, .88, 1.20),
  };
}

export function buildRoom(room, key) {
  if (room === 'bedroom') return buildBedroomOne(key);
  if (room === 'bath') {
    const { root, entryWall, backWall, sinkWall, showerWall } = modeledBathroom();
    const furniture = group(root, 'Bathroom fixtures and storage');
    for (const name of ['Vanity', 'Toilet', 'Shower enclosure', 'Bathroom door']) {
      furniture.add(root.getObjectByName(name));
    }
    for (const product of bathProducts(key)) furniture.add(product);
    const { envelope: { entry, back, vanityWall, showerWall: farSide }, floorZ } = bath;
    return { root, furniture, walls: [sinkWall, showerWall, entryWall, backWall], span: 2.65,
      center: new THREE.Vector3(...scanPlace((entry + back) / 2, (vanityWall + farSide) / 2, floorZ)),
      eye: new THREE.Vector3(...scanPlace(1.24, 1.02, floorZ + 1.37)),
      look: new THREE.Vector3(...scanPlace(2.10, .64, floorZ + .85)) };
  }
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
