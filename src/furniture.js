import { deskDisplays } from './bedroom-setup.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { binBounds, BEDROOM_LAYOUT_OVERRIDES, BEDROOM_LAYOUT_YAWS, BEDSIDE_DRAWER, DESK_CART, DINING_CHAIRS, FLOOR_STAND_SIZE, NARROW_STORAGE, TV_STORAGE, closet, scanPlace } from './apartment.js';
import { entryRack, livingRefreshOptions, shiftedCoffee } from './living-refresh.js';
import { bath, CUBE_SHELF, living, livingEntry, LIVING_TV_SHELF_NAME } from './common-measurements.js';

const inch = 0.0254;
const unit = (n) => n * inch;
const material = (color, roughness = .75, metalness = 0.02) => new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide });

export function enableShadows(root, cast = true, receive = true) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = cast;
    o.receiveShadow = receive;
  });
  return root;
}

function oakFloorTexture() {
  const art = document.createElement('canvas');
  art.width = 512;
  art.height = 512;
  const ctx = art.getContext('2d');
  ctx.fillStyle = '#966b46';
  ctx.fillRect(0, 0, 512, 512);
  const tones = ['#9c7049', '#a67b54', '#8f6340', '#966c47', '#ab815b'];
  const cols = 8;
  const pw = 512 / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * pw;
    const split = ((i * 173 + 91) % 280) + 110;
    for (const [y0, h, t] of [[0, split, tones[i % tones.length]], [split, 512 - split, tones[(i + 2) % tones.length]]]) {
      ctx.fillStyle = t;
      ctx.fillRect(x + 1, y0 + 1, pw - 2, h - 2);
      ctx.strokeStyle = 'rgba(55, 34, 18, 0.14)';
      ctx.lineWidth = 1;
      for (let g = 6; g < pw - 4; g += 8) {
        ctx.beginPath();
        ctx.moveTo(x + g, y0 + 2);
        ctx.bezierCurveTo(x + g + 2, y0 + h * 0.35, x + g - 2, y0 + h * 0.7, x + g, y0 + h - 2);
        ctx.stroke();
      }
    }
  }
  const map = new THREE.CanvasTexture(art);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.2, 4.4);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function wovenRugTexture() {
  const art = document.createElement('canvas');
  art.width = 256;
  art.height = 256;
  const ctx = art.getContext('2d');
  ctx.fillStyle = '#c5b89c';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(130, 94, 72, 0.14)' : 'rgba(255, 248, 235, 0.16)';
    ctx.fillRect(0, y, 256, 2);
  }
  ctx.strokeStyle = 'rgba(148, 96, 70, 0.32)';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 228, 228);
  ctx.strokeStyle = 'rgba(104, 88, 72, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 208, 208);
  const map = new THREE.CanvasTexture(art);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function box(parent, width, height, depth, x, y, z, finish) {
  const shape = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), finish);
  shape.position.set(x, y, z);
  parent.add(shape);
  return shape;
}

export function interactiveGroup(name) {
  const group = new THREE.Group();
  group.name = name;
  return group;
}

function rounded(parent, width, height, depth, x, y, z, finish, radius) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 3, radius), finish);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

function commonPart(parent, w, h, d, raw, mat, radius = 0) {
  const args = [parent, .98*w, .98*h, .98*d, ...scanPlace(...raw), mat];
  return radius ? rounded(...args, radius) : box(...args);
}

function between(parent, start, end, radius, mat) {
  const direction = new THREE.Vector3(...end).sub(new THREE.Vector3(...start));
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,direction.length(),10),mat);
  mesh.position.set(...start).addScaledVector(direction,.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
  parent.add(mesh);
  return mesh;
}

export function placePivot(group) {
  group.updateWorldMatrix(true, false);
  const center = new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3());
  const localCenter = group.worldToLocal(center.clone());
  for (const child of group.children) child.position.sub(localCenter);
  if (group.parent) group.parent.worldToLocal(center);
  group.position.copy(center);
  group.userData.home = center.clone();
  group.userData.yaw = group.rotation.y;
  group.traverse((o) => { if (o.isMesh) o.userData.item = group.name; });
}

function fitGroupToBounds(group, [u, v, w, d], fixedYaw = null) {
  let yaw = fixedYaw ?? 0;
  if (fixedYaw === null) {
    group.rotation.y = 0;
    group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(group);
    const bw = (box.max.x - box.min.x) / inch;
    const bd = (box.max.z - box.min.z) / inch;
    if (Math.abs(bd - w) + Math.abs(bw - d) + 0.05 < Math.abs(bw - w) + Math.abs(bd - d)) {
      yaw = Math.PI / 2;
    }
  }
  group.rotation.y = yaw;
  group.updateMatrixWorld(true);
  const aligned = new THREE.Box3().setFromObject(group);
  group.position.x += (u + w / 2) * inch - (aligned.min.x + aligned.max.x) / 2;
  group.position.z += (v + d / 2) * inch - (aligned.min.z + aligned.max.z) / 2;
  group.updateMatrixWorld(true);
  group.userData.home.copy(group.position);
  group.userData.yaw = yaw;
}

function fitBedsideDrawer(drawer, bounds) {
  drawer.rotation.y = 0;
  const size = new THREE.Box3().setFromObject(drawer, true).getSize(new THREE.Vector3());
  drawer.scale.z *= unit(bounds[3]) / size.z;
  fitGroupToBounds(drawer, bounds, 0);
}

export function applyBedroomLayout(root, option) {
  const overrides = BEDROOM_LAYOUT_OVERRIDES[option.key];
  const yaws = BEDROOM_LAYOUT_YAWS[option.key];
  if (!overrides && !yaws) return;
  for (const [name, bounds] of Object.entries(overrides || {})) {
    const item = root.getObjectByName(name);
    if (!item) continue;
    if (name === BEDSIDE_DRAWER.name) {
      fitBedsideDrawer(item, bounds);
      continue;
    }
    if (name === 'Bed' && option.key === 'bedroom-right-wall') {
      const frame = item.children.find((mesh) => mesh.userData.finish === 'Black powdercoat');
      const duvet = item.children.find((mesh) => mesh.userData.finish === 'Charcoal sage duvet');
      if (frame && duvet) {
        // Model the blanket tucked inside the rails so it clears the desk and cube shelf.
        item.updateMatrixWorld(true);
        const frameBox = new THREE.Box3().setFromObject(frame);
        const duvetBox = new THREE.Box3().setFromObject(duvet);
        for (const axis of ['x', 'z']) {
          const low = Math.max(frameBox.min[axis], duvetBox.min[axis]);
          const high = Math.min(frameBox.max[axis], duvetBox.max[axis]);
          const scale = (high - low) / (duvetBox.max[axis] - duvetBox.min[axis]);
          const origin = item.position[axis] + duvet.position[axis];
          duvet.position[axis] += low - origin - (duvetBox.min[axis] - origin) * scale;
          duvet.scale[axis] *= scale;
        }
      }
    }
    const fixedYaw = yaws && Object.hasOwn(yaws, name) ? THREE.MathUtils.degToRad(yaws[name]) : null;
    fitGroupToBounds(item, bounds, fixedYaw);
  }
  if (option.tvSurface !== undefined) {
    const tv = root.children.find(({ name }) => name === 'TV & support');
    const bottom = new THREE.Box3().setFromObject(tv).min.y;
    tv.position.y += unit(option.tvSurface) - bottom;
    tv.userData.home.copy(tv.position);
    tv.updateMatrixWorld(true);
  }
}

export function tvPedestal([u, v, h, yaw, baseYaw = 0]) {
  const stand = interactiveGroup('Floor TV stand');
  const carbon = material('#303332', .38);
  const pole = material('#292c2b', .57);
  const base = new THREE.Group();
  base.position.set(unit(u), 0, unit(v));
  base.rotation.y = THREE.MathUtils.degToRad(baseYaw);
  stand.add(base);
  const [width, depth] = FLOOR_STAND_SIZE;
  box(base, unit(width), unit(.45), unit(depth), 0, unit(.24), unit(2.5), carbon);
  box(base, unit(3.2), unit(h + 1.6), unit(1.75), 0, unit((h + 1.6) / 2), unit(-1.6), pole);
  box(base, unit(16), unit(2.2), unit(1.5), 0, unit(h), unit(-.75), pole)
    .rotation.y = THREE.MathUtils.degToRad(yaw - baseYaw);
  const screen = interactiveGroup('TV & support');
  const cabinet = new THREE.Group();
  cabinet.position.set(unit(u), unit(h), unit(v));
  cabinet.rotation.y = THREE.MathUtils.degToRad(yaw);
  box(cabinet, unit(34.5), unit(20.1), unit(1.45), 0, 0, 0, carbon);
  box(cabinet, unit(33.4), unit(19), unit(.17), 0, 0, unit(.8), material('#202a2a', .23));
  screen.add(cabinet);
  stand.add(screen);
  return enableShadows(stand, true, true);
}

function addTerracottaPlant(parent, x, y, z, { scale = 1, trailing = false } = {}) {
  const potMat = material('#b86342', 0.78, 0.02);
  const soilMat = material('#382b22', 0.92);
  const leafDark = material('#35613b', 0.65);
  const leafLight = material('#4d8052', 0.60);
  const potH = 0.115 * scale;
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * scale, 0.052 * scale, potH, 16), potMat);
  pot.position.set(x, y + potH / 2, z);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.072 * scale, 0.070 * scale, 0.018 * scale, 16), potMat);
  rim.position.set(x, y + potH - 0.006 * scale, z);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.062 * scale, 0.062 * scale, 0.010 * scale, 14), soilMat);
  soil.position.set(x, y + potH - 0.008 * scale, z);
  parent.add(pot, rim, soil);
  if (trailing) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const dist = (0.04 + (i % 3) * 0.018) * scale;
      const drop = i < 4 ? (0.025 + (i % 2) * 0.022) * scale : -0.025 * scale;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.024 * scale, 8, 6), i % 2 ? leafDark : leafLight);
      leaf.scale.set(1.2, 0.35, 0.9);
      leaf.position.set(x + Math.cos(a) * dist, y + potH + 0.015 * scale - drop, z + Math.sin(a) * dist);
      leaf.rotation.y = -a;
      parent.add(leaf);
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = (i % 2 === 0 ? 0.022 : 0.036) * scale;
      const h = (0.28 + (i % 3) * 0.09) * scale;
      const blade = box(parent, 0.030 * scale, h, 0.006 * scale, x + Math.cos(a) * r, y + potH + h * 0.45, z + Math.sin(a) * r, i % 2 ? leafDark : leafLight);
      blade.rotation.y = a;
      blade.rotation.x = (i % 2 ? 0.14 : -0.10);
    }
  }
}

function addCubeShelfFrame(addBoard, width, height, columns, rows) {
  const { depthIn: depth, outerIn: outer, dividerIn: divider } = CUBE_SHELF;
  const insideWidth = width - 2 * outer;
  const insideHeight = height - 2 * outer;
  const cellWidth = (insideWidth - (columns - 1) * divider) / columns;
  const cellHeight = (insideHeight - (rows - 1) * divider) / rows;
  addBoard(width, outer, depth, 0, outer / 2, 0);
  addBoard(width, outer, depth, 0, height - outer / 2, 0);
  addBoard(outer, insideHeight, depth, -(width - outer) / 2, height / 2, 0);
  addBoard(outer, insideHeight, depth, (width - outer) / 2, height / 2, 0);
  for (let column = 1; column < columns; column++) {
    const x = -insideWidth / 2 + column * cellWidth + (column - .5) * divider;
    addBoard(divider, insideHeight, depth, x, height / 2, 0);
  }
  for (let row = 1; row < rows; row++) {
    const y = outer + row * cellHeight + (row - .5) * divider;
    addBoard(insideWidth, divider, depth, 0, y, 0);
  }
  return { cellWidth, cellHeight };
}

const cubeShelfFinish = () => material('#dad5cc', .64);

function liddedCubeBox() {
  const item = new THREE.Group();
  const white = material('#ece9df', .66);
  const bamboo = material('#bc935b', .58);
  rounded(item, unit(10.25), unit(5.75), unit(13.75), 0, unit(2.875), 0, white, .005);
  rounded(item, unit(10.25), unit(.25), unit(13.75), 0, unit(5.875), 0, bamboo, .002);
  return item;
}

export function makeCubeShelf(option = null) {
  const shelf = interactiveGroup('Existing 8-cube shelf');
  const frameMat = cubeShelfFinish();
  const darkBinMat = material('#222428', .90);
  const taupeBinMat = material('#8f8778', .88);
  const rimMat = material('#16171a', .40, .55);
  const { longIn, shortIn, depthIn, outerIn: outerT, dividerIn: innerT } = CUBE_SHELF;
  if (option?.horizontalCube) {
    const [uMin, vMin, spanXIn, spanZIn] = BEDROOM_LAYOUT_OVERRIDES[option.key]['Existing 8-cube shelf'];
    const heightIn = shortIn;
    const uMid = unit(uMin + spanXIn / 2);
    const vMid = unit(vMin + spanZIn / 2);

    const addBoard = (lx, ly, lz, cx, cy, cz, m = frameMat) => {
      return box(shelf, unit(lz), unit(ly), unit(lx), uMid + unit(cz), unit(cy), vMid + unit(cx), m);
    };
    const { cellWidth: cellW, cellHeight: cellH } = addCubeShelfFrame(addBoard, longIn, heightIn, 4, 2);

    // Six fabric bins face the aisle at the foot of the bed.
    const slots = new Map([
      ['0-0', darkBinMat],
      ['0-1', taupeBinMat],
      ['0-2', darkBinMat],
      ['0-3', darkBinMat],
      ['1-0', taupeBinMat],
      ['1-3', darkBinMat],
    ]);
    const binD = 12.2, binW = 12.4, binH = 12.1;
    for (let r = 0; r < 2; r++) {
      const cellBot = outerT + r * (cellH + innerT);
      for (let c = 0; c < 4; c++) {
        const m = slots.get(`${r}-${c}`);
        if (!m) continue;
        const cx = -longIn / 2 + outerT + c * (cellW + innerT) + cellW / 2;
        const cy = cellBot + binH / 2 + 0.08;
        addBoard(binW, binH, binD, cx, cy, 0, m);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.003, 8, 16), rimMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(uMid - unit(binD / 2 + 0.06), unit(cy + 0.4), vMid + unit(cx));
        shelf.add(ring);
      }
    }

    if (option.key === 'bedroom-cube-lids') {
      for (const col of [1, 2]) {
        const bin = liddedCubeBox();
        bin.rotation.y = Math.PI / 2;
        bin.position.set(uMid, unit(outerT + cellH + innerT), unit(vMin + outerT + col * (cellW + innerT) + cellW / 2));
        shelf.add(bin);
      }
    }
    addTerracottaPlant(shelf, uMid, unit(heightIn), vMid + unit(22.5), { scale: 0.78, trailing: true });
    return enableShadows(shelf, true, true);
  }

  const uMin = 112.3, vMin = 1.0;
  const widthIn = shortIn, heightIn = longIn;
  const uMid = unit(uMin + depthIn / 2);
  const vMid = unit(vMin + widthIn / 2);
  const addBoard = (w, h, d, x, y, z) => box(shelf, unit(d), unit(h), unit(w), uMid + unit(z), unit(y), vMid + unit(x), frameMat);
  const { cellWidth: cellW, cellHeight: cellH } = addCubeShelfFrame(addBoard, widthIn, heightIn, 2, 4);

  // 6 fabric cube bins (centered in depth with top gap so shelf depth & open holes show from both sides)
  const slots = new Map([
    ['0-0', darkBinMat],
    ['0-1', darkBinMat],
    ['1-0', taupeBinMat],
    ['2-0', darkBinMat],
    ['2-1', darkBinMat],
    ['3-1', taupeBinMat],
  ]);
  const binD = unit(12.2), binW = unit(12.4), binH = unit(12.1);
  for (let r = 0; r < 4; r++) {
    const cellBottom = outerT + r * (cellH + innerT);
    for (let c = 0; c < 2; c++) {
      const mat = slots.get(`${r}-${c}`);
      if (!mat) continue;
      const cellCenterV = vMin + outerT + c * (cellW + innerT) + cellW / 2;
      const by = unit(cellBottom) + binH / 2 + 0.002;
      const bv = unit(cellCenterV);
      box(shelf, binD, binH, binW, uMid, by, bv, mat);
      // Recessed grommet handle ring on front face + dark interior shadow lip
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.003, 8, 16), rimMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(uMid - binD / 2 - 0.001, by + 0.01, bv);
      shelf.add(ring);
    }
  }
  // Trailing terracotta-potted pothos plant on SW top corner to soften 58 in vertical Sha Qi angle
  addTerracottaPlant(shelf, uMid - unit(2.5), unit(heightIn), vMid + unit(10.0), { scale: 0.92, trailing: true });
  return enableShadows(shelf, true, true);
}

export function makeGamingPC() {
  const pc = interactiveGroup('Gaming PC tower');
  const chassisMat = material('#1c1f24', .46, .28);
  const meshMat = material('#14161a', .78, .12);
  const glassMat = material('#121820', .14, .22);
  const bronzeMat = material('#b56e35', .35, .45);
  const darkTrim = material('#2b2f36', .4, .35);

  // Dimensions match BEDROOM_LAYOUT_OVERRIDES ['Gaming PC tower']: [0.8, 3.2, 9.2, 19.2]
  const uMin = 0.8, vMin = 3.2;
  const wIn = 9.2, dIn = 19.2, hIn = 20.2, footH = 0.7;
  const uMid = unit(uMin + wIn / 2);
  const vMid = unit(vMin + dIn / 2);
  const w = unit(wIn), d = unit(dIn), bodyH = unit(hIn - footH), fh = unit(footH);

  // 4 machined case feet
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(pc, unit(1.2), fh, unit(1.5), uMid + sx * (w / 2 - unit(1.1)), fh / 2, vMid + sz * (d / 2 - unit(1.4)), darkTrim);
    }
  }

  // Main obsidian tower body
  rounded(pc, w, bodyH, d, uMid, fh + bodyH / 2, vMid, chassisMat, .006);

  // Perforated front intake panel facing bedroom (+v)
  box(pc, w - unit(0.9), bodyH - unit(1.6), unit(0.28), uMid, fh + bodyH / 2, unit(vMin + dIn) + unit(0.05), meshMat);

  // Top dust filter vent + illuminated power button
  box(pc, w - unit(2.0), unit(0.14), d * 0.56, uMid, unit(hIn) + unit(0.04), vMid - unit(1.4), meshMat);
  box(pc, unit(0.55), unit(0.16), unit(0.55), uMid, unit(hIn) + unit(0.05), unit(vMin + dIn - 1.5), bronzeMat);

  // Tempered glass side panel on desk-facing side (+u) with subtle warm GPU glow bar inside
  box(pc, unit(0.14), bodyH - unit(2.8), d - unit(2.8), unit(uMin + wIn) + unit(0.03), fh + bodyH / 2 + unit(0.3), vMid, glassMat);
  box(pc, unit(0.16), unit(0.45), d * 0.42, unit(uMin + wIn) + unit(0.06), unit(10.6), vMid + unit(0.6), bronzeMat);
  box(pc, unit(0.16), unit(2.4), unit(2.4), unit(uMin + wIn) + unit(0.06), unit(13.8), vMid - unit(2.4), darkTrim);

  return enableShadows(pc, true, true);
}

export function makeStandingDesk() {
  const desk = interactiveGroup('Desk & monitors');
  const topMat = material('#7b5234', .58);
  const legMat = material('#1e2226', .40, .50);
  const padMat = material('#22262c', .85);
  const keyMat = material('#2d323a', .65);

  // Footprint [10.8, 1.0, 49.5, 24.0]: leaves 10.8 in on left for Gaming PC tower & 3.8 in right-leg gap to oak dresser (u=63.1)
  const uMin = 10.8, vMin = 1.0;
  const wIn = 49.5, dIn = 24.0;
  const uMid = unit(uMin + wIn / 2), vMid = unit(vMin + dIn / 2);
  const w = unit(wIn), d = unit(dIn);

  // Desktop slab (y = 28.5..29.7 in)
  rounded(desk, w, unit(1.2), d, uMid, unit(29.1), vMid, topMat, .009).name = 'Standing desktop';
  // Under-frame crossbar
  box(desk, w - unit(8.0), unit(1.5), unit(1.8), uMid, unit(27.75), vMid, legMat);

  // Two motorized steel T-legs (outer left = 11.8 in, outer right = 59.3 in)
  for (const legU of [13.4, 57.7]) {
    box(desk, unit(3.2), unit(1.7), unit(22.8), unit(legU), unit(0.85), unit(13.4), legMat);
    box(desk, unit(2.6), unit(26.8), unit(2.2), unit(legU), unit(15.1), unit(13.4), legMat);
  }

  // Sit-stand height keypad on front-right underside
  box(desk, unit(4.0), unit(0.75), unit(1.9), unit(56.0), unit(28.35), unit(24.3), legMat);

  // Graphite desk mat, mechanical keyboard & mouse
  rounded(desk, unit(28.0), unit(0.14), unit(10.8), uMid, unit(29.77), unit(18.8), padMat, .003);
  rounded(desk, unit(13.0), unit(0.62), unit(4.5), unit(uMin + wIn / 2 - 3.6), unit(30.1), unit(18.3), keyMat, .004);
  rounded(desk, unit(2.1), unit(0.7), unit(3.6), unit(uMin + wIn / 2 + 8.5), unit(30.15), unit(18.6), keyMat, .006);

  desk.add(deskDisplays());

  // Compact warm 2700K amber frosted dome desk lamp on right desktop corner (y = 29.7..32.8 in, Fire element cure)
  const brassLamp = material('#c89d54', 0.28, 0.72);
  const warmShade = new THREE.MeshStandardMaterial({ color: '#f5cfa0', emissive: '#ffaa4f', emissiveIntensity: 0.55, roughness: 0.55, side: THREE.DoubleSide });
  const lampX = unit(56.8), lampZ = unit(17.5), deskTopY = unit(29.7);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(unit(2.0), unit(2.2), unit(0.6), 16), brassLamp);
  lBase.position.set(lampX, deskTopY + unit(0.3), lampZ);
  const lGlobe = new THREE.Mesh(new THREE.SphereGeometry(unit(1.85), 16, 12), warmShade);
  lGlobe.scale.set(1, 0.72, 1);
  lGlobe.position.set(lampX, deskTopY + unit(1.75), lampZ);
  desk.add(lBase, lGlobe);

  return enableShadows(desk, true, true);
}

function titanEmblemTexture() {
  if (typeof document === 'undefined') return null;
  const art = document.createElement('canvas');
  art.width = 256;
  art.height = 160;
  const ctx = art.getContext('2d');
  ctx.fillStyle = '#1b1d21';
  ctx.fillRect(0, 0, 256, 160);
  // Gold embroidered-style shield & T crest
  ctx.strokeStyle = '#c59849';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 16);
  ctx.lineTo(170, 32);
  ctx.lineTo(162, 82);
  ctx.lineTo(128, 108);
  ctx.lineTo(94, 82);
  ctx.lineTo(86, 32);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = '#c59849';
  ctx.fillRect(102, 36, 52, 10);
  ctx.fillRect(122, 46, 12, 42);
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TITAN', 128, 142);
  const tex = new THREE.CanvasTexture(art);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeSecretlabTitanChair() {
  const chair = interactiveGroup('Desk chair');
  const leatherMat = material('#1b1d21', 0.48, 0.06);
  const suedeMat = material('#262930', 0.86, 0.02);
  const metalMat = material('#17191d', 0.36, 0.56);
  const puPadMat = material('#1e2126', 0.62, 0.04);
  const chromeMat = material('#9ca3af', 0.28, 0.75);
  const goldMat = material('#b78b3e', 0.42, 0.35);
  const carbonMat = material('#202329', 0.40, 0.20);
  const emblemTex = titanEmblemTexture();
  const emblemMat = emblemTex
    ? new THREE.MeshStandardMaterial({ map: emblemTex, roughness: 0.50, metalness: 0.10 })
    : leatherMat;

  // Native facing -Z (North) centered around u0=42.0, v0=33.0: ~26.0W x 25.0D x 52.0H in
  const u0 = unit(42.0), v0 = unit(33.0);

  // 1. Heavy 5-star ADC12 cast-aluminum wheelbase, dual PU casters & Class-4 piston
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(unit(1.75), unit(2.05), unit(2.2), 18), metalMat);
  hub.position.set(u0, unit(3.8), v0);
  chair.add(hub);

  const legTipR = unit(10.8);
  const wheelR = unit(1.15);
  for (let k = 0; k < 5; k++) {
    const a = THREE.MathUtils.degToRad(k * 72 + 36);
    const dx = Math.sin(a), dz = Math.cos(a);
    const arm = between(
      chair,
      [u0 + dx * unit(1.4), unit(4.4), v0 + dz * unit(1.4)],
      [u0 + dx * legTipR, unit(2.6), v0 + dz * legTipR],
      unit(0.74),
      metalMat
    );
    arm.scale.set(1.25, 0.72, 1.0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(unit(0.42), unit(0.42), unit(1.3), 10), metalMat);
    stem.position.set(u0 + dx * legTipR, unit(2.15), v0 + dz * legTipR);
    chair.add(stem);
    const casterHood = box(chair, unit(1.6), unit(1.3), unit(2.3), u0 + dx * legTipR, unit(1.65), v0 + dz * legTipR, metalMat);
    casterHood.rotation.y = a;
    for (const side of [-0.52, 0.52]) {
      const wx = u0 + dx * legTipR + Math.cos(a) * unit(side);
      const wz = v0 + dz * legTipR - Math.sin(a) * unit(side);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, unit(0.62), 16), puPadMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.rotation.y = a;
      wheel.position.set(wx, wheelR, wz);
      chair.add(wheel);
    }
  }

  // Class-4 hydraulic cylinder + telescoping shroud + multi-tilt frog mechanism
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(unit(1.15), unit(1.35), unit(10.5), 16), metalMat);
  piston.position.set(u0, unit(9.4), v0);
  chair.add(piston);
  const mech = box(chair, unit(10.4), unit(2.8), unit(11.2), u0, unit(15.6), v0 + unit(0.4), metalMat);
  void mech;
  // Under-seat tilt tension knob + left/right paddle levers
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(unit(0.95), unit(0.95), unit(2.1), 12), metalMat);
  knob.position.set(u0, unit(14.3), v0 - unit(4.0));
  chair.add(knob);
  for (const sx of [-1, 1]) {
    box(chair, unit(4.6), unit(0.32), unit(0.75), u0 + sx * unit(6.8), unit(15.2), v0 + unit(1.8), metalMat);
    box(chair, unit(2.2), unit(0.38), unit(1.3), u0 + sx * unit(9.2), unit(15.2), v0 + unit(1.8), puPadMat);
  }

  // 2. Wide, thick pebble cold-cure foam seat base (front at z = 20.5, rear z = 40.3, top y = 19.9)
  const seatZ = v0 - unit(2.6); // center 30.4 in -> 20.5..40.3 in
  rounded(chair, unit(17.4), unit(3.7), unit(19.6), u0, unit(18.05), seatZ, leatherMat, 0.014);
  rounded(chair, unit(18.0), unit(1.6), unit(4.2), u0, unit(18.6), seatZ - unit(7.8), leatherMat, 0.018);
  for (const sx of [-1, 1]) {
    const bolster = rounded(chair, unit(2.8), unit(4.3), unit(18.4), u0 + sx * unit(9.6), unit(18.85), seatZ + unit(0.4), leatherMat, 0.014);
    bolster.rotation.z = sx * -0.22;
    const suedeStrip = box(chair, unit(0.9), unit(2.5), unit(17.2), u0 + sx * unit(10.35), unit(19.3), seatZ + unit(0.3), suedeMat);
    suedeStrip.rotation.z = sx * -0.22;
    box(chair, unit(0.22), unit(0.22), unit(17.0), u0 + sx * unit(8.35), unit(20.15), seatZ + unit(0.2), goldMat);
  }

  // 3. Beefy 4D metal armrests spanning x = 29.0..55.0 (26.0 in W), max y = 26.5 in (< 27.0 desk crossbar)
  for (const sx of [-1, 1]) {
    const armU = u0 + sx * unit(11.1);
    const armZ = v0 - unit(1.5);
    box(chair, unit(5.6), unit(0.55), unit(2.6), u0 + sx * unit(8.4), unit(17.3), armZ, metalMat);
    box(chair, unit(2.15), unit(8.2), unit(1.9), armU, unit(21.4), armZ, metalMat);
    rounded(chair, unit(3.8), unit(1.35), unit(10.6), armU, unit(25.85), armZ, puPadMat, 0.011);
    box(chair, unit(0.35), unit(0.65), unit(2.8), armU + sx * unit(1.8), unit(25.2), armZ - unit(1.2), chromeMat);
  }

  // 4. Reclined high-back TITAN bucket backrest + flared shoulders + magnetic head pillow (top y = 52.0 in)
  const backGroup = new THREE.Group();
  backGroup.position.set(u0, unit(19.5), v0 + unit(6.75));
  backGroup.rotation.x = THREE.MathUtils.degToRad(5.5);
  chair.add(backGroup);

  // Side hinge shrouds + L-ADAPT lumbar knob
  for (const sx of [-1, 1]) {
    box(backGroup, unit(1.6), unit(8.2), unit(3.4), sx * unit(9.4), unit(2.4), -unit(0.4), metalMat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(unit(0.75), unit(0.75), unit(0.4), 12), chromeMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(sx * unit(10.2), unit(1.2), -unit(0.2));
    backGroup.add(cap);
  }
  const lumbarDial = new THREE.Mesh(new THREE.CylinderGeometry(unit(1.1), unit(1.1), unit(0.9), 14), metalMat);
  lumbarDial.rotation.z = Math.PI / 2;
  lumbarDial.position.set(unit(8.8), unit(9.5), -unit(0.6));
  backGroup.add(lumbarDial);

  // Sculpted main backrest cushion + rear shell (y_local = 0..32.6 -> world y up to 52.0)
  rounded(backGroup, unit(15.2), unit(25.5), unit(3.9), 0, unit(13.2), unit(0.2), leatherMat, 0.016);
  // Contoured upper head crown (tapering neatly toward y_local = 32.6)
  rounded(backGroup, unit(12.2), unit(7.8), unit(3.6), 0, unit(28.7), unit(0.25), leatherMat, 0.018);

  // Racing side waist bolsters & wide flared upper shoulder wings
  for (const sx of [-1, 1]) {
    const waist = rounded(backGroup, unit(3.1), unit(16.0), unit(4.4), sx * unit(8.3), unit(8.4), -unit(0.35), leatherMat, 0.014);
    waist.rotation.z = sx * -0.10;
    waist.rotation.y = sx * 0.20;
    const waistSuede = box(backGroup, unit(1.3), unit(14.5), unit(2.4), sx * unit(9.05), unit(8.4), -unit(0.75), suedeMat);
    waistSuede.rotation.z = sx * -0.10;
    const shoulder = rounded(backGroup, unit(3.4), unit(10.8), unit(4.4), sx * unit(9.1), unit(21.2), -unit(0.3), leatherMat, 0.015);
    shoulder.rotation.z = sx * 0.14;
    shoulder.rotation.y = sx * 0.24;
    const shoulderSuede = box(backGroup, unit(1.4), unit(9.6), unit(2.4), sx * unit(9.8), unit(21.2), -unit(0.75), suedeMat);
    shoulderSuede.rotation.z = sx * 0.14;
    // Vertical gold stealth trim accents along inner wing seams
    box(backGroup, unit(0.24), unit(21.0), unit(0.24), sx * unit(6.9), unit(14.2), -unit(1.75), goldMat);
    // Carbon harness accent pockets on upper shoulders
    box(backGroup, unit(2.6), unit(2.8), unit(0.35), sx * unit(4.4), unit(22.2), -unit(1.65), carbonMat);
  }

  // Front upper gold 'T TITAN' embroidered emblem badge
  box(backGroup, unit(6.4), unit(4.0), unit(0.22), 0, unit(22.0), -unit(1.78), emblemMat);

  // Contoured magnetic memory-foam head pillow nestled below crown
  rounded(backGroup, unit(11.4), unit(6.0), unit(3.3), 0, unit(28.0), -unit(2.35), suedeMat, 0.022);
  box(backGroup, unit(2.8), unit(0.32), unit(0.2), 0, unit(28.0), -unit(3.98), goldMat);

  return enableShadows(chair, true, true);
}

export function makeLaundryHamper() {
  const hamper = interactiveGroup('Laundry hamper');
  const bodyMat = material('#c9a671', 0.72, 0.02);
  const bandMat = material('#b18c58', 0.78, 0.02);
  const cornerMat = material('#9e7a48', 0.74, 0.02);
  const lidMat = material('#d4b483', 0.68, 0.02);
  const handleMat = material('#e6dfd2', 0.88);
  const pullMat = material('#6e4b30', 0.65);

  // Lidded woven bamboo hamper: 17.0 W x 11.7 D x 26.2 H in (6.0 in taller than 20.2 in Gaming PC tower)
  const u0 = unit(31.6 + 17.0 / 2);
  const v0 = unit(96.7 + 11.7 / 2);
  const wIn = 17.0, dIn = 11.7, hIn = 26.2;

  // Tapered woven bamboo tiers (sealing dirty laundry Yin clutter inside)
  rounded(hamper, unit(15.4), unit(8.4), unit(10.3), u0, unit(4.2), v0, bodyMat, 0.010);
  rounded(hamper, unit(16.0), unit(8.6), unit(10.8), u0, unit(12.6), v0, bodyMat, 0.010);
  rounded(hamper, unit(16.6), unit(8.0), unit(11.3), u0, unit(20.9), v0, bodyMat, 0.010);

  // Horizontal bamboo weave bands + vertical corner binding trims
  for (const bandY of [4.2, 8.8, 13.4, 18.0, 22.4]) {
    box(hamper, unit(16.7), unit(0.72), unit(11.4), u0, unit(bandY), v0, bandMat);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(hamper, unit(0.8), unit(24.6), unit(0.8), u0 + sx * unit(7.8), unit(12.4), v0 + sz * unit(5.1), cornerMat);
  }

  // Closed hinged woven bamboo lid (y = 24.9..26.2 in -> top height = 26.2 in) + leather pull tab
  rounded(hamper, unit(wIn), unit(1.3), unit(dIn), u0, unit(hIn - 0.65), v0, lidMat, 0.009);
  box(hamper, unit(1.1), unit(0.28), unit(2.4), u0, unit(hIn - 0.08), v0 - unit(dIn / 2 - 1.4), pullMat);

  // Cotton-rope side carry handles
  for (const sx of [-1, 1]) {
    box(hamper, unit(0.35), unit(0.75), unit(3.4), u0 + sx * unit(8.25), unit(20.8), v0, handleMat);
  }

  return enableShadows(hamper, true, true);
}

function makeStorklintaChest(name, { widthIn, depthIn, heightIn, rows, cols = 1, color, trimColor }) {
  const chest = interactiveGroup(name);
  const mainMat = material(color, .58);
  const trimMat = material(trimColor, .68);
  const cw = unit(widthIn), cd = unit(depthIn), ch = unit(heightIn), plinth = unit(1.8);
  const face = cd / 2;
  box(chest, cw - .02, plinth, cd - .024, 0, plinth / 2, -.004, trimMat);
  box(chest, cw - .004, ch - plinth - .022, cd - .020, 0, (ch + plinth - .022) / 2, -.006, mainMat);
  box(chest, cw, .022, cd, 0, ch - .011, 0, mainMat);
  if (cols > 1) {
    box(chest, .014, ch - plinth - .036, .012, 0, (ch + plinth - .02) / 2, face - .006, trimMat);
  }
  const colW = (cw - (cols === 1 ? .024 : .042)) / cols;
  const rowH = (ch - plinth - .036) / rows;
  for (let col = 0; col < cols; col++) {
    const x = cols === 1 ? 0 : (col - (cols - 1) / 2) * (colW + .012);
    for (let row = 0; row < rows; row++) {
      const y = plinth + (row + .5) * rowH + .005;
      rounded(chest, colW, rowH - .010, .016, x, y, face - .008, mainMat, .003);
      box(chest, Math.min(colW * .55, .13), .012, .006, x, y + rowH * .28, face - .003, trimMat);
    }
  }
  return enableShadows(chest, true, true);
}

export function makeBedroomDresser(option) {
  const items = [];
  const hasMesh = (meshName) => Boolean(option.shopping?.some((s) => s.mesh === meshName));

  if (hasMesh('Under-bed bins')) {
    const bins = interactiveGroup('Under-bed bins');
    bins.userData.nonObstacle = true;
    const body = material('#a3b5bb', .55);
    const lid = material('#e6e8e4', .40);
    for (const [u, v, width, depth] of binBounds) {
      const bin = interactiveGroup('Under-bed bin');
      bin.position.set(unit(u + width / 2), 0, unit(v + depth / 2));
      rounded(bin, unit(width), unit(5.55), unit(depth), 0, unit(2.775), 0, body, .012);
      rounded(bin, unit(width), unit(.325), unit(depth), 0, unit(5.7125), 0, lid, .003);
      bins.add(bin);
    }
    items.push(enableShadows(bins));
  }

  if (option.key === 'bedroom-cart' || hasMesh(DESK_CART.name)) {
    const cart = interactiveGroup(DESK_CART.name);
    const [,, w, d] = DESK_CART.bounds;
    const width = unit(w), depth = unit(d), height = unit(DESK_CART.height);
    const steel = material('#ede9e0', .5, .18);
    const rubber = material('#383539', .9);
    for (const row of [.23, .56, .92]) {
      const y = height * row;
      box(cart, width, .009, depth, 0, y, 0, steel);
      for (const side of [-1, 1]) {
        box(cart, width, .05, .008, 0, y + .024, side * (depth / 2 - .004), steel);
        box(cart, .008, .05, depth - .016, side * (width / 2 - .004), y + .024, 0, steel);
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * (width / 2 - .015), z = sz * (depth / 2 - .016);
      box(cart, .018, height - .04, .018, x, (height + .04) / 2, z, steel);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .018, 16), rubber);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, .02, z);
      cart.add(wheel);
    }
    items.push(enableShadows(cart));
  }

  if (option.key === 'bedroom-cube-media' || hasMesh(TV_STORAGE.name)) {
    const unitModel = interactiveGroup(TV_STORAGE.name);
    const [,, w, d] = TV_STORAGE.bounds;
    const width = unit(w), depth = unit(d), height = unit(TV_STORAGE.height);
    const cabinet = material('#433832', .65);
    const edge = material('#302923', .7);
    box(unitModel, width - .008, height - .02, depth - .022, 0, (height - .02) / 2, -.009, cabinet);
    box(unitModel, width, .022, depth - .019, 0, height - .011, -.009, cabinet);
    box(unitModel, width - .022, .045, depth - .047, 0, .0225, -.008, edge);
    for (const side of [-1, 1]) {
      rounded(unitModel, width / 2 - .006, height - .046, .019, side * width / 4, (height + .038) / 2, depth / 2 - .0095, cabinet, .003);
    }
    items.push(enableShadows(unitModel, true, true));
  }

  if (option.key === 'bedroom-add-cabinet' || hasMesh(NARROW_STORAGE.name)) {
    const unitModel = interactiveGroup(NARROW_STORAGE.name);
    const [,, d, w] = NARROW_STORAGE.bounds;
    const width = unit(w), depth = unit(d), height = unit(NARROW_STORAGE.height);
    const body = material('#e9e4da', .62);
    box(unitModel, depth - .02, height - .04, width - .012, -.008, (height + .04) / 2, 0, body);
    box(unitModel, depth - .02, .045, width - .025, 0, .0225, 0, body);
    rounded(unitModel, .018, height - .052, width, depth / 2 - .009, (height + .048) / 2, 0, body, .003);
    box(unitModel, .012, .085, .018, depth / 2 - .006, height * .55, width * .37, material('#554b44', .38));
    items.push(enableShadows(unitModel, true, true));
  }

  if (option.key === 'dresser-storklinta' || hasMesh('IKEA STORKLINTA 6-Drawer Dark')) {
    const chest = interactiveGroup('IKEA STORKLINTA 6-Drawer Dark');
    const oak = material('#3b2b22', .62);
    const trim = material('#291d16', .68);
    const width = unit(27.5), depth = unit(18.875), height = unit(47.25), plinth = unit(1.8);
    const face = depth / 2;
    box(chest, width - .02, plinth, depth - .02, 0, plinth / 2, 0, trim);
    box(chest, width - .004, height - plinth - .02, depth - .012, 0, (height + plinth - .02) / 2, 0, oak);
    box(chest, width, .022, depth, 0, height - .011, 0, oak);
    const rowHeight = (height - plinth - .04) / 6;
    for (let row = 0; row < 6; row++) {
      const y = plinth + (row + .5) * rowHeight + .007;
      rounded(chest, width - .032, rowHeight - .012, .016, 0, y, face + .004, oak, .003);
      box(chest, .085, .014, .006, 0, y + rowHeight * .26, face + .013, trim);
    }
    items.push(enableShadows(chest, true, true));
  }

  if (hasMesh('IKEA STORKLINTA 6-Drawer Wide')) {
    items.push(makeStorklintaChest('IKEA STORKLINTA 6-Drawer Wide', {
      widthIn: 55.125, depthIn: 18.875, heightIn: 29.5, rows: 3, cols: 2, color: '#eeece6', trimColor: '#d8d4cb',
    }));
  }

  if (hasMesh('IKEA STORKLINTA 3-Drawer Dark')) {
    items.push(makeStorklintaChest('IKEA STORKLINTA 3-Drawer Dark', {
      widthIn: 27.5, depthIn: 18.875, heightIn: 29.5, rows: 3, cols: 1, color: '#3b2b22', trimColor: '#291d16',
    }));
  }

  if (hasMesh('IKEA STORKLINTA 4-Drawer White')) {
    items.push(makeStorklintaChest('IKEA STORKLINTA 4-Drawer White', {
      widthIn: 27.5, depthIn: 18.875, heightIn: 38.625, rows: 4, cols: 1, color: '#eeece6', trimColor: '#d8d4cb',
    }));
  }

  if (hasMesh('IKEA IVAR 2-Door Cabinet')) {
    const ivar = interactiveGroup('IKEA IVAR 2-Door Cabinet');
    const pine = material('#d7b889', .68);
    const pinePanel = material('#cca875', .72);
    const pineTrim = material('#b38b59', .76);
    const pullMat = material('#8a6c45', .42, .25);
    const iw = unit(31.5), id = unit(11.75), ih = unit(32.625), plinth = unit(1.4);
    box(ivar, iw - .016, plinth, id - .018, 0, plinth / 2, -.004, pineTrim);
    box(ivar, iw - .004, ih - plinth - .020, id - .020, 0, (ih + plinth - .020) / 2, -.006, pine);
    box(ivar, iw, .020, id, 0, ih - .010, 0, pine);
    const doorW = (iw - .016) / 2, doorH = ih - plinth - .030, doorY = plinth + doorH / 2 + .004, doorZ = id / 2 - .009;
    for (let i = 0; i < 2; i++) {
      const dx = i === 0 ? -(doorW / 2 + .003) : (doorW / 2 + .003);
      rounded(ivar, doorW, doorH, .016, dx, doorY, doorZ, pine, .002);
      box(ivar, doorW - .052, doorH - .072, .006, dx, doorY, doorZ + .006, pinePanel);
      box(ivar, .012, .052, .008, dx + (i === 0 ? doorW / 2 - .024 : -(doorW / 2 - .024)), doorY + doorH * .12, id / 2 - .004, pullMat);
    }
    items.push(enableShadows(ivar, true, true));
  }

  if (option.key === 'bedroom-wardrobe' || option.key === 'bedroom-wardrobe-upright' || hasMesh('IKEA BRIMNES 2-Door Wardrobe')) {
    const ward = interactiveGroup('IKEA BRIMNES 2-Door Wardrobe');
    const whiteMat = material('#eeece6', .56);
    const recessMat = material('#d8d4cb', .68);
    const metalPull = material('#9ea4aa', .32, .65);
    const wd = unit(19.625), ww = unit(30.75), wh = unit(74.75), legH = unit(2.8);
    const wuC = unit(108.0 + 19.625 / 2), wvC = unit(0.5 + 30.75 / 2);
    // Plinth & main tall cabinet body (doors face -x into bedroom center)
    box(ward, wd - .02, legH, ww - .02, wuC, legH / 2, wvC, recessMat);
    box(ward, wd - .016, wh - legH, ww, wuC + .008, legH + (wh - legH) / 2, wvC, whiteMat);
    const doorH = wh - legH - .018;
    const doorW = (ww - .018) / 2;
    for (let i = 0; i < 2; i++) {
      const dz = wvC + (i === 0 ? -doorW / 2 - .003 : doorW / 2 + .003);
      rounded(ward, .018, doorH, doorW, wuC - wd / 2 + .009, legH + doorH / 2 + .006, dz, whiteMat, .002);
      const pullZ = wvC + (i === 0 ? -.034 : .034);
      box(ward, .012, .16, .012, wuC - wd / 2 - .008, unit(38.0), pullZ, metalPull);
    }
    items.push(enableShadows(ward, true, true));
  }

  if (option.key === 'bedroom-mackapaer-oak' || hasMesh('IKEA MACKAPÄR Coat & Hanger Rack')) {
    const rack = interactiveGroup('IKEA MACKAPÄR Coat & Hanger Rack');
    const whiteSteel = material('#eeece6', .46, .22);
    const meshDark = material('#dcd7cd', .64, .12);
    const chromeBar = material('#adb3b8', .25, .75);
    const wd = unit(12.625), ww = unit(30.75), wh = unit(78.75);
    const tube = unit(0.95);
    // Open powder-coated steel side uprights & crossbars centered at (0, y, 0), facing -x
    for (const sz of [-1, 1]) {
      const zPost = sz * (ww / 2 - tube / 2);
      for (const sx of [-1, 1]) {
        const xPost = sx * (wd / 2 - tube / 2);
        box(rack, tube, wh, tube, xPost, wh / 2, zPost, whiteSteel);
      }
      for (const barY of [unit(4.0), unit(13.5), unit(52.0), unit(65.5), wh - tube / 2]) {
        box(rack, wd - tube, tube, tube, 0, barY, zPost, whiteSteel);
      }
    }
    // Lower shoe shelves, top shelf, rear hook rail & hanging garment bar
    for (const shelfY of [unit(4.0), unit(13.5), wh - tube / 2]) {
      box(rack, wd - tube * 1.4, unit(0.75), ww - tube * 2, 0, shelfY, 0, meshDark);
    }
    box(rack, unit(0.6), unit(1.2), ww - tube * 2, wd / 2 - tube / 2, unit(52.0), 0, whiteSteel);
    for (let h = -2; h <= 2; h++) {
      box(rack, unit(1.4), unit(0.7), unit(0.55), wd / 2 - tube * 1.4, unit(51.6), h * unit(5.6), chromeBar);
    }
    between(rack, [-unit(0.8), unit(65.5), -(ww / 2 - tube)], [-unit(0.8), unit(65.5), ww / 2 - tube], unit(0.45), chromeBar);
    items.push(enableShadows(rack, true, true));
  }

  if (option.key === 'bedroom-kleppstad-storklinta' || hasMesh('IKEA STORKLINTA 3-Drawer White')) {
    const chest = interactiveGroup('IKEA STORKLINTA 3-Drawer White');
    const whiteMat = material('#eeece6', .56);
    const recessMat = material('#d8d4cb', .68);
    const cw = unit(27.5), cd = unit(18.875), ch = unit(29.5), plinth = unit(1.8);
    const face = cd / 2;
    box(chest, cw - .02, plinth, cd - .02, 0, plinth / 2, 0, recessMat);
    box(chest, cw - .004, ch - plinth - .02, cd - .012, 0, (ch + plinth - .02) / 2, 0, whiteMat);
    box(chest, cw, .022, cd, 0, ch - .011, 0, whiteMat);
    const rowH = (ch - plinth - .036) / 3;
    for (let row = 0; row < 3; row++) {
      const y = plinth + (row + .5) * rowH + .006;
      rounded(chest, cw - .03, rowH - .012, .016, 0, y, face - .008, whiteMat, .003);
      box(chest, .11, .012, .008, 0, y + rowH * .28, face + .002, recessMat);
    }
    items.push(enableShadows(chest, true, true));
  }

  if (option.key === 'bedroom-kleppstad-storklinta' || hasMesh('IKEA KLEPPSTAD 2-Door Wardrobe')) {
    const whiteMat = material('#eeece6', .56);
    const recessMat = material('#d8d4cb', .68);
    const klep = interactiveGroup('IKEA KLEPPSTAD 2-Door Wardrobe');
    const knobMat = material('#4a4e54', .42, .45);
    const kd = unit(21.625), kw = unit(31.25), kh = unit(69.25), kBase = unit(2.6);
    box(klep, kd - .02, kBase, kw - .02, 0, kBase / 2, 0, recessMat);
    box(klep, kd - .016, kh - kBase, kw, .008, kBase + (kh - kBase) / 2, 0, whiteMat);
    const kDoorH = kh - kBase - .018;
    const kDoorW = (kw - .016) / 2;
    for (let i = 0; i < 2; i++) {
      const dz = i === 0 ? -kDoorW / 2 - .003 : kDoorW / 2 + .003;
      rounded(klep, .018, kDoorH, kDoorW, -kd / 2 + .009, kBase + kDoorH / 2 + .006, dz, whiteMat, .002);
      box(klep, .016, .022, .022, -kd / 2 - .006, unit(36.0), i === 0 ? -.038 : .038, knobMat);
    }
    items.push(enableShadows(klep, true, true));
  }

  return items;
}

export function windowBedroom(root, option) {
  const [u, v] = option.turn.path.at(-1);
  const center = ([x,z,w,d]) => [x+w/2, z+d/2];
  const moves = [
    ['Bed', [95.2,79], [u,v], 90],
    ['Desk & monitors', [35.55,13], center(option.turn.desk), -90],
    ['Gaming PC tower', [5.4,12.8], center(option.turn.pc), -90],
    ['Existing oak dresser', [81.1,9.55], center(option.turn.oak), 90],
  ];
  for (const [name, source, target, degrees] of moves) {
    const item = root.getObjectByName(name);
    if (!item) continue;
    const axis = new THREE.Vector3(0,1,0);
    const yaw = THREE.MathUtils.degToRad(degrees);
    item.position.sub(new THREE.Vector3(unit(source[0]),0,unit(source[1]))).applyAxisAngle(axis,yaw);
    item.position.add(new THREE.Vector3(unit(target[0]),0,unit(target[1])));
    item.rotation.y = yaw;
    item.userData.home.copy(item.position);
    item.userData.yaw = yaw;
  }
  const drawer = root.getObjectByName(BEDSIDE_DRAWER.name);
  if (drawer) fitBedsideDrawer(drawer, BEDROOM_LAYOUT_OVERRIDES[option.key][BEDSIDE_DRAWER.name]);
  const hamper = root.getObjectByName('Laundry hamper');
  if (hamper && option.turn.hamper) fitGroupToBounds(hamper, option.turn.hamper, 0);
  const chair = root.getObjectByName('Desk chair');
  if (chair && option.turn.chair) fitGroupToBounds(chair, option.turn.chair, -Math.PI / 2);
}

function chairFabric(color, ribbed = false) {
  const size = 32;
  const pattern = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const rib = Math.cos(x * 2 * Math.PI / size);
      const weave = Math.sin(x * .91 + y * .61) * Math.cos(y * 1.17 - x * .34);
      pattern[y * size + x] = Math.round(128 + (ribbed ? 70 * rib + 8 * weave : 36 * weave));
    }
  }
  const bump = new THREE.DataTexture(pattern, size, size, THREE.RedFormat);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(ribbed ? 52 : 42, ribbed ? 14 : 42);
  bump.magFilter = THREE.LinearFilter;
  bump.minFilter = THREE.LinearMipmapLinearFilter;
  bump.generateMipmaps = true;
  bump.needsUpdate = true;
  const upholstery = material(color, .94);
  upholstery.bumpMap = bump;
  upholstery.bumpScale = ribbed ? .0019 : .0011;
  return upholstery;
}

export function livingObjects(key) {
  if (DINING_CHAIRS[key]) return [roundTableSeating(key)];
  if (key === 'living-dining-kyrre') return [roundTableStools()];
  if (key === 'living-dining-nilsove') return [roundTableNilsove()];
  if (key === 'living-bistro-lounge') return [roundTableSeating('living-dining-odger')];
  if (key === 'living-open-host') {
    return [
      roundTableStools(),
      makeGladomTable('GLADOM center tray table', .72, -2.18),
      makeGladomTable('GLADOM side tray table', -.72, -1.15),
      makeAlsedaPouf(.02, -2.28),
    ];
  }
  if (key === 'living-reading-corner') {
    return [
      roundTableSeating('living-dining-lisabo'),
      makeLautersLamp(.15, -.18),
      makeGladomTable('GLADOM side tray table', -.72, -1.15),
    ];
  }

  if (key === 'living-media-boxes') {
    const boxes = interactiveGroup('TV cubby boxes');
    const tx = living.tv.x, ty = living.tvShelf.y;
    const { floorZ } = living;
    const { longIn, outerIn, dividerIn } = CUBE_SHELF;
    const cell = (longIn - 2 * outerIn - 3 * dividerIn) / 4;
    for (const col of [0, 1]) {
      const x = tx + unit(-longIn / 2 + outerIn + (col + .5) * cell + col * dividerIn);
      const bin = liddedCubeBox();
      bin.name = `Lidded cubby box ${col + 1}`;
      bin.scale.setScalar(.98);
      bin.rotation.y = Math.PI / 2;
      bin.position.set(...scanPlace(x, ty + unit(.4), floorZ + unit(outerIn)));
      boxes.add(bin);
    }
    return [enableShadows(boxes)];
  }

  return [];
}

export function modeledLiving() {
  const root = new THREE.Group();
  const westWall = new THREE.Group();
  const eastWall = new THREE.Group();
  const tvWall = new THREE.Group();
  const northWall = new THREE.Group();
  root.add(westWall, eastWall, tvWall, northWall);
  const part = commonPart;
  const plaster = material('#e4ded0', .86);
  const trim = material('#f2ede2', .58);
  const darkWood = material('#5d473a', .68);
  const { floor, floorZ, northDoors, closet: hallCloset } = living;
  const { west, north, east, south, jogY, hallEast } = floor;

  const floorGroup = new THREE.Group();
  floorGroup.name = '__floor__';
  root.add(floorGroup);
  const floorTex = oakFloorTexture();
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: .52, metalness: .04, side: THREE.DoubleSide });
  for (const [left, right, near, far] of [[west, east, south, jogY], [west, hallEast, jogY, north]]) {
    const sub = part(floorGroup, far - near, .05, right - left, [(left + right) / 2, (near + far) / 2, floorZ - .025], darkWood);
    sub.userData.nonObstacle = true;
    const plank = part(floorGroup, far - near - .002, .006, right - left - .002, [(left + right) / 2, (near + far) / 2, floorZ - .001], floorMat);
    plank.userData.nonObstacle = true;
    plank.userData.surface = 'floor';
  }

  const wallHeight = 2.38;
  const wallZ = floorZ + wallHeight / 2;
  part(westWall, north - south, wallHeight, .08, [west - .04, (south + north) / 2, wallZ], plaster);
  part(westWall, north - south, .10, .058, [west + .029, (south + north) / 2, floorZ + .05], trim);
  part(eastWall, jogY - south, wallHeight, .075, [east + .037, (jogY + south) / 2, wallZ], plaster);
  part(eastWall, .075, wallHeight, east - hallEast, [(east + hallEast) / 2, jogY + .036, wallZ], plaster);
  for (const [a, b] of [[jogY, .09], [.72, north]]) {
    part(eastWall, b - a, wallHeight, .073, [hallEast + .04, (a + b) / 2, wallZ], plaster);
    part(eastWall, b - a, .10, .036, [hallEast - .004, (a + b) / 2, floorZ + .05], trim);
  }
  part(eastWall, .087, .265, .086, [hallEast, .405, floorZ + 2.24], trim);
  part(eastWall, .69, .34, .06, [hallEast + .018, .405, floorZ + 2.21], plaster);
  for (const y of [.09, .72]) part(eastWall, .048, 2.04, .055, [hallEast - .002, y, floorZ + 1.02], trim);
  part(eastWall, .68, .055, .055, [hallEast - .002, .405, floorZ + 2.04], trim);
  part(root, .58, .008, .12, [hallEast + .06, .405, floorZ + .004], material('#6b859a', .45));

  // Hallway bifold coat closet along eastWall (between bathroom doorway and north wall)
  const cMid = (hallCloset.y1 + hallCloset.y2) / 2;
  const cSpan = hallCloset.y2 - hallCloset.y1;
  part(eastWall, cSpan + .08, 2.06, .045, [hallEast - .006, cMid, floorZ + 1.03], trim);
  for (let p = 0; p < 2; p++) {
    const py = hallCloset.y1 + (p + .5) * (cSpan / 2);
    part(eastWall, cSpan / 2 - .015, 1.98, .032, [hallEast - .018, py, floorZ + .995], material('#ebe6dc', .55), .004);
    part(eastWall, cSpan / 2 - .10, .82, .010, [hallEast - .033, py, floorZ + 1.44], trim, .003);
    part(eastWall, cSpan / 2 - .10, .74, .010, [hallEast - .033, py, floorZ + .54], trim, .003);
  }

  // North wall behind the round table with both bedroom doorways and framed print
  const [[d1a, d1b], [d2a, d2b]] = northDoors;
  for (const [xa, xb] of [[west, d1a], [d1b, d2a], [d2b, hallEast]]) {
    part(northWall, .075, wallHeight, xb - xa, [(xa + xb) / 2, north + .038, wallZ], plaster);
    part(northWall, .045, .10, xb - xa, [(xa + xb) / 2, north - .012, floorZ + .05], trim);
  }
  for (const [da, db] of northDoors) {
    part(northWall, .075, wallHeight - 2.04, db - da, [(da + db) / 2, north + .038, floorZ + 2.04 + (wallHeight - 2.04) / 2], plaster);
    for (const dx of [da, db]) part(northWall, .052, 2.05, .052, [dx, north - .006, floorZ + 1.025], trim);
    part(northWall, .052, .055, db - da + .09, [(da + db) / 2, north - .006, floorZ + 2.04], trim);
  }
  part(northWall, .022, .42, .42, [-.35, north - .012, floorZ + 1.48], trim, .004);
  part(northWall, .008, .34, .34, [-.35, north - .022, floorZ + 1.48], material('#f2eee6', .8));
  part(northWall, .006, .19, .17, [-.35, north - .026, floorZ + 1.50], material('#2a231c', .7));

  const windowGlass = material('#778e8f', .24, .08);
  const shade = material('#d8d5c8', .85);
  const blind = material('#bebcaf', .82);
  for (const [lo, hi] of living.windows) {
    const mid = (lo + hi) / 2;
    const span = hi - lo;
    part(westWall, span + .055, 1.67, .045, [west + .019, mid, .235], trim);
    part(westWall, span - .048, 1.54, .029, [west + .045, mid, .23], windowGlass);
    const shut = lo === -.49;
    const shadeHeight = shut ? 1.51 : .84;
    part(westWall, span - .058, shadeHeight, .018, [west + .064, mid, .995 - shadeHeight / 2], shade);
    for (let i = 0; i < Math.floor(shadeHeight / .046); i++) part(westWall, span - .058, .008, .009, [west + .076, mid, .98 - i * .046], blind);
    part(westWall, span + .09, .039, .12, [west + .042, mid, -.59], trim);
    if (!shut) part(westWall, span - .045, .042, .037, [west + .061, mid, .132], trim);
  }

  // Solid south TV wall with exterior door and kitchen opening trim on the east side
  part(tvWall, .075, wallHeight, 3.44, [-.20, south - .038, wallZ], plaster);
  part(tvWall, .045, .10, 3.44, [-.20, south + .012, floorZ + .05], trim);
  part(root, .092, wallHeight, .055, [1.52, south - .032, wallZ], trim);
  part(tvWall, .045, 2.06, .96, [-1.42, south + .023, floorZ + 1.03], trim);
  part(tvWall, .056, 1.99, .87, [-1.42, south + .039, floorZ + .995], material('#795b40', .58), .006);
  const brass = material('#b49260', .28, .65);
  part(tvWall, .042, .082, .43, [-.68, south + .035, floorZ + 1.56], material('#916b4c', .66), .008);
  for (const x of [-.85, -.68, -.51]) {
    part(tvWall, .039, .034, .018, [x, south + .068, floorZ + 1.55], brass, .004);
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.022, 12, 8), brass);
  knob.position.set(...scanPlace(-1.065, south + .09, floorZ + .92));
  tvWall.add(knob);
  const radiator = material('#e7e2d9', .65);
  const vent = material('#7c7770', .8);
  part(westWall, 1.84, .19, .09, [west + .06, .34, floorZ + .10], radiator);
  for (const y of [-.37, -.12, .13, .38, .63, .88, 1.13]) {
    part(westWall, .20, .018, .009, [west + .107, y, floorZ + .125], vent);
  }
  const entryGuide = new THREE.Group();
  const arc = [];
  for (let i = 0; i <= 32; i++) {
    const angle = i * Math.PI / 64;
    arc.push(new THREE.Vector3(...scanPlace(livingEntry.swingWest + Math.cos(angle) * livingEntry.swingDepth,
      south + Math.sin(angle) * livingEntry.swingDepth, floorZ + .009)));
  }
  const guide = new THREE.Line(new THREE.BufferGeometry().setFromPoints(arc),
    new THREE.LineDashedMaterial({ color: '#713c1f', dashSize: .042, gapSize: .023 }));
  guide.computeLineDistances();
  entryGuide.add(guide);
  entryGuide.visible = false;
  root.add(entryGuide);
  enableShadows(root, true, true);
  return { root, westWall, eastWall, tvWall, northWall, entryGuide };
}

function roundLivingPart(parent, topRadius, bottomRadius, height, raw, finish) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(.98 * topRadius, .98 * bottomRadius, .98 * height, 36), finish);
  mesh.position.set(...scanPlace(...raw));
  parent.add(mesh);
  return mesh;
}

export function livingFurnishings(key) {
  const root = new THREE.Group();
  const { floor: { west }, floorZ, sofa, coffee, tv, tvShelf, round } = living;
  const isSetup = ['living-bistro-lounge', 'living-open-host', 'living-reading-corner'].includes(key);
  const refreshed = isSetup || livingRefreshOptions.some((option) => option.key === key);
  const evening = key === 'living-evening-glow' || key === 'living-bistro-lounge' || key === 'living-open-host';
  const openCenter = key === 'living-open-center' || isSetup;
  const entryTrial = key.startsWith('living-entry-') ? key : null;
  const warmDecor = key === 'living-warm-reset' || key === 'living-bistro-lounge' || key === 'living-reading-corner';
  const reorganizedCords = key === 'living-clear-cords';
  const omitCoffee = key === 'living-open-host';
  const tidyMedia = warmDecor || entryTrial;
  const screen = interactiveGroup('Living room TV');
  const rug = interactiveGroup('Living room rug');
  const table = interactiveGroup('Coffee table');
  const dining = interactiveGroup('Round hall table');
  const lamp = interactiveGroup('Existing table lamp');
  const bar = interactiveGroup('Window bar table');
  const pine = material('#976b45', .68);
  const part = commonPart;
  const tvStand = interactiveGroup(LIVING_TV_SHELF_NAME);
  root.add(tvStand, screen, rug, dining, lamp, bar);
  if (!omitCoffee) root.add(table);
  const shelfFinish = cubeShelfFinish();
  const addShelfBoard = (w, h, d, x, y, z) => part(tvStand, unit(d), unit(h), unit(w),
    [tv.x + unit(x), tvShelf.y + unit(z), floorZ + unit(y)], shelfFinish);
  addCubeShelfFrame(addShelfBoard, CUBE_SHELF.longIn, CUBE_SHELF.shortIn, 4, 2);
  const shelfTop = floorZ + tvShelf.height;
  const screenZ = shelfTop + .07 + tv.height / 2;
  part(screen, .055, tv.height, tv.width, [tv.x, tv.y, screenZ], material('#1f2220', .32, .12), .013);
  part(screen, .008, tv.height - .038, tv.width - .038, [tv.x, tv.y + .03, screenZ], material('#192226', .22, .25));
  const feetFinish = material('#2c2f2d', .45);
  for (const x of [tv.x - .37, tv.x + .37]) {
    part(screen, .21, .036, .066, [x, tv.y - .012, shelfTop + .018], feetFinish, .005);
    part(screen, .035, .05, .048, [x, tv.y, shelfTop + .05], feetFinish, .004);
  }

  const rugMat = new THREE.MeshStandardMaterial({
    color: '#e4d4bb', map: typeof document === 'undefined' ? null : wovenRugTexture(), roughness: .94,
  });
  const rugMesh = part(rug, 1.77, .006, 3.05, [.78, -2.42, floorZ + .006], rugMat);
  rugMesh.userData.surface = 'rug';
  const green = chairFabric('#273d30', true);
  const upholstery = chairFabric('#354737', true);
  const pillow = material('#bfb394', .89);
  const mainWidth = sofa.east - sofa.west;
  const sofaFront = sofa.seatFront;
  const sofaZ = floorZ + .183;
  const sofaGrp = new THREE.Group();
  sofaGrp.name = 'Sectional sofa';
  sofaGrp.userData.surface = 'textile';
  root.add(sofaGrp);
  // Main sofa body + seamless single long chaise base extending to sofa.south (open foot, no extra armchair)
  part(sofaGrp, sofa.north - sofaFront, .30, mainWidth, [(sofa.east + sofa.west) / 2, (sofa.north + sofaFront) / 2, sofaZ], green, .052);
  part(sofaGrp, sofaFront - sofa.south, .30, sofa.east - sofa.inside, [(sofa.east + sofa.inside) / 2, (sofaFront + sofa.south) / 2, sofaZ], green, .052);
  part(sofaGrp, .23, .55, mainWidth, [(sofa.east + sofa.west) / 2, sofa.north - .108, floorZ + .60], green, .055);
  for (const [x, w] of [[.10, .82], [.96, .84]]) {
    part(sofaGrp, .76, .142, w, [x, -1.19, floorZ + .40], upholstery, .04);
    part(sofaGrp, .165, .391, w, [x, -.745, floorZ + .69], upholstery, .047);
  }
  part(sofaGrp, .165, .391, .96, [1.95, -.745, floorZ + .69], upholstery, .047);
  // Single continuous long chaise cushion running from the back cushion all the way to the front foot
  const chaiseLen = sofa.north - .24 - sofa.south;
  part(sofaGrp, chaiseLen, .148, .94, [2.01, (sofa.north - .24 + sofa.south) / 2, floorZ + .402], upholstery, .045);
  // West armrest + upper-east armrest (only beside main seat depth, leaving chaise lounge open)
  part(sofaGrp, .95, .31, .169, [sofa.west + .083, -1.07, floorZ + .417], green, .043);
  part(sofaGrp, .95, .31, .169, [sofa.east - .083, -1.07, floorZ + .417], green, .043);
  for (const [x, y] of [[.04, -.85], [2.22, -.85]]) {
    const cushion = part(sofaGrp, .185, .387, .388, [x, y, floorZ + .62], pillow, .050);
    cushion.rotation.y = x < 1 ? .14 : -.18;
    cushion.rotation.z = -.24;
  }

  const coffeePosition = openCenter ? shiftedCoffee : coffee;
  const { x: coffeeX, y: coffeeY } = coffeePosition;
  if (!omitCoffee) {
    part(table, coffee.depth, .04, coffee.width, [coffeeX, coffeeY, -.862], material('#a97647', .62), .014);
    part(table, .58, .027, 1.10, [coffeeX, coffeeY, floorZ + .106], pine, .006);
    for (const x of [coffeeX - .53, coffeeX + .53]) for (const y of [coffeeY - .27, coffeeY + .27]) {
      part(table, .044, .34, .044, [x, y, floorZ + .172], pine);
    }
  }

  // White round Eames DSW dining table with splayed beech legs, black Eiffel struts, and small lamp
  const whiteTop = material('#f2efe8', .42);
  const beech = material('#c89a68', .62);
  const steel = material('#222528', .48, .35);
  const roundTop = new THREE.Mesh(new THREE.CylinderGeometry(round.diameter * .49, round.diameter * .48, .026, 72), whiteTop);
  roundTop.position.set(...scanPlace(round.x, round.y, floorZ + round.height));
  dining.add(roundTop);
  const roundUnder = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .016, 36), steel);
  roundUnder.position.set(...scanPlace(round.x, round.y, floorZ + round.height - .018));
  dining.add(roundUnder);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const topPt = scanPlace(round.x + sx * .11, round.y + sy * .11, floorZ + round.height - .02);
    const botPt = scanPlace(round.x + sx * .24, round.y + sy * .24, floorZ + .012);
    between(dining, topPt, botPt, .016, beech);
    const midPt = scanPlace(round.x + sx * .185, round.y + sy * .185, floorZ + .34);
    const oppPt = scanPlace(round.x - sx * .185, round.y + sy * .185, floorZ + .34);
    between(dining, midPt, oppPt, .0045, steel);
    const sidePt = scanPlace(round.x + sx * .185, round.y - sy * .185, floorZ + .34);
    between(dining, midPt, sidePt, .0045, steel);
  }
  const lampX = round.x - .20;
  const lampY = round.y + .13;
  const lampBottom = floorZ + round.height + .013;
  const shadeFinish = new THREE.MeshStandardMaterial({
    color: '#fff1da', emissive: '#ffbf78', emissiveIntensity: refreshed ? .27 : .04, roughness: .86,
  });
  roundLivingPart(lamp, .065, .072, .014, [lampX, lampY, lampBottom + .007], steel);
  between(lamp, scanPlace(lampX, lampY, lampBottom), scanPlace(lampX, lampY, lampBottom + .26), .008, steel);
  roundLivingPart(lamp, .088, .096, .165, [lampX, lampY, lampBottom + .288], shadeFinish);
  if (evening) {
    const accentLamp = interactiveGroup('FADO globe lamp');
    const x = west + .37, y = .61, base = floorZ + .907;
    roundLivingPart(accentLamp, .089, .098, .024, [x, y, base + .012], whiteTop);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(.98 * unit(5), 32, 24), shadeFinish);
    globe.scale.y = .84;
    globe.position.set(...scanPlace(x, y, base + unit(4.8)));
    accentLamp.add(globe);
    root.add(accentLamp);
  }

  // Window-wall black metal counter-height bar table with 2 tucked stools (Image 5 & common-west-wall)
  const barMat = material('#222529', .48, .28);
  const barSeat = material('#35383e', .72);
  part(bar, 1.04, .034, .48, [west + .36, .32, floorZ + .89], barMat, .008);
  for (const y of [-.14, .78]) {
    for (const x of [west + .16, west + .55]) part(bar, .032, .87, .032, [x, y, floorZ + .44], steel);
    part(bar, .026, .026, .39, [west + .355, y, floorZ + .16], steel);
  }
  part(bar, .92, .026, .026, [west + .355, .32, floorZ + .16], steel);
  for (const [i, sy] of [.06, .58].entries()) {
    const stool = interactiveGroup(`Bar stool ${i + 1}`);
    root.add(stool);
    part(stool, .32, .042, .32, [west + .36, sy, floorZ + .61], barSeat, .012);
    for (const dx of [-.12, .12]) for (const dy of [-.12, .12]) {
      part(stool, .020, .59, .020, [west + .36 + dx, sy + dy, floorZ + .30], steel);
    }
    if (openCenter) stool.position.z -= .069;
    part(stool, .24, .016, .016, [west + .36 + .12, sy, floorZ + .20], steel);
  }
  root.add(...livingPhotoFurniture(tidyMedia, entryTrial, reorganizedCords));
  if (key.endsWith('-rail')) {
    root.remove(dining, lamp);
    root.add(suitRail());
  }
  if (warmDecor) root.add(...livingRefreshDecor());
  for (const child of root.children) {
    if (child === rug) child.userData.walkThrough = true;
    enableShadows(child, child !== rug);
  }
  return root.children.slice();
}

function livingPhotoFurniture(tidied, entryTrial, reorganizedCords) {
  const { floor: { west, south }, floorZ: z } = living;
  const charcoal = material('#292c2b', .66);
  const softBlack = material('#2e3732', .93);
  const ivory = material('#ede9de', .53);
  const metal = material('#777d7a', .39, .41);
  const part = commonPart;

  const mat = interactiveGroup('Entry mat');
  mat.userData.walkThrough = true;
  part(mat, .46, .009, .66, [-1.45, south + .32, z + .005], material('#aa9b7d', .94), .002);

  const ac = interactiveGroup('Portable window AC');
  part(ac, .34, .64, .405, [west + .24, -1.96, z + .34], ivory, .024);
  part(ac, .34, .068, .014, [west + .445, -1.96, z + .60], metal, .003);
  for (const offset of [-.016, 0, .016]) part(ac, .305, .004, .011,
    [west + .453, -1.96, z + .60 + offset], charcoal, .001);

  const shoeRack = interactiveGroup('Window shoe rack');
  const shoeY = -1.13;
  for (const dy of [-.414, .414]) for (const dx of [.126, .395]) {
    part(shoeRack, .019, .67, .019, [west + dx, shoeY + dy, z + .335], charcoal);
  }
  const shoeFinishes = [ivory, charcoal, material('#a99678'), material('#536064')];
  for (const [row, level] of [.11, .28, .45, .62].entries()) {
    part(shoeRack, .85, .018, .31, [west + .26, shoeY, z + level], charcoal);
    const pairs = tidied ? (row < 2 ? 1 : 0) : 2;
    for (let pair = 0; pair < pairs; pair++) for (const side of [-1, 1]) {
      const center = shoeY - .17 + .34 * pair + .05 * side;
      const finish = shoeFinishes[(row + pair) % shoeFinishes.length];
      part(shoeRack, .093, .019, .225, [west + .273, center, z + level + .019], ivory, .005);
      part(shoeRack, .087, .049, .204, [west + .27, center, z + level + .046], finish, .015);
    }
  }

  const coatRack = interactiveGroup('Coats');
  coatRack.userData.walkThrough = true;
  for (const [i, x] of (tidied ? [-.77] : [-.83, -.67, -.52]).entries()) {
    const color = [softBlack, material('#58644c'), material('#394b56')][i];
    part(coatRack, .12, .57, .225, [x, south + .124 + i * .024, z + 1.23 + i * .048], color, .028);
    part(coatRack, .133, .20, .15, [x, south + .112 + i * .024, z + 1.51 + i * .048], color, .026);
  }

  const vacuum = interactiveGroup('Stick vacuum');
  const vacuumY = south + .23;
  const vacuumX = livingEntry.dockX;
  part(vacuum, .165, .055, .22, [vacuumX, vacuumY, z + .03], charcoal, .012);
  between(vacuum, scanPlace(vacuumX, vacuumY, z + .04), scanPlace(vacuumX, vacuumY - .11, z + .88), .017, metal);
  part(vacuum, .095, .22, .12, [vacuumX, vacuumY - .11, z + .96], charcoal, .021);

  const network = interactiveGroup('Wi-Fi router');
  const routerInShelf = entryTrial || reorganizedCords;
  const routerX = routerInShelf ? living.tv.x - .54 : -.61;
  const routerY = routerInShelf ? living.tvShelf.y + .045 : south + .215;
  const routerZ = routerInShelf ? z + .505 : z + .065;
  part(network, .138, .044, .218, [routerX, routerY, routerZ], charcoal, .01);
  for (const x of [routerX - .082, routerX + .082]) {
    between(network, scanPlace(x, routerY - .047, routerZ + .008), scanPlace(x, routerY - .047, routerZ + .078), .007, softBlack);
  }
  part(network, .006, .006, .046, [routerX, routerY + .07, routerZ + .004], material('#508374'));

  const dock = interactiveGroup('Vacuum charger and dock');
  const dockY = south + .059;
  part(dock, .05, .13, .102, [vacuumX, dockY, z + .81], charcoal, .009);
  part(dock, .041, .073, .073, [vacuumX - .115, south + .056, z + .22], charcoal, .004);

  const cables = interactiveGroup('Power and data cords');
  cables.userData.walkThrough = true;
  const routes = [
    [[vacuumX, dockY, z + .76], [vacuumX, dockY - .015, z + .21], [vacuumX - .115, dockY, z + .21]],
    ...(tidied || routerInShelf ? [
      [[routerX, routerY - .08, routerZ], [routerX, south + .026, routerZ], [routerX, south + .026, z + .05],
        [vacuumX - .115, south + .026, z + .05], [vacuumX - .115, south + .031, z + .20]],
    ] : [
      [[routerX, routerY - .075, routerZ], [-.60, south + .58, z + .015], [-.38, south + .66, z + .013],
        [-.38, south + .37, z + .018], [-.53, south + .41, z + .025], [vacuumX - .115, south + .055, z + .20]],
    ]),
  ];
  for (const route of routes) {
    for (let i = 1; i < route.length; i++) between(cables, scanPlace(...route[i - 1]), scanPlace(...route[i]), .005, charcoal);
  }

  const console = interactiveGroup('Game console');
  const shelf = living.tvShelf;
  const colWidth = (CUBE_SHELF.longIn - 2 * CUBE_SHELF.outerIn - 3 * CUBE_SHELF.dividerIn) / 4;
  const consoleX = tidied
    ? living.tv.x + unit(CUBE_SHELF.longIn / 2 - CUBE_SHELF.outerIn - colWidth / 2)
    : -.52;
  const consoleY = tidied ? shelf.y + .022 : south + .48;
  if (tidied) {
    const shelfMidTop = z + unit((CUBE_SHELF.shortIn + CUBE_SHELF.dividerIn) / 2);
    part(console, .22, .052, .315, [consoleX, consoleY, shelfMidTop + .041], ivory, .012);
    part(console, .221, .024, .27, [consoleX, consoleY + .005, shelfMidTop + .041], charcoal, .005);
  } else {
    part(console, .245, .33, .093, [consoleX, consoleY, z + .186], ivory, .016);
    part(console, .227, .267, .099, [consoleX, consoleY, z + .182], charcoal, .012);
    part(console, .19, .025, .14, [consoleX, consoleY, z + .015], charcoal, .005);
  }

  const desk = interactiveGroup('Racing desk');
  const deskX = west + .40;
  const deskY = 1.79;
  part(desk, .83, .037, .45, [deskX, deskY, z + .735], material('#b69068'), .006);
  for (const dx of [-.184, .184]) for (const dy of [-.372, .372]) {
    part(desk, .026, .713, .026, [deskX + dx, deskY + dy, z + .357], ivory);
  }

  const monitor = interactiveGroup('Racing monitor');
  part(monitor, .18, .02, .19, [deskX - .088, deskY - .15, z + .768], charcoal, .004);
  part(monitor, .071, .16, .035, [deskX - .088, deskY - .15, z + .847], charcoal);
  part(monitor, .43, .246, .032, [deskX - .088, deskY - .15, z + 1.014], charcoal, .008);
  part(monitor, .393, .214, .005, [deskX - .067, deskY - .15, z + 1.014], material('#253136', .32));

  const wheel = interactiveGroup('Racing wheel and pedals');
  const controlsY = deskY - .15;
  part(wheel, .20, .085, .152, [deskX + .103, controlsY, z + .795], charcoal, .012);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.124, .014, 10, 32), charcoal);
  ring.rotation.set(-.16, 0, 0);
  ring.name = 'Steering wheel rim';
  ring.position.set(...scanPlace(deskX + .17, controlsY, z + .922));
  between(wheel, scanPlace(deskX + .11, controlsY, z + .811), scanPlace(deskX + .166, controlsY, z + .922), .024, metal);
  wheel.add(ring);
  part(wheel, .105, .064, .027, [deskX + .17, controlsY, z + .922], charcoal, .005);
  part(wheel, .238, .074, .237, [deskX + .03, controlsY, z + .042], charcoal, .008);

  const pieces = [mat, ac, entryTrial?.startsWith('living-entry-boxes') ? buildShoeBoxes() : entryTrial ? buildEntryRack() : shoeRack, coatRack, vacuum, dock, network, cables, console, desk, monitor, wheel];
  if (reorganizedCords) {
    const holder = interactiveGroup('Cable holder');
    const x = living.tv.x - .6615;
    const y = living.tvShelf.y - living.tvShelf.depth / 2 + .020;
    part(holder, .025, .021, .076, [x, y, z + .47], ivory, .005);
    pieces.push(holder);
  }
  return pieces;
}

// Center the loaded rack between the two door jambs in scan coordinates.
function suitRail() {
  const group = interactiveGroup('MULIG clothes rack');
  const { floorZ: z, floor: { north }, northDoors: doors } = living;
  const x = (doors[0][1] + doors[1][0]) / 2;
  const y = north - .366;
  const [width, depth, height] = [39, 18.125, 59.875].map(n => unit(n) / .98);
  const white = material('#edeae2', .49, .15);
  const rod = (a,b) => between(group, scanPlace(...a), scanPlace(...b), .012, white);
  const edge = width/2 - .0125;
  for (const dx of [-edge,edge]) {
    rod([x+dx,y,z+.02],[x+dx,y,z+height-.012]);
    rod([x+dx,y-depth/2,z+.0125],[x+dx,y+depth/2,z+.0125]);
  }
  rod([x-edge,y,z+height-.012],[x+edge,y,z+height-.012]);
  rod([x-edge,y,z+.07],[x+edge,y,z+.07]);
  const wood = material('#a3734b', .84);
  const palette = ['#273240','#484948','#705441','#d8d1c2','#9caab8','#faf4e3','#a4ad9b','#c0b7a0','#384351'];
  palette.forEach((color,i) => {
    const center = x + (i-4)*.094;
    const top = z + height - .12;
    const cloth = material(color,.96);
    const suit = i < 3 || i === 8;
    between(group,scanPlace(center,y,top),scanPlace(center,y,top+.115),.003,white);
    for (const sign of [-1,1]) {
      between(group,scanPlace(center,y,top),scanPlace(center,y+sign*.22,top-.09),.012,wood);
      commonPart(group,.086,.62,.055,[center,y+sign*(suit?.243:.215),top-.405],cloth,.023);
    }
    const length = suit ? .84 : .76;
    commonPart(group,.427,length,suit?.083:.053,[center,y,top-.07-length/2],cloth,.022);
  });
  return group;
}

function buildShoeBoxes() {
  const group = interactiveGroup('Drop-front shoe boxes');
  const { floorZ, floor: { south } } = living;
  const [w, d, h] = [11, 14.375, 7.25].map(n => unit(n) / .98);
  const shell = material('#282b2b', .72);
  const front = material('#555655', .36);
  for (const sign of [-1, 1]) {
    const x = entryRack.x + sign * w / 2;
    const y = south + d / 2 + .03;
    commonPart(group, d - .009, h, w, [x, y - .0045, floorZ + h / 2], shell, .007);
    commonPart(group, .008, h - .023, w - .022, [x, y + d/2 - .005, floorZ + h / 2], front, .004);
    commonPart(group, .006, .016, .066, [x, y + d/2 - .003, floorZ + h - .027], shell, .003);
  }
  return group;
}

function buildEntryRack() {
  const group = interactiveGroup('GREJIG entry shoe rack');
  const { south } = living.floor;
  const { floorZ } = living;
  const { x, widthIn, depthIn, heightIn } = entryRack;
  const [width, depth, height] = [widthIn, depthIn, heightIn].map((n) => unit(n) / .98);
  const y = south + depth / 2 + .03;
  const bar = .008;
  const steel = material('#646862', .62, .3);
  for (const dx of [-1, 1]) {
    const edgeX = x + dx * (width - bar) / 2;
    commonPart(group, depth, bar, bar, [edgeX, y, floorZ + height - bar / 2], steel);
    for (const dy of [-1, 1]) {
      commonPart(group, bar, height, bar, [edgeX, y + dy * (depth - bar) / 2, floorZ + height / 2], steel);
    }
  }
  for (let i = 0; i < 14; i++) {
    commonPart(group, bar, bar, width - bar, [x, y + (i / 13 - .5) * (depth - bar), floorZ + height - bar / 2], steel);
  }
  const sole = material('#e7d9bf', .8);
  const upper = material('#514e45', .9);
  for (const dx of [-.195, -.105, .105, .195]) {
    commonPart(group, .245, .015, .072, [x + dx, y, floorZ + height + .008], sole, .005);
    commonPart(group, .225, .057, .064, [x + dx, y, floorZ + height + .039], upper, .016);
  }
  return group;
}

function livingRefreshDecor() {
  const { floor: { east }, floorZ, tv, tvShelf } = living;
  const { longIn, outerIn, dividerIn } = CUBE_SHELF;
  const cell = (longIn - 2 * outerIn - 3 * dividerIn) / 4;
  const cloth = material('#4e4946', .98);
  const dark = material('#383533', .96);
  const part = commonPart;
  const bins = [1, 2].map((col) => {
    const group = interactiveGroup(`DRÖNA box ${col}`);
    const x = tv.x + unit(-longIn / 2 + outerIn + (col + .5) * cell + col * dividerIn);
    const depth = unit(15);
    const size = unit(13);
    const y = tvShelf.y;
    const z = floorZ + unit(outerIn) + .004;
    part(group, depth, .009, size, [x, y, z + .0045], dark);
    for (const side of [-1, 1]) {
      part(group, depth, size, .009, [x + side * (size - .009) / 2, y, z + size / 2], cloth, .003);
      part(group, .009, size, size - .018, [x, y + side * (depth - .009) / 2, z + size / 2], cloth, .003);
    }
    part(group, .004, .022, .115, [x, y + depth / 2 + .002, z + size - .054], dark, .002);
    return group;
  });

  const throwBlanket = interactiveGroup('HUMLEMOTT throw');
  throwBlanket.userData.walkThrough = true;
  const fabric = chairFabric('#a55035', true);
  const clothGeometry = new THREE.PlaneGeometry(.57, .59, 32, 28);
  clothGeometry.rotateX(-Math.PI / 2);
  const vertices = clothGeometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const z = vertices.getZ(i);
    vertices.setY(i, .012 * Math.sin(z * 44 + 2 * x) - 1.6 * Math.max(0, -x - .13));
  }
  clothGeometry.computeVertexNormals();
  const blanket = new THREE.Mesh(clothGeometry, fabric);
  blanket.position.set(...scanPlace(2.02, -2.29, floorZ + .494));
  throwBlanket.add(blanket);

  const frame = interactiveGroup('RÖDALM wall frame');
  frame.userData.walkThrough = true;
  const walnut = material('#5b3c2a', .71);
  const mount = material('#f0e9d6', .92);
  const [w, h, d] = [16.75, 20.75, 1.25].map(unit);
  const fy = -1.46;
  const fh = floorZ + 1.54;
  part(frame, w, h, d, [east - d / 2 - .003, fy, fh], walnut, .004);
  part(frame, w - .038, h - .038, .004, [east - d - .005, fy, fh], mount);
  part(frame, .295, .395, .003, [east - d - .009, fy, fh], material('#d6aa7d'));
  part(frame, .292, .13, .003, [east - d - .012, fy, fh - .129], material('#6d765e'));
  const sun = new THREE.Mesh(new THREE.CircleGeometry(.046, 32), material('#b76e49'));
  sun.rotation.y = Math.PI;
  sun.position.set(...scanPlace(east - d - .014, fy - .043, fh + .076));
  frame.add(sun);
  return [...bins, throwBlanket, frame];
}

function bentTube(parent, points, radius, finish) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', .24);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, points.length * 6, radius, 8), finish);
  parent.add(tube);
}

function timberPost(parent, start, end, width, finish) {
  const bottom = new THREE.Vector3(...start);
  const top = new THREE.Vector3(...end);
  const edge = top.clone().sub(bottom);
  const center = bottom.lerp(top, .5);
  const post = rounded(parent, width, edge.length(), width * .78, center.x, center.y, center.z, finish, .004);
  post.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), edge.normalize());
}

function chairPanel(parent, width, height, thickness, finish, {
  radius = .018, topWidth = 1, bottomWidth = 1, bend = 0, lip = 0, crest = 0, holes = [],
} = {}) {
  const shape = new THREE.Shape();
  const top = width * topWidth / 2, bottom = width * bottomWidth / 2, half = height / 2;
  shape.moveTo(-bottom + radius, -half);
  shape.lineTo(bottom - radius, -half);
  shape.quadraticCurveTo(bottom, -half, bottom, -half + radius);
  shape.lineTo(top, half - radius);
  shape.quadraticCurveTo(top, half, top - radius, half);
  shape.lineTo(-top + radius, half);
  shape.quadraticCurveTo(-top, half, -top, half - radius);
  shape.lineTo(-bottom, -half + radius);
  shape.quadraticCurveTo(-bottom, -half, -bottom + radius, -half);
  for (const hole of holes) {
    const path = new THREE.Path();
    if (hole.radius) path.absarc(hole.x, hole.y, hole.radius, 0, Math.PI * 2, true);
    else {
      const { x, y, w, h } = hole;
      path.moveTo(x - w / 2, y - h / 2);
      path.lineTo(x - w / 2, y + h / 2);
      path.lineTo(x + w / 2, y + h / 2);
      path.lineTo(x + w / 2, y - h / 2);
      path.closePath();
    }
    shape.holes.push(path);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 5 });
  const vertices = geometry.attributes.position;
  const normals = geometry.attributes.normal;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), y = vertices.getY(i);
    const across = (x / (width / 2)) ** 2;
    const up = y / height + .5;
    const waterfall = Math.max(0, (up - .78) / .22);
    vertices.setY(i, y + crest * (1 - across) * up);
    vertices.setZ(i, vertices.getZ(i) - thickness / 2 - bend * across - lip * waterfall ** 2);
    const normalZ = normals.getZ(i);
    if (Math.abs(normalZ) > .9) {
      const slopeX = 8 * bend * x / width ** 2;
      const slopeY = 2 * lip * waterfall / (.22 * height);
      const scale = Math.sign(normalZ) / Math.hypot(slopeX, slopeY, 1);
      normals.setXYZ(i, slopeX * scale, slopeY * scale, scale);
    }
  }
  const panel = new THREE.Mesh(geometry, finish);
  parent.add(panel);
  return panel;
}

function perforations(columns, rows, pitch, holeRadius) {
  const holes = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      holes.push({ x: (column - (columns - 1) / 2) * pitch, y: (row - (rows - 1) / 2) * pitch, radius: holeRadius });
    }
  }
  return holes;
}

function fitChairSize(chair, width, height, depth) {
  const bounds = new THREE.Box3().setFromObject(chair, true);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  center.y = bounds.min.y;
  for (const part of chair.children) part.position.sub(center);
  chair.scale.set(.98 * width / size.x, .98 * height / size.y, .98 * depth / size.z);
}

function diningChairModel(key, spec) {
  const chair = new THREE.Group();
  const [w, d, h, seat, sw, sd] = [spec.width, spec.depth, spec.height, spec.seat, spec.seatWidth, spec.seatDepth].map(unit);
  const legX = w / 2 - .014, front = -.47 * d, rear = .47 * d, backZ = .32 * d;
  const hingeY = seat + .11;
  const black = material('#242426', .52, .24);
  const graphite = material('#343537', .56);

  if (key === 'living-dining-gunde' || key === 'living-dining-vihals') {
    const green = key === 'living-dining-vihals';
    const radius = green ? .009 : .010;
    const frame = green ? material('#6b7458', .48, .21) : material('#afb4b5', .37, .67);
    const plastic = green ? material('#808970', .62) : graphite;
    bentTube(chair, [
      [-legX, h - .076, backZ], [-legX, .051, front + .027], [-legX + .028, radius, front],
      [legX - .028, radius, front], [legX, .051, front + .027], [legX, h - .076, backZ],
    ], radius, frame);
    const inner = legX - .022;
    bentTube(chair, [
      [-inner, seat - .026, -.27 * d], [-inner, .038, rear - .014], [-inner + .029, radius, rear],
      [inner - .029, radius, rear], [inner, .038, rear - .014], [inner, seat - .026, -.27 * d],
    ], radius, frame);
    const backHeight = green ? .132 : .133;
    const back = chairPanel(chair, w - .011, backHeight, .023, plastic, {
      radius: green ? .047 : .007, bend: green ? .023 : .005,
      holes: green ? [] : [{ x: 0, y: .023, w: .094, h: .023 }],
    });
    back.position.set(0, h - backHeight / 2, backZ);
    back.rotation.x = .13;
    const pan = chairPanel(chair, sw, sd, .020, plastic, {
      radius: green ? .067 : .026, topWidth: .98, bottomWidth: .94, bend: -.010, lip: .016,
    });
    pan.rotation.x = -Math.PI / 2;
    pan.position.set(0, seat - .018, -.036);
  } else if (key === 'living-seating' || key === 'living-dining-upholstered' || key === 'living-dining-hauga') {
    const ladder = key === 'living-dining-hauga';
    const padded = key === 'living-dining-upholstered';
    const wood = material(ladder || padded ? '#e8e3d5' : '#242323', .63);
    const fabric = padded ? chairFabric('#acadb0') : wood;
    for (const side of [-1, 1]) {
      const x = side * legX;
      if (ladder) {
        timberPost(chair, [x, 0, front], [x, seat - .021, front + .032], .025, wood);
        timberPost(chair, [x, 0, rear], [x, h - .006, backZ + .017], .028, wood);
        timberPost(chair, [x, .144, front], [x, .144, rear], .023, wood);
        box(chair, .022, .049, sd, x, seat - .037, -.018, wood);
      } else {
        timberPost(chair, [x, 0, front], [x, h - .006, backZ], .027, wood);
        timberPost(chair, [x - side * .019, 0, rear], [x - side * .019, hingeY, d * .12], .024, wood);
        rounded(chair, .025, .029, sd + .029, side * (sw / 2 + .003), seat - .019, -.032, wood, .006);
        const plate = material(padded ? '#a5a2a0' : '#514c48', .45, .5);
        box(chair, .008, .036, .048, x + side * .009, hingeY - .012, d * .13, plate);
      }
    }
    if (ladder) {
      box(chair, w - .026, .024, .024, 0, .144, .096, wood);
      rounded(chair, sw, .023, sd, 0, seat - .0115, -.023, wood, .008);
      const cap = chairPanel(chair, w - .029, .071, .018, wood, { radius: .014, crest: .012, bend: .012 });
      cap.position.set(0, h - .050, backZ + .008);
      const rung = chairPanel(chair, w - .029, .055, .016, wood, { radius: .008, bend: .008 });
      rung.position.set(0, h - .181, backZ - .013);
    } else {
      for (const [y, z] of [[.112, -.33 * d], [.152, .34 * d], [seat + .027, d * .05]]) {
        between(chair, [-legX + .012, y, z], [legX - .012, y, z], .009, wood);
      }
      if (padded) {
        rounded(chair, sw, .048, sd, 0, seat - .024, -.032, fabric, .019);
      } else {
        const slats = 7;
        for (let i = 0; i < slats; i++) {
          const z = -.032 + ((i + .5) / slats - .5) * sd;
          rounded(chair, sw, .014, sd / slats - .006, 0, seat - .007, z, wood, .004);
        }
      }
      const rail = chairPanel(chair, w - .039, padded ? .077 : .076, padded ? .026 : .017, fabric, {
        radius: padded ? .013 : .007, bend: .014, holes: padded ? [] : [{ x: 0, y: 0, radius: .014 }],
      });
      rail.position.set(0, h - .059, backZ - .015);
      rail.rotation.x = .185;
    }
  } else if (key === 'living-dining-padded') {
    const fabric = chairFabric('#555152');
    const top = h - .018;
    bentTube(chair, [
      [-legX, .015, front], [-legX + .009, seat, -.11], [-legX + .020, top - .067, backZ],
      [-legX + .079, top, backZ + .022], [legX - .079, top, backZ + .022],
      [legX - .020, top - .067, backZ], [legX - .009, seat, -.11], [legX, .015, front],
    ], .010, black);
    for (const side of [-1, 1]) {
      between(chair, [side * (legX - .007), .014, rear], [side * (legX - .025), seat + .020, -.12], .010, black);
    }
    for (const [y, z] of [[.115, -.15], [.228, -.124], [.187, .078]]) {
      between(chair, [-legX + .013, y, z], [legX - .013, y, z], .009, black);
    }
    rounded(chair, sw + .019, .025, sd + .017, 0, seat - .041, -.029, black, .012);
    rounded(chair, sw, .047, sd, 0, seat - .024, -.029, fabric, .022);
    const back = chairPanel(chair, w - .065, .182, .033, fabric, { radius: .067, topWidth: .97, bend: .023, crest: .015 });
    back.position.set(0, h - .108, backZ + .008);
    back.rotation.x = .12;
  } else if (key === 'living-dining-tobias') {
    const chrome = material('#d8dee2', .18, .85);
    const glass = new THREE.MeshStandardMaterial({
      color: '#eef4f7', roughness: .09, metalness: .06, transparent: true, opacity: .34, side: THREE.DoubleSide,
    });
    const r = .012;
    const baseZ = rear - .03;
    const legTopY = seat - .026;
    for (const side of [-1, 1]) {
      const x = side * (sw * .46);
      bentTube(chair, [
        [x, r, baseZ], [x, r, front + .035], [x, legTopY * .52, front + .018],
        [x, legTopY, front + .05], [x, legTopY, rear * .55],
      ], r, chrome);
    }
    between(chair, [-sw * .46, r, baseZ], [sw * .46, r, baseZ], r, chrome);
    between(chair, [-sw * .46, legTopY, front + .06], [sw * .46, legTopY, front + .06], .009, chrome);
    between(chair, [-sw * .46, legTopY, rear * .48], [sw * .46, legTopY, rear * .48], .009, chrome);
    const pan = chairPanel(chair, sw, sd, .011, glass, {
      radius: .048, topWidth: .99, bottomWidth: .95, bend: -.012, lip: .028,
    });
    pan.position.set(0, seat - .014, -.025);
    pan.rotation.x = -Math.PI / 2;
    const backHeight = h - seat - .015;
    const back = chairPanel(chair, sw * .95, backHeight, .011, glass, {
      radius: .038, topWidth: .92, bottomWidth: .98, bend: .028,
    });
    back.position.set(0, seat + backHeight / 2, backZ + .01);
    back.rotation.x = .13;
  } else if (key === 'living-dining-odger') {
    const charcoal = material('#2f3337', .62);
    const hub = material('#25282c', .52, .18);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      between(chair, [sx * (w * .45), .011, sz * (d * .42)], [sx * (w * .24), seat - .04, sz * (d * .22)], .015, charcoal);
    }
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(sw * .32, sw * .28, .024, 24), hub);
    baseRing.position.set(0, seat - .036, -.01);
    chair.add(baseRing);
    const pan = chairPanel(chair, sw, sd, .024, charcoal, {
      radius: .075, topWidth: .95, bottomWidth: .92, bend: -.022, lip: .022,
    });
    pan.position.set(0, seat - .016, -.03);
    pan.rotation.x = -Math.PI / 2;
    const backHeight = h - seat + .03;
    const back = chairPanel(chair, w * .97, backHeight, .022, charcoal, {
      radius: .088, topWidth: .86, bottomWidth: .98, bend: .058, crest: .018,
    });
    back.position.set(0, seat + backHeight / 2 - .025, backZ);
    back.rotation.x = .14;
  } else if (key === 'living-dining-lisabo') {
    const ash = material('#d7be97', .58);
    for (const sx of [-1, 1]) {
      timberPost(chair, [sx * legX, 0, front + .01], [sx * (sw * .44), seat - .022, front + .06], .028, ash);
      timberPost(chair, [sx * legX, 0, rear - .01], [sx * (w * .45), h - .02, backZ + .01], .028, ash);
      between(chair, [sx * (legX - .004), seat - .036, front + .055], [sx * (w * .44), seat - .036, rear * .42], .014, ash);
    }
    between(chair, [-sw * .42, seat - .036, front + .06], [sw * .42, seat - .036, front + .06], .014, ash);
    const pan = chairPanel(chair, sw, sd, .022, ash, {
      radius: .056, topWidth: .97, bottomWidth: .93, bend: -.012, lip: .018,
    });
    pan.position.set(0, seat - .014, -.028);
    pan.rotation.x = -Math.PI / 2;
    const rail = chairPanel(chair, w * .98, .125, .018, ash, {
      radius: .024, topWidth: .99, bottomWidth: .96, bend: .048, crest: .01,
    });
    rail.position.set(0, h - .068, backZ - .01);
    rail.rotation.x = .15;
  } else if (key === 'living-dining-perjohan') {
    const pine = material('#d2b07d', .62);
    const legR = .018;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      timberPost(chair, [sx * (w * .45), 0, sz * (d * .44)], [sx * (w * .39), h - .03, sz * (d * .35)], .032, pine);
    }
    between(chair, [-w * .40, h * .50, 0], [w * .40, h * .50, 0], .012, pine);
    const shelf = rounded(chair, w * .84, .016, d * .78, 0, h * .55, 0, pine, .004);
    shelf.userData.surface = 'woodwork';
    for (const sx of [-1, 1]) {
      box(chair, .018, h * .40, d * .76, sx * (w * .41), h * .75, 0, pine);
    }
    const topSeat = chairPanel(chair, w, d, .026, pine, {
      radius: .018, bend: 0, holes: [{ x: 0, y: 0, w: .095, h: .026 }],
    });
    topSeat.position.set(0, h - .013, 0);
    topSeat.rotation.x = -Math.PI / 2;
  } else {
    const sandsberg = key === 'living-dining-sandsberg';
    const tube = sandsberg ? .0095 : .012;
    for (const side of [-1, 1]) {
      const x = side * legX;
      between(chair, [x, tube, front], [side * sw * .43, seat - .014, -.29 * d], tube, black);
      bentTube(chair, [
        [x, tube, rear], [side * sw * .47, seat - .014, .27 * d],
        [side * sw * .47, h - .049, backZ],
      ], tube, black);
      between(chair, [side * sw * .43, seat - .03, -.29 * d], [side * sw * .47, seat - .03, .27 * d], tube, black);
    }
    const pan = chairPanel(chair, sw, sd, sandsberg ? .011 : .024, graphite, {
      radius: sandsberg ? .032 : .048, topWidth: .99, bottomWidth: .95, bend: -.015, lip: .029,
      holes: sandsberg ? perforations(13, 9, .023, .005) : [],
    });
    pan.position.set(0, seat - .021, -.036);
    pan.rotation.x = -Math.PI / 2;
    const backHeight = sandsberg ? .146 : .202;
    const back = chairPanel(chair, sw, backHeight, sandsberg ? .012 : .026, graphite, {
      radius: sandsberg ? .049 : .036, topWidth: .98, bottomWidth: 1, bend: sandsberg ? .027 : .036,
      holes: sandsberg ? perforations(13, 5, .023, .0056) : [],
    });
    back.position.set(0, h - backHeight / 2, backZ);
    back.rotation.x = .14;
  }

  fitChairSize(chair, w, h, d);
  return chair;
}

export function roundTableStools() {
  const group = interactiveGroup('Round-table chairs');
  const birch = material('#d6ba8e', .56);
  const w = unit(16.5), d = unit(18.75), h = unit(17.75);
  const buildStool = () => {
    const stool = new THREE.Group();
    for (const ang of [0, 2 * Math.PI / 3, 4 * Math.PI / 3]) {
      const tx = Math.sin(ang) * .115, tz = -Math.cos(ang) * .115;
      const bx = Math.sin(ang) * .185, bz = -Math.cos(ang) * .185;
      bentTube(stool, [
        [bx, .012, bz], [bx * .82, h * .54, bz * .82], [tx, h - .022, tz],
      ], .014, birch);
    }
    const seat = chairPanel(stool, .32, .32, .024, birch, {
      radius: .095, topWidth: .95, bottomWidth: .58, bend: 0,
    });
    seat.position.set(0, h - .012, .01);
    seat.rotation.x = -Math.PI / 2;
    fitChairSize(stool, w, h, d);
    return stool;
  };
  const { x, y, floorZ } = { ...living.round, floorZ: living.floorZ };
  const radius = .44;
  for (const ang of [0, -Math.PI / 2, Math.PI]) {
    const stool = buildStool();
    const px = x + Math.cos(ang) * radius;
    const py = y + Math.sin(ang) * radius;
    stool.position.set(...scanPlace(px, py, floorZ));
    const dx = -Math.sin(ang), dz = -Math.cos(ang);
    stool.rotation.set(0, Math.atan2(-dx, -dz), 0);
    group.add(stool);
  }
  return enableShadows(group);
}

export function roundTableNilsove() {
  const group = interactiveGroup('Round-table chairs');
  const rattan = material('#b98f5a', .78);
  const caneRim = material('#9d7443', .74);
  const whiteSteel = material('#ecebe6', .42, .25);
  const w = unit(22.5), d = unit(22.5), h = unit(32.25);
  const seatY = unit(17), sw = unit(16.5), sd = unit(15.75);
  const buildChair = () => {
    const chair = new THREE.Group();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      between(chair, [sx * (w * .40), .010, sz * (d * .38)], [sx * (sw * .40), seatY - .025, sz * (sd * .36)], .011, whiteSteel);
    }
    between(chair, [-sw * .38, .16, -sd * .32], [sw * .38, .16, -sd * .32], .009, whiteSteel);
    between(chair, [-sw * .38, .16, sd * .32], [sw * .38, .16, sd * .32], .009, whiteSteel);
    const cushion = rounded(chair, sw, .034, sd, 0, seatY - .014, -.02, rattan, .014);
    cushion.userData.surface = 'rug';
    const back = chairPanel(chair, w * .95, h - seatY + .02, .022, rattan, {
      radius: .085, topWidth: .96, bottomWidth: .90, bend: .095, crest: .015,
    });
    back.position.set(0, seatY + (h - seatY) / 2 - .01, .28 * d);
    back.rotation.x = .12;
    for (const sx of [-1, 1]) {
      bentTube(chair, [
        [sx * (w * .45), seatY + .01, -.28 * d], [sx * (w * .47), seatY + .18, -.12 * d],
        [sx * (w * .45), seatY + .24, .18 * d], [sx * (w * .36), h - .05, .31 * d],
      ], .014, caneRim);
    }
    fitChairSize(chair, w, h, d);
    return chair;
  };
  const { x, y } = living.round;
  const center = scanPlace(x, y, living.floorZ);
  const r = .82;
  for (const ang of [-50 * Math.PI / 180, -130 * Math.PI / 180]) {
    const chair = buildChair();
    const pos = scanPlace(x + Math.cos(ang) * r, y + Math.sin(ang) * r, living.floorZ);
    chair.position.set(...pos);
    chair.rotation.set(0, Math.atan2(-(center[0] - pos[0]), -(center[2] - pos[2])), 0);
    group.add(chair);
  }
  return enableShadows(group);
}

function makeGladomTable(name, x, y) {
  const group = interactiveGroup(name);
  const steel = material('#222528', .48, .28);
  const radius = unit(8.75);
  const height = unit(20.625);
  const z = living.floorZ;
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, .012, 36), steel);
  disk.position.set(...scanPlace(x, y, z + height - .018));
  group.add(disk);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, .009, 10, 36), steel);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(...scanPlace(x, y, z + height - .006));
  group.add(rim);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const lx = x + Math.cos(ang) * (radius - .012);
    const ly = y + Math.sin(ang) * (radius - .012);
    between(group, scanPlace(lx, ly, z + .008), scanPlace(lx, ly, z + height - .008), .008, steel);
  }
  const d = (radius - .012) * Math.SQRT2;
  between(group, scanPlace(x - d * .5, y - d * .5, z + .055), scanPlace(x + d * .5, y + d * .5, z + .055), .007, steel);
  between(group, scanPlace(x - d * .5, y + d * .5, z + .055), scanPlace(x + d * .5, y - d * .5, z + .055), .007, steel);
  return enableShadows(group);
}

function makeAlsedaPouf(x, y) {
  const group = interactiveGroup('ALSEDA woven pouf');
  const fiber = material('#b8925a', .90);
  const cord = material('#9c7742', .88);
  const r = unit(11.8125);
  const h = unit(7.0);
  const z = living.floorZ;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r * .92, r * .94, h * .92, 36), fiber);
  body.scale.set(1, 1, 1);
  body.position.set(...scanPlace(x, y, z + h * .48));
  body.userData.surface = 'rug';
  group.add(body);
  const belly = new THREE.Mesh(new THREE.TorusGeometry(r * .90, .035, 12, 36), cord);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(...scanPlace(x, y, z + h * .48));
  belly.userData.surface = 'rug';
  group.add(belly);
  return enableShadows(group);
}

function makeLautersLamp(x, y) {
  const group = interactiveGroup('LAUTERS floor lamp');
  const ash = material('#cbb085', .62);
  const brass = material('#b49260', .30, .65);
  const shade = new THREE.MeshStandardMaterial({
    color: '#fff1da', emissive: '#ffbf78', emissiveIntensity: .36, roughness: .88,
  });
  const footR = unit(11.5);
  const totalH = unit(53);
  const hubZ = unit(38);
  const z = living.floorZ;
  for (let i = 0; i < 3; i++) {
    const ang = (i * 2 * Math.PI) / 3 + .35;
    between(group,
      scanPlace(x + Math.cos(ang) * footR, y + Math.sin(ang) * footR, z + .012),
      scanPlace(x + Math.cos(ang) * .028, y + Math.sin(ang) * .028, z + hubZ),
      .015, ash);
  }
  between(group, scanPlace(x, y, z + hubZ), scanPlace(x, y, z + totalH - .25), .012, brass);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(.175, .21, .28, 32, 1, false), shade);
  drum.position.set(...scanPlace(x, y, z + totalH - .14));
  group.add(drum);
  return enableShadows(group);
}

export function roundTableSeating(key = 'living-seating') {
  const pair = interactiveGroup('Round-table chairs');
  const spec = DINING_CHAIRS[key];
  const model = diningChairModel(key, spec);
  const { x, y, diameter } = living.round;
  for (const direction of [-1, 1]) {
    const chair = direction < 0 ? model : model.clone();
    if (spec.fixed) {
      const offset = diameter / 2 + unit(spec.depth) / 2 + .018 - (spec.tuck || 0);
      chair.position.set(...scanPlace(x + direction * offset, y, living.floorZ));
      chair.rotation.set(0, direction > 0 ? 0 : Math.PI, 0);
    } else {
      chair.position.set(...scanPlace(x, y + direction * .685, living.floorZ));
      chair.rotation.set(0, direction > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
    }
    pair.add(chair);
  }
  return enableShadows(pair);
}

function tilePlane(root, w, h, step, raw, angles, mosaic = false, whiteTile = false) {
  const art = document.createElement('canvas');
  art.width = art.height = 256;
  const ctx = art.getContext('2d');
  ctx.fillStyle = whiteTile ? '#d8dad5' : (mosaic ? '#475461' : '#aab6b0');
  ctx.fillRect(0, 0, 256, 256);
  for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) {
    const shift = (u * 3 + v * 5) % 7;
    if (whiteTile) ctx.fillStyle = `hsl(40 12% ${92 + (shift % 4)}%)`;
    else ctx.fillStyle = mosaic ? `hsl(${210 + shift} 24% ${48 + shift}%)` : `hsl(${197 + shift} 26% ${48 + shift}%)`;
    ctx.fillRect(u * 64 + 1.6, v * 64 + 1.6, 61, 61);
    ctx.fillStyle = '#ffffff26';
    ctx.fillRect(u * 64 + 2, v * 64 + 3, 60, 1.6);
    if (mosaic) {
      ctx.strokeStyle = '#b8c1c7a0';
      ctx.strokeRect(u * 64 + 11, v * 64 + 11, 43, 43);
    }
  }
  const map = new THREE.CanvasTexture(art);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(w / (step * 4), h / (step * 4));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w * .98, h * .98),
    new THREE.MeshStandardMaterial({ map, roughness: whiteTile ? .28 : (mosaic ? .42 : .26), metalness: .04, side: THREE.FrontSide })
  );
  mesh.position.set(...scanPlace(...raw));
  mesh.rotation.set(...angles);
  root.add(mesh);
  return mesh;
}

export function modeledBathroom() {
  const root = new THREE.Group();
  const entryWall = new THREE.Group();
  const backWall = new THREE.Group();
  const sinkWall = new THREE.Group();
  const showerWall = new THREE.Group();
  root.add(entryWall, backWall, sinkWall, showerWall);
  const { floorZ, door, envelope, shower, vanity, toilet } = bath;
  const { entry, back, vanityWall, aisleLeft, showerWall: farSide, height } = envelope;
  const span = aisleLeft - vanityWall;
  const length = back - entry;
  const xc = (entry + back) / 2;
  const yc = (vanityWall + aisleLeft) / 2;
  const white = material('#f1eee6', .28);
  const surroundMat = material('#ebe8df', .34);
  const doorPaint = material('#e7e3d8', .54);
  const hardware = material('#a7b0af', .20, .75);
  const plinth = material('#3f4e54');
  const zMid = floorZ + height / 2;

  // Main L-shaped blue mosaic floor stopping cleanly at the open door / shower-curtain line (y = aisleLeft)
  const plinthMesh = commonPart(root, span, .052, length, [xc, yc, floorZ - .026], plinth);
  plinthMesh.userData.nonObstacle = true;
  const floorTileMesh = tilePlane(root, span, length, .025, [xc, yc, floorZ + .001], [-Math.PI / 2, 0, 0], true);
  floorTileMesh.userData.nonObstacle = true;
  const scanBoundary = [...bath.threshold, bath.threshold[0]].map(([x, y]) => new THREE.Vector3(...scanPlace(x, y, floorZ + .012)));
  const captured = new THREE.Line(new THREE.BufferGeometry().setFromPoints(scanBoundary), new THREE.LineDashedMaterial({ color: '#d4a973', dashSize: .045, gapSize: .027 }));
  captured.computeLineDistances();
  captured.visible = false;
  captured.userData.nonObstacle = true;
  root.add(captured);

  // Back wall: blue tile across the toilet/vanity aisle + white tile above the recessed shower pocket
  tilePlane(backWall, aisleLeft - vanityWall, height, .108, [back, (vanityWall + aisleLeft) / 2, zMid], [0, Math.PI, 0]);
  tilePlane(backWall, farSide - aisleLeft, height - 1.88, .108, [back, (aisleLeft + farSide) / 2, floorZ + 1.88 + (height - 1.88) / 2], [0, Math.PI, 0], false, true);
  tilePlane(sinkWall, length, height, .108, [xc, vanityWall, zMid], [0, Math.PI / 2, 0]);
  // Left wall behind open door (y = aisleLeft, from entry to shower pocket) + deep shower pocket rear wall (y = farSide)
  tilePlane(showerWall, shower.xStart - entry, height, .108, [(entry + shower.xStart) / 2, aisleLeft, zMid], [0, -Math.PI / 2, 0]);
  commonPart(showerWall, .042, height, shower.xStart - entry, [(entry + shower.xStart) / 2, aisleLeft + .022, zMid], doorPaint);
  tilePlane(showerWall, shower.xEnd - shower.xStart, height - 1.88, .108, [(shower.xStart + shower.xEnd) / 2, farSide, floorZ + 1.88 + (height - 1.88) / 2], [0, -Math.PI / 2, 0], false, true);

  const left = door.y - door.width;
  for (const [a, b] of [[vanityWall, left], [door.y, aisleLeft]]) {
    if (b > a + .01) tilePlane(entryWall, b - a, height, .108, [entry, (a + b) / 2, zMid], [0, 0, 0]);
  }
  commonPart(entryWall, door.width + .062, height - door.height, .047, [entry, (left + door.y) / 2, floorZ + (height + door.height) / 2], doorPaint);
  for (const y of [left, door.y]) commonPart(entryWall, .047, door.height, .060, [entry, y, floorZ + door.height / 2], doorPaint);
  commonPart(root, door.width + .035, .031, .091, [entry, (left + door.y) / 2, floorZ + .012], material('#c9b592'));

  // Open door leaf stays visible on root in line with the left entry wall & shower curtain
  const hinge = new THREE.Group();
  hinge.name = 'Bathroom door';
  hinge.position.set(...scanPlace(door.x, door.y, floorZ));
  hinge.rotation.y = door.inwardYaw;
  root.add(hinge);
  box(hinge, door.width * .98, door.height * .98, .033, -door.width * .49, door.height * .49, 0, doorPaint);
  for (const y of [.54, 1.43]) rounded(hinge, door.width * .77, .55, .012, -door.width * .49, y, .020, white, .008);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.022, 16, 10), material('#a1804d', .32, .65));
  knob.position.set(-door.width * .88, .94, .039);
  hinge.add(knob);

  // Recessed fiberglass shower pocket in the left wall [shower.xStart..shower.xEnd, shower.yStart..shower.yEnd]
  const sxSpan = shower.xEnd - shower.xStart;
  const sySpan = shower.yEnd - shower.yStart;
  const sxMid = (shower.xStart + shower.xEnd) / 2;
  const syMid = (shower.yStart + shower.yEnd) / 2;
  const enclosure = new THREE.Group();
  enclosure.name = 'Shower enclosure';
  root.add(enclosure);
  commonPart(enclosure, sySpan, .072, sxSpan, [sxMid, syMid, floorZ + .036], surroundMat, .014);
  commonPart(enclosure, .062, .092, sxSpan, [sxMid, shower.yStart + .026, floorZ + .055], surroundMat, .014);
  // Pocket return wall (x = shower.xStart) separates behind-door solid wall from the recessed shower stall
  commonPart(enclosure, sySpan, 1.88, .042, [shower.xStart - .014, syMid, floorZ + .94], doorPaint, .008);
  commonPart(enclosure, sySpan, 1.88, .018, [shower.xStart + .012, syMid, floorZ + .94], surroundMat, .006);
  commonPart(enclosure, sySpan, height - 1.88, .042, [shower.xStart - .014, syMid, floorZ + 1.88 + (height - 1.88) / 2], doorPaint);
  commonPart(backWall, sySpan, 1.88, .034, [shower.xEnd - .017, syMid, floorZ + .94], surroundMat, .008);
  // Molded recessed shampoo niche on backWall surround
  commonPart(backWall, .36, .52, .016, [shower.xEnd - .030, syMid + .04, floorZ + 1.24], material('#dcd8ce', .42), .008);
  commonPart(backWall, .36, .022, .052, [shower.xEnd - .046, syMid + .04, floorZ + .99], surroundMat, .006);
  for (const [by, bh, col] of [[syMid - .06, .16, '#1f3f6b'], [syMid + .03, .14, '#d98c2b'], [syMid + .12, .17, '#efede8']]) {
    commonPart(backWall, .046, bh, .046, [shower.xEnd - .052, by, floorZ + 1.00 + bh / 2], material(col, .36), .010);
  }
  commonPart(showerWall, .034, 1.88, sxSpan, [sxMid, farSide - .017, floorZ + .94], surroundMat, .008);
  // Chrome showerhead + arm inside shower pocket
  between(showerWall, scanPlace(sxMid, farSide - .028, floorZ + 1.68), scanPlace(sxMid, farSide - .145, floorZ + 1.75), .009, hardware);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(.040, .035, .028, 22), hardware);
  head.position.set(...scanPlace(sxMid, farSide - .155, floorZ + 1.74));
  head.rotation.x = -.62;
  showerWall.add(head);
  // Tension curtain rod + pleated white curtain dead in line with open door (y = shower.yStart = 1.18)
  between(enclosure, scanPlace(shower.xStart + .018, shower.yStart + .02, floorZ + 1.92), scanPlace(shower.xEnd - .018, shower.yStart + .02, floorZ + 1.92), .012, white);
  const ringMat = material('#222423', .42);
  for (let r = 0; r < 6; r++) {
    const rx = shower.xStart + .055 + r * .058;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.021, .0035, 8, 16), ringMat);
    ring.position.set(...scanPlace(rx, shower.yStart + .02, floorZ + 1.915));
    ring.rotation.y = Math.PI / 2;
    enclosure.add(ring);
  }
  const curtain = new THREE.PlaneGeometry(.34, 1.74, 42, 20);
  const vertices = curtain.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const u = vertices.getX(i);
    vertices.setZ(i, .021 * Math.sin(u * 105) + .008 * Math.sin(u * 44 + vertices.getY(i) * 4));
  }
  curtain.computeVertexNormals();
  const linen = new THREE.Mesh(curtain, material('#eceae4', .92));
  linen.position.set(...scanPlace(shower.xStart + .19, shower.yStart + .025, floorZ + 1.03));
  linen.rotation.y = Math.PI / 2;
  enclosure.add(linen);

  // Restored Vanity cabinet, shaker doors, countertop slab, sculpted oval sink basin & faucet
  const sink = new THREE.Group();
  sink.name = 'Vanity';
  sink.position.set(...scanPlace(vanity.x, vanity.y, floorZ));
  sink.rotation.y = -Math.PI / 2;
  root.add(sink);
  const vW = vanity.width * .98, vD = vanity.depth * .98, top = vanity.height * .98;
  rounded(sink, vW - .026, top - .119, vD - .016, 0, (top - .119) / 2, 0, doorPaint, .011);
  for (const x of [-1, 1]) box(sink, .057, .110, vD - .016, x * (vW - .078) / 2, top - .065, 0, doorPaint);
  for (const z of [-1, 1]) box(sink, vW - .06, .110, .051, 0, top - .065, z * (vD - .066) / 2, doorPaint);
  box(sink, vW, top * .085, vD, 0, top * .037, .004, doorPaint);
  for (const x of [-vW / 4, vW / 4]) {
    rounded(sink, vW / 2 - .018, top - .158, .026, x, (top + .04) / 2, -vD / 2 - .002, white, .009);
    box(sink, vW / 2 - .077, top - .225, .012, x, top / 2, -vD / 2 - .018, doorPaint);
    const pull = new THREE.Mesh(new THREE.SphereGeometry(.011, 12, 8), hardware);
    pull.position.set(x * .32, top - .151, -vD / 2 - .032);
    sink.add(pull);
  }
  const counter = new THREE.Shape();
  counter.moveTo(-vW / 2, -vD / 2); counter.lineTo(vW / 2, -vD / 2); counter.lineTo(vW / 2, vD / 2); counter.lineTo(-vW / 2, vD / 2); counter.closePath();
  const hole = new THREE.Path();
  hole.absellipse(0, .022, .198, .147, 0, Math.PI * 2, true);
  counter.holes.push(hole);
  const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(counter, { depth: .027, bevelEnabled: false, curveSegments: 28 }), white);
  slab.userData.surface = 'stone';
  slab.rotation.x = -Math.PI / 2;
  slab.position.y = top - .022;
  sink.add(slab);
  const basin = new THREE.Mesh(new THREE.LatheGeometry([[.020, -.098], [.063, -.092], [.115, -.068], [.155, -.035], [.198, 0]].map(([r, h]) => new THREE.Vector2(r, h)), 44), white);
  basin.scale.z = .74;
  basin.position.set(0, top + .004, -.022);
  sink.add(basin);
  const drain = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .004, 18), hardware);
  drain.position.set(0, top - .09, -.022);
  sink.add(drain);
  between(sink, [0, top, .171], [0, top + .100, .157], .014, hardware);
  between(sink, [0, top + .100, .157], [0, top + .083, .069], .013, hardware);
  for (const x of [-.086, .086]) between(sink, [x, top, .169], [x, top + .035, .169], .017, hardware);
  const soapDispenser = new THREE.Mesh(new THREE.CylinderGeometry(.034, .036, .12, 16), material('#b86342', .74));
  soapDispenser.position.set(.22, top + .06, .14);
  const soapPump = new THREE.Mesh(new THREE.CylinderGeometry(.009, .011, .035, 10), hardware);
  soapPump.position.set(.22, top + .135, .14);
  sink.add(soapDispenser, soapPump);

  // Mirror + toothbrush shelf + GFCI outlet between vanity and toilet + thermostat + corner wastebasket
  commonPart(sinkWall, .014, .74, .58, [vanity.x, vanityWall + .018, floorZ + 1.48], material('#9cb1b5', .12, .35));
  commonPart(sinkWall, .11, .024, .31, [vanity.x, vanityWall + .055, floorZ + 1.04], white, .008);
  commonPart(sinkWall, .022, .082, .048, [1.78, vanityWall + .016, floorZ + 1.06], white);
  commonPart(sinkWall, .022, .11, .072, [1.13, vanityWall + .018, floorZ + 1.24], white);
  const binMesh = commonPart(root, .15, .25, .15, [2.255, .52, floorZ + .125], material('#5a5d5b', .75), .01);
  binMesh.name = 'Wastebasket';

  // Toilet on sinkWall (vanityWall)
  const wc = new THREE.Group();
  wc.name = 'Toilet';
  wc.position.set(...scanPlace(toilet.x, toilet.y, floorZ));
  wc.rotation.y = -Math.PI / 2;
  root.add(wc);
  rounded(wc, .286, .244, .364, 0, .122, -.062, white, .031);
  const profile = [[.08, .155], [.125, .188], [.184, .283], [.197, .344], [.194, .364], [.155, .366], [.143, .322], [.105, .249], [.053, .217], [.025, .217]];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 52), white);
  bowl.scale.z = 1.21;
  bowl.position.z = -.139;
  wc.add(bowl);
  const seat = new THREE.Mesh(new THREE.TorusGeometry(.172, .018, 14, 56), white);
  seat.rotation.x = -Math.PI / 2;
  seat.scale.y = 1.19;
  seat.position.set(0, .371, -.14);
  wc.add(seat);
  rounded(wc, .441, .315, .181, 0, .573, .246, white, .031);
  rounded(wc, .454, .039, .191, 0, .731, .243, white, .012);
  rounded(wc, .34, .022, .42, 0, .392, -.135, white, .010);
  box(wc, .040, .016, .015, -.15, .646, .151, hardware);

  // Towel bar, baseboard heater, TP holder on backWall, and warm oatmeal bath mat in front of shower curb
  const towelY = .52;
  const towelRail = new THREE.Group();
  towelRail.name = 'Wall towel rail';
  backWall.add(towelRail);
  for (const y of [towelY - .24, towelY + .24]) {
    commonPart(towelRail, .055, .07, .016, [back - .01, y, floorZ + 1.14], white, .006);
    commonPart(towelRail, .025, .025, .087, [back - .059, y, floorZ + 1.14], hardware, .007);
  }
  between(towelRail, scanPlace(back - .099, towelY - .24, floorZ + 1.14), scanPlace(back - .099, towelY + .24, floorZ + 1.14), .010, material('#cbd5d6', .15));
  commonPart(backWall, .58, .104, .12, [back - .063, .46, floorZ + .052], white, .009);
  for (let i = 0; i < 9; i++) commonPart(backWall, .041, .015, .010, [back - .126, .20 + i * .058, floorZ + .082], material('#68706a'));
  commonPart(backWall, .13, .104, .09, [back - .047, .46, floorZ + .52], white, .013);
  const bathMatMesh = commonPart(root, .42, .012, .56, [1.98, 1.24, floorZ + .008], material('#d6c7b2', .95), .004);
  bathMatMesh.userData.nonObstacle = true;
  enableShadows(root, true, true);
  return { root, entryWall, backWall, sinkWall, showerWall, captured };
}

export function bathProducts(key) {
  const { floorZ, toilet, envelope, shower, door } = bath;
  if (key === 'bath-door-hooks') {
    const rack = interactiveGroup('Over-door towel rack');
    rack.position.set(...scanPlace(door.x, door.y, floorZ));
    rack.rotation.y = door.inwardYaw;
    const white = material('#f1ede4', .5);
    const width = unit(13.75), x = -door.width * .49, top = door.height * .98;
    box(rack, width, .029, .015, x, top - .102, -.03, white);
    for (const side of [-1, 1]) {
      const hookX = x + side * (width / 2 - .032);
      box(rack, .015, .108, .012, hookX, top - .054, -.022, white);
      box(rack, .015, .009, .048, hookX, top + .003, -.006, white);
    }
    for (let n = 0; n < 6; n++) {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(.01, 12, 8), white);
      knob.position.set(x + (n - 2.5) * width / 6, top - .102, -.05);
      rack.add(knob);
    }
    return [enableShadows(rack)];
  }
  if (key === 'bath-shelves') {
    const item = interactiveGroup('Over-toilet shelves');
    const width = unit(25.625), depth = unit(11.75), height = unit(61.375);
    const frame = new THREE.Group();
    frame.position.set(...scanPlace(toilet.x, envelope.vanityWall + depth / 2 + .012, floorZ));
    frame.rotation.y = -Math.PI / 2;
    item.add(frame);
    // Freestanding matte-black steel over-the-toilet rack (FRÖSJÖN): floor legs + 3 shelves above tank
    const finish = material('#222526', .46, .28);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      box(frame, .018, height, .018, sx * (width - .018) / 2, height / 2, sz * (depth - .018) / 2, finish);
    }
    // Rear stabilizer bar + side braces below tank height
    box(frame, width - .02, .018, .016, 0, unit(8), depth / 2 - .012, finish);
    for (const sx of [-1, 1]) {
      box(frame, .016, .016, depth - .02, sx * (width - .018) / 2, unit(18), 0, finish);
    }
    // 3 open shelves starting cleanly above the toilet tank (36, 47.5, 58.5 in)
    for (const hIn of [36, 47.5, 58.5]) {
      const h = unit(hIn);
      box(frame, width - .02, .015, depth - .018, 0, h, 0, finish);
      box(frame, width, .016, .016, 0, h + .022, -depth / 2 + .010, finish);
      box(frame, width, .016, .016, 0, h + .022, depth / 2 - .010, finish);
      for (const sx of [-1, 1]) {
        box(frame, .014, .016, depth - .02, sx * (width - .018) / 2, h + .022, 0, finish);
      }
    }
    const linen = material('#d6cfc0', .91);
    for (let i = 0; i < 2; i++) rounded(frame, .22, .034, .14, -.12, unit(36) + .025 + i * .034, 0, linen, .009);
    rounded(frame, .11, .11, .10, .14, unit(36) + .062, -.01, material('#8b8268'), .012);
    rounded(frame, .18, .036, .13, .10, unit(47.5) + .026, 0, material('#c3b9a4', .9), .008);
    return [enableShadows(item, true, true)];
  }
  if (key === 'bath-bamboo' || key === 'bath-slatted') {
    const specs = {
      'bath-bamboo': { name: 'Bamboo over-toilet cabinet', w: 24.5, d: 9.0, h: 67.0, clear: 32.5, main: '#c49a5b', trim: '#a37b40', metal: '#5a4324', style: 'louver' },
      'bath-slatted': { name: 'White slatted cabinet', w: 22.4, d: 7.4, h: 66.9, clear: 36.2, main: '#f2efe8', trim: '#dfdad0', metal: '#8d9496', style: 'slat' },
    }[key];
    const item = interactiveGroup(specs.name);
    const width = unit(specs.w), depth = unit(specs.d), height = unit(specs.h);
    const frame = new THREE.Group();
    frame.position.set(...scanPlace(toilet.x, envelope.vanityWall + depth / 2 + .012, floorZ));
    frame.rotation.y = -Math.PI / 2;
    item.add(frame);
    const mainM = material(specs.main, .56, .04);
    const trimM = material(specs.trim, .62);
    const metalM = material(specs.metal, .25, .68);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      box(frame, .022, height - .02, .024, sx * (width - .022) / 2, (height - .02) / 2, sz * (depth - .024) / 2, mainM);
    }
    box(frame, width - .024, .035, .018, 0, unit(8.0), depth / 2 - .014, mainM);
    const shelfY = unit(specs.clear);
    const cabBottom = unit(specs.clear + 9.0);
    const cabH = height - cabBottom - .02;
    const cabY = cabBottom + cabH / 2;
    box(frame, width - .024, .022, depth - .014, 0, shelfY, 0, mainM);
    box(frame, width - .024, .022, depth - .014, 0, cabBottom, 0, mainM);
    box(frame, width + .024, .024, depth + .020, 0, height - .012, -.004, mainM);
    for (const sx of [-1, 1]) box(frame, .020, cabH, depth - .014, sx * (width - .022) / 2, cabY, 0, mainM);
    box(frame, width - .024, cabH, .014, 0, cabY, depth / 2 - .012, trimM);
    for (const sx of [-1, 1]) {
      const dw = (width - .050) / 2;
      const dx = sx * (dw / 2 + .004);
      rounded(frame, dw, cabH - .028, .018, dx, cabY, -depth / 2 + .006, mainM, .003);
      if (specs.style === 'louver') {
        for (let i = 0; i < 6; i++) box(frame, dw - .04, .010, .008, dx, cabY - cabH * .32 + i * (cabH * .125), -depth / 2 - .004, trimM);
      } else {
        for (let i = 0; i < 4; i++) box(frame, .008, cabH - .07, .008, dx - dw * .3 + i * (dw * .2), cabY, -depth / 2 - .004, trimM);
      }
      const pull = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 8), metalM);
      pull.position.set(sx * .026, cabY - .04, -depth / 2 - .014);
      frame.add(pull);
    }
    if (key === 'bath-bamboo') addTerracottaPlant(frame, 0.16, shelfY + 0.011, 0, { scale: 0.72, trailing: true });
    return [enableShadows(item, true, true)];
  }
  if (key === 'bath-wall') {
    const caddy = interactiveGroup('Shower basket');
    const hooks = interactiveGroup('Suction hooks');
    const polymer = material('#eae9e1', .42);
    const halfDepth = unit(6.75) / 2;
    const inside = shower.xEnd - .04 - halfDepth;
    const showerY = (shower.yStart + shower.yEnd) / 2;
    const basketWidth = unit(11);
    commonPart(caddy, basketWidth, .015, halfDepth * 2, [inside, showerY, floorZ + 1.49], polymer);
    for (const side of [-1, 1]) {
      commonPart(caddy, basketWidth, .105, .01, [inside + side * (halfDepth - .005), showerY, floorZ + 1.55], polymer);
      commonPart(caddy, .01, .105, halfDepth * 2, [inside, showerY + side * (basketWidth / 2 - .005), floorZ + 1.55], polymer);
      commonPart(caddy, .04, .053, .008, [inside + halfDepth, showerY + side * .08, floorZ + 1.63], polymer);
    }
    for (const y of [.44, .56]) {
      const disk = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .014, 18), polymer);
      disk.rotation.x = Math.PI / 2;
      disk.position.set(...scanPlace(envelope.back - .019, y, floorZ + 1.45));
      hooks.add(disk);
      commonPart(hooks, .014, .028, .021, [envelope.back - .034, y, floorZ + 1.435], polymer);
    }
    return [enableShadows(caddy), enableShadows(hooks)];
  }
  return [];
}

export function makeCloset() {
  const root = new THREE.Group();
  const hinge = new THREE.Group();
  const fold = new THREE.Group();
  const panel = material('#e5dfd2');
  const trim = material('#c6bda9');
  const knob = material('#9d8155', .4);
  const { u, v, width, height, reserve } = closet;
  const leaf = unit(width/2);
  hinge.position.set(unit(u+.5), 0, unit(v+width));
  root.add(hinge);
  fold.position.z = -leaf;
  hinge.add(fold);
  for (const half of [hinge, fold]) {
    box(half, unit(1.12), unit(height-1), leaf-.005, 0, unit(height/2+.25), -leaf/2, panel);
    for (const z of [-.035, -leaf+.035]) box(half, unit(.16), unit(height-8), .007, unit(.62), unit(height/2), z, trim);
  }
  const handle = new THREE.Mesh(new THREE.SphereGeometry(.015, 12, 8), knob);
  handle.position.set(unit(1), unit(38), -.06);
  fold.add(handle);

  const [ru, rv, rw, rd] = reserve;
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(unit(rw), unit(rd)), new THREE.MeshBasicMaterial({ color: '#db892f', transparent:true, opacity:.24, depthWrite:false, side: THREE.DoubleSide }));
  pad.rotation.x = -Math.PI/2;
  pad.position.set(unit(ru+rw/2), unit(.2), unit(rv+rd/2));
  pad.userData.nonObstacle = true;
  const perimeter = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[ru,rv],[ru+rw,rv],[ru+rw,rv+rd],[ru,rv+rd]].map(([x,z]) => new THREE.Vector3(unit(x),unit(.24),unit(z)))), new THREE.LineBasicMaterial({ color:'#cc7526' }));
  perimeter.userData.nonObstacle = true;
  root.add(pad, perimeter);
  return { root, hinge, fold, pad, perimeter };
}

export function swingCloset(model, amount) {
  model.hinge.rotation.y = -amount * Math.PI*.46;
  model.fold.rotation.y = amount * Math.PI*.92;
}

export function animateSwitch(oldModel, newModel, _oldLayout, _newLayout, now) {
  const outgoing = new THREE.Group();
  const tracks = [];
  const lookup = new Map(oldModel?.root.children.map((item) => [item.name, item]));
  for (const item of newModel.root.children) {
    const old = lookup.get(item.name);
    lookup.delete(item.name);
    const end = item.userData.home;
    if (old) {
      const start = old.userData.home;
      const yaw = (old.userData.yaw || 0) - (item.userData.yaw || 0);
      if (start.distanceTo(end) > .012 || Math.abs(yaw) > .01) tracks.push({ item, start, end, yaw, from: 1, to: 1 });
    } else {
      const start = end.clone().add(new THREE.Vector3(0,.12,0));
      tracks.push({ item, start, end, yaw: 0, from: .01, to: 1 });
    }
  }
  for (const old of lookup.values()) {
    const item = old.clone();
    const start = old.userData.home;
    outgoing.add(item);
    tracks.push({ item, start, end: start.clone().add(new THREE.Vector3(0,.08,0)), yaw: 0, from: 1, to: .01 });
  }
  return { outgoing, tracks, now };
}

export function playSwitch(move, timestamp, immediate = false) {
  const fraction = immediate ? 1 : THREE.MathUtils.clamp((timestamp - move.now)/760, 0, 1);
  const smooth = fraction*fraction*(3-2*fraction);
  for (const { item, start, end, yaw, from, to } of move.tracks) {
    const entering = from < to;
    const t = from === to ? smooth : THREE.MathUtils.clamp((smooth - (entering ? .31 : 0)) * 1.5, 0, 1);
    item.position.lerpVectors(start, end, t);
    item.rotation.y = (item.userData.yaw || 0) + yaw*(1-t);
    item.scale.setScalar(THREE.MathUtils.lerp(from, to, t));
  }
  if (fraction === 1) move.outgoing.removeFromParent();
  return fraction === 1;
}
