import * as THREE from 'three';

const CACHE = new WeakMap();

const NORMAL_STRENGTH = {
  floor: 1.8,
  wall: .85,
  wood: 1.35,
  fabric: 1.9,
  rug: 2.3,
  ceramic: 2.2,
  stone: .95,
};

const ROUGHNESS_RANGE = {
  floor: [.30, .78],
  ceramic: [.16, .88],
  stone: [.24, .54],
  wood: [.40, .74],
  fabric: [.82, .98],
  rug: [.88, 1.00],
  wall: [.82, .96],
};

const KIND_MATCHERS = [
  ['oak-floor', 'floor'],
  ['plaster-wall', 'wall'],
  ['wood-grain', 'wood'],
  ['woven-fabric', 'fabric'],
  ['woven-rug', 'rug'],
  ['ceramic-tile', 'ceramic'],
  ['stone-counter', 'stone'],
];

export function surfaceKindForMap(map) {
  const src = map?.image?.currentSrc || map?.image?.src || '';
  for (const [token, kind] of KIND_MATCHERS) {
    if (src.includes(token)) return kind;
  }
  return null;
}

export function photoPbrMaps(texture, kind = 'wood') {
  if (!texture?.image?.width || typeof document === 'undefined') return null;
  if (CACHE.has(texture)) return CACHE.get(texture);

  const size = 256;
  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = sourceCanvas.height = size;
  const ctx = sourceCanvas.getContext('2d');
  ctx.drawImage(texture.image, 0, 0, size, size);
  const src = ctx.getImageData(0, 0, size, size).data;

  const height = new Float32Array(size * size);
  let minH = 1;
  let maxH = 0;
  for (let i = 0; i < size * size; i++) {
    const p = i * 4;
    const lum = (0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2]) / 255;
    height[i] = lum;
    if (lum < minH) minH = lum;
    if (lum > maxH) maxH = lum;
  }

  const normalCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  normalCanvas.width = normalCanvas.height = size;
  roughCanvas.width = roughCanvas.height = size;
  const nCtx = normalCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  const nImg = nCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const nData = nImg.data;
  const rData = rImg.data;

  const strength = NORMAL_STRENGTH[kind] ?? 1.2;
  const [minR, maxR] = ROUGHNESS_RANGE[kind] ?? [.50, .85];
  const span = Math.max(maxH - minH, .08);

  const sample = (x, y) => {
    const wx = (x + size) & (size - 1);
    const wy = (y + size) & (size - 1);
    return height[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const p = idx * 4;

      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const len = Math.hypot(dx, dy, 1);

      nData[p] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      nData[p + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      nData[p + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      nData[p + 3] = 255;

      const tNorm = Math.min(1, Math.max(0, (height[idx] - minH) / span));
      const rough = Math.round((maxR + (minR - maxR) * tNorm) * 255);
      rData[p] = rData[p + 1] = rData[p + 2] = rough;
      rData[p + 3] = 255;
    }
  }

  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const makeMap = (canvas) => {
    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.colorSpace = THREE.NoColorSpace;
    map.anisotropy = 8;
    map.userData.sharedSurface = true;
    return map;
  };

  const result = {
    normalMap: makeMap(normalCanvas),
    roughnessMap: makeMap(roughCanvas),
  };
  CACHE.set(texture, result);
  return result;
}
