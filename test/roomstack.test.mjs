import { strict as assert } from 'node:assert';
import { access, readFile, stat } from 'node:fs/promises';
import test from 'node:test';
import * as THREE from 'three';
import { rooms } from '../src/roomstack-layouts.js';
import { scenes } from '../src/reveal-scenes.js';
import { annexOptions } from '../src/annex-data.js';
import { buildRoom } from '../src/roomstack-models.js';
import { makePlayRig } from '../src/roomstack-play.js';
import { assemblyRange, estimateLayout, purchaseTotal } from '../src/walk-estimates.js';

const siteDir = new URL('../site/', import.meta.url);
const buildScriptUrl = new URL('../scripts/build.mjs', import.meta.url);

test('makeover gallery covers five rooms and every Bedroom 2 proposal', async () => {
  assert.equal(new Set(scenes.map(item => item.image)).size, scenes.length);
  assert.equal(new Set(scenes.map(item => item.room)).size, 5);
  const bedroom = scenes.filter(item => item.room === 'bedroom2');
  const options = annexOptions.filter(item => item.room === 'bedroom2' && item.key !== 'bedroom-2-current');
  assert.deepEqual(bedroom.map(item => item.after).sort(), options.map(item => item.key).sort());
  assert.deepEqual(bedroom.map(item => item.cost), ['$0', purchaseTotal(estimateLayout({shopping:[{id:'raskog'}]})), '$0', '$0', '$0', '$0']);
  for (const { image, after, plan } of scenes) {
    assert.ok((await stat(new URL(image, siteDir))).size > 10000);
    assert.ok(plan.includes('#layout=' + after + '&'));
  }
  for (const key of ['kitchen-current', 'kitchen-prep']) {
    const { furniture } = buildRoom('kitchen', key);
    const tray = furniture.getObjectByName('Counter tray');
    assert.equal(tray.position.z > 2, key === 'kitchen-prep');
  }
});

test('new Bedroom 2 layouts fit the room with separate bed, desk and dresser footprints', () => {
  for (const key of ['bedroom-2-window-desk', 'bedroom-2-entry-desk', 'bedroom-2-door-chest']) {
    const { furniture } = buildRoom('bedroom2', key);
    const box = name => new THREE.Box3().setFromObject(furniture.getObjectByName(name), true);
    const pieces = ['Bed', 'Desk', 'Dresser', 'Desk chair'].map(box);
    for (const [i, piece] of pieces.entries()) {
      assert.ok(piece.min.x >= 0 && piece.min.z >= 0 && piece.max.x <= 2.44 && piece.max.z <= 3.12, key);
      assert.ok(piece.min.x >= .86 || piece.max.z < 2.36, key + ' entry approach');
      for (const other of pieces.slice(0,i)) {
        // The tucked chair base can extend under the desktop.
        if (i === 3 && other === pieces[1]) continue;
        assert.ok(!piece.intersectsBox(other), key);
      }
    }
    const [bed, desk, dresser] = pieces;
    const inches = distance => Math.round(distance / .0254);
    if (key.endsWith('window-desk')) assert.equal(inches(bed.min.x - desk.max.x), 21);
    if (key.endsWith('entry-desk')) assert.equal(inches(desk.min.z - bed.max.z), 42);
    if (key.endsWith('door-chest')) assert.equal(inches(dresser.min.x - .86), 6);
  }
});

const PUBLIC_PAGES = [
  'index.html',
  'walkthrough.html',
  'roomstack.html',
  'reveal.html',
  'shower.html',
  'design-study.html',
  'design-lab.html',
];

const ROOMSTACK_SCENES = [
  ['bedroom-storklinta-wide', 'assets/current-elevated.webp'],
  ['bath-bamboo', 'assets/design/stack-bath-bamboo.webp'],
  ['living-bistro-lounge', 'assets/previews/living-bistro-lounge.jpg'],
  ['bedroom-storklinta4-brimnes', 'assets/design/bedroom-after.webp'],
  ['bath-current', 'assets/design/stack-bath-current.webp'],
  ['living-open-host', 'assets/previews/living-open-host.jpg'],
  ['bedroom-ivar-slim', 'assets/design/bedroom.webp'],
  ['living-reading-corner', 'assets/previews/living-reading-corner.jpg'],
  ['bedroom-twin-dark-oak', 'assets/current-bed.webp'],
  ['living-open-center', 'assets/design/stack-living-open.jpg'],
];

async function esbuildAssetsFromBuildScript() {
  const source = await readFile(buildScriptUrl, 'utf8');
  const outputs = new Set();
  const entryMatches = source.matchAll(/entryPoints:\s*\{([\s\S]*?)\}/g);
  const blocks = [...entryMatches];
  assert.equal(blocks.length, 2, 'Expected JS and CSS entryPoints blocks in scripts/build.mjs');

  const parseKeys = (block) => {
    const keys = [];
    for (const match of block.matchAll(/(?:'([^']+)'|([a-zA-Z0-9_-]+))\s*:/g)) {
      keys.push(match[1] ?? match[2]);
    }
    return keys;
  };

  for (const key of parseKeys(blocks[0][1])) outputs.add(`assets/${key}.js`);
  for (const key of parseKeys(blocks[1][1])) outputs.add(`assets/${key}.css`);
  return outputs;
}

function extractLocalRefs(html) {
  const refs = [];
  for (const match of html.matchAll(/\b(?:href|src|data-src|poster)=["']([^"']+)["']/gi)) {
    const raw = match[1].replace(/&amp;/g, '&').trim();
    if (!raw || raw.startsWith('#') || /^(?:https?:|data:|mailto:|tel:)/i.test(raw)) continue;
    refs.push(raw);
  }
  return refs;
}

test('all public HTML pages are published, responsive, mutually navigable, and resolve all local assets', async () => {
  const esbuildAssets = await esbuildAssetsFromBuildScript();

  for (const page of PUBLIC_PAGES) {
    const html = await readFile(new URL(page, siteDir), 'utf8');
    assert.match(html, /data-published="true"/, `${page} must set data-published="true"`);
    assert.match(html, /<meta\s+name="viewport"\s+content="width=device-width/i, `${page} must include a responsive viewport meta tag`);

    for (const ref of extractLocalRefs(html)) {
      const cleanPath = ref.split('#')[0].split('?')[0];
      if (!cleanPath) continue;
      if (esbuildAssets.has(cleanPath)) continue;
      await assert.doesNotReject(
        access(new URL(cleanPath, siteDir)),
        `${page} references missing local asset or page: ${ref} (${cleanPath})`
      );
    }
  }

  const indexHtml = await readFile(new URL('index.html', siteDir), 'utf8');
  assert.match(indexHtml, /id="room-tabs"/, 'index.html must preserve the production planner room tabs');
  assert.match(indexHtml, /src="assets\/viewer\.js"/, 'index.html must preserve viewer.js');
  assert.match(indexHtml, /src="assets\/layouts\.js"/, 'index.html must preserve layouts.js');

  const labHtml = await readFile(new URL('design-lab.html', siteDir), 'utf8');
  for (const target of ['design-study.html', 'roomstack.html', 'index.html', 'walkthrough.html']) {
    assert.ok(labHtml.includes(`href="${target}"`), `design-lab.html should link to ${target}`);
  }

  const roomstackHtml = await readFile(new URL('roomstack.html', siteDir), 'utf8');
  const featured = roomstackHtml.match(/<nav class="hero-rooms"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.deepEqual([...featured.matchAll(/data-room="([^"]+)"/g)].map((match) => match[1]), ['bedroom', 'bath', 'living']);
});

test('all Roomstack scenes resolve layouts, posters, 3D models, playable routes, and cost/assembly estimates', async () => {
  const records = Object.entries(rooms).flatMap(([room, data]) =>
    data.layouts.map((layout) => ({ room, ...data, layout }))
  );

  for (const data of Object.values(rooms)) {
    for (const poster of data.posters) {
      const info = await stat(new URL(`assets/design/${poster}.webp`, siteDir));
      assert.ok(info.size > 1000, `Expected non-empty poster assets/design/${poster}.webp`);
    }
  }

  const prevDocument = globalThis.document;
  const noopCtx = new Proxy({}, {
    get: (_target, prop) => (prop === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}),
  });
  globalThis.document = {
    createElement: () => ({ width: 0, height: 0, getContext: () => noopCtx }),
  };

  try {
    const rig = makePlayRig();
    const roomstackSource = await readFile(new URL('../src/roomstack.js', import.meta.url), 'utf8');

    for (const [key, image] of ROOMSTACK_SCENES) {
      assert.ok(
        roomstackSource.includes(`['${key}', '${image}']`),
        `src/roomstack.js scene order should include ['${key}', '${image}']`
      );

      const record = records.find(({ layout }) => layout?.key === key);
      assert.ok(record, `Expected ${key} to resolve in src/roomstack-layouts.js`);

      const posterInfo = await stat(new URL(image, siteDir));
      assert.ok(posterInfo.size > 1000, `Expected non-empty poster site/${image}`);

      const model = buildRoom(record.room, key);
      assert.ok(model?.root?.isObject3D, `${key} buildRoom should return a Three.js root`);
      assert.ok(model.furniture?.children?.length > 0, `${key} buildRoom should populate furniture`);
      assert.equal(model.walls?.length, 4, `${key} buildRoom should return 4 walls`);

      let meshCount = 0;
      model.root.traverse((obj) => { if (obj.isMesh) meshCount++; });
      assert.ok(meshCount > 0, `${key} 3D room must contain meshes`);
      const box = new THREE.Box3().setFromObject(model.root);
      assert.ok(!box.isEmpty(), `${key} 3D room bounding box must be non-empty`);

      for (const [pieceName] of record.pieces) {
        assert.ok(model.furniture.getObjectByName(pieceName), `${key} missing piece "${pieceName}"`);
      }

      const started = rig.start(record.room, model);
      assert.equal(started, true, `${key} makePlayRig().start should find a valid playable route`);
      assert.equal(rig.world.visible, true, `${key} play rig should become visible on start`);
      assert.equal(typeof rig.walk(1, 0, 0.016, 100, true), 'boolean');
      rig.stop();

      const estimate = estimateLayout(record.layout);
      assert.ok(Number.isInteger(estimate.cents) && estimate.cents >= 0, `${key} invalid estimate cents`);
      assert.ok(estimate.max >= estimate.min && estimate.min >= 0, `${key} invalid assembly minutes`);
      assert.equal(estimate.missingAssembly, false, `${key} missing assembly estimate`);

      const costText = purchaseTotal(estimate);
      assert.match(costText, /^\$[\d,]+(?:\.\d{2})?$/, `${key} unexpected purchaseTotal: ${costText}`);

      const rangeText = assemblyRange(estimate);
      assert.ok(rangeText && rangeText !== 'Not estimated', `${key} unexpected assemblyRange: ${rangeText}`);
    }

    for (const { room, layout } of records) {
      const model = buildRoom(room, layout.key);
      assert.ok(model?.root?.isObject3D, `${layout.key} buildRoom should return a Three.js root`);
      assert.equal(rig.start(room, model), true, `${layout.key} makePlayRig().start should find a valid playable route`);
      rig.stop();
      const estimate = estimateLayout(layout);
      assert.equal(estimate.missingAssembly, false, `${layout.key} missing assembly estimate`);
    }

    const b2 = buildRoom('bedroom2', 'bedroom-2-current');
    assert.ok(b2?.root?.isObject3D, 'bedroom2 compatibility buildRoom should still return a Three.js root');
  } finally {
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
});
