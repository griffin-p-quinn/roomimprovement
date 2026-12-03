import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OBB } from 'three/addons/math/OBB.js';
import { scanPlace } from './apartment.js';
import { computeSceneBoxes } from './collisions.js';
import { bath, living } from './common-measurements.js';

const INCH = 0.0254;
const CLEAR_RADIUS_IN = 9.0;     // Half of 18-in human shoulder width
const COMFORT_CLEAR_IN = 10.2;   // >= 20.4 in corridor feels comfortable
const TIGHT_CLEAR_IN = 6.2;      // 12.4..20.4 in corridor triggers sidestep twist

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
    const p = scanPlace(bath.envelope.entry + 0.14, 0.85, bath.floorZ);
    return { x: p[0], z: p[2], yaw: 0 };
  }
  const p = scanPlace(0.52, 2.05, living.floorZ);
  return { x: p[0], z: p[2], yaw: -Math.PI / 2 };
}

function collectObstacles(room, sceneRoot, closetOpen, floorY) {
  const raw = computeSceneBoxes(room, sceneRoot, { closetOpen });
  const out = [];
  for (const entry of raw) {
    if (entry.name === 'Entry door swing' || entry.name === 'Bathroom door swing') continue;
    if (entry.name === 'TV & support' || entry.name === 'Towel bar' || entry.name === 'Suction hooks' || entry.name === 'Shower basket') continue;
    if (entry.name === 'Under-bed bins') continue;
    if (entry.name === 'Left entry wall' || entry.name === 'Back wall' || entry.name === 'North wall') continue;

    const boxes = entry.meshBoxes?.length && (entry.name === 'Round-table chairs' || entry.name === 'Over-toilet shelves' || entry.name === 'Floor-standing cabinet' || entry.name.includes('over-toilet') || entry.name.includes('slatted') || entry.name.includes('rack'))
      ? entry.meshBoxes
      : [entry.box];
    for (const b of boxes) {
      if (b.min.y > floorY + 1.05 || b.max.y < floorY + 0.04) continue;
      if (b.max.x - b.min.x < 0.015 || b.max.z - b.min.z < 0.015) continue;
      out.push({ name: entry.name, minX: b.min.x, maxX: b.max.x, minZ: b.min.z, maxZ: b.max.z });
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

function findPath(start, goal, poly, obstacles, allowPortal = null) {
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
      if (allowPortal && Math.hypot(x - allowPortal.x, z - allowPortal.z) < 0.34) {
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
        return { points: pts, minClearIn: minC, blocked: minC < TIGHT_CLEAR_IN };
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

  let res = runAStar(TIGHT_CLEAR_IN);
  if (!res) res = runAStar(2.0);
  if (!res) {
    return { points: [{ ...start, clearIn: 0 }, { ...goal, clearIn: 0 }], minClearIn: 0, pinchItem: 'Blocked corridor', blocked: true };
  }

  let pinchItem = 'Clear';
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

function getBedroomTargets(option, sceneRoot, poly, obstacles, doorway, fromPt = doorway) {
  const bedObj = sceneRoot.getObjectByName('Bed') || sceneRoot.children.find((c) => c.userData?.spec?.style === 'bed' || /\bbed\b/i.test(c.name));
  const chairObj = sceneRoot.getObjectByName('Desk chair') || sceneRoot.children.find((c) => c.userData?.spec?.style === 'chair' || /\bchair\b/i.test(c.name));
  const deskObj = sceneRoot.getObjectByName('Desk & monitors') || sceneRoot.children.find((c) => c.userData?.spec?.style === 'desk' || /\bdesk\b/i.test(c.name));

  let bedTarget = null;
  if (bedObj) {
    const bb = new THREE.Box3().setFromObject(bedObj);
    const cx = (bb.min.x + bb.max.x) / 2;
    const cz = (bb.min.z + bb.max.z) / 2;
    const bw = bb.max.x - bb.min.x;
    const bd = bb.max.z - bb.min.z;
    const mattTop = bb.min.y + 23.5 * INCH;
    let headCrownX = cx, headCrownZ = cz, dirX = 0, dirZ = 1;
    if (bw > bd) {
      dirX = -1;
      dirZ = 0;
      headCrownX = bb.max.x - 9 * INCH;
      headCrownZ = cz;
    } else if (option.key === 'window-bed') {
      dirX = 0;
      dirZ = 1;
      headCrownX = cx;
      headCrownZ = bb.min.z + 9 * INCH;
    } else {
      dirX = 0;
      dirZ = -1;
      headCrownX = cx;
      headCrownZ = bb.max.z - 9 * INCH;
    }

    const offset = 11 * INCH;
    const clampZ = THREE.MathUtils.clamp(doorway.z, bb.min.z + 18 * INCH, bb.max.z - 18 * INCH);
    const candidates = bw > bd
      ? [
          { x: cx, z: bb.min.z - offset, edgeZ: bb.min.z + 7 * INCH, edgeX: cx },
          { x: cx - bw * 0.16, z: bb.min.z - offset, edgeZ: bb.min.z + 7 * INCH, edgeX: cx },
          { x: cx, z: bb.max.z + offset, edgeZ: bb.max.z - 7 * INCH, edgeX: cx },
          { x: bb.min.x - offset, z: cz, edgeX: bb.min.x + 8 * INCH, edgeZ: cz },
        ]
      : [
          { x: bb.min.x - offset, z: clampZ, edgeX: bb.min.x + 7 * INCH, edgeZ: clampZ },
          { x: bb.min.x - offset, z: cz, edgeX: bb.min.x + 7 * INCH, edgeZ: cz },
          { x: bb.max.x + offset, z: cz, edgeX: bb.max.x - 7 * INCH, edgeZ: cz },
          { x: cx, z: option.key === 'window-bed' ? bb.max.z + offset : bb.min.z - offset, edgeX: cx, edgeZ: option.key === 'window-bed' ? bb.max.z - 8 * INCH : bb.min.z + 8 * INCH },
        ];
    let bestCand = candidates[0], bestScore = -999;
    const chairName = chairObj?.name || 'Desk chair';
    const bedObs = obstacles.filter((o) => o.name !== chairName);
    for (const c of candidates) {
      const localClr = clearanceAt(c.x, c.z, poly, bedObs);
      if (localClr < 2.0) continue;
      const route = findPath(fromPt, { x: c.x, z: c.z }, poly, bedObs, doorway);
      const score = (route.blocked ? -500 : 100) + route.minClearIn * 2 + localClr;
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
    const sitYaw = Math.atan2(dx, dz);
    const chairName = chairObj.name || 'Desk chair';
    const obsNoChair = obstacles.filter((o) => o.name !== chairName);
    const r = 13 * INCH;
    const spots = [
      { x: cx - Math.sin(sitYaw) * r, z: cz - Math.cos(sitYaw) * r },
      { x: cx + r, z: cz },
      { x: cx - r, z: cz },
      { x: cx, z: cz + r },
      { x: cx, z: cz - r },
    ];
    let bestSpot = spots[0], bestClr = -999;
    for (const s of spots) {
      const clr = clearanceAt(s.x, s.z, poly, obsNoChair);
      if (clr > bestClr) { bestClr = clr; bestSpot = s; }
    }
    // Pull seat 5.8 in back so seated knees & forearms clear the desk edge & legs cleanly
    const seatBackOffset = 5.8 * INCH;
    chairTarget = {
      approach: bestSpot,
      seat: { x: cx - Math.sin(sitYaw) * seatBackOffset, z: cz - Math.cos(sitYaw) * seatBackOffset },
      seatY: cb.min.y + 20.5 * INCH,
      sitYaw,
    };
  }

  return { bedTarget, chairTarget, doorway, bedName: bedObj?.name || 'Bed', chairName: chairObj?.name || 'Desk chair' };
}

/** Plan ergonomic simulation path + action keyframes across real scene bounds. */
export function planHumanSimulation(room, option, scenarioId, sceneRoot, closetOpen = true) {
  const scenarios = getHumanScenarios(room);
  const chosen = scenarios.find((s) => s.id === scenarioId) || scenarios[0];
  const poly = roomPolygonWorld(room);
  const doorway = doorwayWorld(room);
  const floorY = room === 'bedroom' ? 0 : scanPlace(0, 0, room === 'bath' ? bath.floorZ : living.floorZ)[1];

  if (room === 'bath') {
    const obs = collectObstacles('bath', sceneRoot, closetOpen, floorY);
    const start = doorway;
    const pVanity = scanPlace(bath.vanity.x + 0.02, 0.92, bath.floorZ);
    const pToilet = scanPlace(bath.toilet.x, 0.98, bath.floorZ);
    const pShower = scanPlace(bath.toilet.x + 0.04, 1.00, bath.floorZ);
    const waypoints = [
      { x: start.x, z: start.z },
      { x: pVanity[0], z: pVanity[2] },
      { x: pToilet[0], z: pToilet[2] },
      { x: pShower[0], z: pShower[2] },
    ];
    const samples = [];
    let minClearIn = Infinity;
    let pinchItem = 'Clear';
    for (let i = 0; i < waypoints.length - 1; i++) {
      const seg = findPath(waypoints[i], waypoints[i + 1], poly, obs, start);
      if (seg.minClearIn < minClearIn) { minClearIn = seg.minClearIn; pinchItem = seg.pinchItem; }
      samples.push(...(i ? seg.points.slice(1) : seg.points));
    }
    const smoothed = smoothPath(samples);
    return {
      room,
      scenarioId: chosen.id,
      label: chosen.label,
      floorY,
      closetOpen,
      minClearIn: Number(minClearIn.toFixed(1)),
      pinchItem,
      blocked: minClearIn < TIGHT_CLEAR_IN,
      tight: minClearIn < COMFORT_CLEAR_IN,
      samples: smoothed,
      mode: 'bath-stand',
      startPose: { type: 'stand', x: start.x, z: start.z, yaw: 0 },
      endPose: { type: 'stand', x: pToilet[0], z: pToilet[2], yaw: Math.PI },
      summary: `Path ${minClearIn.toFixed(1)} in`,
    };
  }

  if (room === 'living') {
    const obs = collectObstacles('living', sceneRoot, closetOpen, floorY);
    const pGoal = scanPlace(0.65, -1.35, living.floorZ);
    const seg = findPath(doorway, { x: pGoal[0], z: pGoal[2] }, poly, obs, doorway);
    const smoothed = smoothPath(seg.points);
    const pSeat = scanPlace(0.65, -1.06, living.floorZ);
    return {
      room,
      scenarioId: chosen.id,
      label: chosen.label,
      floorY,
      closetOpen,
      minClearIn: Number(seg.minClearIn.toFixed(1)),
      pinchItem: seg.pinchItem,
      blocked: seg.blocked,
      tight: seg.minClearIn < COMFORT_CLEAR_IN,
      samples: smoothed,
      mode: 'walk-to-sit',
      startPose: { type: 'stand', x: doorway.x, z: doorway.z, yaw: doorway.yaw },
      endPose: { type: 'sit', x: pSeat[0], z: pSeat[2], yaw: Math.PI, seatY: floorY + 0.45 },
      summary: `Path ${seg.minClearIn.toFixed(1)} in`,
    };
  }

  const obsAll = collectObstacles('bedroom', sceneRoot, closetOpen, floorY);
  const { bedTarget, chairTarget, bedName, chairName } = getBedroomTargets(option, sceneRoot, poly, obsAll, doorway);

  let from = doorway;
  let to = doorway;
  let startPose = { type: 'stand', x: doorway.x, z: doorway.z, yaw: doorway.yaw };
  let endPose = { type: 'stand', x: doorway.x, z: doorway.z, yaw: doorway.yaw };
  let mode = 'walk';
  const walkObs = chosen.id === 'entry-to-desk' || chosen.id === 'bed-to-desk' || chosen.id === 'entry-to-bed'
    ? obsAll.filter((o) => o.name !== chairName)
    : obsAll;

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
    to = { x: 40 * INCH, z: 86 * INCH };
    mode = 'walk';
    endPose = { type: 'stand', x: to.x, z: to.z, yaw: -Math.PI / 2 };
  }

  const seg = findPath(from, to, poly, walkObs, from === doorway ? doorway : null);
  const smoothed = smoothPath(seg.points);
  const minClr = Number(seg.minClearIn.toFixed(1));
  return {
    room,
    scenarioId: chosen.id,
    label: chosen.label,
    floorY,
    closetOpen,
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
      if (child.name === 'Under-bed bins' || child.name === 'Suction hooks') continue;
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
  if (envRoot) {
    envRoot.updateMatrixWorld(true);
    for (const child of envRoot.children) {
      if (child.name === '__floor__') continue;
      if (child.name === 'Coffee table' || child.name === 'TV stand') {
        if (child.visible) addGroupCollider(child.name, child, true);
      } else if (child.name === 'Sectional sofa') {
        addGroupCollider('Sectional sofa', child, true);
      }
    }
  }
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

/** Create articulated scaled studio human rig with 7 wireframe BVH/OBB segment hitboxes + contact dots. */
export function createHumanRig(heightIn = 72) {
  const s = heightIn / 70;
  const root = new THREE.Group();
  root.name = '__human_rig__';

  const skin = new THREE.MeshStandardMaterial({ color: '#c89b72', roughness: 0.62, metalness: 0.04 });
  const topMat = new THREE.MeshStandardMaterial({ color: '#3b3530', roughness: 0.78, metalness: 0.04 });
  const pantMat = new THREE.MeshStandardMaterial({ color: '#262422', roughness: 0.84, metalness: 0.02 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#181615', roughness: 0.55 });
  const haloMat = new THREE.MeshBasicMaterial({ color: '#2d6a4f', transparent: true, opacity: 0.26, side: THREE.DoubleSide });
  const ringMat = new THREE.MeshBasicMaterial({ color: '#2d6a4f', transparent: true, opacity: 0.85, side: THREE.DoubleSide });

  const body = new THREE.Group();
  root.add(body);

  const ring = new THREE.Mesh(new THREE.RingGeometry(8.1 * INCH, CLEAR_RADIUS_IN * INCH, 36), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.014;
  root.add(ring);

  const halo = new THREE.Mesh(new THREE.CircleGeometry(CLEAR_RADIUS_IN * INCH, 36), haloMat);
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.011;
  root.add(halo);

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.93 * s, 0);
  body.add(pelvis);
  const hipMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.135 * s, 0.142 * s, 0.17 * s, 14), pantMat);
  hipMesh.scale.z = 0.74;
  pelvis.add(hipMesh);

  const torso = new THREE.Group();
  torso.position.set(0, 0.08 * s, 0);
  pelvis.add(torso);
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * s, 0.135 * s, 0.44 * s, 16), topMat);
  chest.position.y = 0.22 * s;
  chest.scale.z = 0.64;
  torso.add(chest);

  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.068 * s, 0.26 * s, 6, 12), topMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.42 * s;
  torso.add(shoulders);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048 * s, 0.055 * s, 0.09 * s, 10), skin);
  neck.position.y = 0.49 * s;
  torso.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105 * s, 18, 14), skin);
  head.scale.set(0.92, 1.12, 0.98);
  head.position.y = 0.63 * s;
  torso.add(head);

  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.20 * s, 0.42 * s, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.042 * s, 0.24 * s, 6, 10), topMat);
    upper.position.y = -0.14 * s;
    arm.add(upper);
    const forearm = new THREE.Group();
    forearm.position.y = -0.28 * s;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.035 * s, 0.23 * s, 6, 10), skin);
    lower.position.y = -0.13 * s;
    forearm.add(lower);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.038 * s, 10, 8), skin);
    hand.position.y = -0.27 * s;
    forearm.add(hand);
    arm.add(forearm);
    torso.add(arm);
    return { arm, forearm };
  };
  const { arm: leftArm, forearm: leftForearm } = makeArm(-1);
  const { arm: rightArm, forearm: rightForearm } = makeArm(1);

  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.088 * s, -0.05 * s, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.060 * s, 0.34 * s, 6, 12), pantMat);
    thigh.position.y = -0.20 * s;
    hip.add(thigh);
    const shin = new THREE.Group();
    shin.position.y = -0.42 * s;
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.046 * s, 0.34 * s, 6, 12), pantMat);
    calf.position.y = -0.19 * s;
    shin.add(calf);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.095 * s, 0.065 * s, 0.22 * s), shoeMat);
    foot.position.set(0, -0.42 * s, 0.055 * s);
    shin.add(foot);
    hip.add(shin);
    pelvis.add(hip);
    return { hip, shin };
  };
  const { hip: leftLeg, shin: leftShin } = makeLeg(-1);
  const { hip: rightLeg, shin: rightShin } = makeLeg(1);

  root.traverse((o) => {
    if (o.isMesh && o !== ring && o !== halo) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  // Wireframe BVH Capsule Hitboxes attached to bones + Oriented Shoulder OBB
  const zoneMats = {
    Head: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.45 }),
    Shoulders: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.45 }),
    Pelvis: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.45 }),
    Arms: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.45 }),
    Legs: new THREE.MeshBasicMaterial({ color: '#2d6a4f', wireframe: true, transparent: true, opacity: 0.45 }),
  };
  const obbMat = new THREE.LineBasicMaterial({ color: '#2d6a4f', transparent: true, opacity: 0.72 });
  const obbEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(18.0 * INCH * s, 18.0 * INCH * s, 9.6 * INCH * s));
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

  attachCapsule('Head', torso, 0, 0.56 * s, 0, 0, 0.70 * s, 0, 4.1 * INCH * s);
  attachCapsule('Shoulders', torso, -0.13 * s, 0.41 * s, 0, 0.13 * s, 0.41 * s, 0, 4.5 * INCH * s);
  attachCapsule('Pelvis', pelvis, -0.055 * s, 0.01 * s, 0, 0.055 * s, 0.01 * s, 0, 5.2 * INCH * s);
  attachCapsule('Arms', leftArm, 0, -0.02 * s, 0, 0, -0.27 * s, 0, 2.3 * INCH * s);
  attachCapsule('Arms', leftForearm, 0, -0.02 * s, 0, 0, -0.24 * s, 0, 2.1 * INCH * s);
  attachCapsule('Arms', rightArm, 0, -0.02 * s, 0, 0, -0.27 * s, 0, 2.3 * INCH * s);
  attachCapsule('Arms', rightForearm, 0, -0.02 * s, 0, 0, -0.24 * s, 0, 2.1 * INCH * s);
  attachCapsule('Legs', leftLeg, 0, -0.04 * s, 0, 0, -0.40 * s, 0, 3.1 * INCH * s);
  attachCapsule('Legs', leftShin, 0, -0.02 * s, 0, 0, -0.36 * s, 0, 2.8 * INCH * s);
  attachCapsule('Legs', rightLeg, 0, -0.04 * s, 0, 0, -0.40 * s, 0, 3.1 * INCH * s);
  attachCapsule('Legs', rightShin, 0, -0.02 * s, 0, 0, -0.36 * s, 0, 2.8 * INCH * s);

  const contactGroup = new THREE.Group();
  contactGroup.name = '__human_contacts__';
  const contactDots = [];
  const dotGeom = new THREE.SphereGeometry(0.036, 10, 8);
  const dotMat = new THREE.MeshBasicMaterial({ color: '#c0392b', depthTest: false, transparent: true, opacity: 0.92 });
  for (let i = 0; i < 6; i++) {
    const dot = new THREE.Mesh(dotGeom, dotMat);
    dot.visible = false;
    dot.renderOrder = 20;
    contactGroup.add(dot);
    contactDots.push(dot);
  }

  let hitboxesVisible = true;
  const setHitboxesVisible = (flag) => {
    hitboxesVisible = Boolean(flag);
    for (const v of hitboxVisuals) v.visible = hitboxesVisible;
    contactGroup.visible = hitboxesVisible;
  };

  const torsoObbBaseHalf = new THREE.Vector3(9.0 * INCH * s, 9.0 * INCH * s, 4.8 * INCH * s);
  const torsoObbOffset = new THREE.Vector3(0, 0.25 * s, 0);

  return {
    root, body, pelvis, torso, head, scale: s, heightIn,
    leftArm, leftForearm, rightArm, rightForearm,
    leftLeg, leftShin, rightLeg, rightShin,
    ring, halo, ringMat, haloMat,
    segments, zoneMats, obbMat,
    torsoObbWire, torsoObbBaseHalf, torsoObbOffset,
    contactGroup, contactDots,
    setHitboxesVisible,
    isHitboxesVisible: () => hitboxesVisible,
  };
}

const _seg = new THREE.Line3();
const _triPt = new THREE.Vector3();
const _segPt = new THREE.Vector3();
const _qBox = new THREE.Box3();
const _obb = new OBB();
const _mat4 = new THREE.Matrix4();

/** Evaluate 7 segment capsules + torso OBB against triangle MeshBVH colliders in real time. */
export function evaluateHumanHitboxes(rig, colliders, allowedObstacles = new Set()) {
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
  const queryExpand = 0.36; // ~14.2 in broadphase search radius around each limb

  for (const seg of rig.segments) {
    seg.bone.updateMatrixWorld(true);
    _seg.start.copy(seg.start).applyMatrix4(seg.bone.matrixWorld);
    _seg.end.copy(seg.end).applyMatrix4(seg.bone.matrixWorld);
    _qBox.makeEmpty().expandByPoint(_seg.start).expandByPoint(_seg.end);
    _qBox.expandByScalar(seg.radius + queryExpand);

    const rec = zones[seg.zone];
    for (const col of colliders) {
      if (allowedObstacles.has(col.name)) continue;
      if (!col.box.intersectsBox(_qBox)) continue;

      let minD = Infinity;
      let bestHit = null;
      col.bvh.shapecast({
        intersectsBounds: (box) => box.intersectsBox(_qBox),
        intersectsTriangle: (tri) => {
          const d = tri.closestPointToSegment(_seg, _triPt, _segPt);
          if (d < minD) {
            minD = d;
            bestHit = _triPt.clone();
          }
        },
      });
      if (minD < Infinity) {
        const surfaceClearIn = (minD - seg.radius) / INCH;
        if (surfaceClearIn < rec.clearIn) {
          rec.clearIn = surfaceClearIn;
          rec.obstacle = col.name;
          rec.hitPt = bestHit;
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
  let obbHitName = '';
  for (const col of colliders) {
    if (allowedObstacles.has(col.name)) continue;
    if (_obb.intersectsBox3(col.box)) {
      let triHit = false;
      col.bvh.shapecast({
        intersectsBounds: (box) => _obb.intersectsBox3(box),
        intersectsTriangle: (tri) => {
          const d = tri.closestPointToPoint(_obb.center, _triPt);
          if (_obb.containsPoint(_triPt) || d < 0.01) {
            triHit = true;
            return true;
          }
        },
      });
      if (triHit) {
        obbHitName = col.name;
        if (zones.Shoulders.clearIn > -0.5) {
          zones.Shoulders.clearIn = Math.min(zones.Shoulders.clearIn, -0.4);
          zones.Shoulders.obstacle = col.name;
          zones.Shoulders.hitPt = zones.Shoulders.hitPt || _obb.center.clone();
        }
        break;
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
    const ev = evaluateHumanHitboxes(rig, colliders, poseInfo.allowedObstacles);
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
  rig.pelvis.position.set(0, 0.93 * s, 0);
  rig.pelvis.rotation.set(0, 0, 0);
  rig.torso.rotation.set(0, 0, 0);
  rig.leftLeg.rotation.set(0, 0, 0);
  rig.leftShin.rotation.set(0, 0, 0);
  rig.rightLeg.rotation.set(0, 0, 0);
  rig.rightShin.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0);
  rig.leftForearm.rotation.set(0, 0, 0);
  rig.rightArm.rotation.set(0, 0, 0);
  rig.rightForearm.rotation.set(0, 0, 0);
}

function applyWalkPose(rig, phase, tightTwist = 0) {
  resetLimbs(rig);
  const s = rig.scale || 1;
  const sn = Math.sin(phase);
  const cs = Math.cos(phase);
  rig.pelvis.position.y = (0.93 + Math.abs(cs) * 0.020) * s;
  rig.leftLeg.rotation.x = sn * 0.44;
  rig.rightLeg.rotation.x = -sn * 0.44;
  rig.leftShin.rotation.x = Math.max(0, -cs * 0.42);
  rig.rightShin.rotation.x = Math.max(0, cs * 0.42);
  rig.leftArm.rotation.x = -sn * 0.34;
  rig.rightArm.rotation.x = sn * 0.34;
  rig.leftForearm.rotation.x = -0.22;
  rig.rightForearm.rotation.x = -0.22;
  rig.torso.rotation.y = tightTwist;
}

function applySitPose(rig, seatY, floorY, sitT) {
  resetLimbs(rig);
  const s = rig.scale || 1;
  const k = THREE.MathUtils.smoothstep(sitT, 0, 1);
  const targetPelvisH = Math.max(0.42 * s, seatY - floorY);
  rig.pelvis.position.y = THREE.MathUtils.lerp(0.93 * s, targetPelvisH, k);
  rig.leftLeg.rotation.x = -1.48 * k;
  rig.rightLeg.rotation.x = -1.48 * k;
  rig.leftShin.rotation.x = 1.48 * k;
  rig.rightShin.rotation.x = 1.48 * k;
  rig.torso.rotation.x = 0.04 * k;
  rig.leftArm.rotation.x = -0.12 * k;
  rig.rightArm.rotation.x = -0.12 * k;
  rig.leftForearm.rotation.x = -1.65 * k;
  rig.rightForearm.rotation.x = -1.65 * k;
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

/** Update rig transform & articulated posture for normalized timeline t in [0, 1]. */
export function poseHumanAt(rig, sim, t) {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  const pts = sim.samples || [];
  const floorY = sim.floorY;
  const s = rig.scale || 1;
  const allowedObstacles = new Set();

  let curX = pts[0]?.x || 0, curZ = pts[0]?.z || 0, curYaw = 0, curClr = sim.minClearIn;
  let stateText = sim.label;

  if (sim.mode === 'walk' || sim.mode === 'bath-stand') {
    const moveT = THREE.MathUtils.clamp(clamped / 0.88, 0, 1);
    const pt = samplePath(pts, moveT);
    curX = pt.x; curZ = pt.z; curYaw = pt.yaw; curClr = pt.clearIn;
    if (clamped < 0.88) {
      const twist = pt.clearIn < COMFORT_CLEAR_IN ? Math.sin(moveT * Math.PI * 2) * 0.72 : 0;
      applyWalkPose(rig, moveT * Math.max(8, pts.length * 1.15), twist);
      stateText = pt.clearIn < COMFORT_CLEAR_IN ? 'Sidestepping tight gap' : 'Walking route';
    } else {
      resetLimbs(rig);
      curYaw = lerpAngle(pt.yaw, sim.endPose.yaw, THREE.MathUtils.smoothstep((clamped - 0.88) / 0.12, 0, 1));
      stateText = sim.room === 'bath' ? 'Standing at toilet & shower' : 'At destination';
    }
  } else if (sim.mode === 'walk-to-sit') {
    if (clamped < 0.74) {
      const u = clamped / 0.74;
      const pt = samplePath(pts, u);
      curX = pt.x; curZ = pt.z; curYaw = pt.yaw; curClr = pt.clearIn;
      applyWalkPose(rig, u * Math.max(8, pts.length * 1.1), pt.clearIn < COMFORT_CLEAR_IN ? 0.72 : 0);
      stateText = pt.clearIn < COMFORT_CLEAR_IN ? 'Sidestepping tight gap' : 'Walking to seat';
    } else {
      allowedObstacles.add(sim.room === 'living' ? 'Sectional sofa' : (sim.chairName || 'Desk chair'));
      const u = (clamped - 0.74) / 0.26;
      const endApproach = pts.at(-1);
      const endSeat = sim.endPose;
      const k = THREE.MathUtils.smoothstep(u, 0, 0.55);
      curX = THREE.MathUtils.lerp(endApproach.x, endSeat.x, k);
      curZ = THREE.MathUtils.lerp(endApproach.z, endSeat.z, k);
      curYaw = lerpAngle(samplePath(pts, 1).yaw, endSeat.yaw, THREE.MathUtils.smoothstep(u, 0, 0.45));
      curClr = sim.minClearIn;
      applySitPose(rig, endSeat.seatY, floorY, (u - 0.3) / 0.7);
      stateText = sim.room === 'living' ? 'Seated on sectional sofa' : 'Seated at standing desk';
    }
  } else if (sim.mode === 'walk-to-bed') {
    if (clamped < 0.72) {
      const u = clamped / 0.72;
      const pt = samplePath(pts, u);
      curX = pt.x; curZ = pt.z; curYaw = pt.yaw; curClr = pt.clearIn;
      applyWalkPose(rig, u * Math.max(8, pts.length * 1.1), pt.clearIn < COMFORT_CLEAR_IN ? 0.72 : 0);
      stateText = pt.clearIn < COMFORT_CLEAR_IN ? 'Sidestepping toward bed' : 'Walking to bedside';
    } else if (clamped < 0.85) {
      allowedObstacles.add(sim.bedName || 'Bed');
      const u = (clamped - 0.72) / 0.13;
      const endApproach = pts.at(-1);
      const b = sim.endPose;
      curX = THREE.MathUtils.lerp(endApproach.x, b.edge.x, THREE.MathUtils.smoothstep(u, 0, 1));
      curZ = THREE.MathUtils.lerp(endApproach.z, b.edge.z, THREE.MathUtils.smoothstep(u, 0, 1));
      curYaw = lerpAngle(samplePath(pts, 1).yaw, b.standYaw, u);
      curClr = sim.minClearIn;
      applySitPose(rig, b.mattTop - 2 * INCH, floorY, u);
      stateText = 'Sitting on bed edge';
    } else {
      allowedObstacles.add(sim.bedName || 'Bed');
      const u = THREE.MathUtils.smoothstep((clamped - 0.85) / 0.15, 0, 1);
      const b = sim.endPose;
      const lieRootX = b.headCrown.x + b.dir.x * (1.72 * s);
      const lieRootZ = b.headCrown.z + b.dir.z * (1.72 * s);
      const lieBodyY = Math.max(0.25, b.mattTop - floorY + 5.2 * INCH * s);
      curX = THREE.MathUtils.lerp(b.edge.x, lieRootX, u);
      curZ = THREE.MathUtils.lerp(b.edge.z, lieRootZ, u);
      curYaw = lerpAngle(b.standYaw, b.lieYaw, u);
      curClr = sim.minClearIn;
      resetLimbs(rig);
      rig.pelvis.position.y = 0.93 * s;
      rig.body.position.y = THREE.MathUtils.lerp(0, lieBodyY, u);
      rig.body.rotation.x = THREE.MathUtils.lerp(-0.35, -Math.PI / 2, u);
      stateText = 'Reclining on mattress';
    }
  } else if (sim.mode === 'bed-to-sit') {
    const b = sim.startPose;
    if (clamped < 0.18) {
      allowedObstacles.add(sim.bedName || 'Bed');
      const u = THREE.MathUtils.smoothstep(clamped / 0.18, 0, 1);
      const lieRootX = b.headCrown.x + b.dir.x * (1.72 * s);
      const lieRootZ = b.headCrown.z + b.dir.z * (1.72 * s);
      const lieBodyY = Math.max(0.25, b.mattTop - floorY + 5.2 * INCH * s);
      curX = THREE.MathUtils.lerp(lieRootX, pts[0].x, u);
      curZ = THREE.MathUtils.lerp(lieRootZ, pts[0].z, u);
      curYaw = lerpAngle(b.lieYaw, b.standYaw, u);
      curClr = sim.minClearIn;
      resetLimbs(rig);
      rig.pelvis.position.y = 0.93 * s;
      rig.body.position.y = THREE.MathUtils.lerp(lieBodyY, 0, u);
      rig.body.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2, 0, u);
      stateText = 'Getting out of bed';
    } else if (clamped < 0.78) {
      const u = (clamped - 0.18) / 0.60;
      const pt = samplePath(pts, u);
      curX = pt.x; curZ = pt.z; curYaw = pt.yaw; curClr = pt.clearIn;
      applyWalkPose(rig, u * Math.max(8, pts.length * 1.1), pt.clearIn < COMFORT_CLEAR_IN ? 0.72 : 0);
      stateText = pt.clearIn < COMFORT_CLEAR_IN ? 'Sidestepping toward desk' : 'Walking to desk chair';
    } else {
      allowedObstacles.add(sim.chairName || 'Desk chair');
      const u = (clamped - 0.78) / 0.22;
      const endApproach = pts.at(-1);
      const endSeat = sim.endPose;
      const k = THREE.MathUtils.smoothstep(u, 0, 0.55);
      curX = THREE.MathUtils.lerp(endApproach.x, endSeat.x, k);
      curZ = THREE.MathUtils.lerp(endApproach.z, endSeat.z, k);
      curYaw = lerpAngle(samplePath(pts, 1).yaw, endSeat.yaw, THREE.MathUtils.smoothstep(u, 0, 0.45));
      curClr = sim.minClearIn;
      applySitPose(rig, endSeat.seatY, floorY, (u - 0.3) / 0.7);
      stateText = 'Seated at standing desk';
    }
  }

  rig.root.position.set(curX, floorY, curZ);
  rig.root.rotation.y = curYaw;
  const reclining = rig.body.rotation.x < -0.5;
  if (rig.ring) rig.ring.visible = !reclining;
  if (rig.halo) rig.halo.visible = !reclining;
  const col = sim.blocked || curClr < TIGHT_CLEAR_IN ? '#c0392b' : (curClr < COMFORT_CLEAR_IN ? '#b86b27' : '#2d6a4f');
  rig.ringMat.color.set(col);
  rig.haloMat.color.set(col);
  return { x: curX, z: curZ, clearIn: curClr, stateText, allowedObstacles };
}
