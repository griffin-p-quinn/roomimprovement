import * as THREE from 'three';

export function walkAvatar() {
  const root = new THREE.Group();
  const upper = new THREE.Group();
  const hip = new THREE.Group();
  root.add(upper, hip);
  const skin = new THREE.MeshStandardMaterial({ color: '#ba8c69', roughness: .83 });
  const shirt = new THREE.MeshStandardMaterial({ color: '#45647c', roughness: .85 });
  const trousers = new THREE.MeshStandardMaterial({ color: '#45463f', roughness: .85 });
  const shoe = new THREE.MeshStandardMaterial({ color: '#ded4ba', roughness: .72 });
  const hair = new THREE.MeshStandardMaterial({ color: '#403731', roughness: .93 });

  function oval(parent, material, x, y, z, w, h, d) {
    const item = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 10), material);
    item.position.set(x, y, z);
    item.scale.set(w, h, d);
    parent.add(item);
    return item;
  }

  oval(upper, shirt, 0, .295, 0, .432, .628, .248);
  oval(upper, skin, 0, .617, -.013, .127, .184, .135);
  oval(upper, skin, 0, .760, -.031, .218, .271, .228);
  oval(upper, hair, 0, .828, .013, .228, .147, .236);
  oval(hip, trousers, 0, -.036, 0, .354, .231, .222);

  const legs = [], arms = [];
  for (const sign of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(.204 * sign, .497, 0);
    upper.add(arm);
    oval(arm, shirt, .021 * sign, -.129, 0, .127, .321, .127);
    oval(arm, skin, .040 * sign, -.378, -.013, .083, .26, .093);
    oval(arm, skin, .043 * sign, -.495, -.027, .084, .111, .097);
    arms.push(arm);

    const thigh = new THREE.Group();
    thigh.position.set(.096 * sign, -.064, 0);
    hip.add(thigh);
    oval(thigh, trousers, 0, -.180, 0, .164, .414, .174);
    const calf = new THREE.Group();
    thigh.add(calf);
    calf.position.y = -.384;
    oval(calf, trousers, 0, -.172, .016, .121, .376, .146);
    oval(calf, shoe, 0, -.349, -.047, .137, .115, .224);
    legs.push({ thigh, calf });
  }

  function pose(player, seated, slim, step, stride, scale) {
    root.position.set(player.x, seated?.position[1] || 0, player.z);
    root.rotation.y = seated?.yaw ?? -player.yaw + (slim ? Math.PI / 2 : 0);
    root.scale.setScalar(scale);
    const hipY = seated ? .09 : .89 + Math.abs(Math.sin(step)) * .020 * stride;
    hip.position.y = upper.position.y = hipY;
    for (const [i, { thigh, calf }] of legs.entries()) {
      const swing = Math.sin(step + Math.PI * i) * stride;
      thigh.rotation.x = seated ? Math.PI * .48 : .59 * swing;
      calf.rotation.x = seated ? -Math.PI * .46 : .45 * Math.max(0, swing);
      arms[i].rotation.x = seated ? .48 : -.46 * swing;
    }
  }
  let faded = false;
  function fade(near) {
    if (faded === near) return;
    faded = near;
    for (const material of [skin, shirt, trousers, shoe, hair]) {
      material.transparent = faded;
      material.opacity = faded ? .26 : 1;
      material.depthWrite = !faded;
      material.needsUpdate = true;
    }
  }
  return { root, pose, fade };
}
