import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const rawAssets = await readdir('site/assets');
if (rawAssets.some((name) => /scan|bath-thumb|living-thumb/i.test(name))) {
  throw new Error('The public site accepts reconstructed furniture and render assets only.');
}

await rm('dist', { recursive: true, force: true });
await cp('site', 'dist', { recursive: true });
const [code] = await Promise.all([
  build({
    entryPoints: {
      prices: 'src/prices.js', shower: 'src/shower.js',
      reveal: 'src/reveal.js', viewer: 'src/viewer.js', walkthrough: 'src/walkthrough.js', 'design-study': 'src/design-study.js', 'design-lab': 'src/design-lab.js', roomstack: 'src/roomstack.js',
      'walk-bvh-worker': 'node_modules/three-mesh-bvh/src/workers/generateMeshBVH.worker.js',
    }, bundle: true, minify: true,
    splitting: true, format: 'esm', chunkNames: 'chunks/[name]-[hash]', outdir: 'dist/assets', metafile: true,
  }),
  build({
    entryPoints: {
      prices: 'src/prices.css', shower: 'src/shower.css',
      reveal: 'src/reveal.css', theme: 'src/study-theme.css', viewer: 'src/study.css', walkthrough: 'src/walkthrough.css', 'design-study': 'src/design-study.css', 'design-lab': 'src/design-lab.css', roomstack: 'src/roomstack.css',
    }, bundle: true, minify: true,
    loader: { '.woff2': 'dataurl' }, outdir: 'dist/assets',
  }),
]);

for (const [page, assets] of [
  ['prices.html', ['prices.js', 'prices.css', 'theme.css']],
  ['shower.html', ['shower.js', 'shower.css', 'theme.css']],
  ['index.html', ['viewer.js', 'viewer.css', 'theme.css', 'layouts.js']],
  ['walkthrough.html', ['walkthrough.js', 'walkthrough.css', 'theme.css']],
  ['design-study.html', ['design-study.js', 'design-study.css', 'theme.css']],
  ['design-lab.html', ['design-lab.js', 'design-lab.css', 'theme.css']],
  ['reveal.html', ['reveal.js', 'reveal.css', 'theme.css']],
  ['roomstack.html', ['roomstack.js', 'roomstack.css', 'theme.css']],
]) {
  let html = await readFile(`site/${page}`, 'utf8');
  if (!html.includes('data-published="true"')) throw new Error(`${page} must use public settings.`);
  for (const filename of assets) {
    const path = `assets/${filename}`;
    const revision = createHash('sha256').update(await readFile(`dist/${path}`)).digest('hex').slice(0, 10);
    html = html.replace(`"${path}"`, `"${path}?v=${revision}"`);
  }
  await writeFile(`dist/${page}`, html);
}

// Keep the game startup small even as the planner accumulates more room assets.
const outputs = code.metafile.outputs;
const pending = ['dist/assets/walkthrough.js', 'dist/assets/walkthrough.css', 'dist/assets/theme.css', 'dist/walkthrough.html'];
const visited = new Set();
let compressedBytes = 0;
while (pending.length) {
  const file = pending.pop();
  if (visited.has(file)) continue;
  visited.add(file);
  compressedBytes += gzipSync(await readFile(file)).length;
  pending.push(...(outputs[file]?.imports ?? []).filter((item) => !item.external && item.kind === 'import-statement')
    .map((item) => item.path));
}
if (compressedBytes > 320 * 1024) {
  throw new Error(`Walkthrough startup exceeds 320 KiB compressed (${Math.round(compressedBytes / 1024)} KiB).`);
}
console.log(`Walkthrough startup: ${Math.round(compressedBytes / 1024)} KiB gzip across ${visited.size} files.`);
