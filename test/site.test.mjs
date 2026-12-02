import { strict as assert } from 'node:assert';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { reviseOptions, products } from '../src/apartment.js';
import { computeSceneBoxes, detectCollisions } from '../src/collisions.js';
import { applyBedroomLayout, bathProducts, livingObjects, makeBedroomDresser, makeCubeShelf, placePivot, roundTableSeating, tvPedestal, windowBedroom } from '../src/furniture.js';
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';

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
  for (const [, name, , , , pos, , indices] of parts) {
    if (!groups.has(name)) {
      const g = new Group();
      g.name = name;
      root.add(g);
      groups.set(name, g);
    }
    const geom = new BufferGeometry();
    geom.setAttribute('position', new BufferAttribute(meters(pos), 3));
    if (indices) geom.setIndex(new BufferAttribute(array(indices, Uint32Array), 1));
    groups.get(name).add(new Mesh(geom, mat));
  }
  return root;
}

test('public site uses a responsive shell and contains no scan exports', async () => {
  const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.match(html, /name="viewport" content="width=device-width/);
  assert.match(html, /data-published="true"/);
  for (const name of await readdir(assets)) assert.doesNotMatch(name, /scan|bath-thumb|living-thumb/i);
});

test('both round-table chairs face the table in the staged layout', () => {
  const pair = roundTableSeating();
  assert.equal(pair.children.length, 2);
  const center = pair.children[0].position.clone().lerp(pair.children[1].position, .5);
  for (const chair of pair.children) {
    const toTable = center.clone().sub(chair.position).normalize();
    const chairFront = new Vector3(0,0,-1).applyQuaternion(chair.quaternion);
    assert.ok(chairFront.dot(toTable) > .99);
  }
});

test('all bedroom layouts resolve to reconstructed geometry and all product links resolve to known stores', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const layouts = reviseOptions(window.roomData.options);
  assert.equal(layouts.filter(({ room }) => room === 'bedroom').length, 17);
  for (const p of layouts) {
    if (p.room === 'bedroom') {
      const payload = await loadPayload(p.base || p.key);
      assert.ok(payload.parts.length > 10);
      assert.ok(payload.parts.every(([category]) => category === 'furniture'));
    }
    for (const { id } of p.shopping) {
      const { hostname, protocol } = new URL(products[id].url);
      assert.equal(protocol, 'https:');
      assert.match(hostname, /^(www\.)?(ikea|walmart|target|bestbuy|wayfair|grainwoodfurniture)\.com$/);
    }
  }
});

test('all 36 room scenes have zero 3D bounding-box collisions with furniture, hampers, or open doors', async () => {
  const window = {};
  runInNewContext(await readFile(new URL('layouts.js', assets), 'utf8'), { window });
  const layouts = reviseOptions(window.roomData.options);
  assert.equal(layouts.length, 36);

  const baseline = await loadPayload('current');
  for (const p of layouts) {
    let root;
    if (p.room === 'bedroom') {
      const model = await loadPayload(p.base || p.key);
      const useOriginalTv = p.tvType === 'existing';
      const omitTv = useOriginalTv || ['floor', 'opposite-wall', 'wall-window'].includes(p.tvType);
      const omitOak = p.key === 'remove-oak' || p.replacesOak;
      const parts = model.parts.filter(
        ([, name]) => name !== 'Laundry hamper' && name !== 'Existing 8-cube shelf' && (!omitTv || name !== 'TV & support') && (!omitOak || name !== 'Existing oak dresser')
      );
      parts.push(...baseline.parts.filter(([, name]) => name === 'Laundry hamper' || (useOriginalTv && name === 'TV & support')));
      root = makeModelGroup(parts);
      root.add(makeCubeShelf());
      const dressers = makeBedroomDresser(p);
      if (dressers.length) root.add(...dressers);
      if (p.tvType === 'floor') root.add(...tvPedestal(p.tv));
      root.children.forEach(placePivot);
      if (p.turn) windowBedroom(root, p);
      else applyBedroomLayout(root, p);
    } else {
      root = new Group();
      if (p.key.startsWith('living-') && p.key !== 'living-current' && p.key !== 'living-seating') {
        const items = livingObjects(p.key);
        if (items.length) root.add(...items);
      }
      if (p.key === 'living-seating') root.add(roundTableSeating());
      if (p.room === 'bath') {
        const bathItems = bathProducts(p.key);
        if (bathItems.length) root.add(...bathItems);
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
