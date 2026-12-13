import * as THREE from 'three';
import { OBB } from 'three/addons/math/OBB.js';
import { inch } from './bedroom-setup.js';

const yAxis = new THREE.Vector3(0, 1, 0);
const affected = [
  [/Existing oak dresser/, 'Oak dresser drawers', 'slide', [0, 1], 12, 4],
  [/Existing fabric drawer tower/, 'Bedside fabric drawers', 'slide', [-1, 0], 11, 4],
  [/^Dresser$/, 'Dresser drawers', 'slide', [1, 0], 11, 3],
  [/STORKLINTA 6-Drawer Wide/, 'Wide white drawers', 'slide', [0, 1], 10.875, 6],
  [/STORKLINTA 6-Drawer/, 'Tall chest drawers', 'slide', [0, 1], 10.875, 6],
  [/STORKLINTA 3-Drawer/, 'Low chest drawers', 'slide', [0, 1], 10.875, 3],
  [/STORKLINTA|Costway JZ10095|Lukasik|KILBERGET|GULLABERG/, 'Chest drawers', 'slide', [0, 1], 10.875, 4],
  [/^Under-bed bin$/, 'Bin pull toward windows', 'slide', [0, -1], 24.5, 1],
  [/BRIMNES|KLEPPSTAD/, 'Wardrobe doors', 'door', [-1, 0], 90, 2],
  [/IVAR 2-Door/, 'IVAR cabinet doors', 'door', [0, 1], 90, 2],
  [/BESTÅ TV storage/, 'TV cabinet doors', 'door', [0, 1], 90, 2],
  [/NYSJÖN/, 'Tall cabinet door', 'door', [1, 0], 90, 1],
  [/STÄLL|Shoe cabinet/i, 'Shoe cabinet flaps', 'slide', [0, 1], 7, 2, true],
  [/DRÖNA box|Lidded cubby box/, null, 'slide', [1, 0], 12, 1, true],
  [/^Vanity$/, 'Vanity doors', 'door', [1, 0], 90, 2, true],
  [/Bamboo over-toilet cabinet|White slatted cabinet/, 'Over-toilet cabinet doors', 'door', [1, 0], 90, 2, true, .61],
  [/^Fridge door$/, 'Fridge door', 'door', [-1, 0], 90, 1],
  [/Prep drawer/, 'Prep drawer', 'slide', [-1, 0], 14, 1],
  [/^Side .*cabinet|^Corner cabinet|^Upper cabinet above/, null, 'door', [-1, 0], 90, 1],
  [/sink .*door|Return base door|Sink upper cabinet/i, null, 'door', [0, -1], 90, 1],
];

function span(box, axis) {
  const origin = box.getCenter(new THREE.Vector3()).dot(axis);
  const size = box.getSize(new THREE.Vector3());
  const radius = (Math.abs(axis.x) * size.x + Math.abs(axis.z) * size.z) / 2;
  return [origin - radius, origin + radius];
}

function itemOperation(item, rule) {
  const [, label, kind, [x, z], travel, count, absolute, bottom = 0] = rule;
  const box = new THREE.Box3().setFromObject(item, true);
  if (box.isEmpty()) return null;
  const forward = new THREE.Vector3(x, 0, z);
  if (!absolute) forward.applyQuaternion(item.getWorldQuaternion(new THREE.Quaternion()));
  forward.y = 0;
  forward.normalize();
  const across = new THREE.Vector3(-forward.z, 0, forward.x);
  const [, front] = span(box, forward);
  const [west, east] = span(box, across);
  const vertical = box.max.y - box.min.y;
  return {
    columns: item.name === 'IKEA STORKLINTA 6-Drawer Wide' ? 2 : 1,
    owner: item.name, label: label || item.name, kind, travel, count, forward, across, front,
    middle: (west + east) / 2, width: east - west, bottom: box.min.y + vertical * bottom, top: box.max.y,
  };
}

function leavesAt(operation, value) {
  const { kind, count, columns, forward, across, front, middle, width, bottom, top } = operation;
  const stroke = .023;
  const leaves = [];
  const point = (u, v, y) => across.clone().multiplyScalar(u).addScaledVector(forward, v).addScaledVector(yAxis, y);
  for (let i = 0; i < count; i++) {
    let center, direction, leafWidth, height;
    if (kind === 'slide') {
      direction = across;
      leafWidth = width / columns - .018;
      height = (top - bottom) / (count / columns);
      const offset = (i % columns - (columns - 1) / 2) * width / columns;
      center = point(middle + offset, front + value * inch, bottom + height * (Math.floor(i / columns) + .5));
      height -= .014;
    } else {
      const edge = count === 1 ? 1 : i === 0 ? -1 : 1;
      const theta = THREE.MathUtils.degToRad(value);
      leafWidth = width / count - .019;
      height = top - bottom - .056;
      const hinge = point(middle + edge * (width / 2 - .008), front, (bottom + top) / 2);
      direction = across.clone().multiplyScalar(-edge * Math.cos(theta)).addScaledVector(forward, Math.sin(theta));
      center = hinge.addScaledVector(direction, leafWidth / 2);
    }
    if (leafWidth <= 0 || height <= 0) continue;
    const normal = new THREE.Vector3().crossVectors(direction, yAxis);
    const axes = new THREE.Matrix4().makeBasis(direction, yAxis, normal);
    leaves.push(new OBB(center, new THREE.Vector3(leafWidth / 2, height / 2, stroke / 2), new THREE.Matrix3().setFromMatrix4(axes)));
  }
  return leaves;
}

export function auditFurnitureAccess(roots, entries) {
  const checks = [];
  for (const root of roots.filter(Boolean)) {
    root.updateWorldMatrix(true, true);
    root.traverse((item) => {
      if (item.isMesh) return;
      const rule = affected.find(([match]) => match.test(item.name));
      if (!rule) return;
      const operation = itemOperation(item, rule);
      if (!operation) return;
      const { owner, label, kind, travel } = operation;
      const obstacles = entries.filter(({ name }) => name !== owner && name !== 'Area rug' && name !== 'Living room rug' &&
        !(owner === 'Under-bed bin' && name === 'Bed') &&
        !(item.parent?.name && name === item.parent.name));
      let available = 0;
      let blocker;
      const samples = Math.ceil(travel / (kind === 'door' ? 4 : .5));
      for (let step = 1; step <= samples; step++) {
        const value = travel * step / samples;
        const leaves = leavesAt(operation, value);
        blocker = obstacles.find(({ box, meshBoxes }) =>
          leaves.some((leaf) => leaf.intersectsBox3(box) && (!meshBoxes?.length || meshBoxes.some((part) => leaf.intersectsBox3(part)))));
        if (blocker) break;
        available = value;
      }
      checks.push({ label, kind, travel, available, obstacle: blocker?.name,
        preview: leavesAt(operation, available), target: blocker ? leavesAt(operation, travel) : [] });
    });
  }
  const labelCounts = new Map();
  for (const check of checks) labelCounts.set(check.label, (labelCounts.get(check.label) || 0) + 1);
  const labelIndices = new Map();
  for (const check of checks) {
    if (labelCounts.get(check.label) > 1) {
      const index = (labelIndices.get(check.label) || 0) + 1;
      labelIndices.set(check.label, index);
      check.label += ` ${index}`;
    }
  }
  return checks;
}

export function openingSummary({ kind, travel, available, obstacle }) {
  const suffix = kind === 'door' ? '°' : ' in';
  const rounded = (n) => Math.floor((n + .00001) * 2) / 2;
  return obstacle
    ? `~${rounded(available)} / ${travel}${suffix} · ${obstacle}`
    : `${travel}${suffix} clear in model`;
}

export function buildAccessPreview(check) {
  const group = new THREE.Group();
  group.name = 'Opening preview';
  for (const [leaves, color, opacity] of [[check.preview, '#47b69c', .48], [check.target, '#e1794d', .3]]) {
    for (const leaf of leaves) {
      const geometry = new THREE.BoxGeometry(...leaf.halfSize.toArray().map((size) => size * 2));
      const panel = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false }));
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color, depthTest: false }));
      panel.add(edges);
      panel.position.copy(leaf.center);
      panel.quaternion.setFromRotationMatrix(new THREE.Matrix4().setFromMatrix3(leaf.rotation));
      group.add(panel);
    }
  }
  return group;
}
