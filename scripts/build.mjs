import { build } from 'esbuild';
import { cp, readFile, readdir } from 'node:fs/promises';

const rawAssets = await readdir('site/assets');
if (rawAssets.some((name) => /scan|bath-thumb|living-thumb/i.test(name))) {
  throw new Error('The public site accepts reconstructed furniture and render assets only.');
}
const html = await readFile('site/index.html', 'utf8');
if (!html.includes('data-published="true"')) throw new Error('The website must use the public viewer settings.');

await cp('site', 'dist', { recursive: true });
await Promise.all([
  build({ entryPoints: ['src/viewer.js'], bundle: true, minify: true, outfile: 'dist/assets/viewer.js' }),
  build({ entryPoints: ['src/study.css'], bundle: true, minify: true, loader: { '.woff2': 'dataurl' }, outfile: 'dist/assets/viewer.css' }),
]);
