import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { annexRooms } from './annex-data.js';
import { annexWorld } from './annex.js';
import { regions, scanPlace } from './apartment.js';
import { bath, living } from './common-measurements.js';
import { enableShadows } from './furniture.js';

export const INCH = 0.0254;
const unit = (v) => v * INCH;

const livingFloorY = scanPlace(0, 0, living.floorZ)[1];
const livingMin = scanPlace(living.floor.west, living.floor.south, living.floorZ);
const livingMax = scanPlace(living.floor.east, living.floor.north, living.floorZ);
const livingSpawn = scanPlace(
  (living.floor.west + living.floor.east) * 0.5,
  (living.floor.south + living.floor.north) * 0.48,
  living.floorZ
);

const bathFloorY = scanPlace(0, 0, bath.floorZ)[1];
const bathMin = scanPlace(bath.envelope.entry, bath.envelope.vanityWall, bath.floorZ);
const bathMax = scanPlace(bath.envelope.back, bath.envelope.showerWall, bath.floorZ);
const bathSpawn = scanPlace(1.42, 0.72, bath.floorZ);

export const ROOM_SPACES = {
  bedroom: {
    key: 'bedroom',
    label: 'Bedroom',
    baselineKey: 'current',
    floorY: 0,
    bounds: { minX: 0, maxX: 136.4 * INCH, minZ: 0, maxZ: 109.6 * INCH },
    spawn: [42 * INCH, 0, 56 * INCH],
  },
  living: {
    key: 'living',
    label: 'Living room',
    baselineKey: 'living-current',
    floorY: livingFloorY,
    bounds: {
      minX: Math.min(livingMin[0], livingMax[0]),
      maxX: Math.max(livingMin[0], livingMax[0]),
      minZ: Math.min(livingMin[2], livingMax[2]),
      maxZ: Math.max(livingMin[2], livingMax[2]),
    },
    spawn: livingSpawn,
  },
  bath: {
    key: 'bath',
    label: 'Bathroom',
    baselineKey: 'bath-current',
    floorY: bathFloorY,
    bounds: {
      minX: Math.min(bathMin[0], bathMax[0]),
      maxX: Math.max(bathMin[0], bathMax[0]),
      minZ: Math.min(bathMin[2], bathMax[2]),
      maxZ: Math.max(bathMin[2], bathMax[2]),
    },
    spawn: bathSpawn,
  },
};

for (const [key, { label, x, z }] of Object.entries(annexRooms)) {
  const min = annexWorld(key, x[0], 0, z[1]);
  const max = annexWorld(key, x[1], 0, z[0]);
  ROOM_SPACES[key] = {
    key, label, baselineKey: regions[key].initial, floorY: min[1],
    bounds: { minX: min[0], maxX: max[0], minZ: min[2], maxZ: max[2] },
    spawn: annexWorld(key, (x[0] + x[1]) / 2, 0, (z[0] + z[1]) / 2),
  };
}

export function getRoomSpace(roomKey) {
  return ROOM_SPACES[roomKey] || ROOM_SPACES.bedroom;
}

export const EDITOR_FINISHES = [
  { id: 'walnut', label: 'Walnut', hex: '#6a4932', roughness: 0.72, metalness: 0.04 },
  { id: 'oak', label: 'Natural Oak', hex: '#b88c5a', roughness: 0.76, metalness: 0.02 },
  { id: 'brown-oak', label: 'Brown Oak', hex: '#7d5a3b', roughness: 0.74, metalness: 0.03 },
  { id: 'espresso', label: 'Espresso', hex: '#3f2d21', roughness: 0.70, metalness: 0.04 },
  { id: 'warm-white', label: 'Warm White', hex: '#ebe7e0', roughness: 0.78, metalness: 0.02 },
  { id: 'matte-black', label: 'Matte Black', hex: '#2c2e31', roughness: 0.66, metalness: 0.14 },
  { id: 'sage', label: 'Sage Fabric', hex: '#6f8776', roughness: 0.88, metalness: 0.01 },
  { id: 'charcoal', label: 'Charcoal', hex: '#4b4f56', roughness: 0.86, metalness: 0.03 },
  { id: 'linen', label: 'Warm Linen', hex: '#d6cbb8', roughness: 0.88, metalness: 0.01 },
  { id: 'brass', label: 'Aged Brass', hex: '#c29b57', roughness: 0.34, metalness: 0.78 },
];

export const EDITOR_STYLES = [
  { id: 'dresser', label: 'Dresser / Chest' },
  { id: 'desk', label: 'Desk / Standing Desk' },
  { id: 'bed', label: 'Bed' },
  { id: 'bookshelf', label: 'Bookshelf / Cube Unit' },
  { id: 'cabinet', label: 'Cabinet / TV Console' },
  { id: 'over-toilet', label: 'Over-Toilet Rack' },
  { id: 'table', label: 'Table / Nightstand' },
  { id: 'chair', label: 'Chair / Swivel' },
  { id: 'sofa', label: 'Sofa / Ottoman' },
  { id: 'pc-tower', label: 'Gaming PC Tower' },
  { id: 'box', label: 'Custom Box' },
];

export const EDITOR_CATALOG = [
  { name: 'Queen Bed', style: 'bed', widthIn: 60, depthIn: 80, heightIn: 40, color: '#d6cbb8' },
  { name: 'Full Bed', style: 'bed', widthIn: 54, depthIn: 75, heightIn: 38, color: '#d6cbb8' },
  { name: 'Standing Desk', style: 'desk', widthIn: 48, depthIn: 24, heightIn: 30, color: '#b88c5a' },
  { name: 'Compact Desk', style: 'desk', widthIn: 32, depthIn: 20, heightIn: 30, color: '#6a4932' },
  { name: '5-Drawer Dresser', style: 'dresser', widthIn: 32, depthIn: 18, heightIn: 45, color: '#6a4932' },
  { name: 'Wide Dresser', style: 'dresser', widthIn: 48, depthIn: 18, heightIn: 32, color: '#7d5a3b' },
  { name: 'Slim Tower', style: 'dresser', widthIn: 20, depthIn: 17, heightIn: 48, color: '#ebe7e0' },
  { name: 'Nightstand', style: 'table', widthIn: 18, depthIn: 16, heightIn: 24, color: '#b88c5a' },
  { name: 'Bookshelf', style: 'bookshelf', widthIn: 30, depthIn: 12, heightIn: 60, color: '#7d5a3b' },
  { name: 'TV Console', style: 'cabinet', widthIn: 54, depthIn: 16, heightIn: 24, color: '#6a4932' },
  { name: 'Accent Chair', style: 'chair', widthIn: 26, depthIn: 26, heightIn: 32, color: '#6f8776' },
  { name: 'Storage Ottoman', style: 'sofa', widthIn: 34, depthIn: 20, heightIn: 18, color: '#4b4f56' },
  { name: 'Over-Toilet Rack', style: 'over-toilet', widthIn: 25, depthIn: 10, heightIn: 64, color: '#3f2d21' },
  { name: 'Gaming PC', style: 'pc-tower', widthIn: 9, depthIn: 19, heightIn: 20, color: '#2c2e31' },
];

export const CATALOG_PRESETS = EDITOR_CATALOG;

let nextFreeformCounter = 1;
export function makeFreeformId() {
  return `ff-${Date.now().toString(36)}-${(nextFreeformCounter++).toString(36)}`;
}

export function uniqueItemName(editorRoot, baseName, ignoreId = null) {
  const clean = (baseName || 'Custom item').trim() || 'Custom item';
  if (!editorRoot) return clean;
  const taken = new Set();
  for (const child of editorRoot.children) {
    if (ignoreId && child.userData?.spec?.id === ignoreId) continue;
    taken.add(child.name);
  }
  if (!taken.has(clean)) return clean;
  const stripped = clean.replace(/\s*\(\d+\)$/, '');
  let idx = 2;
  while (taken.has(`${stripped} (${idx})`)) idx++;
  return `${stripped} (${idx})`;
}

export function normalizeSpec(raw = {}, roomKey = 'bedroom') {
  const space = getRoomSpace(roomKey);
  const styleValid = EDITOR_STYLES.some((s) => s.id === raw.style) || raw.style === 'imported';
  const style = styleValid ? raw.style : 'box';
  const widthIn = THREE.MathUtils.clamp(Number(raw.widthIn) || 32, style === 'imported' ? 0.1 : 4, 120);
  const depthIn = THREE.MathUtils.clamp(Number(raw.depthIn) || 18, style === 'imported' ? 0.1 : 4, style === 'imported' ? 128 : 100);
  const imported = style === 'imported';
  const heightIn = THREE.MathUtils.clamp(Number(raw.heightIn) || 34, imported ? 0.1 : 2, 96);
  const elevationIn = THREE.MathUtils.clamp(Number(raw.elevationIn) || 0, 0, 84);
  const color = typeof raw.color === 'string' && /^#[0-9a-f]{6}$/i.test(raw.color) ? raw.color : '#6a4932';
  const x = Number.isFinite(Number(raw.x)) ? Number(raw.x) : space.spawn[0];
  const z = Number.isFinite(Number(raw.z)) ? Number(raw.z) : space.spawn[2];
  const yawDeg = Number.isFinite(Number(raw.yawDeg)) ? Number(raw.yawDeg) : 0;
  return {
    id: raw.id || makeFreeformId(),
    name: (raw.name || 'Custom piece').trim() || 'Custom piece',
    style,
    widthIn: Math.round(widthIn * 10) / 10,
    depthIn: Math.round(depthIn * 10) / 10,
    heightIn: Math.round(heightIn * 10) / 10,
    elevationIn: Math.round(elevationIn * 10) / 10,
    color,
    x,
    z,
    yawDeg: Math.round(yawDeg * 10) / 10,
    sourceKey: raw.sourceKey || null,
    sourceName: raw.sourceName || null,
    baseWidthIn: Number(raw.baseWidthIn) || widthIn,
    baseDepthIn: Number(raw.baseDepthIn) || depthIn,
    baseHeightIn: Number(raw.baseHeightIn) || heightIn,
  };
}

function makeMat(hex, roughness = 0.72, metalness = 0.03) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness, metalness, side: THREE.DoubleSide });
}

function addPart(parent, w, h, d, x, y, z, mat, radius = 0) {
  const safeW = Math.max(0.004, w);
  const safeH = Math.max(0.004, h);
  const safeD = Math.max(0.004, d);
  const r = radius > 0 ? Math.min(radius, safeW * 0.25, safeH * 0.25, safeD * 0.25) : 0;
  const geom = r > 0.001
    ? new RoundedBoxGeometry(safeW, safeH, safeD, 2, r)
    : new THREE.BoxGeometry(safeW, safeH, safeD);
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function finishProps(hex) {
  const found = EDITOR_FINISHES.find((f) => f.hex.toLowerCase() === hex.toLowerCase());
  return found || { roughness: 0.74, metalness: 0.04 };
}

function accentMetalFor(hex) {
  const c = new THREE.Color(hex);
  const lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  return lum < 0.25
    ? makeMat('#c29b57', 0.35, 0.72)
    : makeMat('#2f2a27', 0.42, 0.58);
}

function buildProceduralGeometry(spec) {
  const container = new THREE.Group();
  const W = unit(spec.widthIn);
  const D = unit(spec.depthIn);
  const H = unit(spec.heightIn);
  const props = finishProps(spec.color);
  const mainMat = makeMat(spec.color, props.roughness, props.metalness);
  const metalMat = accentMetalFor(spec.color);
  const darkMat = makeMat('#242220', 0.68, 0.08);
  const warmLinen = makeMat('#ebe6dc', 0.90, 0.01);
  const cushionColor = new THREE.Color(spec.color).lerp(new THREE.Color('#ffffff'), 0.12);
  const cushionMat = makeMat(`#${cushionColor.getHexString()}`, 0.88, 0.02);

  switch (spec.style) {
    case 'dresser': {
      const baseH = Math.min(H * 0.14, unit(3.0));
      const pullProj = Math.min(D * 0.05, unit(0.65));
      const bodyD = D - pullProj;
      const bodyH = H - baseH;
      const frontFaceD = Math.min(bodyD * 0.08, unit(0.75));
      const centerZ = -pullProj * 0.5;
      addPart(container, W * 0.94, baseH, bodyD * 0.90, 0, baseH * 0.5, centerZ, darkMat);
      addPart(container, W, bodyH, bodyD - frontFaceD, 0, baseH + bodyH * 0.5, centerZ - frontFaceD * 0.5, mainMat, unit(0.25));
      const rows = Math.max(2, Math.min(6, Math.round(spec.heightIn / 9)));
      const gap = Math.min(bodyH * 0.04, unit(0.35));
      const drawerH = (bodyH - gap * (rows + 1)) / rows;
      const faceZ = D * 0.5 - pullProj - frontFaceD * 0.5;
      const pullZ = D * 0.5 - pullProj * 0.5;
      for (let i = 0; i < rows; i++) {
        const y = baseH + gap + drawerH * 0.5 + i * (drawerH + gap);
        addPart(container, W - unit(0.9), drawerH, frontFaceD, 0, y, faceZ, mainMat, unit(0.18));
        addPart(container, Math.min(W * 0.34, unit(6.2)), Math.min(drawerH * 0.18, unit(0.5)), pullProj, 0, y, pullZ, metalMat);
      }
      break;
    }

    case 'desk': {
      const topT = Math.min(H * 0.16, unit(1.3));
      const legW = Math.min(W * 0.09, unit(2.0));
      const legD = Math.min(D * 0.88, D - unit(1.0));
      const legH = H - topT;
      addPart(container, W, topT, D, 0, H - topT * 0.5, 0, mainMat, unit(0.25));
      for (const sx of [-1, 1]) {
        const lx = sx * (W * 0.5 - legW * 0.5);
        addPart(container, legW, legH, legW, lx, legH * 0.5, 0, metalMat);
        addPart(container, legW * 1.15, unit(1.1), legD, lx, unit(0.55), 0, metalMat);
        addPart(container, legW * 1.1, unit(1.0), legD * 0.9, lx, legH - unit(0.5), 0, metalMat);
      }
      const barH = Math.min(legH * 0.18, unit(2.4));
      addPart(container, W - legW * 2, barH, unit(1.0), 0, legH - topT * 0.4 - barH * 0.5, -D * 0.36, metalMat);
      break;
    }

    case 'bed': {
      const baseH = Math.min(H * 0.28, unit(11.5));
      const mattH = Math.min(H * 0.30, unit(10.5));
      const headT = Math.min(D * 0.08, unit(3.8));
      const frameMat = makeMat('#4c3829', 0.72, 0.04);
      const blanketMat = makeMat(spec.color, 0.88, 0.01);
      addPart(container, W, H, headT, 0, H * 0.5, -D * 0.5 + headT * 0.5, frameMat, unit(0.4));
      const bodyD = D - headT;
      const bodyZ = headT * 0.5;
      addPart(container, W, baseH, bodyD, 0, baseH * 0.5, bodyZ, frameMat);
      const mattW = W - unit(1.2);
      const mattD = bodyD - unit(1.0);
      addPart(container, mattW, mattH, mattD, 0, baseH + mattH * 0.5, bodyZ, warmLinen, unit(0.8));
      addPart(container, mattW * 1.002, unit(1.8), mattD * 0.56, 0, baseH + mattH - unit(0.5), D * 0.5 - mattD * 0.28 - unit(0.3), blanketMat, unit(0.5));
      const pilW = Math.min(mattW * 0.38, unit(22));
      const pilH = Math.min(H - baseH - mattH, unit(5.5));
      const pilD = Math.min(mattD * 0.2, unit(14));
      if (pilH > unit(0.8)) {
        for (const sx of [-1, 1]) {
          addPart(container, pilW, pilH, pilD, sx * mattW * 0.24, baseH + mattH + pilH * 0.5, -D * 0.5 + headT + pilD * 0.55, warmLinen, unit(0.9));
        }
      }
      container.userData.mattTopY = baseH + mattH;
      container.userData.headboardLocalZ = -D * 0.5;
      break;
    }

    case 'bookshelf': {
      const th = Math.min(W * 0.06, D * 0.08, unit(0.85));
      const baseH = Math.min(H * 0.06, unit(2.2));
      const backT = Math.min(D * 0.08, unit(0.4));
      addPart(container, W, th, D, 0, H - th * 0.5, 0, mainMat);
      addPart(container, W, baseH, D, 0, baseH * 0.5, 0, mainMat);
      addPart(container, W - th * 0.4, H - baseH - th, backT, 0, baseH + (H - baseH - th) * 0.5, -D * 0.5 + backT * 0.5, mainMat);
      for (const sx of [-1, 1]) {
        addPart(container, th, H - baseH - th, D, sx * (W * 0.5 - th * 0.5), baseH + (H - baseH - th) * 0.5, 0, mainMat);
      }
      const shelves = Math.max(1, Math.min(5, Math.floor(spec.heightIn / 14)));
      const innerH = H - baseH - th;
      for (let i = 1; i <= shelves; i++) {
        const y = baseH + (innerH * i) / (shelves + 1);
        addPart(container, W - th * 2, th * 0.85, D - backT, 0, y, backT * 0.5, mainMat);
      }
      break;
    }

    case 'cabinet': {
      const legH = Math.min(H * 0.18, unit(4.0));
      const pullProj = Math.min(D * 0.05, unit(0.65));
      const bodyD = D - pullProj;
      const bodyH = H - legH;
      const doorT = Math.min(bodyD * 0.08, unit(0.75));
      const centerZ = -pullProj * 0.5;
      const legW = Math.min(W * 0.08, D * 0.16, unit(1.6));
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addPart(container, legW, legH, legW, sx * (W * 0.5 - legW), legH * 0.5, centerZ + sz * (bodyD * 0.5 - legW), metalMat);
        }
      }
      addPart(container, W, bodyH, bodyD - doorT, 0, legH + bodyH * 0.5, centerZ - doorT * 0.5, mainMat, unit(0.25));
      const doors = spec.widthIn >= 44 ? 3 : 2;
      const gap = unit(0.35);
      const doorW = (W - gap * (doors + 1)) / doors;
      const doorZ = D * 0.5 - pullProj - doorT * 0.5;
      const pullZ = D * 0.5 - pullProj * 0.5;
      for (let i = 0; i < doors; i++) {
        const x = -W * 0.5 + gap + doorW * 0.5 + i * (doorW + gap);
        addPart(container, doorW, bodyH - unit(1.2), doorT, x, legH + bodyH * 0.5, doorZ, mainMat, unit(0.18));
        addPart(container, unit(0.4), Math.min(bodyH * 0.34, unit(4.5)), pullProj, x + (i === doors - 1 ? -doorW * 0.3 : doorW * 0.3), legH + bodyH * 0.52, pullZ, metalMat);
      }
      break;
    }

    case 'over-toilet': {
      const legW = Math.min(W * 0.07, unit(1.2));
      const clearH = Math.min(H * 0.56, unit(35));
      const cabH = H - clearH;
      const pullD = Math.min(D * 0.05, unit(0.45));
      const doorD = D * 0.08;
      const cabD = D - doorD - pullD;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addPart(container, legW, clearH, legW, sx * (W * 0.5 - legW * 0.5), clearH * 0.5, sz * (D * 0.5 - legW * 0.5), mainMat);
        }
      }
      addPart(container, W - legW * 2, unit(1.0), legW, 0, unit(6), -D * 0.5 + legW * 0.5, mainMat);
      addPart(container, W, cabH, cabD, 0, clearH + cabH * 0.5, -D * 0.5 + cabD * 0.5, mainMat, unit(0.2));
      const doorW = (W - unit(0.8)) / 2;
      const doorZ = D * 0.5 - pullD - doorD * 0.5;
      const pullZ = D * 0.5 - pullD * 0.5;
      for (const sx of [-1, 1]) {
        addPart(container, doorW, cabH - unit(1.2), doorD, sx * (doorW * 0.5 + unit(0.15)), clearH + cabH * 0.5, doorZ, mainMat);
        addPart(container, unit(0.4), unit(2.8), pullD, sx * unit(1.4), clearH + cabH * 0.48, pullZ, metalMat);
      }
      break;
    }

    case 'table': {
      const topT = Math.min(H * 0.14, unit(1.25));
      const legW = Math.min(W * 0.1, D * 0.1, unit(1.5));
      const apronH = Math.min(H * 0.14, unit(2.4));
      addPart(container, W, topT, D, 0, H - topT * 0.5, 0, mainMat, unit(0.28));
      addPart(container, W - legW * 1.8, apronH, D - legW * 1.8, 0, H - topT - apronH * 0.5, 0, mainMat);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addPart(container, legW, H - topT, legW, sx * (W * 0.5 - legW * 0.7), (H - topT) * 0.5, sz * (D * 0.5 - legW * 0.7), metalMat);
        }
      }
      addPart(container, W - legW * 2.2, unit(0.75), D - legW * 2.2, 0, Math.min(H * 0.28, unit(6)), 0, mainMat);
      break;
    }

    case 'chair': {
      const legH = Math.min(H * 0.44, unit(14.5));
      const seatH = Math.min(H * 0.14, unit(4.0));
      const seatTop = legH + seatH;
      const backT = Math.min(D * 0.2, unit(4.2));
      const armW = Math.min(W * 0.14, unit(3.2));
      const legW = Math.min(W * 0.09, unit(1.6));
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addPart(container, legW, legH, legW, sx * (W * 0.5 - legW), legH * 0.5, sz * (D * 0.5 - legW), metalMat);
        }
      }
      addPart(container, W, seatH, D, 0, legH + seatH * 0.5, 0, cushionMat, unit(0.7));
      addPart(container, W, H - seatTop, backT, 0, seatTop + (H - seatTop) * 0.5, -D * 0.5 + backT * 0.5, cushionMat, unit(0.8));
      const armH = Math.min((H - seatTop) * 0.46, unit(7));
      for (const sx of [-1, 1]) {
        addPart(container, armW, armH, D - backT * 0.5, sx * (W * 0.5 - armW * 0.5), seatTop + armH * 0.5, backT * 0.25, cushionMat, unit(0.6));
      }
      break;
    }

    case 'sofa': {
      const legH = Math.min(H * 0.16, unit(2.8));
      const isOttoman = spec.heightIn <= 21;
      if (isOttoman) {
        addPart(container, W * 0.9, legH, D * 0.9, 0, legH * 0.5, 0, darkMat);
        addPart(container, W, H - legH, D, 0, legH + (H - legH) * 0.5, 0, cushionMat, unit(1.0));
      } else {
        const seatTop = Math.min(H * 0.55, unit(17.5));
        const armW = Math.min(W * 0.12, unit(5.5));
        const backT = Math.min(D * 0.24, unit(7.5));
        const armH = Math.min(H - legH, Math.max(seatTop - legH + unit(6), (H - legH) * 0.72));
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            addPart(container, unit(1.6), legH, unit(1.6), sx * (W * 0.5 - unit(2)), legH * 0.5, sz * (D * 0.5 - unit(2)), darkMat);
          }
          addPart(container, armW, armH, D, sx * (W * 0.5 - armW * 0.5), legH + armH * 0.5, 0, cushionMat, unit(0.8));
        }
        addPart(container, W - armW * 2, seatTop - legH, D, 0, legH + (seatTop - legH) * 0.5, 0, cushionMat, unit(0.7));
        addPart(container, W - armW * 2, H - seatTop, backT, 0, seatTop + (H - seatTop) * 0.5, -D * 0.5 + backT * 0.5, cushionMat, unit(0.9));
      }
      break;
    }

    case 'pc-tower': {
      const footH = Math.min(H * 0.06, unit(0.8));
      const glassMat = makeMat('#1d242c', 0.15, 0.35);
      const rgbMat = new THREE.MeshStandardMaterial({ color: '#c29b57', emissive: '#b57b42', emissiveIntensity: 0.95, roughness: 0.25 });
      addPart(container, W * 0.9, footH, D * 0.9, 0, footH * 0.5, 0, darkMat);
      addPart(container, W - unit(0.3), H - footH, D, 0, footH + (H - footH) * 0.5, 0, mainMat, unit(0.25));
      addPart(container, unit(0.3), H * 0.78, D * 0.78, W * 0.5 - unit(0.15), footH + (H - footH) * 0.5, 0, glassMat);
      addPart(container, W * 0.65, H * 0.78, unit(0.35), 0, footH + (H - footH) * 0.5, D * 0.5 - unit(0.18), rgbMat);
      break;
    }

    case 'box':
    default: {
      const plinthH = Math.min(H * 0.1, unit(1.6));
      addPart(container, W * 0.94, plinthH, D * 0.94, 0, plinthH * 0.5, 0, darkMat);
      addPart(container, W, H - plinthH, D, 0, plinthH + (H - plinthH) * 0.5, 0, mainMat, unit(0.35));
      break;
    }
  }

  return container;
}

function tagItemMeshes(group) {
  const id = group.userData?.spec?.id || null;
  group.traverse((o) => {
    if (o.isMesh) {
      o.userData.item = group.name;
      o.userData.freeformId = id;
    }
  });
}

export function clampToRoom(roomKey, group) {
  if (!group) return;
  const space = getRoomSpace(roomKey);
  const spec = group.userData?.spec || {};
  const elevY = (Number(spec.elevationIn) || 0) * INCH;
  group.position.y = space.floorY + elevY;
  group.position.x = THREE.MathUtils.clamp(group.position.x, space.bounds.minX - 0.15, space.bounds.maxX + 0.15);
  group.position.z = THREE.MathUtils.clamp(group.position.z, space.bounds.minZ - 0.15, space.bounds.maxZ + 0.15);
  group.rotation.x = 0;
  group.rotation.z = 0;
  if (group.userData.spec) {
    group.userData.spec.x = Math.round(group.position.x * 10000) / 10000;
    group.userData.spec.z = Math.round(group.position.z * 10000) / 10000;
    const deg = THREE.MathUtils.radToDeg(group.rotation.y);
    group.userData.spec.yawDeg = Math.round((((deg % 360) + 540) % 360 - 180) * 10) / 10;
  }
  group.updateMatrixWorld(true);
}

/** Create a bottom-pivoted 3D freeform furniture group matching W x D x H inches. */
export function createFreeformFurniture(rawSpec = {}, roomKey = 'bedroom') {
  const spec = normalizeSpec(rawSpec, roomKey);
  const group = new THREE.Group();
  group.name = spec.name;
  group.userData = { freeform: true, spec };
  const inner = buildProceduralGeometry(spec);
  inner.name = '__ff_geometry__';
  group.add(inner);
  if (Number.isFinite(inner.userData?.mattTopY)) group.userData.mattTopY = inner.userData.mattTopY;
  if (Number.isFinite(inner.userData?.headboardLocalZ)) group.userData.headboardLocalZ = inner.userData.headboardLocalZ;
  enableShadows(group);
  tagItemMeshes(group);
  const space = getRoomSpace(roomKey);
  group.position.set(spec.x, space.floorY + spec.elevationIn * INCH, spec.z);
  group.rotation.set(0, THREE.MathUtils.degToRad(spec.yawDeg), 0);
  clampToRoom(roomKey, group);
  return group;
}

function disposeChildren(object) {
  object.traverse((o) => {
    if (o.isMesh) {
      o.geometry?.dispose?.();
      if (Array.isArray(o.material)) o.material.forEach((m) => m?.dispose?.());
      else o.material?.dispose?.();
    }
  });
}

/** Rebuild or rescale a freeform item in place after inspector dimension/style changes. */
export function rebuildFreeformGeometry(group, patch = {}, roomKey = 'bedroom') {
  if (!group) return group;
  const prev = group.userData?.spec || {};
  const next = normalizeSpec({
    ...prev,
    ...patch,
    x: group.position.x,
    z: group.position.z,
    yawDeg: THREE.MathUtils.radToDeg(group.rotation.y),
  }, roomKey);
  group.name = next.name;
  group.userData.spec = next;

  const existingImported = next.style === 'imported' ? group.getObjectByName('__ff_imported__') : null;
  if (existingImported) {
    existingImported.scale.set(
      next.widthIn / (next.baseWidthIn || next.widthIn),
      next.heightIn / (next.baseHeightIn || next.heightIn),
      next.depthIn / (next.baseDepthIn || next.depthIn)
    );
  } else {
    while (group.children.length) {
      const child = group.children[0];
      disposeChildren(child);
      group.remove(child);
    }
    const inner = buildProceduralGeometry(next);
    inner.name = '__ff_geometry__';
    group.add(inner);
    if (Number.isFinite(inner.userData?.mattTopY)) group.userData.mattTopY = inner.userData.mattTopY;
    else delete group.userData.mattTopY;
    if (Number.isFinite(inner.userData?.headboardLocalZ)) group.userData.headboardLocalZ = inner.userData.headboardLocalZ;
    else delete group.userData.headboardLocalZ;
  }
  enableShadows(group);
  tagItemMeshes(group);
  const space = getRoomSpace(roomKey);
  group.position.y = space.floorY + next.elevationIn * INCH;
  group.rotation.set(0, THREE.MathUtils.degToRad(next.yawDeg), 0);
  clampToRoom(roomKey, group);
  return group;
}

function cloneGeometryTree(object) {
  const clone = object.clone(true);
  clone.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry = o.geometry.clone();
    o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
  });
  return clone;
}

/** Deep-clone all furniture groups from a preset room root into bottom-centered editable items. */
export function cloneRoomToFreeform(sourceRoot, roomKey = 'bedroom', sourceKey = null) {
  const groups = [];
  if (!sourceRoot) return groups;
  const space = getRoomSpace(roomKey);
  sourceRoot.updateMatrixWorld(true);

  const usedNames = new Set();
  for (const child of sourceRoot.children) {
    const clone = cloneGeometryTree(child);
    const box = new THREE.Box3().setFromObject(child);
    if (box.isEmpty()) continue;
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const pivotY = box.min.y;

    const wrapper = new THREE.Group();
    let name = child.name || 'Item';
    let suffix = 2;
    const baseName = name;
    while (usedNames.has(name)) name = `${baseName} (${suffix++})`;
    usedNames.add(name);
    wrapper.name = name;

    const inner = new THREE.Group();
    inner.name = '__ff_imported__';
    // Bake local offset relative to bottom-center in world axes so rotation happens around center.
    clone.updateMatrixWorld(true);
    inner.add(clone);
    const boxLocal = new THREE.Box3().setFromObject(inner);
    const localCenter = boxLocal.getCenter(new THREE.Vector3());
    clone.position.x -= localCenter.x;
    clone.position.z -= localCenter.z;
    clone.position.y -= boxLocal.min.y;
    wrapper.add(inner);

    const widthIn = Math.max(0.1, Math.round((size.x / INCH) * 10) / 10);
    const heightIn = Math.max(0.1, Math.round((size.y / INCH) * 10) / 10);
    const depthIn = Math.max(0.1, Math.round((size.z / INCH) * 10) / 10);
    const elevationIn = Math.max(0, Math.round(((pivotY - space.floorY) / INCH) * 10) / 10);

    const spec = normalizeSpec({
      id: makeFreeformId(),
      name,
      style: 'imported',
      sourceKey,
      sourceName: child.name,
      widthIn,
      depthIn,
      heightIn,
      baseWidthIn: widthIn,
      baseDepthIn: depthIn,
      baseHeightIn: heightIn,
      elevationIn,
      color: '#8a725c',
      x: center.x,
      z: center.z,
      yawDeg: 0,
    }, roomKey);
    wrapper.userData = { freeform: true, spec, walkThrough: child.userData.walkThrough };
    wrapper.position.set(center.x, space.floorY + elevationIn * INCH, center.z);
    enableShadows(wrapper);
    tagItemMeshes(wrapper);
    groups.push(wrapper);
  }
  return groups;
}

export function serializeFreeformItems(editorRoot, roomKey = 'bedroom') {
  const items = [];
  if (editorRoot) {
    for (const child of editorRoot.children) {
      const spec = child.userData?.spec;
      if (!spec) continue;
      items.push({
        ...spec,
        name: child.name,
        x: Math.round(child.position.x * 10000) / 10000,
        z: Math.round(child.position.z * 10000) / 10000,
        yawDeg: Math.round((((THREE.MathUtils.radToDeg(child.rotation.y) % 360) + 540) % 360 - 180) * 10) / 10,
      });
    }
  }
  return { version: 1, room: roomKey, items };
}

function inferStyleFromName(name = '') {
  const n = name.toLowerCase();
  if (n.includes('bed') && !n.includes('under-bed')) return 'bed';
  if (n.includes('desk')) return 'desk';
  if (n.includes('dresser') || n.includes('chest') || n.includes('storklinta') || n.includes('tower')) return 'dresser';
  if (n.includes('shelf') || n.includes('cube') || n.includes('book') || n.includes('shelves')) return 'bookshelf';
  if (n.includes('chair') || n.includes('swivel')) return 'chair';
  if (n.includes('ottoman') || n.includes('sofa') || n.includes('couch')) return 'sofa';
  if (n.includes('cabinet') || n.includes('console') || n.includes('tv')) return 'cabinet';
  if (n.includes('pc') || n.includes('tower')) return 'pc-tower';
  if (n.includes('table') || n.includes('stand')) return 'table';
  return 'box';
}

export function deserializeFreeformItems(snapshot, roomKey = 'bedroom', templateRoot = null) {
  const items = Array.isArray(snapshot?.items) ? snapshot.items : [];
  const tempRoot = new THREE.Group();
  const clonedTemplates = templateRoot ? cloneRoomToFreeform(templateRoot, roomKey, snapshot?.sourceKey || null) : [];
  const bySource = new Map(clonedTemplates.map((tpl) => [tpl.userData.spec.sourceName, tpl]));
  const usedTemplates = new Set();

  for (const raw of items) {
    const name = uniqueItemName(tempRoot, raw.name || 'Item');
    const template = raw.style === 'imported' && bySource.get(raw.sourceName);
    if (template) {
      const tpl = usedTemplates.has(template) ? cloneGeometryTree(template) : template;
      usedTemplates.add(template);
      const spec = normalizeSpec({
        ...tpl.userData.spec,
        ...raw,
        name,
        style: 'imported',
        baseWidthIn: tpl.userData.spec.baseWidthIn,
        baseDepthIn: tpl.userData.spec.baseDepthIn,
        baseHeightIn: tpl.userData.spec.baseHeightIn,
      }, roomKey);
      tpl.name = name;
      tpl.userData.spec = spec;
      tpl.position.set(spec.x, getRoomSpace(roomKey).floorY + spec.elevationIn * INCH, spec.z);
      tpl.rotation.set(0, THREE.MathUtils.degToRad(spec.yawDeg), 0);
      rebuildFreeformGeometry(tpl, spec, roomKey);
      tempRoot.add(tpl);
    } else {
      const fallbackStyle = raw.style === 'imported' ? inferStyleFromName(raw.name) : raw.style;
      const obj = createFreeformFurniture({ ...raw, name, style: fallbackStyle }, roomKey);
      tempRoot.add(obj);
    }
  }
  return [...tempRoot.children];
}
