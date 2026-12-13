import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { reviseOptions } from '../src/apartment.js';
import { applyBedroomLayout, makeBedroomDresser, makeCubeShelf, makeGamingPC, makeLaundryHamper, makeSecretlabTitanChair, makeStandingDesk, placePivot, tvPedestal, windowBedroom } from '../src/furniture.js';
import { makeModel } from '../src/room-model.js';
import { buildWalkHome, homeNavigation, walkStarts } from '../src/walk-home.js';
import { TIM_SITUATIONS } from '../src/walk-tim.js';
import { layoutFurniture } from '../src/walk-layouts.js';
import { assemblyRange, estimateLayout } from '../src/walk-estimates.js';
import { movePlayer, nearestWalkable, shimmyRadius, walkRadius, walkable } from '../src/walk-physics.js';

test('walkthrough starts are safe and every room is connected through the modeled door openings', () => {
  const { floors, obstacles } = homeNavigation();
  for (const { point: [x, , z], label } of Object.values(walkStarts)) {
    assert.ok(walkable(x, z, walkRadius, floors, obstacles), `${label} start overlaps furniture`);
  }
  const [kx, , kz] = walkStarts.kitchen.point;
  const yaw = walkStarts.kitchen.yaw;
  const exiting = { x: kx, z: kz };
  movePlayer(exiting, -Math.sin(yaw) * 1.10, Math.cos(yaw) * 1.10, walkRadius, floors, obstacles);
  assert.ok(floors.some(({ room, minX, maxX, minZ, maxZ }) => room === 'living'
    && exiting.x > minX && exiting.x < maxX && exiting.z > minZ && exiting.z < maxZ), 'Kitchen spawn should back out through the doorway');

  const [x, , z] = walkStarts.living.point;
  const neighbors = [[0, 1], [1, 0], [-1, 0], [0, -1]];
  const step = .055;
  const seen = new Set(['0,0']);
  const queue = [[0, 0]];
  for (let i = 0; i < queue.length; i++) {
    const [a, b] = queue[i];
    for (const [dx, dz] of neighbors) {
      const u = a + dx;
      const v = b + dz;
      const key = `${u},${v}`;
      if (seen.has(key) || !walkable(x + u * step, z + v * step, shimmyRadius, floors, obstacles)) continue;
      seen.add(key);
      queue.push([u, v]);
    }
  }
  for (const { point: [tx, , tz], label } of Object.values(walkStarts)) {
    assert.ok(queue.some(([a, b]) => Math.hypot(x + a * step - tx, z + b * step - tz) < .12), `No route to ${label}`);
  }
  const [bx, , bz] = walkStarts.bedroom.point;
  assert.ok(walkable(bx, bz, walkRadius, floors, obstacles), 'Bedroom 1 entry should be clear at normal walk radius');
  const hallSide = { x: -.12, z: 1.54 };
  movePlayer(hallSide, .70, 0, walkRadius, floors, obstacles);
  assert.ok(hallSide.x > .40, 'Walking straight from hall into Bedroom 1 should work cleanly at normal walk radius');
});

test('shimmy passes a narrow doorway that blocks walking, and movement cannot jump through a wall', () => {
  const floors = [
    { minX: 0, maxX: 1, minZ: 0, maxZ: 1 },
    { minX: 1, maxX: 1.6, minZ: .31, maxZ: .69 },
    { minX: 1.6, maxX: 3, minZ: 0, maxZ: 1 },
  ];
  const standing = { x: .55, z: .50 };
  movePlayer(standing, 1.3, 0, walkRadius, floors, []);
  assert.ok(standing.x < 1);
  const turned = { x: .55, z: .50 };
  movePlayer(turned, 1.3, 0, shimmyRadius, floors, []);
  assert.ok(turned.x > 1.6);
  movePlayer(turned, 1, 0, shimmyRadius, floors, [{ minX: 2, maxX: 2.011, minZ: 0, maxZ: 1 }]);
  assert.ok(turned.x < 2);
});

test('a layout swap keeps a valid viewpoint or moves it clear of new furniture', () => {
  const room = { minX: 0, maxX: 2, minZ: 0, maxZ: 2 };
  const nextRoom = { minX: 2, maxX: 3, minZ: 0, maxZ: 2 };
  const floors = [room, nextRoom];
  const newBed = { minX: .1, maxX: 1.6, minZ: .1, maxZ: 1.35 };
  const clear = { x: 1.1, z: 1.7 };
  assert.equal(nearestWalkable(clear, [room], floors, [newBed]), clear);
  const moved = nearestWalkable({ x: .9, z: 1.25 }, [room], floors, [newBed]);
  assert.ok(moved && moved.z > newBed.maxZ && moved.x < room.maxX);
  assert.ok(walkable(moved.x, moved.z, walkRadius, floors, [newBed]));
  assert.equal(nearestWalkable({ x: 1, z: 1 }, [room], floors, [room]), null);
});

test('movePlayer corner-assist slides smoothly into narrow doorways without tunneling thin walls', () => {
  const floors = [
    { minX: 0, maxX: 1, minZ: 0, maxZ: 1 },
    { minX: 1, maxX: 1.6, minZ: .34, maxZ: .66 },
    { minX: 1.6, maxX: 3, minZ: 0, maxZ: 1 },
  ];
  const slightlyOffCenter = { x: .84, z: .48 };
  movePlayer(slightlyOffCenter, .9, 0, shimmyRadius, floors, []);
  assert.ok(slightlyOffCenter.x > 1.6, 'Should slide gently around the doorway lip into the next room');

  const walled = { x: 1.84, z: .50 };
  movePlayer(walled, 1, 0, shimmyRadius, floors, [{ minX: 2, maxX: 2.011, minZ: 0, maxZ: 1 }]);
  assert.ok(walled.x < 2, 'Should never tunnel past a thin wall');
});

test('walkthrough estimates count every unit, including bundles and reused furniture', async () => {
  const window = {};
  const assets = new URL('../site/assets/', import.meta.url);
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const estimates = Object.fromEntries(reviseOptions(window.roomData.options)
    .map((option) => [option.key, estimateLayout(option, () => null)]));
  for (const { cents, min, max, missingAssembly } of Object.values(estimates)) {
    assert.ok(Number.isInteger(cents) && cents >= 0);
    assert.ok(max >= min && min >= 0);
    assert.equal(missingAssembly, false);
  }
  assert.equal(estimates['living-open-host'].cents, 19742, 'A trio and two separate tray-table lines');
  assert.equal(estimates['bedroom-wardrobe'].cents, 22391, 'Wardrobe plus four bins');
  assert.equal(estimates['bedroom-cube-media'].cents, 19000, 'Includes both doors and all fittings');
  assert.equal(assemblyRange(estimates['bedroom-cube-media']), '1–2 hr');
  assert.equal(estimates['bedroom-2-tucked'].cents, 0);
  assert.equal(assemblyRange(estimates['bedroom-2-tucked']), 'None');
  assert.equal(assemblyRange(estimates['living-entry-rack']), '1–5 min');
  assert.equal(assemblyRange(estimates['living-dining-upholstered']), 'None');
  assert.ok(estimates['living-dining-nilsove'].includesUnverified);
});

test('all walkthrough room layouts install cleanly and preserve hallway connectivity', async () => {
  const window = {};
  const assets = new URL('../site/assets/', import.meta.url);
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const layouts = reviseOptions(window.roomData.options);
  const loadPayload = async (key) => {
    const script = await readFile(new URL(`${key}.data.js`, assets), 'ascii');
    return JSON.parse(gunzipSync(Buffer.from(script.match(/="([\w+/=]+)"/)[1], 'base64')).toString());
  };
  const baseline = await loadPayload('current');

  const surfaces = {
    floor: new THREE.MeshStandardMaterial(),
    oak: new THREE.MeshStandardMaterial(),
    fabric: null,
    ceramic: null,
    print: null,
    shadow: new THREE.MeshBasicMaterial(),
  };
  const prevDocument = globalThis.document;
  const noopCtx = new Proxy({}, {
    get: (_t, prop) => prop === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {},
  });
  globalThis.document = {
    createElement: () => ({ width: 0, height: 0, getContext: () => noopCtx }),
  };
  try {
    const scene = new THREE.Scene();
    const home = buildWalkHome(scene, surfaces);
    const { floors, obstacles, furnishings } = home;

    for (const option of layouts) {
      let furniture;
      if (option.room === 'bedroom') {
        const model = await loadPayload(option.base || option.key);
        const useOriginalTv = option.tvType === 'existing';
        const omitOak = Boolean(option.replacesOak);
        const parts = model.parts.filter(([, name]) => name !== 'Desk chair' && name !== 'Laundry hamper' &&
          name !== 'Existing 8-cube shelf' && name !== 'Under-bed bins' && name !== 'TV & support' && name !== 'Desk & monitors' &&
          (!omitOak || name !== 'Existing oak dresser'));
        parts.push(...baseline.parts.filter(([, name]) => useOriginalTv && name === 'TV & support'));
        furniture = makeModel(parts);
        furniture.add(makeStandingDesk(), makeGamingPC(), makeCubeShelf(option), makeSecretlabTitanChair(),
          makeLaundryHamper(), ...makeBedroomDresser(option));
        if (option.tvType === 'floor') furniture.add(tvPedestal(option.tv));
        furniture.children.forEach(placePivot);
        if (option.turn) windowBedroom(furniture, option);
        else applyBedroomLayout(furniture, option);
      } else {
        furniture = await layoutFurniture(option);
      }
      const added = home.prepareLayout(option.room, furniture);
      const replaced = new Set(furnishings[option.room]);
      const other = obstacles.filter((item) => !replaced.has(item));
      const roomFloors = floors.filter((floor) => floor.room === option.room);
      const [sx, , sz] = walkStarts[option.room].point;
      const safe = nearestWalkable({ x: sx, z: sz }, roomFloors, floors, [...other, ...added]);
      assert.ok(safe, `${option.key} should leave a walkable spot`);
      const isBedTurn = option.key === 'bedroom-2-tucked';
      const pose = isBedTurn ? home.prepareLayoutMotion(option.room, furniture) : null;
      home.installLayout(option.room, option.key, furniture, added);
      assert.equal(home.layoutKeys[option.room], option.key);
      if (pose) {
        const bed = furniture.getObjectByName('Bed');
        const end = bed.quaternion.clone();
        const endPosition = bed.position.clone();
        assert.ok(bed.children.some((child) => child.isMesh), 'The batched bed must still hold its geometry');
        pose(0);
        assert.ok(Math.abs(bed.quaternion.angleTo(end) - Math.PI / 2) < .001);
        pose(.5);
        assert.ok(Math.abs(bed.quaternion.angleTo(end) - Math.PI / 4) < .001);
        pose(1);
        assert.ok(bed.quaternion.equals(end));
        assert.ok(bed.position.equals(endPosition));
      }
    }

    // Verify Living room seating & full-room setups never seal off the hall route to Bedroom 1 or Bedroom 2.
    for (const key of ['living-dining-teodores', 'living-dining-tobias', 'living-dining-kyrre', 'living-dining-nilsove', 'living-open-host', 'living-reading-corner']) {
      const opt = layouts.find((l) => l.key === key);
      const optRoot = await layoutFurniture(opt);
      home.installLayout('living', opt.key, optRoot, home.prepareLayout('living', optRoot));
      const [lx, , lz] = walkStarts.living.point;
      const step = .055;
      const seen = new Set(['0,0']);
      const queue = [[0, 0]];
      for (let i = 0; i < queue.length; i++) {
        const [a, b] = queue[i];
        for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
          const u = a + dx, v = b + dz, k = `${u},${v}`;
          if (seen.has(k) || !walkable(lx + u * step, lz + v * step, shimmyRadius, floors, obstacles)) continue;
          seen.add(k);
          queue.push([u, v]);
        }
      }
      for (const roomId of ['bedroom', 'bedroom2']) {
        const [tx, , tz] = walkStarts[roomId].point;
        assert.ok(queue.some(([a, b]) => Math.hypot(lx + a * step - tx, lz + b * step - tz) < .15),
          `${key} living layout should still allow walking to ${roomId}`);
      }
    }
  } finally {
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});

test('Tim roommate situations, animations, fridge door sync, and layout re-anchoring work without NaNs', async () => {
  assert.deepEqual(
    TIM_SITUATIONS.map((s) => s.id),
    ['toilet-stuck', 'shower-cap', 'bed-jumping', 'bed2-jumping', 'fridge-raid', 'couch-upside-down'],
  );

  const surfaces = {
    floor: new THREE.MeshStandardMaterial(),
    oak: new THREE.MeshStandardMaterial(),
    fabric: null,
    ceramic: null,
    print: null,
    shadow: new THREE.MeshBasicMaterial(),
  };
  const prevDocument = globalThis.document;
  const noopCtx = new Proxy({}, {
    get: (_t, prop) => prop === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {},
  });
  globalThis.document = {
    createElement: () => ({ width: 0, height: 0, getContext: () => noopCtx }),
  };
  try {
    const scene = new THREE.Scene();
    const home = buildWalkHome(scene, surfaces);
    const { tim } = home;
    assert.ok(tim, 'buildWalkHome should return tim');
    assert.ok(scene.children.includes(tim.root), 'tim.root should be added to scene');
    assert.ok(home.interactions.includes(tim.interaction), 'tim.interaction should be registered');

    const assertFiniteTransforms = (label) => {
      tim.root.updateMatrixWorld(true);
      tim.root.traverse((obj) => {
        for (const v of [...obj.position.toArray(), ...obj.rotation.toArray().slice(0, 3), ...obj.scale.toArray(), ...obj.matrixWorld.elements]) {
          assert.ok(Number.isFinite(v), `Non-finite transform value in ${label}`);
        }
      });
    };

    for (const spec of TIM_SITUATIONS) {
      const state = tim.setSituation(spec.id);
      assert.equal(state.id, spec.id);
      assert.equal(tim.current.id, spec.id);
      assert.equal(state.point.length, 3);
      assert.ok(state.point.every(Number.isFinite));
      assert.equal(tim.interaction.label(), 'Check on Tim');
      assert.equal(tim.interaction.activate(), state.quip);

      tim.update(.42, false);
      assertFiniteTransforms(`${spec.id} animated`);
      tim.update(1.25, true);
      assertFiniteTransforms(`${spec.id} reducedMotion`);
    }

    tim.setSituation('fridge-raid');
    home.animateProps(.5, true);
    const fridgeDoor = scene.getObjectByName('Fridge door');
    assert.ok(fridgeDoor && fridgeDoor.rotation.y < -.5, 'fridge-raid should open the fridge door');

    tim.setSituation('toilet-stuck');
    home.animateProps(.5, true);
    assert.equal(fridgeDoor.rotation.y, 0, 'leaving fridge-raid should close the fridge door');

    const beforeId = tim.current.id;
    const shuffled = tim.shuffle();
    assert.notEqual(shuffled.id, beforeId, 'shuffle() should pick a different situation');

    tim.setSituation('bed2-jumping');
    const beforeBedPos = [...tim.current.point];
    const window = {};
    const assets = new URL('../site/assets/', import.meta.url);
    runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
    const tucked = reviseOptions(window.roomData.options).find((opt) => opt.key === 'bedroom-2-tucked');
    const tuckedFurniture = await layoutFurniture(tucked);
    home.installLayout('bedroom2', tucked.key, tuckedFurniture, home.prepareLayout('bedroom2', tuckedFurniture));
    assert.ok(home.interactions.includes(tim.interaction), 'tim.interaction must survive installLayout');
    assert.ok(
      Math.hypot(tim.current.point[0] - beforeBedPos[0], tim.current.point[2] - beforeBedPos[2]) > .2,
      'syncLayout(bedroom2) should re-anchor Tim onto the rotated bed',
    );
  } finally {
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});
