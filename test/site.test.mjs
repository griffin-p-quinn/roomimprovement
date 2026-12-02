import { strict as assert } from 'node:assert';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { reviseOptions, products } from '../src/apartment.js';
import { roundTableSeating } from '../src/furniture.js';
import { Vector3 } from 'three';

const assets = new URL('../site/assets/', import.meta.url);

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
  assert.equal(layouts.filter(({ room }) => room === 'bedroom').length, 12);
  for (const p of layouts) {
    if (p.room === 'bedroom') {
      const script = await readFile(new URL(`${p.base || p.key}.data.js`, assets), 'ascii');
      const payload = JSON.parse(gunzipSync(Buffer.from(script.match(/="([\w+/=]+)"/)[1], 'base64')).toString());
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
