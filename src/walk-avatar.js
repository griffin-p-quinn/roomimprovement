import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function walkPhone() {
  const phone = new THREE.Group();
  const detail = (size, position, color, roughness = .40) => {
    const material = new THREE.MeshStandardMaterial({ color, roughness });
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 2, .005), material);
    mesh.position.set(...position);
    phone.add(mesh);
    return material;
  };
  detail([.154, .080, .013], [0, 0, 0], '#242729');
  detail([.141, .068, .004], [0, 0, .007], '#151d22', .20).emissive.set('#304653');
  detail([.018, .021, .004], [-.055, .019, -.008], '#414646');
  detail([.008, .009, .003], [-.055, .020, -.010], '#181f22', .16);
  for (const [x, y] of [[-.045, -.022], [.045, -.022], [-.045, .022], [.045, .022]]) {
    detail([.006, .004, .002], [x, y, .010], '#8dada2').emissive.set('#739084');
  }
  return phone;
}

export function walkAvatar(surfaces) {
  const root = new THREE.Group();
  const upper = new THREE.Group();
  const hip = new THREE.Group();
  root.add(upper, hip);
  const finish = (color, roughness = .84) => new THREE.MeshStandardMaterial({ color, roughness });
  const skin = finish('#b6815e', .69);
  const hair = finish('#35302b', .92);
  const nylon = finish('#46554c');
  nylon.roughnessMap = surfaces.fabric;
  const lining = finish('#26352f');
  const tee = finish('#dad0be');
  const denim = finish('#353f47');
  const leather = finish('#b6a790', .64);
  const rubber = finish('#e3d9c7');

  function add(parent, geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function softBox(parent, material, x, y, z, w, h, d, r) {
    return add(parent, new RoundedBoxGeometry(w, h, d, 2, r), material, x, y, z);
  }

  function profile(parent, material, points, x, y, z, depth = 1) {
    const item = add(parent, new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(...p)), 24),
      material, x, y, z);
    item.scale.z = depth;
    return item;
  }

  profile(upper, nylon, [[.15, .03], [.17, .11], [.164, .24], [.184, .40], [.18, .49], [.137, .545], [.072, .573]], 0, 0, 0, .66);
  softBox(upper, tee, 0, .48, -.105, .085, .174, .025, .012);
  softBox(upper, lining, -.042, .269, -.115, .012, .48, .018, .004);
  softBox(upper, lining, .042, .269, -.115, .012, .48, .018, .004);
  for (const sign of [-1, 1]) {
    softBox(upper, nylon, .104 * sign, .31, -.12, .092, .095, .016, .010);
    softBox(upper, lining, .104 * sign, .355, -.129, .093, .014, .013, .005);
  }
  profile(upper, lining, [[.072, .537], [.067, .591], [.058, .603]], 0, 0, 0, .94);
  add(upper, new THREE.CylinderGeometry(.052, .061, .082, 16), skin, 0, .603, -.009);

  const head = new THREE.Group();
  head.position.set(0, .615, -.012);
  upper.add(head);
  profile(head, skin, [[.021, .002], [.051, .012], [.073, .04], [.085, .077], [.088, .137], [.079, .181], [.045, .209], [.001, .221]],
    0, 0, 0, 1.05);
  const crown = profile(head, hair, [[.087, .093], [.092, .136], [.088, .177], [.076, .201], [.056, .215],
    [.028, .227], [.001, .232]], 0, .005, .008, 1.036);
  const locks = crown.geometry.attributes.position;
  for (let i = 0; i < locks.count; i++) {
    const y = locks.getY(i);
    if (y >= .137) continue;
    const rear = THREE.MathUtils.smoothstep(locks.getZ(i), -.08, .065);
    locks.setY(i, y - (.137 - y) * (.7 * rear - .25));
  }
  crown.geometry.computeVertexNormals();
  for (const sign of [-1, 1]) softBox(head, skin, .087 * sign, .085, .005, .028, .04, .024, .010);
  softBox(head, skin, 0, .086, -.089, .030, .040, .023, .011);
  softBox(hip, denim, 0, -.012, .011, .313, .195, .176, .055);

  const legs = [], arms = [];
  for (const sign of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(.176 * sign, .475, -.001);
    upper.add(arm);
    const sleeve = profile(arm, nylon, [[.057, -.241], [.068, -.165], [.069, -.035], [.057, .038], [.026, .059], [0, .062]],
      .024 * sign, 0, 0, .99);
    sleeve.rotation.z = sign * .085;
    const elbow = new THREE.Group();
    elbow.position.set(.040 * sign, -.232, 0);
    arm.add(elbow);
    profile(elbow, nylon, [[.041, -.202], [.049, -.163], [.056, -.070], [.056, .019], [0, .023]], 0, 0, -.003, .99);
    profile(elbow, lining, [[.040, -.221], [.043, -.198], [.045, -.187]], 0, 0, -.003);
    softBox(elbow, skin, .002 * sign, -.257, -.018, .058, .090, .054, .018);
    arms.push({ arm, elbow });

    const thigh = new THREE.Group();
    thigh.position.set(.082 * sign, -.052, 0);
    hip.add(thigh);
    profile(thigh, denim, [[.059, -.371], [.069, -.223], [.078, -.051], [.072, .022]], 0, 0, 0, 1.07);
    const calf = new THREE.Group();
    thigh.add(calf);
    calf.position.y = -.369;
    profile(calf, denim, [[.042, -.357], [.047, -.255], [.062, -.084], [.061, .019]], 0, 0, .002, 1.02);
    softBox(calf, leather, 0, -.362, -.047, .107, .086, .203, .027);
    softBox(calf, rubber, 0, -.398, -.054, .113, .024, .212, .011);
    softBox(calf, rubber, 0, -.327, -.061, .065, .012, .052, .004);
    legs.push({ thigh, calf });
  }

  const phone = walkPhone();
  phone.position.set(-.022, -.290, -.033);
  arms[1].elbow.add(phone);
  function pose(player, seated, sitBlend, slim, step, stride, scale, floor, phoneBlend = 0) {
    const shimmy = Number(slim);
    const ground = THREE.MathUtils.lerp(floor, seated?.position[1] ?? floor, sitBlend);
    root.position.set(player.x, ground, player.z);
    root.rotation.y = seated?.yaw ?? -player.yaw + Math.PI * .44 * shimmy;
    root.scale.setScalar(scale * 1.085);
    const standY = .837 + (Math.abs(Math.sin(step)) - .3) * .026 * stride;
    const hipY = THREE.MathUtils.lerp(standY, .07, sitBlend);
    hip.position.y = upper.position.y = hipY;
    upper.rotation.z = Math.cos(step) * .021 * stride * (1 - sitBlend);
    upper.rotation.x = THREE.MathUtils.lerp(.032 * stride, -.08, sitBlend);
    const swingScale = THREE.MathUtils.lerp(.47, .24, shimmy);
    for (const [i, { thigh, calf }] of legs.entries()) {
      const swing = Math.sin(step + Math.PI * i) * stride;
      thigh.rotation.x = THREE.MathUtils.lerp(swingScale * swing, Math.PI * .46, sitBlend);
      calf.rotation.x = THREE.MathUtils.lerp(-.66 * Math.max(0, -swing) - .11 * stride, -Math.PI * .43, sitBlend);
      arms[i].arm.rotation.x = THREE.MathUtils.lerp(-.31 * swing, .33, sitBlend);
      arms[i].arm.rotation.z = (i === 0 ? -.105 : .105) * (1 + stride * .25);
      arms[i].elbow.rotation.x = THREE.MathUtils.lerp(.10 + .22 * Math.max(0, -swing), .74, sitBlend);
      const raise = i === 1 ? phoneBlend : phoneBlend * .76;
      arms[i].arm.rotation.x = THREE.MathUtils.lerp(arms[i].arm.rotation.x, 1.04, raise);
      arms[i].arm.rotation.z = THREE.MathUtils.lerp(arms[i].arm.rotation.z, i === 1 ? .42 : -.41, raise);
      arms[i].elbow.rotation.x = THREE.MathUtils.lerp(arms[i].elbow.rotation.x, 1.28, raise);
    }
    phone.visible = phoneBlend > .10;
    phone.rotation.x = -arms[1].arm.rotation.x - arms[1].elbow.rotation.x;
    phone.rotation.z = -arms[1].arm.rotation.z;
    if (phoneBlend > 0) {
      head.rotation.x = .16 * Math.sin(Math.PI * phoneBlend);
    } else {
      head.rotation.x = 0;
    }
  }

  return { root, pose };
}
