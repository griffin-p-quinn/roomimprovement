import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { kitchenPlan } from './annex-data.js';
import { bath } from './common-measurements.js';

export const TIM_SITUATIONS = [
  {
    id: 'toilet-stuck',
    room: 'bath',
    roomLabel: 'Bathroom',
    summary: 'stuck in the toilet',
    quip: 'Tim: "I dropped my earbuds and misjudged the center of gravity!"',
    range: .91,
  },
  {
    id: 'shower-cap',
    room: 'bath',
    roomLabel: 'Bathroom',
    summary: 'showering with a shower cap on',
    quip: 'Tim: "Wash day is tomorrow! Also, have you seen my rubber ducky?"',
    range: .91,
  },
  {
    id: 'bed-jumping',
    room: 'bedroom',
    roomLabel: 'Bedroom 1',
    summary: "jumping on Bedroom 1's bed",
    quip: 'Tim: "Testing the mattress springs for structural integrity! Ten out of ten!"',
    range: 1.45,
  },
  {
    id: 'bed2-jumping',
    room: 'bedroom2',
    roomLabel: 'Bedroom 2',
    summary: "jumping on Bedroom 2's bed",
    quip: 'Tim: "Trying out the new layout! The bounce acoustics in here are incredible!"',
    range: 1.45,
  },
  {
    id: 'fridge-raid',
    room: 'kitchen',
    roomLabel: 'Kitchen',
    summary: 'head stuck in the open fridge',
    quip: 'Tim: "Could have sworn there was leftover Pad Thai behind the mustard..."',
    range: .91,
  },
  {
    id: 'couch-upside-down',
    room: 'living',
    roomLabel: 'Living room',
    summary: 'upside-down on the sectional',
    quip: 'Tim: "Decompressing my spine! The ceiling actually looks great from down here."',
    range: 1.45,
  },
];

const SITUATION_MAP = new Map(TIM_SITUATIONS.map((entry) => [entry.id, entry]));
const BED1_FALLBACK = [2.42, .54, 2.02];

function faceToward(from, to) {
  return Math.atan2(from[0] - to[0], from[2] - to[2]);
}

function buildTimRig() {
  const rig = new THREE.Group();
  rig.name = 'Tim rig';

  const finish = (color, roughness = .82, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, ...extra });

  const skin = finish('#e2a984', .65);
  const hoodie = finish('#c9573b', .86);
  const cream = finish('#f3ead8', .82);
  const joggers = finish('#2d3544', .88);
  const sneaker = finish('#3f5168', .72);
  const hairMat = finish('#5a3b24', .90);
  const eyeWhite = finish('#faf8f4', .30);
  const pupil = finish('#1c2128', .25);
  const browMat = finish('#432a18', .85);
  const mouthMat = finish('#7b382c', .58);
  const capAqua = finish('#78cdd1', .62);
  const capWhite = finish('#f4f8f8', .65);
  const waterMat = finish('#bde7f8', .15, { transparent: true, opacity: .55 });
  const bubbleMat = finish('#e5f7ff', .08, { metalness: .05, transparent: true, opacity: .44 });
  const rippleMat = finish('#a6dcf2', .20, { transparent: true, opacity: .52 });
  const duckYellow = finish('#f7cb2d', .42);
  const duckOrange = finish('#eb7a23', .48);

  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const soft = (parent, material, x, y, z, w, h, d, r) =>
    add(parent, new RoundedBoxGeometry(w, h, d, 2, r), material, x, y, z);

  const hip = new THREE.Group();
  hip.position.set(0, .84, 0);
  rig.add(hip);
  soft(hip, joggers, 0, -.01, 0, .30, .16, .18, .05);

  const torso = new THREE.Group();
  torso.position.set(0, .05, 0);
  hip.add(torso);

  soft(torso, hoodie, 0, .25, 0, .33, .48, .21, .06);
  soft(torso, cream, 0, .30, 0, .336, .075, .216, .02);
  soft(torso, hoodie, 0, .47, .085, .21, .11, .11, .04);
  for (const sign of [-1, 1]) {
    soft(torso, cream, .036 * sign, .38, -.108, .012, .13, .012, .004);
  }
  add(torso, new THREE.CylinderGeometry(.048, .056, .08, 14), skin, 0, .515, -.01);

  const head = new THREE.Group();
  head.position.set(0, .555, -.01);
  torso.add(head);
  soft(head, skin, 0, .10, 0, .175, .20, .185, .075);
  for (const sign of [-1, 1]) soft(head, skin, .092 * sign, .095, .005, .024, .044, .024, .009);
  soft(head, skin, 0, .090, -.096, .026, .034, .024, .009);

  for (const sign of [-1, 1]) {
    soft(head, eyeWhite, .036 * sign, .116, -.089, .030, .028, .012, .005);
    soft(head, pupil, .036 * sign, .115, -.095, .015, .017, .008, .003);
  }
  const leftBrow = soft(head, browMat, -.036, .145, -.093, .036, .011, .010, .004);
  const rightBrow = soft(head, browMat, .036, .145, -.093, .036, .011, .010, .004);
  const mouth = soft(head, mouthMat, 0, .050, -.092, .040, .016, .012, .005);

  const hairGroup = new THREE.Group();
  head.add(hairGroup);
  soft(hairGroup, hairMat, 0, .168, .015, .185, .095, .185, .042);
  soft(hairGroup, hairMat, 0, .115, .078, .178, .11, .056, .024);
  const tufts = [
    [-.055, .210, -.035, .062, .055, .070, .25, -.35],
    [0, .218, -.052, .068, .058, .075, -.32, .12],
    [.058, .206, -.032, .060, .052, .068, .22, .38],
    [-.028, .222, .022, .072, .054, .072, .18, -.15],
    [.034, .216, .028, .066, .052, .068, -.20, .22],
    [0, .192, -.074, .095, .038, .042, -.42, 0],
  ];
  for (const [x, y, z, w, h, d, rx, rz] of tufts) {
    const tuft = soft(hairGroup, hairMat, x, y, z, w, h, d, .018);
    tuft.rotation.set(rx, 0, rz);
  }

  const showerCap = new THREE.Group();
  showerCap.visible = false;
  head.add(showerCap);
  const dome = add(showerCap, new THREE.SphereGeometry(.124, 18, 12), capAqua, 0, .178, .008);
  dome.scale.set(1.06, .74, 1.08);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const pleat = add(
      showerCap,
      new THREE.SphereGeometry(.034, 10, 8),
      i % 2 === 0 ? capAqua : capWhite,
      Math.cos(angle) * .108,
      .148,
      Math.sin(angle) * .110 + .006,
    );
    pleat.scale.set(1.15, .82, 1.15);
  }
  const band = add(showerCap, new THREE.TorusGeometry(.104, .014, 8, 24), capWhite, 0, .138, .006);
  band.rotation.x = Math.PI / 2;
  band.scale.y = 1.05;

  const arms = [];
  for (const sign of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(.192 * sign, .44, 0);
    torso.add(arm);
    soft(arm, hoodie, 0, -.10, 0, .105, .24, .105, .04);
    const elbow = new THREE.Group();
    elbow.position.set(0, -.215, 0);
    arm.add(elbow);
    soft(elbow, hoodie, 0, -.10, 0, .092, .21, .092, .035);
    soft(elbow, cream, 0, -.198, 0, .095, .026, .095, .01);
    soft(elbow, skin, 0, -.242, -.004, .062, .078, .058, .02);
    arms.push({ arm, elbow });
  }

  const legs = [];
  const shoes = [];
  const bareFeet = [];
  for (const sign of [-1, 1]) {
    const thigh = new THREE.Group();
    thigh.position.set(.082 * sign, -.04, 0);
    hip.add(thigh);
    soft(thigh, joggers, 0, -.19, 0, .128, .39, .132, .048);
    const knee = new THREE.Group();
    knee.position.set(0, -.38, 0);
    thigh.add(knee);
    soft(knee, joggers, 0, -.18, 0, .104, .37, .110, .04);
    soft(knee, joggers, 0, -.355, 0, .098, .030, .102, .012);

    const shoeGroup = new THREE.Group();
    soft(shoeGroup, sneaker, 0, -.382, -.042, .106, .066, .198, .024);
    soft(shoeGroup, cream, 0, -.408, -.045, .112, .024, .210, .010);
    knee.add(shoeGroup);
    shoes.push(shoeGroup);

    const footGroup = new THREE.Group();
    footGroup.visible = false;
    soft(footGroup, skin, 0, -.396, -.036, .088, .044, .172, .018);
    knee.add(footGroup);
    bareFeet.push(footGroup);

    legs.push({ thigh, knee });
  }

  const toiletProps = new THREE.Group();
  toiletProps.visible = false;
  const rippleGeo = new THREE.TorusGeometry(.11, .007, 8, 22);
  const ripples = Array.from({ length: 3 }, () => {
    const ring = add(toiletProps, rippleGeo, rippleMat, .104, .372, 0);
    ring.rotation.x = Math.PI / 2;
    return ring;
  });
  const dropletGeo = new THREE.SphereGeometry(.014, 8, 6);
  const droplets = [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 + .4;
    return {
      mesh: add(toiletProps, dropletGeo, waterMat, .104 + Math.cos(a) * .13, .40, Math.sin(a) * .13),
      angle: a,
    };
  });

  const showerProps = new THREE.Group();
  showerProps.visible = false;
  const streakGeo = new THREE.CylinderGeometry(.0035, .0035, .15, 6);
  const streaks = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const spread = .03 + (i % 3) * .038;
    const mesh = add(showerProps, streakGeo, waterMat, 0, 1.63, -.18);
    mesh.rotation.x = -.12;
    return { mesh, ox: Math.cos(a) * spread, oz: Math.sin(a) * spread, phase: i / 14 };
  });
  const bubbleGeo = new THREE.SphereGeometry(.032, 10, 8);
  const bubbles = Array.from({ length: 10 }, (_, i) => {
    const scale = .65 + (i % 4) * .28;
    const mesh = add(showerProps, bubbleGeo, bubbleMat, 0, .8, 0);
    mesh.scale.setScalar(scale);
    return { mesh, baseX: Math.cos(i * 1.7) * .22, baseZ: Math.sin(i * 2.1) * .20, phase: i / 10 };
  });

  const duck = new THREE.Group();
  duck.position.set(.176, .034, .275);
  duck.rotation.y = .45;
  showerProps.add(duck);
  soft(duck, duckYellow, 0, .022, 0, .056, .042, .072, .018);
  add(duck, new THREE.SphereGeometry(.022, 10, 8), duckYellow, 0, .054, -.020);
  soft(duck, duckOrange, 0, .051, -.044, .018, .010, .020, .004);
  for (const sign of [-1, 1]) add(duck, new THREE.SphereGeometry(.004, 6, 6), pupil, .012 * sign, .060, -.035);

  return {
    rig,
    hip,
    torso,
    head,
    leftBrow,
    rightBrow,
    mouth,
    hairGroup,
    showerCap,
    arms,
    legs,
    shoes,
    bareFeet,
    toiletProps,
    ripples,
    droplets,
    showerProps,
    streaks,
    bubbles,
    duck,
  };
}

export function createTim({ fromScan, fromBath, bedroom2, kitchen, walkFloorY, layoutRoots, setFridgeOpen }) {
  const root = new THREE.Group();
  root.name = 'Tim';
  const parts = buildTimRig();
  root.add(parts.rig, parts.toiletProps, parts.showerProps);

  const anchors = new Map();
  let current = null;
  let lastTime = 0;
  let lastReduced = false;

  const computeBedAnchor = (room, targetRoot) => {
    const fallback = room === 'bedroom'
      ? BED1_FALLBACK
      : bedroom2(1.03, (walkFloorY.bedroom2 ?? -.054) + .54, .852);
    const bed = targetRoot?.getObjectByName('Bed') || (room === 'bedroom' ? targetRoot?.getObjectByName('Bedroom 1 bed') : null);
    if (!bed) return { point: [...fallback], yaw: room === 'bedroom' ? Math.PI / 2 : 0 };
    bed.updateWorldMatrix(true, true);
    const bounds = new THREE.Box3().setFromObject(bed);
    if (bounds.isEmpty()) return { point: [...fallback], yaw: room === 'bedroom' ? Math.PI / 2 : 0 };
    const center = bounds.getCenter(new THREE.Vector3());
    const floorY = walkFloorY[room] ?? 0;
    let mattressTop = -Infinity;
    const box = new THREE.Box3();
    const size = new THREE.Vector3();
    bed.traverse((child) => {
      if (!child.isMesh) return;
      box.setFromObject(child);
      if (box.isEmpty()) return;
      box.getSize(size);
      if (box.max.y <= floorY + .72 && size.x > .35 && size.z > .35) {
        mattressTop = Math.max(mattressTop, box.max.y);
      }
    });
    if (!Number.isFinite(mattressTop)) mattressTop = Math.min(bounds.max.y, floorY + .65);
    const point = [center.x, mattressTop, center.z];
    const roomCenter = room === 'bedroom' ? [1.1, 0, 1.4] : bedroom2(1.22, 0, 2.0);
    return { point, yaw: faceToward(point, roomCenter) };
  };

  const refreshAnchors = () => {
    const sxMid = (bath.shower.xStart + bath.shower.xEnd) / 2;
    const syMid = (bath.shower.yStart + bath.shower.yEnd) / 2;
    anchors.set('toilet-stuck', {
      point: fromBath(bath.toilet.x, bath.toilet.y, walkFloorY.bath),
      yaw: 0,
    });
    anchors.set('shower-cap', {
      point: fromBath(sxMid, syMid, walkFloorY.bath + .072),
      yaw: -Math.PI / 2,
    });
    anchors.set('bed-jumping', computeBedAnchor('bedroom', layoutRoots?.bedroom));
    anchors.set('bed2-jumping', computeBedAnchor('bedroom2', layoutRoots?.bedroom2));
    anchors.set('fridge-raid', {
      point: kitchen(kitchenPlan.fridgeFace - .34, walkFloorY.kitchen, (kitchenPlan.fridgeStart + kitchenPlan.fridgeEnd) / 2),
      yaw: Math.PI,
    });
    anchors.set('couch-upside-down', {
      point: fromScan(1.05, -1.10, walkFloorY.living + .48),
      yaw: Math.PI / 2,
    });
  };
  refreshAnchors();

  function resetPose() {
    const { rig, hip, torso, head, leftBrow, rightBrow, mouth, arms, legs } = parts;
    rig.position.set(0, 0, 0);
    rig.rotation.set(0, 0, 0);
    hip.position.set(0, .84, 0);
    hip.rotation.set(0, 0, 0);
    torso.position.set(0, .05, 0);
    torso.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    leftBrow.rotation.z = 0;
    rightBrow.rotation.z = 0;
    leftBrow.position.y = rightBrow.position.y = .145;
    mouth.scale.set(1, 1, 1);
    for (let i = 0; i < 2; i++) {
      arms[i].arm.rotation.set(0, 0, i === 0 ? -.10 : .10);
      arms[i].elbow.rotation.set(0, 0, 0);
      legs[i].thigh.rotation.set(0, 0, 0);
      legs[i].knee.rotation.set(0, 0, 0);
    }
  }

  function applyPose(id, t) {
    resetPose();
    const { rig, hip, torso, head, leftBrow, rightBrow, mouth, arms, legs, ripples, droplets, streaks, bubbles, duck } = parts;
    const anchor = anchors.get(id);
    if (!anchor) return;
    root.position.set(...anchor.point);
    root.rotation.set(0, anchor.yaw, 0);

    if (id === 'toilet-stuck') {
      rig.rotation.y = Math.PI / 2;
      hip.position.set(0, .72, .56);
      hip.rotation.z = Math.sin(t * 5.2) * .06;
      torso.rotation.x = -2.35;
      head.rotation.x = -.15;
      leftBrow.rotation.z = -.28;
      rightBrow.rotation.z = .28;
      mouth.scale.set(1.2, 1.8, 1);
      for (let i = 0; i < 2; i++) {
        const sign = i === 0 ? -1 : 1;
        arms[i].arm.rotation.set(.75, 0, sign * .36);
        arms[i].elbow.rotation.set(.52, 0, 0);
        const kick = Math.sin(t * 11 + i * Math.PI);
        legs[i].thigh.rotation.set(-2.32 + kick * .32, 0, sign * .08);
        legs[i].knee.rotation.set(-.42 - Math.max(0, kick) * .55, 0, 0);
      }
      for (let i = 0; i < ripples.length; i++) {
        const u = (t * 1.25 + i / ripples.length) % 1;
        ripples[i].scale.setScalar(.55 + u * .95);
        ripples[i].position.y = .372 + u * .012;
      }
      for (const { mesh, angle } of droplets) {
        const arc = Math.abs(Math.sin(t * 7.5 + angle * 2));
        mesh.position.set(.104 + Math.cos(angle) * (.12 + arc * .07), .38 + arc * .11, Math.sin(angle) * (.12 + arc * .07));
      }
    } else if (id === 'shower-cap') {
      const sway = Math.sin(t * 2.7);
      hip.position.y = .84 + Math.abs(Math.sin(t * 5.4)) * .014;
      torso.rotation.z = sway * .055;
      head.rotation.set(.10 * Math.sin(t * 3.1), sway * .18, Math.sin(t * 2.2) * .08);
      leftBrow.position.y = rightBrow.position.y = .152;
      mouth.scale.set(1.05, 1.25 + .45 * Math.abs(Math.sin(t * 4.2)), 1);
      arms[0].arm.rotation.set(.68 + Math.sin(t * 5.5) * .16, 0, -.32);
      arms[0].elbow.rotation.set(1.25, 0, .28);
      arms[1].arm.rotation.set(1.95 + Math.cos(t * 6.4) * .20, 0, .26);
      arms[1].elbow.rotation.set(1.18, 0, -.35);
      legs[0].thigh.rotation.x = .06 * sway;
      legs[1].thigh.rotation.x = -.06 * sway;
      for (const { mesh, ox, oz, phase } of streaks) {
        const u = (t * 2.1 + phase) % 1;
        mesh.position.set(ox * (.6 + u), 1.65 - 1.48 * u, -.18 + .18 * u + oz * (.6 + u));
        mesh.scale.y = .45 + Math.sin(u * Math.PI) * .8;
      }
      for (const { mesh, baseX, baseZ, phase } of bubbles) {
        const u = (t * .36 + phase) % 1;
        mesh.position.set(baseX + Math.sin(t * 2.4 + phase * 6) * .04, .42 + u * 1.42, baseZ + Math.cos(t * 1.9 + phase * 5) * .04);
      }
      duck.rotation.z = Math.sin(t * 3.1) * .09;
    } else if (id === 'bed-jumping' || id === 'bed2-jumping') {
      const phase = Math.abs(Math.sin(t * 5.0));
      const jump = Math.pow(phase, .72);
      const tuck = Math.max(0, (phase - .25) / .75);
      const crouch = Math.max(0, 1 - phase * 4.2);
      rig.position.y = jump * .44 - crouch * .05;
      hip.position.y = .84 - crouch * .15;
      torso.rotation.x = -.12 * crouch + .08 * tuck;
      head.rotation.x = -.10 * tuck;
      leftBrow.position.y = rightBrow.position.y = .154;
      mouth.scale.set(1.5, 1.35, 1);
      for (let i = 0; i < 2; i++) {
        const sign = i === 0 ? -1 : 1;
        arms[i].arm.rotation.set(2.45 * tuck + .35 * crouch, 0, sign * (.36 + .18 * tuck));
        arms[i].elbow.rotation.set(.32 - .15 * tuck, 0, 0);
        legs[i].thigh.rotation.set(.92 * tuck + .65 * crouch, 0, sign * .08 * tuck);
        legs[i].knee.rotation.set(-1.58 * tuck - 1.15 * crouch, 0, 0);
      }
    } else if (id === 'fridge-raid') {
      const reach = Math.sin(t * 6.2);
      hip.position.set(0, .81, .16);
      hip.rotation.z = Math.sin(t * 3.1) * .04;
      torso.rotation.x = -1.52;
      head.rotation.x = .25;
      leftBrow.rotation.z = .18;
      rightBrow.rotation.z = -.18;
      arms[0].arm.rotation.set(.34 + reach * .18, 0, -.14);
      arms[0].elbow.rotation.set(.48 + reach * .25, 0, 0);
      arms[1].arm.rotation.set(.34 - reach * .18, 0, .14);
      arms[1].elbow.rotation.set(.48 - reach * .25, 0, 0);
      legs[0].thigh.rotation.set(.12, 0, 0);
      legs[0].knee.rotation.set(-.18, 0, 0);
      legs[1].thigh.rotation.set(-.68 - Math.sin(t * 4.4) * .20, 0, .06);
      legs[1].knee.rotation.set(-.36 + Math.cos(t * 4.4) * .18, 0, 0);
    } else if (id === 'couch-upside-down') {
      hip.position.set(0, .54, .10);
      hip.rotation.z = Math.sin(t * 3.8) * .05;
      torso.rotation.x = -2.42;
      head.rotation.x = -.18;
      leftBrow.position.y = rightBrow.position.y = .152;
      mouth.scale.set(1.35, 1.2, 1);
      for (let i = 0; i < 2; i++) {
        const sign = i === 0 ? -1 : 1;
        arms[i].arm.rotation.set(.52, 0, sign * .48);
        arms[i].elbow.rotation.set(.42, 0, 0);
        const kick = Math.sin(t * 7.6 + i * Math.PI);
        legs[i].thigh.rotation.set(-2.52 + kick * .28, 0, sign * .10);
        legs[i].knee.rotation.set(-.38 - Math.max(0, kick) * .48, 0, 0);
      }
    }
  }

  function update(timeSeconds = 0, reducedMotion = false) {
    lastTime = Number.isFinite(timeSeconds) ? timeSeconds : 0;
    lastReduced = Boolean(reducedMotion);
    if (!current) return;
    const poseTime = lastReduced
      ? (current.id === 'bed-jumping' || current.id === 'bed2-jumping' ? .31 : .42)
      : lastTime;
    applyPose(current.id, poseTime);
  }

  function setSituation(id) {
    const spec = SITUATION_MAP.get(id);
    if (!spec) throw new Error(`Unknown Tim situation: ${id}`);
    const previousId = current?.id;
    refreshAnchors();
    const anchor = anchors.get(id);
    current = { ...spec, point: [...anchor.point] };
    const showering = id === 'shower-cap';
    parts.showerCap.visible = showering;
    parts.hairGroup.visible = !showering;
    parts.showerProps.visible = showering;
    parts.toiletProps.visible = id === 'toilet-stuck';
    for (const shoe of parts.shoes) shoe.visible = !showering;
    for (const foot of parts.bareFeet) foot.visible = showering;
    if (id === 'fridge-raid') setFridgeOpen?.(true);
    else if (previousId === 'fridge-raid') setFridgeOpen?.(false);
    update(lastTime, lastReduced);
    return current;
  }

  function shuffle() {
    const choices = TIM_SITUATIONS.filter((item) => item.id !== current?.id);
    const pick = choices[Math.floor(Math.random() * choices.length)] || TIM_SITUATIONS[0];
    return setSituation(pick.id);
  }

  function syncLayout(room, targetRoot) {
    if (room !== 'bedroom' && room !== 'bedroom2') return;
    const targetId = room === 'bedroom' ? 'bed-jumping' : 'bed2-jumping';
    const anchor = computeBedAnchor(room, targetRoot || layoutRoots?.[room]);
    anchors.set(targetId, anchor);
    if (current?.id === targetId) {
      current = { ...current, point: [...anchor.point] };
      update(lastTime, lastReduced);
    }
  }

  const requested = typeof window !== 'undefined' && window?.location?.search
    ? new URLSearchParams(window.location.search).get('tim')
    : null;
  const initial = SITUATION_MAP.has(requested)
    ? requested
    : TIM_SITUATIONS[Math.floor(Math.random() * TIM_SITUATIONS.length)].id;
  setSituation(initial);

  const interaction = {
    name: 'Tim',
    kind: 'tim',
    get room() { return current.room; },
    get point() { return current.point; },
    get range() { return current.range; },
    label: () => 'Check on Tim',
    activate: () => current.quip,
  };

  return {
    root,
    get current() { return current; },
    setSituation,
    shuffle,
    syncLayout,
    update,
    interaction,
  };
}
