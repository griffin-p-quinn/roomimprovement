import { fitTreatments, drapeImage } from '../src/curtains.js';
import { strict as assert } from 'node:assert';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { estimateLayout } from '../src/walk-estimates.js';
import { BEDROOM_LAYOUT_OVERRIDES, BEDSIDE_DRAWER, DINING_CHAIRS, reviseOptions, products, regions, scanPlace } from '../src/apartment.js';
import { computeSceneBoxes, detectCollisions } from '../src/collisions.js';
import { auditFurnitureAccess } from '../src/furniture-access.js';
import { makeDryingRack, measureChairTuck } from '../src/bedroom-setup.js';
import { living } from '../src/common-measurements.js';
import { annexOptions, annexRooms } from '../src/annex-data.js';
import { annexScene, annexWorld } from '../src/annex.js';
import { livingRefreshOptions } from '../src/living-refresh.js';
import { applyBedroomLayout, bathProducts, livingFurnishings, livingObjects, makeBedroomDresser, makeCubeShelf, makeGamingPC, makeLaundryHamper, makeSecretlabTitanChair, makeStandingDesk, placePivot, roundTableNilsove, roundTableSeating, roundTableStools, tvPedestal, windowBedroom } from '../src/furniture.js';
import { EDITOR_STYLES, INCH, cloneRoomToFreeform, createFreeformFurniture, deserializeFreeformItems, serializeFreeformItems } from '../src/editor.js';
import { buildSceneColliders, createHumanRig, evaluateHumanHitboxes, getHumanScenarios, planHumanSimulation, poseHumanAt, sweepHumanTimeline } from '../src/human.js';
import { Box3, BoxGeometry, BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three';

const assets = new URL('../site/assets/', import.meta.url);

const array = (encoded, Type) => new Type(Uint8Array.from(Buffer.from(encoded, 'base64')).buffer);
const meters = (encoded) => Float32Array.from(array(encoded, Int16Array), (mm) => mm * 0.001);

async function loadPayload(key) {
  const script = await readFile(new URL(`${key}.data.js`, assets), 'ascii');
  return JSON.parse(gunzipSync(Buffer.from(script.match(/="([\w+/=]+)"/)[1], 'base64')).toString());
}

function makeModelGroup(parts) {
  const root = new Group();
  const groups = new Map();
  const mat = new MeshBasicMaterial();
  for (const [, name, finish, , , pos, , indices] of parts) {
    if (!groups.has(name)) {
      const g = new Group();
      g.name = name;
      root.add(g);
      groups.set(name, g);
    }
    const geom = new BufferGeometry();
    geom.setAttribute('position', new BufferAttribute(meters(pos), 3));
    if (indices) geom.setIndex(new BufferAttribute(array(indices, Uint32Array), 1));
    const mesh = new Mesh(geom, mat);
    mesh.userData.finish = finish;
    groups.get(name).add(mesh);
  }
  return root;
}

async function testBedroomModel(option, baseline) {
  const model = await loadPayload(option.base || option.key);
  const replaced = ['Desk chair', 'Laundry hamper', 'Existing 8-cube shelf', 'Desk & monitors', 'Under-bed bins', 'TV & support'];
  const parts = model.parts.filter(([, name]) => !replaced.includes(name) && (!option.replacesOak || name !== 'Existing oak dresser'));
  if (option.tvType === 'existing') parts.push(...baseline.parts.filter(([, name]) => name === 'TV & support'));
  const root = makeModelGroup(parts);
  root.add(makeStandingDesk(), makeGamingPC(), makeCubeShelf(option), makeSecretlabTitanChair(), makeLaundryHamper(), ...makeBedroomDresser(option));
  if (option.tvType === 'floor') root.add(tvPedestal(option.tv));
  root.children.forEach(placePivot);
  if (option.turn) windowBedroom(root, option);
  else applyBedroomLayout(root, option);
  root.updateMatrixWorld(true);
  return root;
}

test('public site uses a responsive shell and contains no scan exports', async () => {
  const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.match(html, /name="viewport" content="width=device-width/);
  assert.match(html, /data-published="true"/);
  for (const name of await readdir(assets)) assert.doesNotMatch(name, /scan|bath-thumb|living-thumb/i);
});

test('round-table chairs match the listed size, face the table and leave space at the doorway', () => {
  const { x, y, diameter } = living.round;
  const center = new Vector3(...scanPlace(x, y, living.floorZ));
  const [behindTable] = scanPlace(x, y + diameter / 2, living.floorZ);
  for (const [key, spec] of Object.entries(DINING_CHAIRS)) {
    const pair = roundTableSeating(key);
    assert.equal(pair.children.length, 2);
    for (const chair of pair.children) {
      const toTable = center.clone().sub(chair.position).normalize();
      const chairFront = new Vector3(0, 0, -1).applyQuaternion(chair.quaternion);
      assert.ok(chairFront.dot(toTable) > .99, key);
      const bounds = new Box3().setFromObject(chair, true);
      const size = bounds.getSize(new Vector3()).divideScalar(.98 * INCH);
      const width = spec.fixed ? size.x : size.z;
      const depth = spec.fixed ? size.z : size.x;
      assert.ok(Math.abs(width - spec.width) < .02, `${key} width`);
      assert.ok(Math.abs(depth - spec.depth) < .02, `${key} depth`);
      assert.ok(Math.abs(size.y - spec.height) < .02, `${key} height`);
      if (spec.fixed) assert.ok(bounds.max.x < behindTable, key);
    }
  }
  const kyrre = roundTableStools();
  assert.equal(kyrre.children.length, 3, 'KYRRE seating should arrange three tuck-under stools');
  const nilsove = roundTableNilsove();
  assert.equal(nilsove.children.length, 2, 'NILSOVE bistro corner should place two armchairs');
  for (const chair of nilsove.children) {
    const toTable = center.clone().sub(chair.position).normalize();
    const chairFront = new Vector3(0, 0, -1).applyQuaternion(chair.quaternion);
    assert.ok(chairFront.dot(toTable) > .99, 'NILSOVE chairs should face the round table center');
    const bounds = new Box3().setFromObject(chair, true);
    assert.ok(bounds.max.x < behindTable, 'NILSOVE cafe chairs stay on living-room side clear of north doors');
  }
});

test('all bedroom layouts resolve to reconstructed geometry and all product links resolve to known stores', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const layouts = reviseOptions(window.roomData.options);
  assert.equal(products.bed, undefined, 'Should never recommend buying a redundant storage bedframe');
  const defaultBedroom = layouts.find(({ key }) => key === regions.bedroom.initial);
  assert.equal(regions.bedroom.initial, 'current');
  assert.equal(defaultBedroom.tvType, 'existing');
  assert.deepEqual(defaultBedroom.shopping.map(({ id }) => id), []);
  assert.equal(defaultBedroom.horizontalCube, true, 'Default bedroom should reflect the horizontal 8-cube at bed foot');
  assert.equal(layouts.filter(({ room }) => room === 'bedroom').length, 18);
  assert.ok(layouts.filter(({ room, replacesOak }) => room === 'bedroom' && replacesOak).length >= 7);
  assert.equal(layouts[0].key, 'current', 'reviseOptions should place current bedroom first');
  for (const [key, slug] of [
    ['bedroom-wardrobe', 'brimnes-wardrobe-with-2-doors-white-30574799'],
    ['bedroom-wardrobe-upright', 'brimnes-wardrobe-with-2-doors-white-30574799'],
    ['bedroom-mackapaer-oak', 'mackapaer-coat-rack-with-shoe-storage-unit-white-50530988'],
    ['bedroom-kleppstad-storklinta', 'storklinta-3-drawer-dresser-white-anchor-unlock-function-00559291'],
    ['dresser-storklinta', 'storklinta-6-drawer-dresser-dark-brown-oak-effect-anchor-unlock-function-70559278'],
  ]) {
    const opt = layouts.find((item) => item.key === key);
    assert.ok(opt, `Missing ${key}`);
    assert.equal(opt.tvType, 'existing');
    assert.ok(opt.tvPreview, 'Dresser placement is a sightline preview');
    assert.ok(products[opt.shopping[0].id].url.includes(slug), `${key} should link to ${slug}`);
  }
  const newLivingKeys = [
    'living-bistro-lounge', 'living-open-host', 'living-reading-corner',
    'living-dining-odger', 'living-dining-lisabo', 'living-dining-tobias',
    'living-dining-perjohan', 'living-dining-kyrre', 'living-dining-nilsove',
  ];
  for (const key of newLivingKeys) {
    const opt = layouts.find((item) => item.key === key);
    assert.ok(opt, `Missing new living option ${key}`);
    assert.ok(opt.previewImage?.startsWith('previews/'), `Expected previewImage on ${key}`);
    const bytes = await readFile(new URL(opt.previewImage, assets));
    assert.ok(bytes.length > 5000, `Expected non-empty preview image for ${key}`);
  }
  for (const p of layouts) {
    assert.ok(p.fengShui?.verdict, `Missing Feng Shui notes on ${p.key}`);
    assert.equal(p.fengShui.elements.length, 5, `Expected 5 Wu Xing elements on ${p.key}`);
    assert.ok(p.fengShui.wins.length >= 1 && p.fengShui.cures.length >= 1, `Missing Feng Shui wins/cures on ${p.key}`);
    if (p.room === 'bedroom') {
      const payload = await loadPayload(p.base || p.key);
      assert.ok(payload.parts.length > 10);
      assert.ok(payload.parts.every(([category]) => category === 'furniture'));
      assert.ok(['existing', 'floor'].includes(p.tvType), `Unexpected TV setup in ${p.key}`);
      assert.equal(p.shopping.some(({ id }) => id === 'stand'), p.tvType === 'floor');
      assert.equal(p.parts.some(({ type }) => type === 'stand'), p.tvType === 'floor');
    }
    if (p.group === 'Dressers') {
      const dresserPart = p.parts.find((part) => part.mesh === p.shopping[0]?.mesh);
      assert.ok(dresserPart, `Missing furniture footprint for ${p.key}`);
    }
    for (const { id } of p.shopping) {
      const { hostname, protocol } = new URL(products[id].url);
      assert.equal(protocol, 'https:');
      assert.match(hostname, /^(www\.)?(ikea|walmart|target|bestbuy|wayfair|containerstore|grainwoodfurniture|plankandbeam|crosleyradio)\.com$/);
    }
  }
});

test('all room scenes have zero 3D bounding-box collisions with furniture, hampers, or open doors', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const layouts = reviseOptions(window.roomData.options);

  const baseline = await loadPayload('current');
  const { floor, floorZ } = living;
  const [south, , west] = scanPlace(floor.west, floor.south, floorZ);
  const [north, , east] = scanPlace(floor.east, floor.north, floorZ);
  const [jog, , hallEast] = scanPlace(floor.hallEast, floor.jogY, floorZ);
  const tolerance = 1e-5;
  for (const p of layouts) {
    let root;
    if (p.room === 'bedroom') {
      root = await testBedroomModel(p, baseline);
      const plannedDrawer = p.parts.find(({ mesh }) => mesh === BEDSIDE_DRAWER.name);
      const drawer = new Box3().setFromObject(root.getObjectByName(BEDSIDE_DRAWER.name), true);
      const footprint = [drawer.min.x, drawer.min.z, drawer.max.x - drawer.min.x, drawer.max.z - drawer.min.z];
      assert.equal(plannedDrawer.bounds[3], 12, `${p.key} bedside drawer width`);
      assert.ok(footprint.every((n, i) => Math.abs(n / INCH - plannedDrawer.bounds[i]) < .01),
        `${p.key} bedside drawer differs from the floor plan`);
    } else {
      root = new Group();
      if (p.room === 'living') {
        root.add(...livingFurnishings(p.key), ...livingObjects(p.key));
      }
      if (p.room in annexRooms) {
        root.add(...annexScene(p.room, p.key).furniture.children.slice());
      }
      if (p.room === 'bath') {
        const bathItems = bathProducts(p.key);
        if (bathItems.length) root.add(...bathItems);
      }
      for (const item of root.children) {
        const before = new Box3().setFromObject(item, true);
        placePivot(item);
        const { min, max } = new Box3().setFromObject(item, true);
        assert.ok(min.distanceTo(before.min) < tolerance && max.distanceTo(before.max) < tolerance,
          `[${p.key}] Centering the pivot moved ${item.name}`);
        if (p.room === 'living') {
          assert.ok(min.x >= south - tolerance && max.x <= north + tolerance &&
            min.z >= west - tolerance && max.z <= east + tolerance &&
            (max.x <= jog + tolerance || max.z <= hallEast + tolerance),
          `[${p.key}] ${item.name} crosses the living room outline`);
        }
      }
    }

    const boxes = computeSceneBoxes(p.room, root, { closetOpen: true });
    const collisions = detectCollisions(p.room, boxes);
    assert.deepEqual(
      collisions,
      [],
      `Expected zero 3D collisions in [${p.key}] (${p.name}), got: ${JSON.stringify(collisions)}`
    );
  }
});

test('living room rearrangements and shopping lists match their modeled placements', () => {
  const makeLiving = (key) => new Group().add(...livingFurnishings(key));
  const current = makeLiving('living-current');
  const open = makeLiving('living-open-center');
  const halfInch = INCH / 2;
  const seatEdge = scanPlace(0, living.sofa.seatFront, living.floorZ)[0];
  const gap = (group, name) => (seatEdge - new Box3().setFromObject(group.getObjectByName(name), true).max.x) / INCH;
  assert.ok(Math.abs(gap(current, 'Coffee table') - 10.4) < .5);
  assert.ok(Math.abs(gap(open, 'Coffee table') - 13) < .75);
  const tableSize = (group) => new Box3().setFromObject(group.getObjectByName('Coffee table'), true).getSize(new Vector3());
  assert.ok(tableSize(current).distanceTo(tableSize(open)) < 1e-6);

  const cableTrial = makeLiving('living-clear-cords');
  for (const name of ['Window shoe rack', 'Stick vacuum', 'Vacuum charger and dock', 'Game console']) {
    const box = (group) => new Box3().setFromObject(group.getObjectByName(name), true);
    assert.ok(box(current).equals(box(cableTrial)), name);
  }
  assert.ok(!new Box3().setFromObject(current.getObjectByName('Wi-Fi router')).equals(
    new Box3().setFromObject(cableTrial.getObjectByName('Wi-Fi router'))));

  const shelfTrial = makeLiving('living-entry-rack');
  const boxes = computeSceneBoxes('living', shelfTrial);
  const rack = boxes.find(({ name }) => name === 'GREJIG entry shoe rack').box;
  const swing = boxes.find(({ name }) => name === 'Entry door swing').box;
  const vacuum = boxes.find(({ name }) => name === 'Stick vacuum').box;
  assert.ok(rack.min.z > swing.max.z + halfInch);
  assert.ok(rack.max.z < vacuum.min.z);
  assert.equal(shelfTrial.getObjectByName('Window shoe rack'), undefined);
  assert.ok(shelfTrial.getObjectByName('Wi-Fi router'));
  assert.ok(shelfTrial.getObjectByName('Vacuum charger and dock'));
  assert.ok(shelfTrial.getObjectByName('Power and data cords'));

  const presets = [
    ['living-warm-reset', 5745], ['living-evening-glow', 3248],
    ['living-open-center', 0], ['living-entry-rack', 499], ['living-clear-cords', 399],
  ];
  for (const [key, cents] of presets) {
    const preset = livingRefreshOptions.find((p) => p.key === key);
    const room = makeLiving(key);
    const fixtures = cloneRoomToFreeform(room, 'living', key);
    const editable = new Group().add(...fixtures);
    const snapshot = serializeFreeformItems(editable, 'living');
    assert.equal(preset.bomTotal, cents);
    for (const line of preset.shopping) {
      if (!line.mesh) continue; // The bulb is included in its lamp assembly.
      assert.ok(fixtures.some((piece) => piece.name === line.mesh), `${key}: ${line.mesh} is missing from Freeform`);
    }
    const source = preset.shopping.find(({ mesh }) => mesh);
    if (!source) continue;
    const imported = snapshot.items.find(({ sourceName }) => sourceName === source.mesh);
    snapshot.items.push({ ...imported, id: 'duplicate', name: 'Test duplicate', yawDeg: 23 });
    const restored = deserializeFreeformItems(snapshot, 'living', room);
    const clone = restored.find(({ name }) => name === 'Test duplicate');
    assert.ok(clone.getObjectByName('__ff_imported__'));
    assert.equal(clone.userData.spec.yawDeg, 23);
  }
});

test('kitchen, bedroom 2 and racing controls face into their working spaces', () => {
  const kitchen = annexScene('kitchen', 'kitchen-current');
  const aisle = annexWorld('kitchen', .31, 0, 1.22);
  assert.ok(new Box3().setFromObject(kitchen.fridge).min.z > aisle[2], 'Fridge is left from the entry');
  kitchen.shell.updateMatrixWorld(true);
  const fitted = kitchen.shell.getObjectByName('Connected L cabinets and counter');
  const center = (object) => new Box3().setFromObject(object).getCenter(new Vector3());
  assert.ok(center(fitted.getObjectByName('Range built into the counter run')).z > aisle[2], 'Range is on the fridge side');
  assert.ok(center(fitted.getObjectByName('Sink')).x < aisle[0], 'Sink is on the far return');
  assert.ok(fitted.getObjectByName('Side upper cabinet'));
  assert.ok(fitted.getObjectByName('Sink upper cabinet'));

  const bedroom = (key) => annexScene('bedroom2', key).furniture;
  const baseline = bedroom('bedroom-2-current');
  const rotated = bedroom('bedroom-2-tucked');
  assert.ok(rotated.getObjectByName('Bed').quaternion.angleTo(baseline.getObjectByName('Bed').quaternion) > 1.5);
  assert.ok(center(rotated.getObjectByName('Dresser')).z > center(baseline.getObjectByName('Dresser')).z + 1.5);
  const cartLayout = bedroom('bedroom-2-desk-cart');
  assert.ok(center(cartLayout.getObjectByName('Desk')).z < center(baseline.getObjectByName('Desk')).z - 1.5);
  const cart = cartLayout.getObjectByName('RÅSKOG utility cart');
  const [line] = annexOptions.find(({ key }) => key === 'bedroom-2-desk-cart').shopping;
  assert.equal(cart.name, line.mesh);
  assert.equal(line.quantity * products[line.id].cents, 2999);

  const living = new Group().add(...livingFurnishings('living-current'));
  const rim = living.getObjectByName('Steering wheel rim');
  const playerSide = center(rim).sub(center(living.getObjectByName('Racing monitor'))).setY(0).normalize();
  assert.ok(new Vector3(0, 0, 1).applyQuaternion(rim.quaternion).dot(playerSide) > .97);
});

test('Bedroom 2 layouts leave room between the bed and window AC', () => {
  const wallX = annexWorld('bedroom2', 0, 0, 0)[0];
  for (const { key } of annexOptions.filter(({ room }) => room === 'bedroom2')) {
    const { shell, furniture } = annexScene('bedroom2', key);
    shell.updateMatrixWorld(true);
    const ac = new Box3().setFromObject(shell.getObjectByName('Window AC'), true);
    const bed = new Box3().setFromObject(furniture.getObjectByName('Bed'), true);
    assert.ok(wallX - ac.min.x < 5 * INCH, 'Only the interior AC face should project into Bedroom 2');
    assert.ok(!ac.intersectsBox(bed), key);
    if (key === 'bedroom-2-tucked') {
      assert.ok(wallX - bed.max.x >= 9 * INCH, 'Leave a gap at the headboard');
      assert.ok(ac.min.x - bed.max.x >= 5 * INCH, 'Leave space in front of the AC grille');
    }
  }
});

test('human BVH hitbox monitor evaluates 5 body zones, vanity collider, and full timeline sweeps', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const layouts = reviseOptions(window.roomData.options);
  const baseline = await loadPayload('current');
  const rig = createHumanRig(72);
  const furnitureSrc = await readFile(new URL('../src/furniture.js', import.meta.url), 'utf8');
  assert.match(furnitureSrc, /sink\.name = 'Vanity'/);

  for (const key of layouts.filter(({ room }) => room === 'bedroom').map(({ key }) => key)) {
    const p = layouts.find((l) => l.key === key);
    const root = await testBedroomModel(p, baseline);
    const colliders = buildSceneColliders('bedroom', root, { closetOpen: true });
    assert.ok(colliders.some((c) => c.name === 'Gaming PC tower'));
    for (const sc of getHumanScenarios('bedroom')) {
      const sim = planHumanSimulation('bedroom', p, sc.id, root, true);
      assert.ok(sim.samples.length >= 2, `${key}/${sc.id} missing path samples`);
      if (['bedroom-add-cabinet', 'bedroom-cube-media', 'bedroom-right-wall', 'bedroom-cart'].includes(key)) {
        assert.ok(!sim.blocked, `${key}/${sc.id} should remain usable with the added storage`);
      }
      const t0 = performance.now();
      const sw = sweepHumanTimeline(rig, sim, colliders, 36);
      const elapsed = performance.now() - t0;
      assert.ok(elapsed < 150, `Expected fast BVH sweep <150ms for ${key}/${sc.id}, got ${elapsed.toFixed(1)}ms`);
      assert.equal(sw.clipFrames, 0, `${key}/${sc.id} had unexpected clips: ${sw.worstZone} vs ${sw.worstObstacle} (${sw.minClearIn} in)`);
      const info = poseHumanAt(rig, sim, 1.0);
      const ev = evaluateHumanHitboxes(rig, colliders, info.allowedObstacles);
      assert.deepEqual(Object.keys(ev.zones).sort(), ['Arms', 'Head', 'Legs', 'Pelvis', 'Shoulders']);
      assert.ok(Number.isFinite(ev.minClearIn));
      if (sc.id === 'entry-to-bed') {
        assert.equal(sim.blocked, Boolean(p.horizontalCube), `${key} unexpected bed access result`);
        assert.deepEqual(ev.collisions, [], `${key} 6'0" bed recline should not clip wall/bed: ${JSON.stringify(ev.collisions)}`);
      }
      if (key === 'current' && sc.id === 'entry-to-desk') {
        assert.deepEqual(ev.collisions, [], `current 6'0" desk sitting should not clip desk: ${JSON.stringify(ev.collisions)}`);
      }
    }
    if (!p.turn) {
      const chair = root.getObjectByName('Desk chair');
      chair.position.x += 4 * INCH;
      chair.position.z += 4 * INCH;
      const hits = detectCollisions('bedroom', computeSceneBoxes('bedroom', root));
      assert.ok(hits.every(({ a, b }) => a !== chair.name && b !== chair.name), `${key} chair clips when pulled back and rolled right`);
      const moved = planHumanSimulation('bedroom', p, 'entry-to-bed', root, true);
      assert.equal(moved.blocked, Boolean(p.horizontalCube), `${key} unexpected bed access with chair moved`);
    }
  }

  const bathOpt = layouts.find((l) => l.key === 'bath-bamboo');
  const bathRoot = new Group();
  bathRoot.add(...bathProducts('bath-bamboo'));
  const bathColliders = buildSceneColliders('bath', bathRoot, { closetOpen: true });
  assert.ok(bathColliders.some((c) => c.name === 'Vanity' && !c.box.isEmpty()));
  const bathBoxes = computeSceneBoxes('bath', bathRoot, { closetOpen: true });
  const toiletPed = bathBoxes.find((b) => b.name === 'Toilet pedestal').box;
  const showerBox = bathBoxes.find((b) => b.name === 'Shower enclosure').box;
  const legroomIn = (showerBox.min.x - toiletPed.max.x) / INCH;
  assert.ok(legroomIn >= 26, `Expected >= 26 in toilet-to-shower legroom so 6'0" knees clear shower, got ${legroomIn.toFixed(1)} in`);
  for (const shimmyKey of ['none', 'normal']) {
    const bathSim = planHumanSimulation('bath', bathOpt, 'bath-routine', bathRoot, true, shimmyKey);
    assert.ok(!bathSim.blocked, `Expected widened bathroom to pass in ${shimmyKey} mode, got ${bathSim.summary}`);
    const sweep = sweepHumanTimeline(rig, bathSim, bathColliders, 36);
    assert.equal(sweep.timeline.length, 36);
    assert.equal(sweep.clipFrames, 0, `bath-bamboo (${shimmyKey}) clips: ${sweep.worstZone} vs ${sweep.worstObstacle}`);
    assert.ok(Number.isFinite(sweep.minClearIn));
  }

  const winBed = layouts.find((l) => l.key === 'window-bed');
  const winRoot = makeModelGroup(baseline.parts.filter(([, name]) => name !== 'Desk chair' && name !== 'Laundry hamper' && name !== 'Desk & monitors'));
  winRoot.add(makeStandingDesk(), makeGamingPC(), makeSecretlabTitanChair(), makeLaundryHamper());
  winRoot.children.forEach(placePivot);
  windowBedroom(winRoot, winBed);
  const winColsClosed = buildSceneColliders('bedroom', winRoot, { closetOpen: false });
  const winWalk = planHumanSimulation('bedroom', winBed, 'entry-to-desk', winRoot, false, 'none');
  assert.ok(winWalk.blocked, 'Expected Walk mode to fail foot-of-bed squeeze in window-bed');
  const winSqueeze = planHumanSimulation('bedroom', winBed, 'entry-to-desk', winRoot, false, 'max');
  assert.ok(!winSqueeze.blocked, 'Expected Squeeze mode to navigate foot-of-bed corridor in window-bed');
  assert.ok(winSqueeze.shimmyPct >= 50, `Expected high shimmyPct for Squeeze foot-of-bed path, got ${winSqueeze.shimmyPct}`);
  const winSqueezeSweep = sweepHumanTimeline(rig, winSqueeze, winColsClosed, 36);
  assert.equal(winSqueezeSweep.clipFrames, 0, `window-bed Squeeze clips: ${winSqueezeSweep.worstZone} vs ${winSqueezeSweep.worstObstacle}`);

  // Verify pelvis-pivoted bed mount never plunges feet below floor and Freeform headboard detection works at 0° & 180°
  const curOpt = layouts.find((l) => l.key === 'underbed');
  const curRoot = makeModelGroup(baseline.parts.filter(([, name]) => name !== 'Desk chair' && name !== 'Laundry hamper' && name !== 'Desk & monitors'));
  curRoot.add(makeStandingDesk(), makeGamingPC(), makeSecretlabTitanChair(), makeLaundryHamper());
  curRoot.children.forEach(placePivot);
  applyBedroomLayout(curRoot, curOpt);
  const bedSim = planHumanSimulation('bedroom', curOpt, 'entry-to-bed', curRoot, true, 'normal');
  for (let i = 42; i <= 60; i++) {
    poseHumanAt(rig, bedSim, i / 60);
    rig.root.updateMatrixWorld(true);
    const shinMinY = Math.min(new Box3().setFromObject(rig.leftShin).min.y, new Box3().setFromObject(rig.rightShin).min.y);
    assert.ok(shinMinY >= -0.02, `Expected floor-pinned bed sit/swing shin minY >= -0.02m, got ${shinMinY.toFixed(3)}m`);
  }

  const livOpt = layouts.find((l) => l.key === 'living-entry-rack');
  const livRoot = new Group();
  livRoot.add(...livingFurnishings(livOpt.key));
  const livCols = buildSceneColliders('living', livRoot, { closetOpen: true });
  const livSim = planHumanSimulation('living', livOpt, 'living-lounge', livRoot, true, 'normal');
  assert.ok(!livSim.blocked && livSim.mode === 'walk-to-sit', 'Expected passable Living room entry trial path');
  const livSweep = sweepHumanTimeline(rig, livSim, livCols, 36);
  assert.equal(livSweep.clipFrames, 0, `Living room entry trial clips: ${livSweep.worstZone} vs ${livSweep.worstObstacle}`);
  const entryWalk = planHumanSimulation('living', livOpt, 'living-entry-hall', livRoot, true, 'none');
  assert.ok(!entryWalk.blocked && entryWalk.mode === 'walk', 'Front door to hall remains walkable with the rack');
  assert.equal(sweepHumanTimeline(rig, entryWalk, livCols, 36).clipFrames, 0);
  for (const key of ['living-entry-rack-rail','living-entry-boxes-rail']) {
    const layout = layouts.find(item => item.key === key);
    const room = new Group().add(...livingFurnishings(key), ...livingObjects(key));
    const cols = buildSceneColliders('living', room, { closetOpen: true });
    const walk = planHumanSimulation('living', layout, 'living-entry-hall', room, true, 'none');
    assert.ok(!walk.blocked && walk.mode === 'walk', key);
    const result = sweepHumanTimeline(rig, walk, cols, 36);
    assert.equal(result.clipFrames, 0, key + ' clips ' + result.worstObstacle);
  }

  for (const [yawDeg, expectedDirZ] of [[0, 1], [180, -1]]) {
    const ffRoot = new Group();
    ffRoot.add(createFreeformFurniture({ name: 'Queen Bed', style: 'bed', widthIn: 62, depthIn: 82, heightIn: 40, x: 2.0, z: 1.5, yawDeg }, 'bedroom'));
    const ffSim = planHumanSimulation('bedroom', { key: 'freeform', room: 'bedroom', turn: false, parts: [] }, 'entry-to-bed', ffRoot, true, 'normal');
    assert.equal(ffSim.endPose.dir.z, expectedDirZ, `Freeform bed yaw=${yawDeg} expected dir.z=${expectedDirZ}`);
  }
});

test('freeform editor creates accurate custom-dimension furniture, detects overlaps, and round-trips JSON', async () => {
  const credenza = createFreeformFurniture({
    name: 'Custom Credenza',
    style: 'dresser',
    widthIn: 40,
    depthIn: 18,
    heightIn: 34,
    color: '#6a4932',
    x: 2.0,
    z: 1.5,
  }, 'bedroom');
  const box = new Box3().setFromObject(credenza);
  const size = box.getSize(new Vector3());
  assert.ok(Math.abs(size.x / INCH - 40) < 0.25, `Expected width ~40 in, got ${size.x / INCH}`);
  assert.ok(Math.abs(size.z / INCH - 18) < 0.25, `Expected depth ~18 in, got ${size.z / INCH}`);
  assert.ok(Math.abs(size.y / INCH - 34) < 0.25, `Expected height ~34 in, got ${size.y / INCH}`);
  assert.ok(Math.abs(box.min.y) < 0.005, `Expected floor resting bottom, got ${box.min.y}`);

  for (const { id: style } of EDITOR_STYLES) {
    const piece = createFreeformFurniture({ name: `Test-${style}`, style, widthIn: 30, depthIn: 16, heightIn: 28, color: '#7d5a3b' }, 'bedroom');
    const sb = new Box3().setFromObject(piece);
    const ss = sb.getSize(new Vector3());
    assert.ok(Math.abs(ss.x / INCH - 30) < 0.3, `Style ${style} width mismatch: ${ss.x / INCH}`);
    assert.ok(Math.abs(ss.y / INCH - 28) < 0.3, `Style ${style} height mismatch: ${ss.y / INCH}`);
    assert.ok(Math.abs(ss.z / INCH - 16) < 0.3, `Style ${style} depth mismatch: ${ss.z / INCH}`);
  }

  const baseline = await loadPayload('current');
  const baseRoot = makeModelGroup(baseline.parts);
  baseRoot.children.forEach(placePivot);
  const cloned = cloneRoomToFreeform(baseRoot, 'bedroom', 'current');
  assert.equal(cloned.length, baseRoot.children.length);

  for (const rKey of ['bedroom', 'living', 'bath']) {
    const edRoot = new Group();
    const a = createFreeformFurniture({ name: 'Item A', style: 'cabinet', widthIn: 24, depthIn: 16, heightIn: 30, x: 1.4, z: 0.7 }, rKey);
    const b = createFreeformFurniture({ name: 'Item B', style: 'table', widthIn: 20, depthIn: 14, heightIn: 24, x: 1.4, z: 0.7 }, rKey);
    edRoot.add(a, b);
    const hitsOverlap = detectCollisions(rKey, computeSceneBoxes(rKey, edRoot, { closetOpen: false }));
    assert.ok(hitsOverlap.some((h) => (h.a === 'Item A' && h.b === 'Item B') || (h.a === 'Item B' && h.b === 'Item A')), `Expected overlap in ${rKey}`);
  }

  const snapRoot = new Group();
  snapRoot.add(credenza);
  const json = JSON.parse(JSON.stringify(serializeFreeformItems(snapRoot, 'bedroom')));
  const restored = deserializeFreeformItems(json, 'bedroom', baseRoot);
  assert.equal(restored.length, 1);
  assert.equal(restored[0].userData.spec.widthIn, 40);
  assert.equal(restored[0].userData.spec.depthIn, 18);
  assert.equal(restored[0].userData.spec.heightIn, 34);
  assert.ok(Math.abs(restored[0].position.x - 2.0) < 0.002);
});

test('all bedroom layouts pass functional orientation audit (TV sightline, desk/chair facing, drawer clearance)', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const layouts = reviseOptions(window.roomData.options);
  const baseline = await loadPayload('current');

  const highCentroid = (obj, minYIn) => {
    let sx = 0, sz = 0, cnt = 0;
    const v = new Vector3();
    obj.traverse((o) => {
      const pos = o.isMesh && o.geometry?.getAttribute?.('position');
      if (!pos) return;
      const step = Math.max(1, Math.floor(pos.count / 1000));
      for (let i = 0; i < pos.count; i += step) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        if (v.y > minYIn * INCH) { sx += v.x; sz += v.z; cnt++; }
      }
    });
    return cnt ? [sx / cnt / INCH, sz / cnt / INCH] : null;
  };

  for (const p of layouts.filter((l) => l.room === 'bedroom')) {
    const root = await testBedroomModel(p, baseline);

    if (p.key === 'current') {
      const chairSz = new Box3().setFromObject(root.getObjectByName('Desk chair')).getSize(new Vector3());
      const hamperH = new Box3().setFromObject(root.getObjectByName('Laundry hamper')).getSize(new Vector3()).y / INCH;
      const pcH = new Box3().setFromObject(root.getObjectByName('Gaming PC tower')).getSize(new Vector3()).y / INCH;
      assert.ok(chairSz.x / INCH >= 25.0 && chairSz.x / INCH <= 27.5, `Expected Secretlab TITAN width ~26 in, got ${(chairSz.x / INCH).toFixed(2)}`);
      assert.ok(chairSz.z / INCH >= 24.0 && chairSz.z / INCH <= 26.5, `Expected Secretlab TITAN depth ~25 in, got ${(chairSz.z / INCH).toFixed(2)}`);
      assert.ok(chairSz.y / INCH >= 50.5 && chairSz.y / INCH <= 53.5, `Expected Secretlab TITAN height ~52 in, got ${(chairSz.y / INCH).toFixed(2)}`);
      assert.ok(Math.abs((hamperH - pcH) - 6.0) < 0.25, `Expected hamper 6 in taller than PC (${hamperH.toFixed(2)} vs ${pcH.toFixed(2)})`);
    }

    const bed = root.getObjectByName('Bed');
    const tv = root.getObjectByName('TV & support');
    if (bed && tv) {
      const bb = new Box3().setFromObject(bed), tb = new Box3().setFromObject(tv);
      const hc = highCentroid(bed, 29);
      const bCx = (bb.min.x + bb.max.x) / 2 / INCH, bCz = (bb.min.z + bb.max.z) / 2 / INCH;
      const tCx = (tb.min.x + tb.max.x) / 2 / INCH, tCz = (tb.min.z + tb.max.z) / 2 / INCH;
      const gaze = new Vector3(bCx - hc[0], 0, bCz - hc[1]).normalize();
      const sightDot = new Vector3(tCx - hc[0], 0, tCz - hc[1]).normalize().dot(gaze);
      assert.ok(sightDot >= 0.35, `[${p.key}] TV behind/beside headboard (sightDot=${sightDot.toFixed(2)})`);
      if (p.tvType === 'floor') {
        const stand = root.getObjectByName('Floor TV stand');
        assert.equal(tv.parent, stand);
        const foot = new Box3().setFromObject(stand.children[0].children[0]);
        const [x, z, w, d] = p.parts.find(({ type }) => type === 'stand').bounds;
        const measured = [foot.min.x / INCH, foot.min.z / INCH, (foot.max.x - foot.min.x) / INCH, (foot.max.z - foot.min.z) / INCH];
        assert.ok(measured.every((n, i) => Math.abs(n - [x, z, w, d][i]) < .03), `[${p.key}] Floor stand differs from plan`);
        if (!p.turn) assert.ok(tb.max.x < 88.25 * INCH, `[${p.key}] TV crosses the AC face`);
      }
      if (p.tvSurface !== undefined) {
        const supportName = p.tvSupport || 'BESTÅ TV storage';
        const cabinet = new Box3().setFromObject(root.getObjectByName(supportName));
        assert.ok(Math.abs(tb.min.y - cabinet.max.y) < .001, `[${p.key}] Existing TV feet should sit on ${supportName}`);
        assert.ok(tb.min.z >= cabinet.min.z && tb.max.z <= cabinet.max.z && tCx >= cabinet.min.x / INCH && tCx <= cabinet.max.x / INCH, `[${p.key}] TV stance centered on ${supportName}`);
        if (!p.tvSupport) assert.ok(tb.min.x >= cabinet.min.x && tb.max.x <= cabinet.max.x, 'TV envelope fits entirely above the cabinet');
        assert.ok(tb.max.x < 88.25 * INCH, `[${p.key}] TV clears the AC face`);
      }
    }

    const desk = root.getObjectByName('Desk & monitors');
    const chair = root.getObjectByName('Desk chair');
    if (desk && chair) {
      const db = new Box3().setFromObject(desk), cb = new Box3().setFromObject(chair);
      const dCx = (db.min.x + db.max.x) / 2 / INCH, dCz = (db.min.z + db.max.z) / 2 / INCH;
      const cCx = (cb.min.x + cb.max.x) / 2 / INCH, cCz = (cb.min.z + cb.max.z) / 2 / INCH;
      const backC = highCentroid(chair, 24);
      const deskFront = new Vector3(0, 0, 1).applyQuaternion(desk.getWorldQuaternion(new Quaternion()));
      const desktop = desk.getObjectByName('Standing desktop');
      const desktopCenter = desktop.getWorldPosition(new Vector3());
      for (const name of ['Main monitor', 'Secondary monitor']) {
        const screen = desk.getObjectByName(name);
        assert.ok(screen.getWorldPosition(new Vector3()).sub(desktopCenter).dot(deskFront) < 0,
          `[${p.key}] ${name} should stay on the back half of the desk`);
      }
      const chairFront = new Vector3(cCx - backC[0], 0, cCz - backC[1]).normalize();
      assert.ok(deskFront.dot(new Vector3(cCx - dCx, 0, cCz - dCz).normalize()) >= 0.55, `[${p.key}] Desk not facing chair`);
      assert.ok(chairFront.dot(new Vector3(dCx - cCx, 0, dCz - cCz).normalize()) >= 0.55, `[${p.key}] Chair not facing desk`);
      assert.ok(Math.hypot(cCx - dCx, cCz - dCz) <= 34, `[${p.key}] Chair too far from desk`);
    }

    const PULL_MIN_IN = 14.0;
    const wallBoxes = [
      new Box3(new Vector3(-4 * INCH, 0, -4 * INCH), new Vector3(140 * INCH, 96 * INCH, 0)),
      new Box3(new Vector3(-4 * INCH, 0, 109.6 * INCH), new Vector3(140 * INCH, 96 * INCH, 114 * INCH)),
      new Box3(new Vector3(-4 * INCH, 0, -4 * INCH), new Vector3(0, 96 * INCH, 80 * INCH)),
      new Box3(new Vector3(128 * INCH, 0, -4 * INCH), new Vector3(140 * INCH, 96 * INCH, 40 * INCH)),
      new Box3(new Vector3(136.4 * INCH, 0, 40 * INCH), new Vector3(142 * INCH, 96 * INCH, 114 * INCH)),
      new Box3(new Vector3(-4 * INCH, 0, 76 * INCH), new Vector3(16 * INCH, 96 * INCH, 114 * INCH)),
    ];
    const unitBoxes = new Map();
    for (const ch of root.children) unitBoxes.set(ch.name, new Box3().setFromObject(ch));
    let chairWithDoorsOpen;
    if (p.key === 'bedroom-cube-media' || p.key === 'bedroom-besta-mackapaer') {
      const parked = chair.position.clone();
      for (const [right, back] of [[0, 1], [-1, 1], [-2, 1]]) {
        chair.position.copy(parked).add(new Vector3(right * INCH, 0, back * INCH));
        const hits = detectCollisions('bedroom', computeSceneBoxes('bedroom', root));
        assert.ok(hits.every(({ a, b }) => a !== chair.name && b !== chair.name), 'Chair needs a clear route to the door-opening position');
      }
      chairWithDoorsOpen = new Box3().setFromObject(chair);
      chair.position.copy(parked);
      root.updateMatrixWorld(true);
    }

    const nativeFront = (name) => {
      if (name === 'Grain Wood Furniture Greenport') return new Vector3(1, 0, 0);
      if (name === 'Existing oak dresser') return p.key === 'split' ? new Vector3(1, 0, 0) : new Vector3(0, 0, 1);
      if (name === 'IKEA STORKLINTA tall six-drawer') return new Vector3(0, 0, -1);
      if (name === 'Existing fabric drawer tower') {
        return (p.key === 'swap-walls' || p.key === 'desk-in-back') ? new Vector3(0, 0, -1) : new Vector3(-1, 0, 0);
      }
      if (name === 'Existing 8-cube shelf') return new Vector3(-1, 0, 0);
      if (name === 'IKEA BRIMNES 2-Door Wardrobe' || name === 'IKEA KLEPPSTAD 2-Door Wardrobe' || name === 'IKEA MACKAPÄR Coat & Hanger Rack') return new Vector3(-1, 0, 0);
      if (name === 'BESTÅ TV storage' || name === 'IKEA IVAR 2-Door Cabinet') return new Vector3(0, 0, 1);
      if (name === 'NYSJÖN tall cabinet') return new Vector3(1, 0, 0);
      if (name === 'IKEA TONSTAD Nightstand') return new Vector3(-1, 0, 0);
      if (/^(IKEA STORKLINTA|AMERLIFE|IKEA TONSTAD|Astrid Slim)/.test(name)) {
        return new Vector3(0, 0, 1);
      }
      return null;
    };

    for (const ch of root.children) {
      const localN = nativeFront(ch.name);
      if (!localN) continue;
      const accessDepths = { 'Existing 8-cube shelf': 12.5, 'IKEA BRIMNES 2-Door Wardrobe': 15.4, 'IKEA KLEPPSTAD 2-Door Wardrobe': 15.6, 'IKEA MACKAPÄR Coat & Hanger Rack': 14.0, 'BESTÅ TV storage': 23.5, 'NYSJÖN tall cabinet': 11.75, 'IKEA IVAR 2-Door Cabinet': 15.75 };
      const pullIn = accessDepths[ch.name] ?? PULL_MIN_IN;
      const dir = localN.clone().applyAxisAngle(new Vector3(0, 1, 0), ch.rotation.y);
      const ax = Math.abs(dir.x) >= Math.abs(dir.z) ? (dir.x >= 0 ? 'x+' : 'x-') : (dir.z >= 0 ? 'z+' : 'z-');
      const b = unitBoxes.get(ch.name);
      const inset = 0.5 * INCH;
      const yMin = b.min.y + 1.0 * INCH;
      const yMax = Math.max(yMin + 1.0 * INCH, b.max.y - 1.0 * INCH);
      const pull = new Box3(
        new Vector3(
          ax === 'x+' ? b.max.x + inset : ax === 'x-' ? b.min.x - pullIn * INCH : b.min.x + inset,
          yMin,
          ax === 'z+' ? b.max.z + inset : ax === 'z-' ? b.min.z - pullIn * INCH : b.min.z + inset
        ),
        new Vector3(
          ax === 'x+' ? b.max.x + pullIn * INCH : ax === 'x-' ? b.min.x - inset : b.max.x - inset,
          yMax,
          ax === 'z+' ? b.max.z + pullIn * INCH : ax === 'z-' ? b.min.z - inset : b.max.z - inset
        )
      );
      for (const [otherName, ob] of unitBoxes) {
        if (otherName === ch.name) continue;
        const otherBounds = ch.name === 'BESTÅ TV storage' && otherName === 'Desk chair' ? chairWithDoorsOpen : ob;
        assert.ok(!pull.intersectsBox(otherBounds), `[${p.key}] ${ch.name} (${ax}) access blocked by ${otherName}`);
      }
      for (let wi = 0; wi < wallBoxes.length; wi++) {
        assert.ok(!pull.intersectsBox(wallBoxes[wi]), `[${p.key}] ${ch.name} (${ax}) drawer pull faces into wall #${wi}`);
      }
    }
  }
});


test('drawers stop at the first obstruction and half-tucking checks the real desk parts', async () => {
  const root = new Group();
  const dresser = new Group();
  dresser.name = 'Existing oak dresser';
  dresser.add(new Mesh(new BoxGeometry(.9, .85, .42), new MeshBasicMaterial()));
  dresser.position.y = .425;
  root.add(dresser);
  const obstruction = { name: 'Bed', box: new Box3(new Vector3(-.5, 0, .31), new Vector3(.5, .32, .85)) };
  const [clear] = auditFurnitureAccess([root], []);
  const [blocked] = auditFurnitureAccess([root], [obstruction]);
  assert.equal(clear.available, 12);
  assert.equal(blocked.obstacle, 'Bed');
  assert.ok(blocked.available >= 2 && blocked.available < 5, 'The obstruction limits the lower drawers');
  assert.equal(blocked.target.length, 4);

  const raw = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window: raw });
  const current = reviseOptions(raw.roomData.options).find(({ key }) => key === 'current');
  const bedroom = await testBedroomModel(current, await loadPayload('current'));
  bedroom.getObjectByName('Desk chair').position.z += 5 * INCH;
  const move = measureChairTuck(bedroom, computeSceneBoxes('bedroom', bedroom));
  assert.ok(move.travel > 2 * INCH, 'The chair can roll farther into the desk knee space');
  assert.ok(Math.abs(move.overlap - move.halfDepth) < .1 * INCH, 'About half the projected chair depth tucks in');
  move.chair.position.copy(move.position);
  assert.equal(detectCollisions('bedroom', computeSceneBoxes('bedroom', bedroom)).length, 0);
  bedroom.add(makeDryingRack());
  assert.ok(computeSceneBoxes('bedroom', bedroom).some(({ name }) => name === 'Drying rack'));
});

test('December bedroom study keeps the observed furniture and prices the full comparison', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const layouts = reviseOptions(window.roomData.options).filter(({ room }) => room === 'bedroom');
  const get = (key) => layouts.find((item) => item.key === key);
  const bounds = (key, name) => get(key).parts.find((p) => p.mesh === name).bounds;
  assert.ok(bounds('current', 'Laundry hamper')[0] > 99);
  for (const key of ['underbed', 'bedroom-cube-lids']) {
    assert.equal(get(key).horizontalCube, true);
    for (const name of ['Laundry hamper', 'Existing 8-cube shelf', 'Desk chair']) {
      assert.deepEqual(bounds(key, name), bounds('current', name));
    }
  }
  for (const p of layouts.filter((p) => p.tvType === 'existing')) {
    const [x, z, w, d] = BEDROOM_LAYOUT_OVERRIDES[p.key]['TV & support'];
    assert.deepEqual(p.tv.slice(0, 2), [x + w / 2, z + d / 2]);
    assert.equal(p.tvPreview, !p.shopping.some(({ id }) => id === 'bestaFrame'));
    if (p.tvPreview) assert.match(p.note, /sightlines/);
  }
  for (const [key, cents, sku] of [
    ['bedroom-ivar-slim', 21391, '40033763'],
    ['bedroom-twin-dark-oak', 39998, '60559293'],
    ['bedroom-storklinta4-brimnes', 40390, '40559289'],
    ['bedroom-storklinta-wide', 27391, '60561248'],
  ]) {
    const layout = get(key);
    assert.ok(products[layout.shopping[0].id].url.includes(sku));
    assert.equal(estimateLayout(layout, () => null).cents, cents);
  }
});

test('long-side pulls distinguish three accessible bins from the tower obstruction', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const plan = reviseOptions(window.roomData.options).find(p => p.key === 'underbed');
  const root = await testBedroomModel(plan, await loadPayload('current'));
  const group = root.getObjectByName('Under-bed bins');
  const parts = plan.parts.filter(p => p.type === 'bin');
  assert.equal(group.children.length, 4);
  assert.equal(parts.length, 4);
  group.children.forEach((item, i) => {
    const box = new Box3().setFromObject(item, true);
    const [u,v,w,d] = parts[i].bounds;
    const actual = [box.min.x, box.min.z, box.max.x, box.max.z, box.max.y];
    [u,v,u+w,v+d,5.875].forEach((n,j) => assert.ok(Math.abs(actual[j]/INCH - n) < .01));
  });
  const obstacles = computeSceneBoxes('bedroom', root);
  const pulls = auditFurnitureAccess([group], obstacles);
  assert.equal(pulls.length, 4);
  assert.ok(pulls.slice(0, 3).every(p => p.available === 24.5 && p.preview[0].center.z < 27 * INCH));
  assert.equal(pulls[3].obstacle, 'Existing fabric drawer tower');
  assert.equal(pulls[3].available, 5.5);
  const withoutTower = obstacles.filter(o => o.name !== pulls[3].obstacle);
  assert.ok(auditFurnitureAccess([group], withoutTower).every(p => p.available === 24.5));
  const block = { name: 'Test block', box: new Box3(new Vector3(65 * INCH, 0, 31 * INCH), new Vector3(70 * INCH, .2, 36 * INCH)) };
  const [first,...others] = auditFurnitureAccess([group], [...withoutTower, block]);
  assert.equal(first.obstacle, block.name);
  assert.ok(others.every(p => !p.obstacle));
});

test('drawer totals preserve the same tower, and the wide dresser has two clear banks of three', async () => {
  const { drawerSpace, range, wideFit } = await import('../src/storage.js');
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const layouts = reviseOptions(window.roomData.options);
  const plan = key => layouts.find(p => p.key === key);
  const dark = plan('bedroom-twin-dark-oak');
  const wide = plan('bedroom-storklinta-wide');
  for (const [layout, total, change] of [
    [plan('current'), '5.3–8.0', '0.0'], [dark, '12.3–13.6', '5.6–7.0'],
    [wide, '9.7–11.0', '3.0–4.4'], [plan('dresser-storklinta'), '12.1–14.8', '6.8'],
  ]) {
    assert.ok(layout.parts.some(p => p.mesh === BEDSIDE_DRAWER.name));
    assert.equal(range(drawerSpace(layout).total), total);
    assert.equal(range(drawerSpace(layout).change), change);
  }
  assert.equal(range(drawerSpace(dark, { oak:[4.8,4.8], tower:[2,2] }).change), '6.2');
  assert.equal(wideFit(wide).air, 2.5);
  assert.equal(wideFit(wide, 29).air, -.5);
  assert.equal(wideFit(wide).left, 3.5);
  assert.ok(Math.abs(wideFit(wide).open - 18.45) < .00001);
  const baseline = await loadPayload('current');
  for (const option of [wide, dark]) {
    const group = await testBedroomModel(option, baseline);
    const drawers = auditFurnitureAccess([group], computeSceneBoxes('bedroom', group)).filter(c => /white drawers|chest drawers/i.test(c.label));
    assert.equal(drawers.length, option === wide ? 1 : 2);
    assert.ok(drawers.every(c => !c.obstacle && c.available === 10.875));
    if (option === wide) {
      assert.equal(drawers[0].preview.length, 6);
      assert.equal(new Set(drawers[0].preview.map(leaf => leaf.center.x.toFixed(3))).size, 2);
      assert.equal(new Set(drawers[0].preview.map(leaf => leaf.center.y.toFixed(3))).size, 3);
    }
  }
});

test('the new shoe storage clears the entry and the suit rack stays between both doorways', () => {
  const boxesFor = key => {
    const group = new Group().add(...livingFurnishings(key), ...livingObjects(key));
    return new Map(computeSceneBoxes('living', group).map(({name,box}) => [name,box]));
  };
  const entry = boxesFor('living-entry-boxes');
  const shoes = entry.get('Drop-front shoe boxes');
  assert.ok(shoes.min.z > entry.get('Entry door swing').max.z);
  assert.ok(shoes.max.z < entry.get('Stick vacuum').min.z);
  const hall = boxesFor('living-suit-rail');
  assert.ok(!hall.has('Round hall table') && !hall.has('Existing table lamp'));
  const rack = hall.get('MULIG clothes rack');
  assert.ok(rack.min.z > scanPlace(living.northDoors[0][1] + .026, 0, 0)[2]);
  assert.ok(rack.max.z < scanPlace(living.northDoors[1][0] - .026, 0, 0)[2]);
  assert.ok(!rack.intersectsBox(hall.get('Racing desk')));
  for (const [kind, name] of [['boxes','Drop-front shoe boxes'], ['rack','GREJIG entry shoe rack']]) {
    const combined = boxesFor('living-entry-' + kind + '-rail');
    assert.ok(combined.get('MULIG clothes rack').equals(rack));
    assert.ok(!combined.has('Round hall table') && !combined.has('Existing table lamp'));
    const item = combined.get(name);
    assert.ok(item.min.z > combined.get('Entry door swing').max.z);
    assert.ok(item.max.z < combined.get('Stick vacuum').min.z);
  }
});

test('the dresser determines which under-bed bins can be fully pulled out', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const plans = reviseOptions(window.roomData.options);
  const baseline = await loadPayload('current');
  const bins = plans.find(p => p.key === 'underbed').shopping[0];
  for (const key of ['bedroom-twin-dark-oak', 'dresser-storklinta', 'bedroom-storklinta-wide']) {
    const plan = plans.find(p => p.key === key);
    const shopping = [...plan.shopping.filter(line => line.id !== 'bins'), bins];
    const root = await testBedroomModel({ ...plan, shopping }, baseline);
    const pulls = auditFurnitureAccess([root.getObjectByName('Under-bed bins')], computeSceneBoxes('bedroom', root));
    const wide = key === 'bedroom-storklinta-wide';
    assert.deepEqual(pulls.map(p => p.available), [24.5, 24.5, wide ? 24.5 : 21.5, 5.5]);
    if (!wide) assert.equal(pulls[2].obstacle, 'IKEA STORKLINTA 6-Drawer Dark');
  }
});

test('Bedroom 1 curtains clear blinds, AC and furniture on every layout', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const plans = reviseOptions(window.roomData.options).filter(item => item.room === 'bedroom');
  const baseline = await loadPayload('current');
  const walls = new Map([['window-wall',new Group()],['head-wall',new Group()]]);
  const envelope = [];
  for (const style of ['tied','closed','portable','allesin','schottis','blinds']) {
    fitTreatments(walls,style);
    const visible = [...walls.values()].flatMap(w => w.children.filter(c => c.visible));
    const pair = ['tied','closed'].includes(style);
    assert.equal(visible.length, pair ? 2 : style === 'blinds' ? 0 : 1);
    for (const group of visible) {
      const box = new Box3().setFromObject(group,true);
      const desk = group.parent === walls.get('window-wall');
      if (desk) {
        assert.ok(box.max.x < 79.5*INCH && box.min.y > 43*INCH, 'AC window and desk sill');
      } else assert.ok(box.min.y >= 48.99*INCH);
      if (pair) {
        assert.ok((desk ? box.min.z : 136.4*INCH-box.max.x) > 1.4*INCH, 'slat clearance');
        assert.ok((desk ? box.max.z : 136.4*INCH-box.min.x) < 3.5*INCH, 'projected depth');
      }
      if (style === 'allesin') {
        group.children.forEach(c => envelope.push([style,new Box3().setFromObject(c,true)]));
      } else envelope.push([style,box]);
    }
  }
  for (const plan of plans) {
    const model = await testBedroomModel(plan,baseline);
    for (const part of model.children) part.traverse(obj => {
      if (!obj.isMesh) return;
      const box = new Box3().setFromObject(obj,true);
      for (const [style,area] of envelope) assert.ok(!area.intersectsBox(box),plan.key + ' / ' + style + ' / ' + part.name);
    });
  }
});

test('the two bedroom curtain renders have distinct published images', async () => {
  const images = ['bedroom','wide'].map(drapeImage);
  assert.equal(new Set(images).size,2);
  for (const path of images) {
    const file = await readFile(new URL(path,assets));
    assert.equal(file.toString('ascii',8,12),'WEBP');
  }
});
