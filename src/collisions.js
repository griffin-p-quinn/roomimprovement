import * as THREE from 'three';
import { closet, scanPlace } from './apartment.js';
import { bath, living, LIVING_TV_SHELF_NAME } from './common-measurements.js';

const INCH = 0.0254;

function rawBox(x1, x2, y1, y2, z1, z2) {
  const b = new THREE.Box3();
  for (const x of [x1, x2]) {
    for (const y of [y1, y2]) {
      for (const z of [z1, z2]) {
        b.expandByPoint(new THREE.Vector3(...scanPlace(x, y, z)));
      }
    }
  }
  return b;
}

function overlap3D(a, b, eps = 0.008) {
  const ox = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x);
  const oy = Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y);
  const oz = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z);
  if (ox > eps && oy > eps && oz > eps) {
    return [ox / INCH, oy / INCH, oz / INCH];
  }
  return null;
}

/** Compute world-space THREE.Box3 bounds for furniture, open doors, and room fixtures. */
export function computeSceneBoxes(room, root, { closetModel = null, closetOpen = true } = {}) {
  const boxes = [];
  if (!root) return boxes;
  root.updateMatrixWorld(true);

  if (room === 'bedroom') {
    for (const child of root.children) {
      const box = new THREE.Box3().setFromObject(child);
      if (child.name === 'Desk chair' || child.name === 'Floor TV stand' || child.name === 'TV & support') {
        const meshBoxes = [];
        child.traverse((o) => { if (o.isMesh) meshBoxes.push(new THREE.Box3().setFromObject(o)); });
        boxes.push({ name: child.name, kind: 'furniture', box, meshBoxes });
      } else if (child.name === 'Desk & monitors') {
        const meshBoxes = [];
        child.traverse((o) => {
          if (!o.isMesh) return;
          const mb = new THREE.Box3().setFromObject(o);
          const spanH = (mb.max.y - mb.min.y) / INCH;
          const spanW = (mb.max.x - mb.min.x) / INCH;
          // Merged compact desk body spans floor to hutch; carve open knee bay below 28.5 in while keeping side panels & rear strut solid
          if (mb.min.y < 2 * INCH && spanH > 30 && spanW > 20) {
            const legT = 2.0 * INCH;
            const deskTopY = 28.5 * INCH;
            meshBoxes.push(new THREE.Box3(new THREE.Vector3(mb.min.x, mb.min.y, mb.min.z), new THREE.Vector3(mb.min.x + legT, mb.max.y, mb.max.z)));
            meshBoxes.push(new THREE.Box3(new THREE.Vector3(mb.max.x - legT, mb.min.y, mb.min.z), new THREE.Vector3(mb.max.x, mb.max.y, mb.max.z)));
            meshBoxes.push(new THREE.Box3(new THREE.Vector3(mb.min.x, mb.min.y, mb.max.z - legT), new THREE.Vector3(mb.max.x, mb.max.y, mb.max.z)));
            meshBoxes.push(new THREE.Box3(new THREE.Vector3(mb.min.x, deskTopY, mb.min.z), new THREE.Vector3(mb.max.x, mb.max.y, mb.max.z)));
          } else {
            meshBoxes.push(mb);
          }
        });
        boxes.push({ name: child.name, kind: 'furniture', box, meshBoxes });
      } else {
        boxes.push({ name: child.name, kind: 'furniture', box });
      }
    }
    if (closetOpen) {
      boxes.push({
        name: 'Open closet door',
        kind: 'door',
        box: new THREE.Box3(
          new THREE.Vector3(16.5 * INCH, 0, 77 * INCH),
          new THREE.Vector3(30.4 * INCH, closet.height * INCH, 105.5 * INCH)
        ),
      });
    }
    boxes.push({
      name: 'Entry door swing',
      kind: 'door',
      box: new THREE.Box3(
        new THREE.Vector3(0, 0, 42 * INCH),
        new THREE.Vector3(31 * INCH, 80 * INCH, 75 * INCH)
      ),
    });
    return boxes;
  }

  if (room === 'bath') {
    const { floorZ, door, envelope, vanity, toilet, shower } = bath;
    const fixtures = [
      ['Bathroom door swing', 'door', rawBox(door.x, door.x + door.width, door.y - door.width, door.y, floorZ, floorZ + door.height)],
      ['Left entry wall', 'fixture', rawBox(envelope.entry, shower.xStart, envelope.aisleLeft, envelope.aisleLeft + 0.06, floorZ, floorZ + envelope.height)],
      ['Vanity', 'fixture', rawBox(vanity.x - vanity.width / 2, vanity.x + vanity.width / 2, envelope.vanityWall, envelope.vanityWall + vanity.depth, floorZ, floorZ + vanity.height)],
      ['Toilet pedestal', 'fixture', rawBox(toilet.x - 0.145, toilet.x + 0.145, envelope.vanityWall + 0.25, toilet.y + 0.22, floorZ, floorZ + 0.40)],
      ['Toilet tank', 'fixture', rawBox(toilet.x - 0.23, toilet.x + 0.23, toilet.y - 0.34, toilet.y - 0.145, floorZ + 0.41, floorZ + 0.75)],
      ['Baseboard heater', 'fixture', rawBox(envelope.back - 0.125, envelope.back, 0.17, 0.75, floorZ, floorZ + 0.105)],
      ['Towel bar', 'fixture', rawBox(envelope.back - 0.08, envelope.back, 0.28, 0.76, floorZ + 1.10, floorZ + 1.18)],
      ['Shower enclosure', 'fixture', rawBox(shower.xStart, shower.xEnd, shower.yStart, shower.yEnd, floorZ, floorZ + 1.95)],
      ['Wastebasket', 'fixture', rawBox(2.255 - 0.075, 2.255 + 0.075, 0.52 - 0.075, 0.52 + 0.075, floorZ, floorZ + 0.25)],
      ['Back wall', 'fixture', rawBox(envelope.back, envelope.back + 0.08, envelope.vanityWall, envelope.showerWall, floorZ, floorZ + envelope.height)],
    ];
    for (const [name, kind, box] of fixtures) boxes.push({ name, kind, box });

    for (const productGroup of root.children) {
      const meshBoxes = [];
      productGroup.traverse((o) => {
        if (o.isMesh) meshBoxes.push(new THREE.Box3().setFromObject(o));
      });
      boxes.push({
        name: productGroup.name,
        kind: 'furniture',
        box: new THREE.Box3().setFromObject(productGroup),
        meshBoxes,
      });
    }
    return boxes;
  }

  // Living room
  const { floor, floorZ, sofa, round, coffee, tv, tvShelf, closet: hallCloset } = living;
  const fixtures = [
    ['Sofa main', 'fixture', rawBox(sofa.west, sofa.east, sofa.seatFront, sofa.north, floorZ, floorZ + 0.90)],
    ['Sofa chaise', 'fixture', rawBox(sofa.inside, sofa.east, sofa.south, sofa.seatFront, floorZ, floorZ + 0.55)],
    ['Round table', 'fixture', rawBox(round.x - round.diameter / 2, round.x + round.diameter / 2, round.y - round.diameter / 2, round.y + round.diameter / 2, floorZ, floorZ + round.height)],
    ['Coffee table', 'fixture', rawBox(coffee.x - coffee.width / 2, coffee.x + coffee.width / 2, coffee.y - coffee.depth / 2, coffee.y + coffee.depth / 2, floorZ, -0.84)],
    [LIVING_TV_SHELF_NAME, 'fixture', rawBox(tv.x - tvShelf.width / 2, tv.x + tvShelf.width / 2,
      tvShelf.y - tvShelf.depth / 2, tvShelf.y + tvShelf.depth / 2, floorZ, floorZ + tvShelf.height)],
    ['Bar table', 'fixture', rawBox(floor.west, floor.west + 0.50, -0.20, 0.84, floorZ, floorZ + 0.92)],
    ['North wall', 'fixture', rawBox(floor.west, floor.hallEast, floor.north, floor.north + 0.10, floorZ, floorZ + 2.38)],
    ['Hall closet', 'fixture', rawBox(floor.hallEast - 0.04, floor.hallEast + 0.04, hallCloset.y1, hallCloset.y2, floorZ, floorZ + 2.06)],
  ];
  for (const [name, kind, box] of fixtures) boxes.push({ name, kind, box });

  for (const child of root.children) {
    if (child.name === 'Round-table chairs' || child.name === 'Brass arc floor lamp') {
      const subBoxes = [];
      child.traverse((o) => { if (o.isMesh) subBoxes.push(new THREE.Box3().setFromObject(o)); });
      boxes.push({
        name: child.name,
        kind: 'furniture',
        box: new THREE.Box3().setFromObject(child),
        meshBoxes: subBoxes,
      });
    } else {
      boxes.push({ name: child.name, kind: 'furniture', box: new THREE.Box3().setFromObject(child) });
    }
  }
  return boxes;
}

const BEDROOM_ALLOWED_PAIRS = new Set([
  'Existing oak dresser|TV & support',
  'Floor TV stand|TV & support',
  'Furinno Classic 43-inch TV stand|TV & support',
  'Costway JZ10095 four-drawer chest|TV & support',
  'IKEA STORKLINTA wide six-drawer|TV & support',
  'IKEA STORKLINTA slim five-drawer|TV & support',
  'Bed|Under-bed bins',
]);

const LIVING_ALLOWED_PAIRS = new Set([
  'Coffee table|Wood tray',
  'Lift-top coffee table|Wood tray',
  'Storage ottoman|Wood tray',
  'Knit throw|Sofa chaise',
  `${LIVING_TV_SHELF_NAME}|TV cubby boxes`,
]);

const BATH_ALLOWED_PAIRS = new Set([
  'Shower basket|Shower enclosure',
  'Back wall|Suction hooks',
  'Bathroom door swing|Over-door towel rack',
]);

const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Detect unexpected physical 3D bounding-box collisions across a scene. */
export function detectCollisions(room, boxes) {
  const collisions = [];

  if (room === 'bedroom') {
    const furniture = boxes.filter((b) => b.kind === 'furniture');
    const doors = boxes.filter((b) => b.kind === 'door');
    const worstPartOverlap = (a, b) => {
      const aParts = a.meshBoxes?.length ? a.meshBoxes : [a.box];
      const bParts = b.meshBoxes?.length ? b.meshBoxes : [b.box];
      let worst = null;
      for (const pa of aParts) {
        for (const pb of bParts) {
          const ov = overlap3D(pa, pb, 0.008);
          if (ov && (!worst || ov[0] * ov[1] * ov[2] > worst[0] * worst[1] * worst[2])) {
            worst = ov;
          }
        }
      }
      return worst;
    };
    for (let i = 0; i < furniture.length; i++) {
      for (let j = i + 1; j < furniture.length; j++) {
        const a = furniture[i];
        const b = furniture[j];
        if (BEDROOM_ALLOWED_PAIRS.has(pairKey(a.name, b.name))) continue;
        if (!overlap3D(a.box, b.box, 0.008)) continue;
        const ov = (a.meshBoxes?.length || b.meshBoxes?.length) ? worstPartOverlap(a, b) : overlap3D(a.box, b.box, 0.008);
        if (ov) collisions.push({ a: a.name, b: b.name, overlapIn: ov });
      }
      for (const d of doors) {
        if (!overlap3D(furniture[i].box, d.box, 0.008)) continue;
        const ov = furniture[i].meshBoxes?.length ? worstPartOverlap(furniture[i], d) : overlap3D(furniture[i].box, d.box, 0.008);
        if (ov) collisions.push({ a: furniture[i].name, b: d.name, overlapIn: ov });
      }
    }
    return collisions;
  }

  const allowed = room === 'bath' ? BATH_ALLOWED_PAIRS : LIVING_ALLOWED_PAIRS;
  const furniture = boxes.filter((b) => b.kind === 'furniture');
  const others = boxes.filter((b) => b.kind !== 'furniture');
  const worstPartPair = (aParts, bParts, eps = 0.008) => {
    let worst = null;
    for (const pa of aParts) {
      for (const pb of bParts) {
        const ov = overlap3D(pa, pb, eps);
        if (ov && (!worst || ov[0] * ov[1] * ov[2] > worst[0] * worst[1] * worst[2])) {
          worst = ov;
        }
      }
    }
    return worst;
  };
  for (let i = 0; i < furniture.length; i++) {
    const item = furniture[i];
    const parts = item.meshBoxes?.length ? item.meshBoxes : [item.box];
    for (let j = i + 1; j < furniture.length; j++) {
      const sibling = furniture[j];
      if (allowed.has(pairKey(item.name, sibling.name))) continue;
      if (!overlap3D(item.box, sibling.box, 0.008)) continue;
      const sibParts = sibling.meshBoxes?.length ? sibling.meshBoxes : [sibling.box];
      const ov = (item.meshBoxes?.length || sibling.meshBoxes?.length)
        ? worstPartPair(parts, sibParts, 0.008)
        : overlap3D(item.box, sibling.box, 0.008);
      if (ov) collisions.push({ a: item.name, b: sibling.name, overlapIn: ov });
    }
    for (const target of others) {
      if (allowed.has(pairKey(item.name, target.name))) continue;
      const worst = worstPartPair(parts, [target.box], 0.006);
      if (worst) collisions.push({ a: item.name, b: target.name, overlapIn: worst });
    }
  }
  return collisions;
}

/** Build a toggleable wireframe overlay of all active scene bounding boxes. */
export function buildBoundsOverlay(boxes, collisions) {
  const group = new THREE.Group();
  group.name = '__bounds_overlay__';
  const collidingNames = new Set();
  for (const c of collisions) {
    collidingNames.add(c.a);
    collidingNames.add(c.b);
  }
  for (const entry of boxes) {
    const isHit = collidingNames.has(entry.name);
    const color = isHit
      ? '#c0392b'
      : entry.kind === 'door'
        ? '#b86b27'
        : entry.kind === 'fixture'
          ? '#64748b'
          : '#2d6a4f';
    const sub = entry.meshBoxes?.length > 1 && entry.name === 'Round-table chairs'
      ? entry.meshBoxes
      : [entry.box];
    for (const box of sub) {
      const helper = new THREE.Box3Helper(box, color);
      helper.material.transparent = true;
      helper.material.opacity = isHit ? 0.95 : 0.72;
      helper.renderOrder = 12;
      group.add(helper);
    }
  }
  return group;
}
