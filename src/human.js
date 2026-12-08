import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OBB } from 'three/addons/math/OBB.js';
import { scanPlace } from './apartment.js';
import { computeSceneBoxes } from './collisions.js';
import { bath, living } from './common-measurements.js';

const INCH = 0.0254;
const CLEAR_RADIUS_IN = 9.0;     // Half of 18-in human shoulder width
const COMFORT_CLEAR_IN = 10.2;   // >= 20.4 in corridor feels comfortable face-forward
const TIGHT_CLEAR_IN = 6.2;      // < 12.4 in corridor triggers full sideways shimmy

const SHIMMY_MODES = {
  none: { id: 'none', label: 'Walk', minPassIn: 8.6, tightPassIn: 8.4, fallbackIn: 9.8, fallback2In: 9.5, enabled: false },
  normal: { id: 'normal', label: 'Shimmy', minPassIn: 6.2, tightPassIn: 4.2, fallbackIn: 9.6, fallback2In: 9.4, enabled: true },
  max: { id: 'max', label: 'Squeeze', minPassIn: 3.4, tightPassIn: 2.4, fallbackIn: 9.6, fallback2In: 9.4, enabled: true },
};

const SCENARIOS = {
  bedroom: [
    { id: 'entry-to-bed', label: 'Door → Bed' },
    { id: 'entry-to-desk', label: 'Door → Desk' },
    { id: 'bed-to-desk', label: 'Bed → Desk' },
    { id: 'entry-to-closet', label: 'Door → Closet' },
  ],
  bath: [
    { id: 'bath-routine', label: 'Enter → Toilet & shower' },
  ],
  living: [
    { id: 'living-lounge', label: 'Hall → Sectional sofa' },
    { id: 'living-entry-hall', label: 'Front door → Hall' },
  ],
};

export function getHumanScenarios(room) {
  return SCENARIOS[room] || [];
}

function pointInPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

function distToSegment(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const len2 = dx * dx + dz * dz;
  if (len2 <= 1e-10) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len2));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

function distToPolyEdge(x, z, poly) {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i];
    const [bx, bz] = poly[(i + 1) % poly.length];
    best = Math.min(best, distToSegment(x, z, ax, az, bx, bz));
  }
  return best;
}

function distToRectXZ(x, z, b) {
  const dx = x < b.min.x ? b.min.x - x : x > b.max.x ? x - b.max.x : 0;
  const dz = z < b.min.z ? b.min.z - z : z > b.max.z ? z - b.max.z : 0;
  if (dx > 0 || dz > 0) return Math.hypot(dx, dz);
  return -Math.min(x - b.min.x, b.max.x - x, z - b.min.z, b.max.z - z);
}

function roomPolygonWorld(room) {
  if (room === 'bedroom') {
    return [[0, 0], [128, 0], [128, 40], [136.4, 40], [136.4, 109.6], [16, 109.6], [16, 76], [0, 76]]
      .map(([u, v]) => [u * INCH, v * INCH]);
  }
  if (room === 'bath') {
    const { entry, back, vanityWall, aisleLeft, showerWall } = bath.envelope;
    const xs = bath.shower.xStart;
    return [
      [entry, vanityWall],
      [back, vanityWall],
      [back, showerWall],
      [xs, showerWall],
      [xs, aisleLeft],
      [entry, aisleLeft],
    ].map(([rx, ry]) => {
      const p = scanPlace(rx, ry, bath.floorZ);
      return [p[0], p[2]];
    });
  }
  const { west, east, north, south, hallEast, jogY } = living.floor;
  return [
    [west, south],
    [east, south],
    [east, jogY],
    [hallEast, jogY],
    [hallEast, north],
    [west, north],
  ].map(([rx, ry]) => {
    const p = scanPlace(rx, ry, living.floorZ);
    return [p[0], p[2]];
  });
}

function doorwayWorld(room) {
  if (room === 'bedroom') return { x: 10 * INCH, z: 58 * INCH, yaw: Math.PI / 2 };
  if (room === 'bath') {
    const p = scanPlace(bath.envelope.entry + 0.24, 1.12, bath.floorZ);
    return { x: p[0], z: p[2], yaw: -Math.PI / 2 };
  }
  const p = scanPlace(0.52, 2.05, living.floorZ);
  return { x: p[0], z: p[2], yaw: -Math.PI / 2 };
}

function collectObstacles(room, sceneRoot, closetOpen, floorY, shimmyMode = 'normal') {
  const raw = computeSceneBoxes(room, sceneRoot, { closetOpen });
  const out = [];
  const squeeze = shimmyMode === 'max';
  for (const entry of raw) {
    if (entry.name === 'Entry door swing' || entry.name === 'Bathroom door swing') continue;
    if (entry.name === 'Towel bar' || entry.name === 'Suction hooks' || entry.name === 'Shower basket') continue;
    if (entry.name === 'Under-bed bins') continue;
    if (entry.name === 'Left entry wall' || entry.name === 'Back wall' || entry.name === 'North wall') continue;

    const boxes = entry.meshBoxes?.length && (entry.name === 'Sectional sofa' || entry.name === 'Racing wheel and pedals' || entry.name === 'Round-table chairs' || entry.name === 'Brass arc floor lamp' || entry.name === 'Over-toilet shelves' || entry.name === 'Floor-standing cabinet' || entry.name.includes('over-toilet') || entry.name.includes('slatted') || entry.name.includes('rack'))
      ? entry.meshBoxes
      : [entry.box];
    const softInset = squeeze && entry.name === 'Laundry hamper'
      ? 2.6 * INCH
      : (squeeze && entry.name === 'Desk chair' ? 1.6 * INCH : 0);
    for (const b of boxes) {
      if (b.min.y > floorY + 1.65 || b.max.y < floorY + 0.04) continue;
      if (b.max.x - b.min.x < 0.015 || b.max.z - b.min.z < 0.015) continue;
      if (room === 'bath' && entry.name === 'Toilet pedestal') {
        const bowlFront = scanPlace(bath.toilet.x, bath.toilet.y + 0.39, bath.floorZ)[0];
        out.push({ name: entry.name, minX: Math.min(b.min.x, bowlFront), maxX: Math.max(b.max.x, bowlFront), minZ: b.min.z, maxZ: b.max.z });
      } else {
        out.push({
          name: entry.name,
          minX: b.min.x + softInset,
          maxX: b.max.x - softInset,
          minZ: b.min.z + softInset,
          maxZ: b.max.z - softInset,
        });
      }
    }
  }
  return out;
}

function clearanceAt(x, z, poly, obstacles) {
  if (!pointInPoly(x, z, poly)) return -1;
  let best = distToPolyEdge(x, z, poly);
  for (const obs of obstacles) {
    const d = distToRectXZ(x, z, { min: { x: obs.minX, z: obs.minZ }, max: { x: obs.maxX, z: obs.maxZ } });
    if (d < best) best = d;
  }
  return best / INCH;
}

function findPath(start, goal, poly, obstacles, allowPortal = null, shimmyMode = 'normal') {
  const cfg = SHIMMY_MODES[shimmyMode] || SHIMMY_MODES.normal;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const [px, pz] of poly) {
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (pz < minZ) minZ = pz;
    if (pz > maxZ) maxZ = pz;
  }
  const step = 2.0 * INCH;
  const cols = Math.max(4, Math.ceil((maxX - minX) / step) + 1);
  const rows = Math.max(4, Math.ceil((maxZ - minZ) / step) + 1);
  const clear = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const z = minZ + r * step;
    for (let c = 0; c < cols; c++) {
      const x = minX + c * step;
      if (!pointInPoly(x, z, poly)) {
        clear[r * cols + c] = -1;
        continue;
      }
      let edgeD = distToPolyEdge(x, z, poly);
      if (allowPortal && Math.hypot(x - allowPortal.x, z - allowPortal.z) < 0.18) {
        edgeD = Math.max(edgeD, 11 * INCH);
      }
      let obsD = edgeD;
      for (const o of obstacles) {
        const d = distToRectXZ(x, z, { min: { x: o.minX, z: o.minZ }, max: { x: o.maxX, z: o.maxZ } });
        if (d < obsD) obsD = d;
      }
      clear[r * cols + c] = obsD / INCH;
    }
  }

  const nearestCell = (pt, minAllowedIn = -0.5) => {
    let bestIdx = -1, bestScore = Infinity;
    const rc = Math.round((pt.z - minZ) / step);
    const cc = Math.round((pt.x - minX) / step);
    for (let r = Math.max(0, rc - 6); r <= Math.min(rows - 1, rc + 6); r++) {
      for (let c = Math.max(0, cc - 6); c <= Math.min(cols - 1, cc + 6); c++) {
        const idx = r * cols + c;
        if (clear[idx] < minAllowedIn) continue;
        const dx = minX + c * step - pt.x, dz = minZ + r * step - pt.z;
        const d = Math.hypot(dx, dz);
        if (d < bestScore) { bestScore = d; bestIdx = idx; }
      }
    }
    return bestIdx;
  };

  const startIdx = nearestCell(start, 2.0);
  const goalIdx = nearestCell(goal, 2.0);
  if (startIdx < 0 || goalIdx < 0) return { points: [start, goal], minClearIn: 0, pinchItem: 'Wall / fixture', blocked: true };

  const runAStar = (minPassIn) => {
    const gScore = new Float32Array(cols * rows).fill(Infinity);
    const parent = new Int32Array(cols * rows).fill(-1);
    const closed = new Uint8Array(cols * rows);
    gScore[startIdx] = 0;
    const gr = Math.floor(goalIdx / cols), gc = goalIdx % cols;
    const heap = [[Math.hypot(gc - (startIdx % cols), gr - Math.floor(startIdx / cols)), startIdx]];
    const push = (item) => {
      heap.push(item);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p][0] <= heap[i][0]) break;
        [heap[p], heap[i]] = [heap[i], heap[p]];
        i = p;
      }
    };
    const pop = () => {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let i = 0;
        while (true) {
          let l = i * 2 + 1, r = l + 1, m = i;
          if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
          if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
          if (m === i) break;
          [heap[i], heap[m]] = [heap[m], heap[i]];
          i = m;
        }
      }
      return top;
    };

    const dirs = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
    while (heap.length) {
      const [, cur] = pop();
      if (cur === goalIdx) {
        const pts = [];
        let minC = Infinity;
        let p = cur;
        while (p !== -1) {
          const r = Math.floor(p / cols), c = p % cols;
          const clr = clear[p];
          if (clr < minC) minC = clr;
          pts.push({ x: minX + c * step, z: minZ + r * step, clearIn: clr });
          p = parent[p];
        }
        pts.reverse();
        return { points: pts, minClearIn: minC, blocked: minC < cfg.tightPassIn };
      }
      if (closed[cur]) continue;
      closed[cur] = 1;
      const cr = Math.floor(cur / cols), cc = cur % cols;
      for (const [dc, dr, dist] of dirs) {
        const nc = cc + dc, nr = cr + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const nIdx = nr * cols + nc;
        if (closed[nIdx]) continue;
        const clr = clear[nIdx];
        if (clr < minPassIn) continue;
        const tightPenalty = clr < COMFORT_CLEAR_IN ? (COMFORT_CLEAR_IN - clr) * 3.0 : 0;
        const cand = gScore[cur] + dist + tightPenalty;
        if (cand < gScore[nIdx]) {
          gScore[nIdx] = cand;
          parent[nIdx] = cur;
          push([cand + Math.hypot(gc - nc, gr - nr), nIdx]);
        }
      }
    }
    return null;
  };

  const runReachableFallback = (minPassIn) => {
    const visited = new Uint8Array(cols * rows);
    const parent = new Int32Array(cols * rows).fill(-1);
    const queue = [startIdx];
    visited[startIdx] = 1;
    const gr = Math.floor(goalIdx / cols), gc = goalIdx % cols;
    let bestIdx = startIdx;
    let bestGoalDist = Math.hypot(gc - (startIdx % cols), gr - Math.floor(startIdx / cols));
    let head = 0;
    const dirs4 = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    while (head < queue.length) {
      const cur = queue[head++];
      const cr = Math.floor(cur / cols), cc = cur % cols;
      const gd = Math.hypot(gc - cc, gr - cr);
      if (gd < bestGoalDist) { bestGoalDist = gd; bestIdx = cur; }
      for (const [dc, dr] of dirs4) {
        const nc = cc + dc, nr = cr + dr;
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const nIdx = nr * cols + nc;
        if (visited[nIdx] || clear[nIdx] < minPassIn) continue;
        visited[nIdx] = 1;
        parent[nIdx] = cur;
        queue.push(nIdx);
      }
    }
    const pts = [];
    let minC = Infinity;
    let p = bestIdx;
    while (p !== -1) {
      const r = Math.floor(p / cols), c = p % cols;
      if (clear[p] < minC) minC = clear[p];
      pts.push({ x: minX + c * step, z: minZ + r * step, clearIn: clear[p] });
      p = parent[p];
    }
    pts.reverse();
    if (pts.length < 2) pts.push({ ...pts[0] });
    return { points: pts, minClearIn: Math.min(minC, TIGHT_CLEAR_IN - 0.5), blocked: true };
  };

  let res = runAStar(cfg.minPassIn);
  if (!res && cfg.tightPassIn < cfg.minPassIn) res = runAStar(cfg.tightPassIn);
  let pinchItem = 'Clear';
  if (!res) {
    res = runReachableFallback(cfg.fallbackIn);
    if (res.points.length <= 2) res = runReachableFallback(cfg.fallback2In);
    const last = res.points.at(-1);
    let bestD = Infinity;
    for (const o of obstacles) {
      const d = Math.abs(distToRectXZ(last.x, last.z, { min: { x: o.minX, z: o.minZ }, max: { x: o.maxX, z: o.maxZ } }));
      if (d < bestD) { bestD = d; pinchItem = o.name; }
    }
    if (pinchItem === 'Clear') pinchItem = 'Blocked corridor';
    return { ...res, pinchItem };
  }

  if (res.minClearIn < COMFORT_CLEAR_IN) {
    let worstPt = res.points[0];
    for (const p of res.points) if (p.clearIn < worstPt.clearIn) worstPt = p;
    let bestD = Infinity;
    for (const o of obstacles) {
      const d = Math.abs(distToRectXZ(worstPt.x, worstPt.z, { min: { x: o.minX, z: o.minZ }, max: { x: o.maxX, z: o.maxZ } }));
      if (d < bestD) { bestD = d; pinchItem = o.name; }
    }
  }
  return { ...res, pinchItem };
}

function smoothPath(pts) {
  if (pts.length <= 2) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    out.push({
      x: a.x * 0.22 + b.x * 0.56 + c.x * 0.22,
      z: a.z * 0.22 + b.z * 0.56 + c.z * 0.22,
      clearIn: b.clearIn,
    });
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function measureBedGeometry(bedObj, bb, option) {
  bedObj.updateMatrixWorld(true);
  const cx = (bb.min.x + bb.max.x) / 2;
  const cz = (bb.min.z + bb.max.z) / 2;
  const bw = bb.max.x - bb.min.x;
  const bd = bb.max.z - bb.min.z;
  const bedArea = Math.max(0.01, bw * bd);

  let mattTop = Number.isFinite(bedObj.userData?.mattTopY)
    ? bb.min.y + bedObj.userData.mattTopY
    : null;

  if (!Number.isFinite(mattTop)) {
    let bestY = -Infinity;
    const cBox = new THREE.Box3();
    bedObj.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      cBox.setFromObject(o);
      const area = Math.max(0, cBox.max.x - cBox.min.x) * Math.max(0, cBox.max.z - cBox.min.z);
      const relTop = cBox.max.y - bb.min.y;
      if (area >= bedArea * 0.28 && relTop >= 14 * INCH && relTop <= 30 * INCH) {
        bestY = Math.max(bestY, cBox.max.y);
      }
    });
    mattTop = Number.isFinite(bestY) && bestY > -Infinity
      ? THREE.MathUtils.clamp(bestY, bb.min.y + 20 * INCH, bb.min.y + 29 * INCH)
      : bb.min.y + 25.0 * INCH;
  }

  let hx = null;
  let hz = null;
  if (Number.isFinite(bedObj.userData?.headboardLocalZ)) {
    const hb = new THREE.Vector3(0, 0, bedObj.userData.headboardLocalZ);
    bedObj.localToWorld(hb);
    hx = hb.x;
    hz = hb.z;
  } else {
    const v = new THREE.Vector3();
    for (const threshIn of [4.5, 1.2]) {
      let sx = 0, sz = 0, cnt = 0;
      bedObj.traverse((o) => {
        const pos = o.isMesh && o.geometry?.getAttribute?.('position');
        if (!pos) return;
        const step = Math.max(1, Math.floor(pos.count / 900));
        for (let i = 0; i < pos.count; i += step) {
          v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          if (v.y > mattTop + threshIn * INCH) {
            sx += v.x;
            sz += v.z;
            cnt++;
          }
        }
      });
      if (cnt >= 4) {
        hx = sx / cnt;
        hz = sz / cnt;
        break;
      }
    }
  }

  let dirX = 0, dirZ = 1;
  let headCrownX = cx, headCrownZ = cz;
  if (bw > bd) {
    const headAtMaxX = hx !== null ? hx >= cx : true;
    dirX = headAtMaxX ? -1 : 1;
    dirZ = 0;
    headCrownX = headAtMaxX ? bb.max.x - 11.5 * INCH : bb.min.x + 11.5 * INCH;
    headCrownZ = cz;
  } else {
    const headAtMinZ = hz !== null ? hz <= cz : option?.key === 'window-bed';
    dirX = 0;
    dirZ = headAtMinZ ? 1 : -1;
    headCrownX = cx;
    headCrownZ = headAtMinZ ? bb.min.z + 11.5 * INCH : bb.max.z - 11.5 * INCH;
  }
  return { cx, cz, bw, bd, mattTop, headCrownX, headCrownZ, dirX, dirZ };
}

function getBedroomTargets(option, sceneRoot, poly, obstacles, doorway, fromPt = doorway, shimmyMode = 'normal') {
  const cfg = SHIMMY_MODES[shimmyMode] || SHIMMY_MODES.normal;
  const bedObj = sceneRoot.getObjectByName('Bed') || sceneRoot.children.find((c) => c.userData?.spec?.style === 'bed' || /\bbed\b/i.test(c.name));
  const chairObj = sceneRoot.getObjectByName('Desk chair') || sceneRoot.children.find((c) => c.userData?.spec?.style === 'chair' || /\bchair\b/i.test(c.name));
  const deskObj = sceneRoot.getObjectByName('Desk & monitors') || sceneRoot.children.find((c) => c.userData?.spec?.style === 'desk' || /\bdesk\b/i.test(c.name));

  let bedTarget = null;
  if (bedObj) {
    const bb = new THREE.Box3().setFromObject(bedObj);
    const { cx, cz, bw, bd, mattTop, headCrownX, headCrownZ, dirX, dirZ } = measureBedGeometry(bedObj, bb, option);

    const offset = 13.5 * INCH;
    const clampZ = THREE.MathUtils.clamp(doorway.z, bb.min.z + 18 * INCH, bb.max.z - 22 * INCH);
    const footX = dirX < 0 ? bb.min.x : bb.max.x;
    const footEdgeX = dirX < 0 ? bb.min.x + 9 * INCH : bb.max.x - 9 * INCH;
    const footSignX = dirX < 0 ? -1 : 1;
    const candidates = bw > bd
      ? [
          { x: cx - bw * 0.06, z: bb.min.z - offset, edgeZ: bb.min.z + 9 * INCH, edgeX: cx - bw * 0.06, side: true },
          { x: cx - bw * 0.14, z: bb.min.z - offset, edgeZ: bb.min.z + 9 * INCH, edgeX: cx - bw * 0.14, side: true },
          { x: cx, z: bb.max.z + offset, edgeZ: bb.max.z - 9 * INCH, edgeX: cx, side: true },
          { x: footX + footSignX * offset, z: clampZ, edgeX: footEdgeX, edgeZ: clampZ, side: false },
          { x: footX + footSignX * offset, z: cz, edgeX: footEdgeX, edgeZ: cz, side: false },
        ]
      : [
          { x: bb.min.x - offset, z: clampZ, edgeX: bb.min.x + 9 * INCH, edgeZ: clampZ, side: true },
          { x: bb.min.x - offset, z: cz, edgeX: bb.min.x + 9 * INCH, edgeZ: cz, side: true },
          { x: bb.max.x + offset, z: cz, edgeX: bb.max.x - 9 * INCH, edgeZ: cz, side: true },
          { x: cx, z: dirZ > 0 ? bb.max.z + offset : bb.min.z - offset, edgeX: cx, edgeZ: dirZ > 0 ? bb.max.z - 10 * INCH : bb.min.z + 10 * INCH, side: false },
        ];
    let bestCand = candidates[0], bestScore = -999;
    for (const c of candidates) {
      const localClr = clearanceAt(c.x, c.z, poly, obstacles);
      if (localClr < 2.0) continue;
      const route = findPath(fromPt, { x: c.x, z: c.z }, poly, obstacles, doorway, shimmyMode);
      const score = (route.blocked ? -500 : 100) + (c.side ? 40 : 0) + route.minClearIn * 2 + localClr;
      if (score > bestScore) { bestScore = score; bestCand = c; }
    }
    const standYaw = Math.atan2(bestCand.x - bestCand.edgeX, bestCand.z - bestCand.edgeZ);
    const lieYaw = Math.atan2(dirX, dirZ);
    bedTarget = {
      approach: { x: bestCand.x, z: bestCand.z },
      edge: { x: bestCand.edgeX, z: bestCand.edgeZ },
      headCrown: { x: headCrownX, z: headCrownZ },
      dir: { x: dirX, z: dirZ },
      center: { x: cx, z: cz },
      mattTop,
      standYaw,
      lieYaw,
    };
  }

  let chairTarget = null;
  if (chairObj) {
    const cb = new THREE.Box3().setFromObject(chairObj);
    const db = deskObj ? new THREE.Box3().setFromObject(deskObj) : null;
    const cx = (cb.min.x + cb.max.x) / 2;
    const cz = (cb.min.z + cb.max.z) / 2;
    const dx = db ? (db.min.x + db.max.x) / 2 - cx : 0;
    const dz = db ? (db.min.z + db.max.z) / 2 - cz : -1;
    const sitYaw = Math.abs(dx) >= Math.abs(dz)
      ? (dx >= 0 ? Math.PI / 2 : -Math.PI / 2)
      : (dz >= 0 ? 0 : Math.PI);
    // Keep pelvis forward of chair backrest while keeping seated knees clear of desk front edge
    const seatBackOffset = 4.2 * INCH;
    let seatX = cx - Math.sin(sitYaw) * seatBackOffset;
    let seatZ = cz - Math.cos(sitYaw) * seatBackOffset;
    if (db) {
      const deskClear = 12.2 * INCH;
      if (Math.abs(Math.sin(sitYaw)) > 0.5) {
        seatX = Math.sin(sitYaw) > 0 ? Math.min(seatX, db.min.x - deskClear) : Math.max(seatX, db.max.x + deskClear);
      } else {
        seatZ = Math.cos(sitYaw) > 0 ? Math.min(seatZ, db.min.z - deskClear) : Math.max(seatZ, db.max.z + deskClear);
      }
    }
    if (distToPolyEdge(seatX, seatZ, poly) < 11.1 * INCH) {
      // Nudge inward away from nearby perimeter wall so seated shoulders & legs never touch drywall
      const step = 0.6 * INCH;
      for (const [ox, oz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        for (let m = 1; m <= 6; m++) {
          const tx = seatX + ox * step * m;
          const tz = seatZ + oz * step * m;
          if (distToPolyEdge(tx, tz, poly) >= 11.1 * INCH) {
            seatX = tx;
            seatZ = tz;
            break;
          }
        }
        if (distToPolyEdge(seatX, seatZ, poly) >= 11.1 * INCH) break;
      }
    }
    const spots = [];
    for (const pad of (shimmyMode === 'max' ? [10.5 * INCH, 7.2 * INCH, 4.5 * INCH] : [10.5 * INCH, 7.2 * INCH])) {
      spots.push(
        { x: cb.min.x - pad, z: cz },
        { x: cb.min.x - pad, z: cb.max.z - 6.0 * INCH },
        { x: cb.min.x - pad, z: cz - 3.5 * INCH },
        { x: seatX, z: cb.max.z + pad },
        { x: seatX, z: cb.min.z - pad },
        { x: cb.min.x - pad, z: seatZ },
        { x: cb.max.x + pad, z: seatZ },
        { x: cb.max.x + pad, z: cz },
        { x: cx, z: cb.max.z + pad },
        { x: cx, z: cb.min.z - pad },
        { x: cx - Math.sin(sitYaw) * (Math.hypot(cb.max.x - cb.min.x, cb.max.z - cb.min.z) * 0.45 + pad), z: cz - Math.cos(sitYaw) * (Math.hypot(cb.max.x - cb.min.x, cb.max.z - cb.min.z) * 0.45 + pad) }
      );
    }
    const nonChairObstacles = obstacles.filter((o) => o.name !== (chairObj?.name || 'Desk chair'));
    let bestSpot = spots[0], bestClr = -999;
    for (const s of spots) {
      const clr = clearanceAt(s.x, s.z, poly, obstacles);
      const wallClr = distToPolyEdge(s.x, s.z, poly);
      if (clr < cfg.tightPassIn || wallClr < 8.4 * INCH) continue;
      const route = findPath(fromPt, { x: s.x, z: s.z }, poly, obstacles, doorway, shimmyMode);
      const midClr = clearanceAt((s.x + seatX) / 2, (s.z + seatZ) / 2, poly, nonChairObstacles);
      const score = (route.blocked ? -500 : 100) + clr - (midClr < cfg.tightPassIn ? 300 : 0);
      if (score > bestClr) { bestClr = score; bestSpot = s; }
    }
    chairTarget = {
      approach: bestSpot,
      seat: { x: seatX, z: seatZ },
      seatY: cb.min.y + 19.5 * INCH,
      sitYaw,
    };
  }

  return { bedTarget, chairTarget, doorway, bedName: bedObj?.name || 'Bed', chairName: chairObj?.name || 'Desk chair' };
}

function computeShimmyMeta(samples, room, shimmyMode) {
  if (shimmyMode === 'none') return { shimmyPct: 0, shimmyLabel: 'Walkable' };
  const pts = samples || [];
  if (!pts.length) return { shimmyPct: 0, shimmyLabel: 'Walkable' };
  let tightCount = 0;
  for (const pt of pts) {
    if (room === 'bath' || pt.clearIn < COMFORT_CLEAR_IN) tightCount++;
  }
  const shimmyPct = Math.round((tightCount / pts.length) * 100);
  const shimmyLabel = shimmyPct === 0
    ? 'Walkable'
    : shimmyPct <= 35
      ? 'Light shimmy'
      : shimmyPct <= 70
        ? 'Shimmy req.'
        : (shimmyMode === 'max' ? 'Heavy squeeze' : 'Full shimmy');
  return { shimmyPct, shimmyLabel };
}

/** Plan ergonomic simulation path + action keyframes across real scene bounds. */
export function planHumanSimulation(room, option, scenarioId, sceneRoot, closetOpen = true, shimmyMode = 'normal') {
  const modeKey = SHIMMY_MODES[shimmyMode] ? shimmyMode : 'normal';
  const cfg = SHIMMY_MODES[modeKey];
  const scenarios = getHumanScenarios(room);
  const chosen = scenarios.find((s) => s.id === scenarioId) || scenarios[0];
  const poly = roomPolygonWorld(room);
  const doorway = doorwayWorld(room);
  const floorY = room === 'bedroom' ? 0 : scanPlace(0, 0, room === 'bath' ? bath.floorZ : living.floorZ)[1];

  if (room === 'bath') {
    const obs = collectObstacles('bath', sceneRoot, closetOpen, floorY, modeKey);
    const start = doorway;
    const pVanity = scanPlace(bath.vanity.x + 0.04, 1.05, bath.floorZ);
    const pPastDoor = scanPlace(bath.shower.xStart + 0.08, 1.14, bath.floorZ);
    const pToilet = scanPlace(bath.toilet.x - 0.05, 1.18, bath.floorZ);
    const pShower = scanPlace(bath.toilet.x + 0.04, 1.18, bath.floorZ);
    const waypoints = [
      { x: start.x, z: start.z },
      { x: pVanity[0], z: pVanity[2] },
      { x: pPastDoor[0], z: pPastDoor[2] },
      { x: pToilet[0], z: pToilet[2] },
      { x: pShower[0], z: pShower[2] },
    ];
    const samples = [];
    let minClearIn = Infinity;
    let pinchItem = 'Clear';
    let anyBlocked = false;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const seg = findPath(waypoints[i], waypoints[i + 1], poly, obs, start, modeKey);
      if (seg.minClearIn < minClearIn) { minClearIn = seg.minClearIn; pinchItem = seg.pinchItem; }
      if (seg.blocked) anyBlocked = true;
      samples.push(...(i ? seg.points.slice(1) : seg.points));
      if (seg.blocked) break;
    }
    const smoothed = smoothPath(samples);
    const { shimmyPct, shimmyLabel } = computeShimmyMeta(smoothed, room, modeKey);
    const blocked = anyBlocked || minClearIn < cfg.tightPassIn;
    return {
      room,
      scenarioId: chosen.id,
      label: chosen.label,
      floorY,
      closetOpen,
      shimmyMode: modeKey,
      shimmyPct,
      shimmyLabel,
      minClearIn: Number(minClearIn.toFixed(1)),
      pinchItem,
      blocked,
      tight: minClearIn < COMFORT_CLEAR_IN,
      samples: smoothed,
      mode: 'bath-stand',
      startPose: { type: 'stand', x: start.x, z: start.z, yaw: -Math.PI / 2 },
      endPose: { type: 'stand', x: pToilet[0], z: pToilet[2], yaw: Math.PI / 2 },
      summary: blocked ? `Blocked (${minClearIn.toFixed(1)} in)` : `Path ${minClearIn.toFixed(1)} in`,
    };
  }

  if (room === 'living') {
    const obs = collectObstacles('living', sceneRoot, closetOpen, floorY, modeKey);
    const walkOnly = chosen.id === 'living-entry-hall';
    const pEntry = scanPlace(-1.42, living.floor.south + .46, living.floorZ);
    const start = walkOnly ? { x: pEntry[0], z: pEntry[2], yaw: Math.PI / 2 } : doorway;
    const pGoal = scanPlace(-0.24, -1.82, living.floorZ);
    const to = walkOnly ? doorway : { x: pGoal[0], z: pGoal[2] };
    const seg = findPath(start, to, poly, obs, start, modeKey);
    const smoothed = smoothPath(seg.points);
    const { shimmyPct, shimmyLabel } = computeShimmyMeta(smoothed, room, modeKey);
    const pSeat = scanPlace(-0.15, -1.25, living.floorZ);
    return {
      room,
      scenarioId: chosen.id,
      label: chosen.label,
      floorY,
      closetOpen,
      shimmyMode: modeKey,
      shimmyPct,
      shimmyLabel,
      minClearIn: Number(seg.minClearIn.toFixed(1)),
      pinchItem: seg.pinchItem,
      blocked: seg.blocked,
      tight: seg.minClearIn < COMFORT_CLEAR_IN,
      samples: smoothed,
      mode: walkOnly || seg.blocked ? 'walk' : 'walk-to-sit',
      startPose: { type: 'stand', ...start },
      endPose: walkOnly ? { type: 'stand', ...to } : {
        type: 'sit', x: pSeat[0], z: pSeat[2], yaw: -Math.PI / 2, seatY: floorY + 0.46,
      },
      summary: `Path ${seg.minClearIn.toFixed(1)} in`,
    };
  }

  const obsAll = collectObstacles('bedroom', sceneRoot, closetOpen, floorY, modeKey);
  const { bedTarget, chairTarget, bedName, chairName } = getBedroomTargets(option, sceneRoot, poly, obsAll, doorway, doorway, modeKey);

  let from = doorway;
  let to = doorway;
  let startPose = { type: 'stand', x: doorway.x, z: doorway.z, yaw: doorway.yaw };
  let endPose = { type: 'stand', x: doorway.x, z: doorway.z, yaw: doorway.yaw };
  let mode = 'walk';
  const walkObs = obsAll;

  if (chosen.id === 'entry-to-bed' && bedTarget) {
    from = doorway;
    to = bedTarget.approach;
    mode = 'walk-to-bed';
    endPose = { type: 'bed', edge: bedTarget.edge, headCrown: bedTarget.headCrown, dir: bedTarget.dir, center: bedTarget.center, mattTop: bedTarget.mattTop, standYaw: bedTarget.standYaw, lieYaw: bedTarget.lieYaw };
  } else if (chosen.id === 'entry-to-desk' && chairTarget) {
    from = doorway;
    to = chairTarget.approach;
    mode = 'walk-to-sit';
    endPose = { type: 'sit', x: chairTarget.seat.x, z: chairTarget.seat.z, yaw: chairTarget.sitYaw, seatY: chairTarget.seatY };
  } else if (chosen.id === 'bed-to-desk' && bedTarget && chairTarget) {
    from = bedTarget.approach;
    to = chairTarget.approach;
    mode = 'bed-to-sit';
    startPose = { type: 'bed', edge: bedTarget.edge, headCrown: bedTarget.headCrown, dir: bedTarget.dir, center: bedTarget.center, mattTop: bedTarget.mattTop, standYaw: bedTarget.standYaw, lieYaw: bedTarget.lieYaw };
    endPose = { type: 'sit', x: chairTarget.seat.x, z: chairTarget.seat.z, yaw: chairTarget.sitYaw, seatY: chairTarget.seatY };
  } else if (chosen.id === 'entry-to-closet') {
    from = doorway;
    to = { x: 42.5 * INCH, z: 81.5 * INCH };
    mode = 'walk';
    endPose = { type: 'stand', x: to.x, z: to.z, yaw: -Math.PI / 2 };
  }

  const seg = findPath(from, to, poly, walkObs, from === doorway ? doorway : null, modeKey);
  const smoothed = smoothPath(seg.points);
  const minClr = Number(seg.minClearIn.toFixed(1));
  if (seg.blocked) {
    mode = 'walk';
    const last = smoothed.at(-1) || from;
    const prev = smoothed.at(-2) || from;
    endPose = { type: 'stand', x: last.x, z: last.z, yaw: Math.atan2(last.x - prev.x, last.z - prev.z) };
  }
  const { shimmyPct, shimmyLabel } = computeShimmyMeta(smoothed, room, modeKey);
  return {
    room,
    scenarioId: chosen.id,
    label: chosen.label,
    floorY,
    closetOpen,
    shimmyMode: modeKey,
    shimmyPct,
    shimmyLabel,
    minClearIn: minClr,
    pinchItem: seg.pinchItem,
    blocked: seg.blocked,
    tight: minClr < COMFORT_CLEAR_IN,
    samples: smoothed,
    mode,
    bedName,
    chairName,
    startPose,
    endPose,
    summary: seg.blocked ? `Path blocked (${minClr} in)` : `Path ${minClr} in`,
  };
}

function buildWallSlabs(segments, floorY, heightM = 2.26, thickness = 0.05) {
  const meshes = [];
  const mat = new THREE.MeshBasicMaterial();
  for (const [ax, az, bx, bz] of segments) {
    const dx = bx - ax, dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, heightM, thickness), mat);
    m.position.set((ax + bx) / 2, floorY + heightM / 2, (az + bz) / 2);
    m.rotation.y = -Math.atan2(dz, dx);
    m.updateMatrixWorld(true);
    meshes.push(m);
  }
  return meshes;
}

function colliderFromMeshes(name, meshes) {
  if (!meshes.length) return null;
  const flat = [];
  const box = new THREE.Box3();
  for (const m of meshes) {
    m.updateMatrixWorld(true);
    if (!m.geometry?.attributes?.position?.count) continue;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const attr of Object.keys(g.attributes)) {
      if (attr !== 'position') g.deleteAttribute(attr);
    }
    g.applyMatrix4(m.matrixWorld);
    flat.push(g);
    box.expandByObject(m);
  }
  if (!flat.length) return null;
  const geom = flat.length === 1 ? flat[0] : mergeGeometries(flat, false);
  if (flat.length > 1) for (const g of flat) g.dispose();
  if (!geom?.attributes?.position?.count) return null;
  const bvh = new MeshBVH(geom);
  return { name, bvh, box };
}

/** Build triangle-accurate MeshBVH colliders for furniture, fixtures, doors, and perimeter walls. */
export function buildSceneColliders(room, sceneRoot, { envRoot = null, closetModel = null, closetOpen = true } = {}) {
  const colliders = [];
  const floorY = room === 'bedroom' ? 0 : scanPlace(0, 0, room === 'bath' ? bath.floorZ : living.floorZ)[1];

  const addGroupCollider = (name, rootObj, skipNonObstacle = true) => {
    if (!rootObj) return;
    const meshes = [];
    rootObj.traverse((o) => {
      if (!o.isMesh) return;
      if (skipNonObstacle && o.userData.nonObstacle) return;
      meshes.push(o);
    });
    const col = colliderFromMeshes(name, meshes);
    if (col) colliders.push(col);
  };

  // Furniture inside sceneRoot
  if (sceneRoot) {
    sceneRoot.updateMatrixWorld(true);
    for (const child of sceneRoot.children) {
      if (child.userData.walkThrough || child.name === 'Under-bed bins' || child.name === 'Suction hooks') continue;
      addGroupCollider(child.name, child, true);
    }
  }

  if (room === 'bedroom') {
    if (closetOpen) {
      if (closetModel?.hinge) {
        const meshes = [];
        closetModel.hinge.traverse((o) => { if (o.isMesh && !o.userData.nonObstacle) meshes.push(o); });
        const c = colliderFromMeshes('Open closet door', meshes);
        if (c) colliders.push(c);
      } else {
        const mat = new THREE.MeshBasicMaterial();
        const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(13.9 * INCH, 78 * INCH, 28.5 * INCH), mat);
        doorMesh.position.set(23.45 * INCH, 39 * INCH, 91.25 * INCH);
        const c = colliderFromMeshes('Open closet door', [doorMesh]);
        if (c) colliders.push(c);
      }
    }
    // Perimeter walls (leaving entry doorway opening along u=0, v=42..75 in!)
    const segs = [
      [0, 0, 128, 0],
      [128, 0, 128, 40],
      [128, 40, 136.4, 40],
      [136.4, 40, 136.4, 109.6],
      [136.4, 109.6, 16, 109.6],
      [16, 109.6, 16, 76],
      [16, 76, 0, 76],
      [0, 0, 0, 42],
    ].map(([u1, v1, u2, v2]) => [u1 * INCH, v1 * INCH, u2 * INCH, v2 * INCH]);
    const walls = buildWallSlabs(segs, 0, 2.4, 0.04);
    const wc = colliderFromMeshes('Room wall', walls);
    if (wc) colliders.push(wc);
    return colliders;
  }

  if (room === 'bath') {
    if (envRoot) {
      envRoot.updateMatrixWorld(true);
      for (const name of ['Vanity', 'Toilet', 'Shower enclosure', 'Bathroom door', 'Wastebasket']) {
        addGroupCollider(name, envRoot.getObjectByName(name), true);
      }
    } else {
      // Fallback boxes matching bath fixture geometry for headless Node verification
      const mat = new THREE.MeshBasicMaterial();
      const makeRawBox = (name, x1, x2, y1, y2, z1, z2) => {
        const p1 = scanPlace(x1, y1, z1), p2 = scanPlace(x2, y2, z2);
        const sx = Math.abs(p2[0] - p1[0]), sy = Math.abs(p2[1] - p1[1]), sz = Math.abs(p2[2] - p1[2]);
        const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
        m.position.set((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2);
        return colliderFromMeshes(name, [m]);
      };
      const { floorZ, vanity, toilet, shower, envelope } = bath;
      const list = [
        makeRawBox('Vanity', vanity.x - vanity.width / 2, vanity.x + vanity.width / 2, envelope.vanityWall, envelope.vanityWall + vanity.depth, floorZ, floorZ + vanity.height),
        makeRawBox('Toilet', toilet.x - 0.22, toilet.x + 0.22, envelope.vanityWall, toilet.y + 0.22, floorZ, floorZ + 0.75),
        makeRawBox('Shower enclosure', shower.xStart, shower.xEnd, shower.yStart, shower.yEnd, floorZ, floorZ + 1.95),
      ];
      for (const c of list) if (c) colliders.push(c);
    }
    const { entry, back, vanityWall, aisleLeft, showerWall } = bath.envelope;
    const xs = bath.shower.xStart;
    const pt = (rx, ry) => { const p = scanPlace(rx, ry, bath.floorZ); return [p[0], p[2]]; };
    const segs = [
      [...pt(entry, vanityWall), ...pt(back, vanityWall)],
      [...pt(back, vanityWall), ...pt(back, showerWall)],
      [...pt(back, showerWall), ...pt(xs, showerWall)],
      [...pt(xs, showerWall), ...pt(xs, aisleLeft)],
      [...pt(xs, aisleLeft), ...pt(entry, aisleLeft)],
      [...pt(entry, vanityWall), ...pt(entry, bath.door.y - bath.door.width)],
    ];
    const wc = colliderFromMeshes('Bathroom wall', buildWallSlabs(segs, floorY, 2.26, 0.04));
    if (wc) colliders.push(wc);
    return colliders;
  }

  // Living room
  const { west, east, north, south, hallEast, jogY } = living.floor;
  const pt = (rx, ry) => { const p = scanPlace(rx, ry, living.floorZ); return [p[0], p[2]]; };
  const segs = [
    [...pt(west, south), ...pt(east, south)],
    [...pt(east, south), ...pt(east, jogY)],
    [...pt(east, jogY), ...pt(hallEast, jogY)],
    [...pt(hallEast, jogY), ...pt(hallEast, north)],
    [...pt(west, south), ...pt(west, north)],
  ];
  const wc = colliderFromMeshes('Living wall', buildWallSlabs(segs, floorY, 2.38, 0.05));
  if (wc) colliders.push(wc);
  return colliders;
}

/** Create anatomically sculpted studio human rig with tight wireframe BVH/OBB segment hitboxes. */
export function createHumanRig(heightIn = 72) {
  const s = heightIn / 72;
  const root = new THREE.Group();
  root.name = '__human_rig__';

  const makeLathe = (pts, radialSegments = 24, smoothSteps = 0) => {
    const v2 = pts.map(([r, y]) => new THREE.Vector2(r * s, y * s));
    if (smoothSteps > 0) {
      const curve = new THREE.SplineCurve(v2);
      return new THREE.LatheGeometry(
        curve.getPoints(smoothSteps).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)),
        radialSegments
      );
    }
    return new THREE.LatheGeometry(v2, radialSegments);
  };

  const skin = new THREE.MeshStandardMaterial({ color: '#d5a582', roughness: 0.56, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#2b211b', roughness: 0.82, metalness: 0.02 });
  const topMat = new THREE.MeshStandardMaterial({ color: '#454b52', roughness: 0.78, metalness: 0.03 });
  const pantMat = new THREE.MeshStandardMaterial({ color: '#2a2d32', roughness: 0.84, metalness: 0.02 });
  const shoeUpperMat = new THREE.MeshStandardMaterial({ color: '#24272c', roughness: 0.62, metalness: 0.04 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#ece8df', roughness: 0.72, metalness: 0.02 });
  const haloMat = new THREE.MeshBasicMaterial({ color: '#2d6a4f', transparent: true, opacity: 0.24, side: THREE.DoubleSide });
  const ringMat = new THREE.MeshBasicMaterial({ color: '#2d6a4f', transparent: true, opacity: 0.85, side: THREE.DoubleSide });

  const body = new THREE.Group();
  root.add(body);

  const footprint = new THREE.Group();
  root.add(footprint);

  const ring = new THREE.Mesh(new THREE.RingGeometry(7.8 * INCH, CLEAR_RADIUS_IN * INCH, 36), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.014;
  footprint.add(ring);

  const halo = new THREE.Mesh(new THREE.CircleGeometry(CLEAR_RADIUS_IN * INCH, 36), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.011;
  footprint.add(halo);

  if (typeof document !== 'undefined') {
    const shCanvas = document.createElement('canvas');
    shCanvas.width = 64;
    shCanvas.height = 64;
    const sCtx = shCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
      grad.addColorStop(0, 'rgba(20, 16, 12, 0.38)');
      grad.addColorStop(0.6, 'rgba(20, 16, 12, 0.14)');
      grad.addColorStop(1, 'rgba(20, 16, 12, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 64, 64);
      const shTex = new THREE.CanvasTexture(shCanvas);
      const shMat = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false });
      const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.48 * s, 0.48 * s), shMat);
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.y = 0.008;
      footprint.add(contactShadow);
    }
  }

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.95 * s, 0);
  body.add(pelvis);

  const hipMesh = new THREE.Mesh(
    makeLathe([[0, -0.065], [0.120, -0.045], [0.130, 0.01], [0.126, 0.075], [0, 0.090]], 24, 16),
    pantMat
  );
  hipMesh.scale.z = 0.68;
  pelvis.add(hipMesh);

  const torso = new THREE.Group();
  torso.position.set(0, 0.06 * s, 0);
  pelvis.add(torso);

  const chest = new THREE.Mesh(
    makeLathe([
      [0, -0.025], [0.136, -0.02], [0.134, 0.06], [0.127, 0.17],
      [0.156, 0.32], [0.163, 0.415], [0.122, 0.455], [0.068, 0.475], [0, 0.48],
    ], 28, 24),
    topMat
  );
  chest.scale.z = 0.65;
  torso.add(chest);

  // Subtle ribbed crew collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.064 * s, 0.012 * s, 10, 24), topMat);
  collar.rotation.x = Math.PI / 2;
  collar.scale.z = 0.86;
  collar.position.y = 0.475 * s;
  torso.add(collar);

  // Deltoid shoulder caps blended smoothly into upper torso
  const deltGeom = new THREE.SphereGeometry(0.056 * s, 16, 12);
  for (const sx of [-1, 1]) {
    const delt = new THREE.Mesh(deltGeom, topMat);
    delt.scale.set(1.0, 0.96, 0.88);
    delt.position.set(sx * 0.156 * s, 0.418 * s, 0);
    torso.add(delt);
  }

  // Sculpted neck, jaw/cranium head, hair cap, nose & ears
  const neck = new THREE.Mesh(
    makeLathe([[0, 0], [0.058, 0], [0.047, 0.04], [0.045, 0.08], [0.049, 0.115], [0, 0.12]], 18, 12),
    skin
  );
  neck.position.y = 0.46 * s;
  torso.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.65 * s;
  torso.add(head);

  const headMesh = new THREE.Mesh(
    makeLathe([
      [0, -0.095], [0.036, -0.090], [0.062, -0.062], [0.075, -0.02],
      [0.079, 0.028], [0.076, 0.068], [0.058, 0.102], [0.030, 0.118], [0, 0.123],
    ], 26, 20),
    skin
  );
  headMesh.scale.set(0.92, 1.0, 1.06);
  head.add(headMesh);

  const hairMesh = new THREE.Mesh(
    makeLathe([
      [0.076, -0.01], [0.083, 0.025], [0.081, 0.068], [0.060, 0.104], [0.028, 0.122], [0, 0.127],
    ], 26, 18),
    hairMat
  );
  hairMesh.scale.set(0.95, 1.02, 1.09);
  hairMesh.position.set(0, 0.004 * s, -0.008 * s);
  hairMesh.rotation.x = -0.22;
  head.add(hairMesh);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.012 * s, 0.036 * s, 10), skin);
  nose.rotation.x = Math.PI * 0.44;
  nose.position.set(0, -0.012 * s, 0.084 * s);
  head.add(nose);

  const earGeom = new THREE.SphereGeometry(0.015 * s, 10, 8);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(earGeom, skin);
    ear.scale.set(0.45, 1.25, 0.72);
    ear.position.set(sx * 0.074 * s, -0.008 * s, 0);
    head.add(ear);
  }

  const elbowGeom = new THREE.SphereGeometry(0.038 * s, 14, 10);
  const handGeom = new THREE.SphereGeometry(0.031 * s, 12, 10);
  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.184 * s, 0.422 * s, 0);
    const upper = new THREE.Mesh(
      makeLathe([
        [0, -0.29], [0.038, -0.285], [0.044, -0.17], [0.048, -0.08],
        [0.050, -0.02], [0.044, 0.02], [0, 0.03],
      ], 18, 16),
      topMat
    );
    arm.add(upper);
    const elbow = new THREE.Mesh(elbowGeom, topMat);
    elbow.position.y = -0.29 * s;
    arm.add(elbow);

    const forearm = new THREE.Group();
    forearm.position.y = -0.29 * s;
    const cuff = new THREE.Mesh(
      makeLathe([[0, -0.055], [0.037, -0.052], [0.039, -0.01], [0.037, 0.015], [0, 0.02]], 16, 10),
      topMat
    );
    forearm.add(cuff);
    const lower = new THREE.Mesh(
      makeLathe([[0, -0.25], [0.026, -0.245], [0.032, -0.15], [0.035, -0.045], [0, -0.035]], 18, 14),
      skin
    );
    forearm.add(lower);

    const hand = new THREE.Mesh(handGeom, skin);
    hand.scale.set(0.62, 1.45, 0.88);
    hand.position.y = -0.29 * s;
    forearm.add(hand);

    arm.add(forearm);
    torso.add(arm);
    return { arm, forearm, side };
  };
  const { arm: leftArm, forearm: leftForearm } = makeArm(-1);
  const { arm: rightArm, forearm: rightForearm } = makeArm(1);

  const hipCapGeom = new THREE.SphereGeometry(0.064 * s, 14, 12);
  const kneeCapGeom = new THREE.SphereGeometry(0.046 * s, 14, 10);
  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.084 * s, -0.045 * s, 0);
    const hipCap = new THREE.Mesh(hipCapGeom, pantMat);
    hip.add(hipCap);

    const thigh = new THREE.Mesh(
      makeLathe([
        [0, -0.455], [0.045, -0.445], [0.052, -0.30], [0.065, -0.14], [0.068, -0.02], [0, 0.02],
      ], 20, 18),
      pantMat
    );
    hip.add(thigh);

    const kneeCap = new THREE.Mesh(kneeCapGeom, pantMat);
    kneeCap.position.y = -0.455 * s;
    hip.add(kneeCap);

    const shin = new THREE.Group();
    shin.position.y = -0.455 * s;
    const calf = new THREE.Mesh(
      makeLathe([
        [0, -0.395], [0.036, -0.388], [0.044, -0.26], [0.050, -0.13], [0.046, -0.02], [0, 0.01],
      ], 20, 18),
      pantMat
    );
    shin.add(calf);

    const sneaker = new THREE.Group();
    sneaker.position.set(0, -0.422 * s, 0.05 * s);
    const sole = new THREE.Mesh(new RoundedBoxGeometry(0.092 * s, 0.024 * s, 0.245 * s, 3, 0.011 * s), soleMat);
    sole.position.y = -0.016 * s;
    const upper = new THREE.Mesh(new RoundedBoxGeometry(0.088 * s, 0.046 * s, 0.232 * s, 3, 0.018 * s), shoeUpperMat);
    upper.position.set(0, 0.010 * s, -0.004 * s);
    sneaker.add(sole, upper);
    shin.add(sneaker);

    hip.add(shin);
    pelvis.add(hip);
    return { hip, shin };
  };
  const { hip: leftLeg, shin: leftShin } = makeLeg(-1);
  const { hip: rightLeg, shin: rightShin } = makeLeg(1);

  root.traverse((o) => {
    if (!o.isMesh || o === ring || o === halo) return;
    const castOnlyCore = o.material === topMat || o.material === pantMat || o === headMesh;
    o.castShadow = castOnlyCore;
    o.receiveShadow = false;
  });

  // Wireframe BVH Capsule Hitboxes attached tightly to sculpted bones + Oriented Shoulder OBB
  const zoneMats = {
    Head: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.42 }),
    Shoulders: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.42 }),
    Pelvis: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.42 }),
    Arms: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.42 }),
    Legs: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.42 }),
  };
  const obbMat = new THREE.LineBasicMaterial({ color: '#2d6a4f', transparent: true, opacity: 0.72 });
  const obbEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(16.0 * INCH * s, 17.0 * INCH * s, 7.6 * INCH * s));
  const torsoObbWire = new THREE.LineSegments(obbEdges, obbMat);
  torsoObbWire.position.set(0, 0.25 * s, 0);
  torso.add(torsoObbWire);

  const hitboxVisuals = [torsoObbWire];
  const segments = [];

  const attachCapsule = (zone, bone, ax, ay, az, bx, by, bz, radius) => {
    const start = new THREE.Vector3(ax, ay, az);
    const end = new THREE.Vector3(bx, by, bz);
    const len = start.distanceTo(end);
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, len, 4, 10), zoneMats[zone]);
    mesh.position.copy(start).lerp(end, 0.5);
    const dir = end.clone().sub(start);
    if (len > 1e-5) mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    bone.add(mesh);
    hitboxVisuals.push(mesh);
    segments.push({ zone, bone, start, end, radius });
  };

  attachCapsule('Head', torso, 0, 0.57 * s, 0, 0, 0.70 * s, 0, 3.8 * INCH * s);
  attachCapsule('Shoulders', torso, -0.12 * s, 0.40 * s, 0, 0.12 * s, 0.40 * s, 0, 3.9 * INCH * s);
  attachCapsule('Pelvis', pelvis, -0.05 * s, 0.01 * s, 0, 0.05 * s, 0.01 * s, 0, 4.6 * INCH * s);
  attachCapsule('Arms', leftArm, 0, -0.03 * s, 0, 0, -0.27 * s, 0, 1.9 * INCH * s);
  attachCapsule('Arms', leftForearm, 0, -0.02 * s, 0, 0, -0.23 * s, 0, 1.7 * INCH * s);
  attachCapsule('Arms', rightArm, 0, -0.03 * s, 0, 0, -0.27 * s, 0, 1.9 * INCH * s);
  attachCapsule('Arms', rightForearm, 0, -0.02 * s, 0, 0, -0.23 * s, 0, 1.7 * INCH * s);
  attachCapsule('Legs', leftLeg, 0, -0.05 * s, 0, 0, -0.43 * s, 0, 2.6 * INCH * s);
  attachCapsule('Legs', leftShin, 0, -0.02 * s, 0, 0, -0.34 * s, 0, 2.1 * INCH * s);
  attachCapsule('Legs', rightLeg, 0, -0.05 * s, 0, 0, -0.43 * s, 0, 2.6 * INCH * s);
  attachCapsule('Legs', rightShin, 0, -0.02 * s, 0, 0, -0.34 * s, 0, 2.1 * INCH * s);

  const contactGroup = new THREE.Group();
  contactGroup.name = '__human_contacts__';
  const contactDots = [];
  const dotGeom = new THREE.SphereGeometry(0.034, 10, 8);
  const dotMat = new THREE.MeshBasicMaterial({ color: '#c0392b', depthTest: false, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 6; i++) {
    const dot = new THREE.Mesh(dotGeom, dotMat);
    dot.visible = false;
    dot.renderOrder = 20;
    contactGroup.add(dot);
    contactDots.push(dot);
  }

  let hitboxesVisible = false;
  const setHitboxesVisible = (flag) => {
    hitboxesVisible = Boolean(flag);
    for (const v of hitboxVisuals) v.visible = hitboxesVisible;
  };
  setHitboxesVisible(false);

  const torsoObbBaseHalf = new THREE.Vector3(8.0 * INCH * s, 8.5 * INCH * s, 3.8 * INCH * s);
  const torsoObbOffset = new THREE.Vector3(0, 0.25 * s, 0);

  return {
    root, body, footprint, pelvis, torso, chest, head, scale: s, heightIn,
    leftArm, leftForearm, rightArm, rightForearm,
    leftLeg, leftShin, rightLeg, rightShin,
    ring, halo, ringMat, haloMat,
    segments, zoneMats, obbMat,
    torsoObbWire, torsoObbBaseHalf, torsoObbOffset,
    chestDepthCompression: 1,
    contactGroup, contactDots,
    setHitboxesVisible,
    isHitboxesVisible: () => hitboxesVisible,
  };
}

const _seg = new THREE.Line3();
const _triPt = new THREE.Vector3();
const _segPt = new THREE.Vector3();
const _bestHit = new THREE.Vector3();
const _segBox = new THREE.Box3();
const _obb = new OBB();
const _mat4 = new THREE.Matrix4();

function boxBoxDistSq(a, b) {
  const dx = a.max.x < b.min.x ? b.min.x - a.max.x : b.max.x < a.min.x ? a.min.x - b.max.x : 0;
  const dy = a.max.y < b.min.y ? b.min.y - a.max.y : b.max.y < a.min.y ? a.min.y - b.max.y : 0;
  const dz = a.max.z < b.min.z ? b.min.z - a.max.z : b.max.z < a.min.z ? a.min.z - b.max.z : 0;
  return dx * dx + dy * dy + dz * dz;
}

/** Evaluate 11 segment capsules + torso OBB against triangle MeshBVH colliders with fast branch-and-bound pruning. */
export function evaluateHumanHitboxes(rig, colliders, allowedObstacles = new Set(), softObstacles = null) {
  const zones = {
    Head: { clearIn: Infinity, obstacle: '', hitPt: null },
    Shoulders: { clearIn: Infinity, obstacle: '', hitPt: null },
    Arms: { clearIn: Infinity, obstacle: '', hitPt: null },
    Pelvis: { clearIn: Infinity, obstacle: '', hitPt: null },
    Legs: { clearIn: Infinity, obstacle: '', hitPt: null },
  };

  if (!rig || !colliders?.length) {
    return { status: 'ok', minClearIn: 14, worstZone: 'Clear', worstObstacle: '', collisions: [], zones };
  }

  rig.root.updateMatrixWorld(true);
  const maxCheckDistM = 0.16; // ~6.3 in beyond capsule surface; anything further stays 'Clear'

  for (const seg of rig.segments) {
    seg.bone.updateMatrixWorld(true);
    _seg.start.copy(seg.start).applyMatrix4(seg.bone.matrixWorld);
    _seg.end.copy(seg.end).applyMatrix4(seg.bone.matrixWorld);
    _segBox.makeEmpty().expandByPoint(_seg.start).expandByPoint(_seg.end);

    const rec = zones[seg.zone];
    for (const col of colliders) {
      if (allowedObstacles.has(col.name)) continue;
      const softBonusIn = softObstacles?.has(col.name) ? 2.6 : 0;
      const softBonusM = softBonusIn * INCH;
      let bestDist = Math.min(
        seg.radius + maxCheckDistM + softBonusM,
        Number.isFinite(rec.clearIn) ? rec.clearIn * INCH + seg.radius + softBonusM : Infinity
      );
      if (boxBoxDistSq(_segBox, col.box) >= bestDist * bestDist) continue;

      let hitFound = false;
      col.bvh.shapecast({
        boundsTraverseOrder: (box) => boxBoxDistSq(_segBox, box),
        intersectsBounds: (box) => boxBoxDistSq(_segBox, box) < bestDist * bestDist,
        intersectsTriangle: (tri) => {
          const d = tri.closestPointToSegment(_seg, _triPt, _segPt);
          if (d < bestDist) {
            bestDist = d;
            hitFound = true;
            _bestHit.copy(_triPt);
          }
        },
      });
      if (hitFound) {
        const effClearIn = (bestDist - seg.radius) / INCH + softBonusIn;
        if (effClearIn < rec.clearIn) {
          rec.clearIn = effClearIn;
          rec.obstacle = col.name;
          rec.hitPt = _bestHit.clone();
        }
      }
    }
  }

  // Oriented Bounding Box check for rotated Torso / Shoulders envelope
  rig.torso.updateMatrixWorld(true);
  _obb.center.copy(rig.torsoObbOffset).applyMatrix4(rig.torso.matrixWorld);
  _mat4.extractRotation(rig.torso.matrixWorld);
  _obb.rotation.setFromMatrix4(_mat4);
  _obb.halfSize.copy(rig.torsoObbBaseHalf);
  _obb.halfSize.z *= (rig.chestDepthCompression ?? 1);
  let obbHitName = '';
  if (zones.Shoulders.clearIn > -0.4) {
    for (const col of colliders) {
      if (allowedObstacles.has(col.name) || softObstacles?.has(col.name)) continue;
      if (_obb.intersectsBox3(col.box)) {
        let triHit = false;
        col.bvh.shapecast({
          intersectsBounds: (box) => _obb.intersectsBox3(box),
          intersectsTriangle: (tri) => {
            const d = tri.closestPointToPoint(_obb.center, _triPt);
            if (_obb.containsPoint(_triPt) || d < 0.008) {
              triHit = true;
              return true;
            }
          },
        });
        if (triHit) {
          obbHitName = col.name;
          zones.Shoulders.clearIn = Math.min(zones.Shoulders.clearIn, -0.4);
          zones.Shoulders.obstacle = col.name;
          zones.Shoulders.hitPt = zones.Shoulders.hitPt || _obb.center.clone();
          break;
        }
      }
    }
  }

  let minClearIn = Infinity;
  let worstZone = 'Shoulders';
  let worstObstacle = '';
  const collisions = [];
  let dotIdx = 0;

  for (const d of rig.contactDots) d.visible = false;

  for (const [zName, z] of Object.entries(zones)) {
    const clr = Number.isFinite(z.clearIn) ? Number(z.clearIn.toFixed(1)) : 14.0;
    z.clearIn = clr;
    const zState = clr < 0.25 ? 'warn' : (clr < 2.5 ? 'tight' : 'ok');
    z.state = zState;
    const hex = zState === 'warn' ? '#c0392b' : (zState === 'tight' ? '#b86b27' : '#2d6a4f');
    rig.zoneMats[zName].color.set(hex);
    if (zName === 'Shoulders') rig.obbMat.color.set(obbHitName ? '#c0392b' : hex);

    if (clr < minClearIn) {
      minClearIn = clr;
      worstZone = zName;
      worstObstacle = z.obstacle;
    }
    if (zState === 'warn') {
      collisions.push({ zone: zName, obstacle: z.obstacle, clearIn: clr });
      if (z.hitPt && dotIdx < rig.contactDots.length) {
        rig.contactDots[dotIdx].position.copy(z.hitPt);
        rig.contactDots[dotIdx].visible = true;
        dotIdx++;
      }
    }
  }

  const status = collisions.length ? 'warn' : (minClearIn < 2.5 ? 'tight' : 'ok');
  return {
    status,
    minClearIn: Number(minClearIn.toFixed(1)),
    worstZone,
    worstObstacle,
    collisions,
    zones,
  };
}

/** Sweep the entire route timeline across 36 poses via BVH hitboxes and produce a heatmap summary. */
export function sweepHumanTimeline(rig, sim, colliders, steps = 36) {
  const timeline = [];
  let minClearIn = Infinity;
  let worstT = 0;
  let worstZone = '';
  let worstObstacle = '';
  let clipFrames = 0;

  for (let i = 0; i < steps; i++) {
    const tNorm = i / (steps - 1);
    const poseT = Math.min(1, tNorm / 0.86);
    const poseInfo = poseHumanAt(rig, sim, poseT);
    const ev = evaluateHumanHitboxes(rig, colliders, poseInfo.allowedObstacles, poseInfo.softObstacles);
    timeline.push({ t: tNorm, status: ev.status, minClearIn: ev.minClearIn, worstZone: ev.worstZone, worstObstacle: ev.worstObstacle });
    if (ev.status === 'warn') clipFrames++;
    if (ev.minClearIn < minClearIn) {
      minClearIn = ev.minClearIn;
      worstT = tNorm;
      worstZone = ev.worstZone;
      worstObstacle = ev.worstObstacle;
    }
  }

  const status = clipFrames > 0 ? 'warn' : (minClearIn < 2.5 ? 'tight' : 'ok');
  return {
    status,
    minClearIn: Number((Number.isFinite(minClearIn) ? minClearIn : 14).toFixed(1)),
    worstT,
    worstZone,
    worstObstacle,
    clipFrames,
    shimmyPct: sim.shimmyPct ?? 0,
    shimmyLabel: sim.shimmyLabel || 'Walkable',
    timeline,
  };
}

/** Build a floor clearance ribbon visualising the simulated human walking route. */
export function buildPathRibbon(sim) {
  const group = new THREE.Group();
  group.name = '__human_path__';
  const pts = sim.samples || [];
  if (pts.length < 2) return group;

  const colorHex = sim.blocked ? '#c0392b' : (sim.tight ? '#b86b27' : '#2d6a4f');
  const curvePts = pts.map((p) => new THREE.Vector3(p.x, sim.floorY + 0.018, p.z));
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, Math.max(16, pts.length * 2), 0.022, 6, false),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72 })
  );
  tube.scale.y = 0.22;
  group.add(tube);

  for (const pt of [pts[0], pts.at(-1)]) {
    const marker = new THREE.Mesh(
      new THREE.RingGeometry(0.05, 0.11, 20),
      new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    marker.rotation.x = -Math.PI / 2;
    marker.position.set(pt.x, sim.floorY + 0.016, pt.z);
    group.add(marker);
  }
  return group;
}

function lerpAngle(a, b, t) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

function resetLimbs(rig) {
  const s = rig.scale || 1;
  rig.body.position.set(0, 0, 0);
  rig.body.rotation.set(0, 0, 0);
  rig.pelvis.position.set(0, 0.95 * s, 0);
  rig.pelvis.rotation.set(0, 0, 0);
  rig.torso.rotation.set(0, 0, 0);
  if (rig.chest) rig.chest.scale.z = 0.65;
  if (rig.torsoObbWire) rig.torsoObbWire.scale.z = 1;
  rig.chestDepthCompression = 1;
  rig.head.rotation.set(0, 0, 0);
  if (rig.footprint) {
    rig.footprint.rotation.set(0, 0, 0);
    rig.footprint.scale.set(1, 1, 1);
  }
  rig.leftLeg.rotation.set(0, 0, 0);
  rig.leftShin.rotation.set(0, 0, 0);
  rig.rightLeg.rotation.set(0, 0, 0);
  rig.rightShin.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, -0.05);
  rig.leftForearm.rotation.set(-0.14, 0, 0);
  rig.rightArm.rotation.set(0, 0, 0.05);
  rig.rightForearm.rotation.set(-0.14, 0, 0);
}

function applyWalkPose(rig, phase, shimmyBlend = 0, sideYaw = 1.48, squeeze = false, strideScale = 1) {
  resetLimbs(rig);
  const s = rig.scale || 1;
  const sn = Math.sin(phase) * strideScale;
  const cs = Math.cos(phase) * strideScale;
  const b = THREE.MathUtils.clamp(shimmyBlend, 0, 1);

  if (b <= 0.02) {
    rig.pelvis.position.y = (0.962 + Math.abs(cs) * 0.012) * s;
    rig.leftLeg.rotation.x = sn * 0.25;
    rig.rightLeg.rotation.x = -sn * 0.25;
    rig.leftShin.rotation.x = Math.max(0, -cs * 0.26);
    rig.rightShin.rotation.x = Math.max(0, cs * 0.26);
    rig.leftArm.rotation.x = -sn * 0.20;
    rig.rightArm.rotation.x = sn * 0.20;
    rig.leftForearm.rotation.x = -0.18;
    rig.rightForearm.rotation.x = -0.18;
    return;
  }

  // Full-body sideways crab-shuffle: whole body pivots parallel to narrow gap, head turns to look ahead
  const yawSign = sideYaw >= 0 ? 1 : -1;
  rig.body.rotation.y = sideYaw * b;
  rig.head.rotation.y = -sideYaw * b * 0.65;
  rig.pelvis.position.y = (0.958 + Math.abs(cs) * 0.011) * s;

  const fwdAmp = 0.25 * (1 - b);
  const latStepA = Math.max(0, sn * yawSign) * 0.16 * b;
  const latStepB = Math.max(0, -sn * yawSign) * 0.16 * b;
  rig.leftLeg.rotation.x = sn * fwdAmp;
  rig.rightLeg.rotation.x = -sn * fwdAmp;
  rig.leftLeg.rotation.z = -latStepA;
  rig.rightLeg.rotation.z = latStepB;
  rig.leftShin.rotation.x = THREE.MathUtils.lerp(Math.max(0, -cs * 0.26), (0.10 + Math.abs(sn) * 0.06) * strideScale, b);
  rig.rightShin.rotation.x = THREE.MathUtils.lerp(Math.max(0, cs * 0.26), (0.10 + Math.abs(sn) * 0.06) * strideScale, b);

  // Keep arms pinned vertically flush along hips/thighs so elbows & hands never poke out into narrow corridor walls
  rig.leftArm.rotation.x = THREE.MathUtils.lerp(-sn * 0.20, 0.0, b);
  rig.rightArm.rotation.x = THREE.MathUtils.lerp(sn * 0.20, 0.0, b);
  rig.leftArm.rotation.z = THREE.MathUtils.lerp(-0.05, 0.03, b);
  rig.rightArm.rotation.z = THREE.MathUtils.lerp(0.05, -0.03, b);
  rig.leftForearm.rotation.x = THREE.MathUtils.lerp(-0.18, squeeze ? -0.32 : -0.22, b);
  rig.rightForearm.rotation.x = THREE.MathUtils.lerp(-0.18, squeeze ? -0.32 : -0.22, b);

  const comp = THREE.MathUtils.lerp(1, squeeze ? 0.80 : 0.88, b);
  rig.chestDepthCompression = comp;
  if (rig.chest) rig.chest.scale.z = 0.65 * comp;
  if (rig.torsoObbWire) rig.torsoObbWire.scale.z = comp;
  if (rig.footprint) {
    rig.footprint.rotation.y = rig.body.rotation.y;
    rig.footprint.scale.set(1, 1, THREE.MathUtils.lerp(1, squeeze ? 0.48 : 0.56, b));
  }
}

function applySitPose(rig, seatSurfaceY, floorY, sitT, armStyle = 'desk') {
  resetLimbs(rig);
  const s = rig.scale || 1;
  const k = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(sitT, 0, 1), 0, 1);
  const targetPelvisH = Math.max(0.47 * s, (seatSurfaceY - floorY) + 2.8 * INCH * s);
  const pelvisY = THREE.MathUtils.lerp(0.955 * s, targetPelvisH, k);
  const cosHip = THREE.MathUtils.clamp((pelvisY / s - 0.512) / 0.438, -0.15, 1);
  const hipFlex = Math.acos(cosHip);
  rig.pelvis.position.y = pelvisY;
  rig.leftLeg.rotation.x = -hipFlex;
  rig.rightLeg.rotation.x = -hipFlex;
  rig.leftShin.rotation.x = Math.min(hipFlex, 1.48);
  rig.rightShin.rotation.x = Math.min(hipFlex, 1.48);
  rig.leftArm.rotation.z = -0.05;
  rig.rightArm.rotation.z = 0.05;
  if (armStyle === 'bed') {
    rig.torso.rotation.x = 0.06 * k;
    rig.leftArm.rotation.x = 0.08 * k;
    rig.rightArm.rotation.x = 0.08 * k;
    rig.leftForearm.rotation.x = THREE.MathUtils.lerp(-0.14, -0.26, k);
    rig.rightForearm.rotation.x = THREE.MathUtils.lerp(-0.14, -0.26, k);
  } else if (armStyle === 'sofa') {
    rig.torso.rotation.x = -0.08 * k;
    rig.leftArm.rotation.x = -0.28 * k;
    rig.rightArm.rotation.x = -0.28 * k;
    rig.leftForearm.rotation.x = THREE.MathUtils.lerp(-0.14, -0.95, k);
    rig.rightForearm.rotation.x = THREE.MathUtils.lerp(-0.14, -0.95, k);
  } else {
    rig.torso.rotation.x = 0.04 * k;
    rig.leftArm.rotation.x = -0.05 * k;
    rig.rightArm.rotation.x = -0.05 * k;
    rig.leftForearm.rotation.x = THREE.MathUtils.lerp(-0.14, -1.55, k);
    rig.rightForearm.rotation.x = THREE.MathUtils.lerp(-0.14, -1.55, k);
  }
}

/** Smooth 4-phase pelvis-pivoted bed mount (mountU 0..1) and exact reverse bed exit. */
function applyBedTransitionPose(rig, b, floorY, approachPt, walkEndYaw, mountU) {
  const s = rig.scale || 1;
  const u = THREE.MathUtils.clamp(mountU, 0, 1);
  const seatPelvisY = Math.max(0.47 * s, (b.mattTop - floorY) + 2.8 * INCH * s);
  const liePelvisY = Math.max(0.48 * s, (b.mattTop - floorY) + 3.6 * INCH * s);
  const liePelvisX = b.headCrown.x + b.dir.x * (0.83 * s);
  const liePelvisZ = b.headCrown.z + b.dir.z * (0.83 * s);
  let curX = approachPt.x;
  let curZ = approachPt.z;
  let curYaw = b.standYaw;
  let stateText = 'At bedside';

  if (u < 0.16) {
    resetLimbs(rig);
    const k = THREE.MathUtils.smoothstep(u / 0.16, 0, 1);
    curYaw = lerpAngle(walkEndYaw, b.standYaw, k);
    stateText = 'Turning at bedside';
  } else if (u < 0.44) {
    const k = THREE.MathUtils.smoothstep((u - 0.16) / 0.28, 0, 1);
    curX = THREE.MathUtils.lerp(approachPt.x, b.edge.x, k);
    curZ = THREE.MathUtils.lerp(approachPt.z, b.edge.z, k);
    curYaw = b.standYaw;
    applySitPose(rig, b.mattTop, floorY, k, 'bed');
    stateText = 'Sitting on bed edge';
  } else if (u < 0.74) {
    resetLimbs(rig);
    const k = THREE.MathUtils.smoothstep((u - 0.44) / 0.30, 0, 1);
    const legLiftL = THREE.MathUtils.smoothstep(k, 0.0, 0.36);
    const legLiftR = THREE.MathUtils.smoothstep(k, 0.06, 0.42);
    const scootK = THREE.MathUtils.smoothstep(k, 0.34, 1.0);
    const turnK = THREE.MathUtils.smoothstep(k, 0.16, 0.92);
    curX = THREE.MathUtils.lerp(b.edge.x, liePelvisX, scootK);
    curZ = THREE.MathUtils.lerp(b.edge.z, liePelvisZ, scootK);
    curYaw = lerpAngle(b.standYaw, b.lieYaw, turnK);
    rig.pelvis.position.y = seatPelvisY + Math.sin(k * Math.PI) * 2.4 * INCH * s;
    rig.torso.rotation.x = THREE.MathUtils.lerp(0.06, -0.10, k);
    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(-1.42, -1.56, legLiftL);
    rig.leftShin.rotation.x = THREE.MathUtils.lerp(1.38, 0.08, legLiftL);
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(-1.42, -1.56, legLiftR);
    rig.rightShin.rotation.x = THREE.MathUtils.lerp(1.38, 0.08, legLiftR);
    rig.leftArm.rotation.x = 0.08;
    rig.rightArm.rotation.x = 0.08;
    rig.leftForearm.rotation.x = -0.26;
    rig.rightForearm.rotation.x = -0.26;
    stateText = 'Swinging legs onto bed';
  } else {
    resetLimbs(rig);
    const k = THREE.MathUtils.smoothstep((u - 0.74) / 0.26, 0, 1);
    curX = liePelvisX;
    curZ = liePelvisZ;
    curYaw = b.lieYaw;
    rig.pelvis.position.y = THREE.MathUtils.lerp(seatPelvisY, liePelvisY, k);
    rig.torso.rotation.x = THREE.MathUtils.lerp(-0.10, -Math.PI / 2, k);
    rig.head.rotation.x = THREE.MathUtils.lerp(0, 0.14, k);
    rig.leftLeg.rotation.x = -1.56;
    rig.rightLeg.rotation.x = -1.56;
    rig.leftShin.rotation.x = THREE.MathUtils.lerp(0.08, 0.04, k);
    rig.rightShin.rotation.x = THREE.MathUtils.lerp(0.08, 0.04, k);
    rig.leftArm.rotation.x = THREE.MathUtils.lerp(0.08, 0.02, k);
    rig.rightArm.rotation.x = THREE.MathUtils.lerp(0.08, 0.02, k);
    rig.leftArm.rotation.z = THREE.MathUtils.lerp(-0.05, -0.10, k);
    rig.rightArm.rotation.z = THREE.MathUtils.lerp(0.05, 0.10, k);
    rig.leftForearm.rotation.x = THREE.MathUtils.lerp(-0.26, -0.06, k);
    rig.rightForearm.rotation.x = THREE.MathUtils.lerp(-0.26, -0.06, k);
    stateText = 'Reclining on mattress';
  }
  return { x: curX, z: curZ, yaw: curYaw, stateText, reclining: u > 0.44 };
}

function samplePath(pts, t) {
  if (!pts.length) return { x: 0, z: 0, yaw: 0, clearIn: 14 };
  if (pts.length === 1) return { x: pts[0].x, z: pts[0].z, yaw: 0, clearIn: pts[0].clearIn };
  const exact = THREE.MathUtils.clamp(t, 0, 1) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(exact));
  const f = exact - i;
  const a = pts[i], b = pts[i + 1];
  const x = THREE.MathUtils.lerp(a.x, b.x, f);
  const z = THREE.MathUtils.lerp(a.z, b.z, f);
  const yaw = Math.atan2(b.x - a.x, b.z - a.z);
  return { x, z, yaw, clearIn: THREE.MathUtils.lerp(a.clearIn, b.clearIn, f) };
}

/** Snap torso yaw inside narrow corridors to the nearest orthogonal room axis so shoulders never swing diagonally into walls. */
function corridorSideYaw(curYaw) {
  const ax = Math.abs(Math.sin(curYaw));
  const az = Math.abs(Math.cos(curYaw));
  const worldChestYaw = ax >= az
    ? (Math.sin(curYaw) >= 0 ? Math.PI : 0)
    : (Math.cos(curYaw) >= 0 ? Math.PI / 2 : -Math.PI / 2);
  return lerpAngle(0, worldChestYaw - curYaw, 1);
}

/** Update rig transform & articulated posture for normalized timeline t in [0, 1]. */
export function poseHumanAt(rig, sim, t) {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  const pts = sim.samples || [];
  const floorY = sim.floorY;
  const s = rig.scale || 1;
  const allowedObstacles = new Set();
  const squeeze = sim.shimmyMode === 'max';
  const shimmyAllowed = sim.shimmyMode !== 'none';
  const softObstacles = squeeze ? new Set(['Laundry hamper']) : null;

  let curX = pts[0]?.x || 0, curZ = pts[0]?.z || 0, curYaw = 0, curClr = sim.minClearIn;
  let stateText = sim.label;

  const evalShimmy = (uPhase, clearIn) => {
    if (!shimmyAllowed) return 0;
    if (sim.room === 'bath') return THREE.MathUtils.smoothstep(uPhase, 0, 0.10);
    if (sim.blocked && (sim.samples?.length || 0) <= 4) return 0;
    if (clearIn >= 10.0) return 0;
    const tightness = THREE.MathUtils.clamp((10.0 - clearIn) / 1.5, 0.72, 1);
    return tightness * THREE.MathUtils.smoothstep(uPhase, 0, 0.06);
  };

  let recliningBed = false;

  if (sim.mode === 'walk' || sim.mode === 'bath-stand') {
    const moveT = THREE.MathUtils.clamp(clamped / 0.88, 0, 1);
    const pt = samplePath(pts, moveT);
    curX = pt.x; curZ = pt.z; curYaw = pt.yaw; curClr = pt.clearIn;
    if (clamped < 0.88) {
      const shimmyB = evalShimmy(moveT, pt.clearIn);
      const stride = 1 - THREE.MathUtils.smoothstep(moveT, 0.90, 1.0);
      const sideYaw = sim.room === 'bath' ? lerpAngle(0, sim.endPose.yaw - curYaw, 1) : corridorSideYaw(curYaw);
      applyWalkPose(rig, moveT * Math.max(6, pts.length * 0.9), shimmyB, sideYaw, squeeze, stride);
      stateText = shimmyB > 0.25 ? (squeeze && pt.clearIn < TIGHT_CLEAR_IN ? 'Squeezing sideways' : 'Shimmying sideways') : 'Walking route';
    } else {
      resetLimbs(rig);
      const settleK = THREE.MathUtils.smoothstep((clamped - 0.88) / 0.12, 0, 1);
      if (sim.room === 'bath') {
        curYaw = lerpAngle(pt.yaw, sim.endPose.yaw, settleK);
        if (shimmyAllowed) {
          const endSide = lerpAngle(0, sim.endPose.yaw - curYaw, 1);
          rig.body.rotation.y = endSide;
          rig.head.rotation.y = THREE.MathUtils.lerp(-endSide * 0.65, -endSide * 0.5, settleK);
          rig.leftArm.rotation.z = 0.03;
          rig.rightArm.rotation.z = -0.03;
          rig.leftForearm.rotation.x = -0.22;
          rig.rightForearm.rotation.x = -0.22;
          if (rig.footprint) { rig.footprint.rotation.y = rig.body.rotation.y; rig.footprint.scale.set(1, 1, 0.56); }
        }
      } else if (sim.blocked && shimmyAllowed && pt.clearIn < COMFORT_CLEAR_IN) {
        rig.body.rotation.y = 1.48;
        rig.head.rotation.y = -1.48 * 0.6;
        rig.leftArm.rotation.z = 0.03;
        rig.rightArm.rotation.z = -0.03;
        rig.leftForearm.rotation.x = -0.24;
        rig.rightForearm.rotation.x = -0.24;
        if (rig.footprint) { rig.footprint.rotation.y = 1.48; rig.footprint.scale.set(1, 1, squeeze ? 0.48 : 0.56); }
      } else {
        curYaw = lerpAngle(pt.yaw, sim.endPose.yaw, settleK);
      }
      stateText = sim.room === 'bath' ? 'Standing at toilet & shower' : (sim.blocked ? `Blocked by ${sim.pinchItem}` : 'At destination');
    }
  } else if (sim.mode === 'walk-to-sit') {
    const armStyle = sim.room === 'living' ? 'sofa' : 'desk';
    if (clamped < 0.74) {
      const u = clamped / 0.74;
      const pt = samplePath(pts, u);
      curX = pt.x; curZ = pt.z; curYaw = pt.yaw; curClr = pt.clearIn;
      const stride = 1 - THREE.MathUtils.smoothstep(u, 0.90, 1.0);
      const shimmyB = evalShimmy(u, pt.clearIn) * ((pts.at(-1)?.clearIn ?? 14) < 9.8 ? 1 : (1 - THREE.MathUtils.smoothstep(u, 0.92, 1)));
      applyWalkPose(rig, u * Math.max(6, pts.length * 0.9), shimmyB, corridorSideYaw(curYaw), squeeze, stride);
      stateText = shimmyB > 0.25 ? (squeeze && pt.clearIn < TIGHT_CLEAR_IN ? 'Squeezing to chair' : 'Shimmying tight gap') : 'Walking to seat';
    } else {
      allowedObstacles.add(sim.room === 'living' ? 'Sectional sofa' : (sim.chairName || 'Desk chair'));
      const u = (clamped - 0.74) / 0.26;
      const endApproach = pts.at(-1);
      const endSeat = sim.endPose;
      const entryYaw = samplePath(pts, 1).yaw;
      const moveK = THREE.MathUtils.smoothstep(u, 0.0, 0.55);
      curX = THREE.MathUtils.lerp(endApproach.x, endSeat.x, moveK);
      curZ = THREE.MathUtils.lerp(endApproach.z, endSeat.z, moveK);
      curYaw = lerpAngle(entryYaw, endSeat.yaw, THREE.MathUtils.smoothstep(u, 0.16, 0.52));
      curClr = sim.minClearIn;
      applySitPose(rig, endSeat.seatY, floorY, (u - 0.34) / 0.66, armStyle);
      if (shimmyAllowed && endApproach.clearIn < 9.8 && u < 0.50) {
        const untwist = 1 - THREE.MathUtils.smoothstep(u, 0.18, 0.50);
        const startSide = corridorSideYaw(entryYaw);
        rig.body.rotation.y = startSide * untwist;
        rig.head.rotation.y = -rig.body.rotation.y * 0.6;
        rig.leftArm.rotation.z = THREE.MathUtils.lerp(-0.05, 0.03, untwist);
        rig.rightArm.rotation.z = THREE.MathUtils.lerp(0.05, -0.03, untwist);
        const comp = THREE.MathUtils.lerp(1, squeeze ? 0.80 : 0.88, untwist);
        rig.chestDepthCompression = comp;
        if (rig.chest) rig.chest.scale.z = 0.65 * comp;
        if (rig.torsoObbWire) rig.torsoObbWire.scale.z = comp;
      }
      stateText = sim.room === 'living' ? 'Seated on sectional sofa' : 'Seated at standing desk';
    }
  } else if (sim.mode === 'walk-to-bed') {
    if (clamped < 0.70) {
      const u = clamped / 0.70;
      const pt = samplePath(pts, u);
      curX = pt.x; curZ = pt.z; curYaw = pt.yaw; curClr = pt.clearIn;
      const stride = 1 - THREE.MathUtils.smoothstep(u, 0.90, 1.0);
      const shimmyB = evalShimmy(u, pt.clearIn) * (1 - THREE.MathUtils.smoothstep(u, 0.90, 1));
      applyWalkPose(rig, u * Math.max(6, pts.length * 0.9), shimmyB, corridorSideYaw(curYaw), squeeze, stride);
      stateText = shimmyB > 0.25 ? 'Shimmying toward bed' : 'Walking to bedside';
    } else {
      allowedObstacles.add(sim.bedName || 'Bed');
      const mountU = (clamped - 0.70) / 0.30;
      const endApproach = pts.at(-1) || sim.endPose.approach || { x: curX, z: curZ };
      const bedPose = applyBedTransitionPose(rig, sim.endPose, floorY, endApproach, samplePath(pts, 1).yaw, mountU);
      curX = bedPose.x;
      curZ = bedPose.z;
      curYaw = bedPose.yaw;
      curClr = sim.minClearIn;
      stateText = bedPose.stateText;
      recliningBed = bedPose.reclining;
    }
  } else if (sim.mode === 'bed-to-sit') {
    const b = sim.startPose;
    if (clamped < 0.24) {
      allowedObstacles.add(sim.bedName || 'Bed');
      const mountU = 1 - clamped / 0.24;
      const walkStartYaw = samplePath(pts, 0).yaw;
      const bedPose = applyBedTransitionPose(rig, b, floorY, pts[0] || { x: curX, z: curZ }, walkStartYaw, mountU);
      curX = bedPose.x;
      curZ = bedPose.z;
      curYaw = bedPose.yaw;
      curClr = sim.minClearIn;
      stateText = mountU > 0.44 ? 'Getting out of bed' : 'Standing at bedside';
      recliningBed = bedPose.reclining;
    } else if (clamped < 0.78) {
      const u = (clamped - 0.24) / 0.54;
      const pt = samplePath(pts, u);
      curX = pt.x; curZ = pt.z; curYaw = pt.yaw; curClr = pt.clearIn;
      const stride = 1 - THREE.MathUtils.smoothstep(u, 0.90, 1.0);
      const shimmyB = evalShimmy(u, pt.clearIn) * ((pts.at(-1)?.clearIn ?? 14) < 9.8 ? 1 : (1 - THREE.MathUtils.smoothstep(u, 0.92, 1)));
      applyWalkPose(rig, u * Math.max(6, pts.length * 0.9), shimmyB, corridorSideYaw(curYaw), squeeze, stride);
      stateText = shimmyB > 0.25 ? 'Shimmying toward desk' : 'Walking to desk chair';
    } else {
      allowedObstacles.add(sim.chairName || 'Desk chair');
      const u = (clamped - 0.78) / 0.22;
      const endApproach = pts.at(-1);
      const endSeat = sim.endPose;
      const entryYaw = samplePath(pts, 1).yaw;
      const moveK = THREE.MathUtils.smoothstep(u, 0.0, 0.55);
      curX = THREE.MathUtils.lerp(endApproach.x, endSeat.x, moveK);
      curZ = THREE.MathUtils.lerp(endApproach.z, endSeat.z, moveK);
      curYaw = lerpAngle(entryYaw, endSeat.yaw, THREE.MathUtils.smoothstep(u, 0.16, 0.52));
      curClr = sim.minClearIn;
      applySitPose(rig, endSeat.seatY, floorY, (u - 0.34) / 0.66, 'desk');
      if (shimmyAllowed && endApproach.clearIn < 9.8 && u < 0.50) {
        const untwist = 1 - THREE.MathUtils.smoothstep(u, 0.18, 0.50);
        const startSide = corridorSideYaw(entryYaw);
        rig.body.rotation.y = startSide * untwist;
        rig.head.rotation.y = -rig.body.rotation.y * 0.6;
        rig.leftArm.rotation.z = THREE.MathUtils.lerp(-0.05, 0.03, untwist);
        rig.rightArm.rotation.z = THREE.MathUtils.lerp(0.05, -0.03, untwist);
        const comp = THREE.MathUtils.lerp(1, squeeze ? 0.80 : 0.88, untwist);
        rig.chestDepthCompression = comp;
        if (rig.chest) rig.chest.scale.z = 0.65 * comp;
        if (rig.torsoObbWire) rig.torsoObbWire.scale.z = comp;
      }
      stateText = 'Seated at standing desk';
    }
  }

  rig.root.position.set(curX, floorY, curZ);
  rig.root.rotation.y = curYaw;
  const reclining = recliningBed || rig.torso.rotation.x < -0.5;
  if (rig.ring) rig.ring.visible = !reclining;
  if (rig.halo) rig.halo.visible = !reclining;
  const activeTight = sim.blocked || (!shimmyAllowed && curClr < COMFORT_CLEAR_IN) || curClr < (SHIMMY_MODES[sim.shimmyMode]?.tightPassIn ?? TIGHT_CLEAR_IN);
  const col = activeTight ? '#c0392b' : (curClr < COMFORT_CLEAR_IN ? '#b86b27' : '#2d6a4f');
  rig.ringMat.color.set(col);
  rig.haloMat.color.set(col);
  return { x: curX, z: curZ, clearIn: curClr, stateText, allowedObstacles, softObstacles };
}
