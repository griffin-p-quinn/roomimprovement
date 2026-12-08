import * as THREE from 'three';

const SURFACE_SCALES = {
  floor: .62,
  wall: .85,
  wood: 1.35,
  fabric: 3.1,
  rug: 1.15,
  ceramic: 1.8,
  stone: 1.4,
};

const BUMP_SCALES = {
  floor: .012,
  wall: .004,
  wood: .007,
  fabric: .008,
  rug: .011,
  ceramic: .012,
  stone: .005,
};

function painter(width, height, paint, repeat = true) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const map = new THREE.CanvasTexture(canvas);
  if (repeat) map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.userData.sharedSurface = true;
  return map;
}

export function apartmentSurfaces(onLoad) {
  const canLoad = typeof Image !== 'undefined' && typeof document !== 'undefined';
  const loader = canLoad ? new THREE.TextureLoader() : null;
  const loadMap = (file, { repeat = true, bump = 0 } = {}) => {
    if (!loader) return null;
    const url = new URL(`assets/textures/${file}`, document.baseURI).href;
    const map = loader.load(url, () => onLoad?.());
    map.wrapS = map.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    map.userData.photoBump = bump;
    map.userData.sharedSurface = true;
    return map;
  };

  const floorMap = loadMap('oak-floor.jpg', { bump: .014 });
  const wallMap = loadMap('plaster-wall.jpg', { bump: .004 });
  const woodMap = loadMap('wood-grain.jpg', { bump: .008 });
  const fabricMap = loadMap('woven-fabric.jpg', { bump: .009 });
  const rugMap = loadMap('woven-rug.jpg', { bump: .012 });
  const ceramicMap = loadMap('ceramic-tile.jpg', { bump: .014 });
  const stoneMap = loadMap('stone-counter.jpg', { bump: .005 });
  const print = loadMap('wall-art.jpg', { repeat: false, bump: 0 });

  const shadow = painter(64, 64, (ctx, w, h) => {
    const radial = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    radial.addColorStop(0, '#19140fd9');
    radial.addColorStop(.47, '#19140f86');
    radial.addColorStop(1, '#19140f00');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);
  }, false);

  return {
    floor: new THREE.MeshStandardMaterial({ color: '#eadcc7', map: floorMap, bumpMap: floorMap, bumpScale: BUMP_SCALES.floor, roughness: .58 }),
    oak: new THREE.MeshStandardMaterial({ color: '#d4ae86', map: woodMap, bumpMap: woodMap, bumpScale: BUMP_SCALES.wood, roughness: .58 }),
    maps: {
      floor: floorMap,
      wall: wallMap,
      wood: woodMap,
      fabric: fabricMap,
      rug: rugMap,
      ceramic: ceramicMap,
      stone: stoneMap,
    },
    bumpScales: BUMP_SCALES,
    fabric: fabricMap,
    ceramic: ceramicMap,
    print,
    shadow: new THREE.MeshBasicMaterial({ map: shadow, transparent: true, opacity: .66, depthWrite: false }),
  };
}

const _pos = new THREE.Vector3();
const _norm = new THREE.Vector3();
const _normMatrix = new THREE.Matrix3();

export function projectSurface(geometry, kind = 'wood', matrix = null) {
  const positions = geometry.attributes.position;
  if (!positions) return;
  if (!geometry.attributes.normal) geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  let uv = geometry.attributes.uv;
  if (!uv) {
    uv = new THREE.BufferAttribute(new Float32Array(positions.count * 2), 2);
    geometry.setAttribute('uv', uv);
  }
  const scale = SURFACE_SCALES[kind] ?? SURFACE_SCALES.wood;
  if (matrix) _normMatrix.getNormalMatrix(matrix);
  for (let i = 0; i < positions.count; i++) {
    _pos.fromBufferAttribute(positions, i);
    _norm.fromBufferAttribute(normals, i);
    if (matrix) {
      _pos.applyMatrix4(matrix);
      _norm.applyMatrix3(_normMatrix).normalize();
    }
    if (kind === 'floor' || Math.abs(_norm.y) > .6) {
      uv.setXY(i, _pos.x * scale, _pos.z * scale);
    } else if (Math.abs(_norm.z) > Math.abs(_norm.x)) {
      uv.setXY(i, _pos.x * scale, _pos.y * scale);
    } else {
      uv.setXY(i, _pos.z * scale, _pos.y * scale);
    }
  }
  uv.needsUpdate = true;
}

export function classifyMaterialSurface(object, material, size, floorY = 0, room = '') {
  if (!material?.isMeshStandardMaterial) return null;
  if (material.map?.userData?.sharedSurface) return null;
  if (material.transparent || material.emissiveIntensity > .30 || material.metalness > .25) return null;
  if (material.roughness < .35 && material.color.getHex() < 0x444444) return null;

  const explicit = object.userData.surface;
  if (explicit === 'floor') return room === 'bath' ? 'ceramic' : 'floor';
  if (explicit === 'woodwork') return 'wood';
  if (explicit === 'textile') return 'fabric';
  if (explicit === 'rug' || explicit === 'ceramic' || explicit === 'stone' || explicit === 'wall') return explicit;
  if (material.map) return null;

  const finish = object.userData.finish || '';
  if (/hardwood board/i.test(finish)) return 'floor';
  if (/plaster/i.test(finish)) return 'wall';
  if (/oak|wood|grain|walnut|bamboo|beech/i.test(finish)) return 'wood';
  if (/linen|duvet|sheet|fabric|weave|chair/i.test(finish)) return 'fabric';

  for (let p = object; p; p = p.parent) {
    if (p.userData?.surface === 'rug' || /rug/i.test(p.name)) return 'rug';
    if (p.userData?.surface === 'stone') return 'stone';
    if (p.userData?.surface === 'ceramic') return 'ceramic';
    if (/vanity/i.test(p.name) && material.roughness <= .50) return 'stone';
    if (/shower/i.test(p.name) && material.roughness <= .58 && material.color.r > .65) return 'ceramic';
  }

  if (size) {
    const minHorizontal = Math.min(size.x, size.z);
    if (size.y <= .085 && size.x > .08 && size.z > .08 && (object.geometry.boundingBox?.max.y ?? floorY) <= floorY + .02) {
      return room === 'bath' ? 'ceramic' : 'floor';
    }
    if (size.y > 1.8 && minHorizontal < .24 && material.roughness >= .78) return 'wall';
    if (size.y < 1.8 && material.roughness >= .88) return 'fabric';
  }

  const { r, g, b } = material.color;
  if (material.roughness >= .52 && material.roughness <= .85 && r > g * 1.05 && g >= b * 1.05 && r > .25) {
    return 'wood';
  }
  if (material.roughness >= .88 && r > .6 && g > .6 && b > .55) return 'wall';
  return null;
}

export function applyTexturedMaterial(baseMaterial, kind, surfaces, cache) {
  const map = surfaces.maps?.[kind];
  if (!map || baseMaterial.map?.userData?.sharedSurface) return baseMaterial;
  const cacheKey = `${baseMaterial.uuid}:${kind}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);
  const cloned = baseMaterial.clone();
  cloned.map = map;
  cloned.bumpMap = map;
  cloned.bumpScale = surfaces.bumpScales?.[kind] ?? .006;
  if (kind === 'rug') {
    cloned.color.set('#f4efe6');
  } else {
    cloned.color.setRGB(
      Math.min(1, cloned.color.r * 1.06),
      Math.min(1, cloned.color.g * 1.06),
      Math.min(1, cloned.color.b * 1.06),
    );
  }
  cloned.needsUpdate = true;
  cache.set(cacheKey, cloned);
  return cloned;
}

export function floorContact(material, x, y, z, width, depth) {
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  shadow.position.set(x, y, z);
  shadow.rotation.x = -Math.PI / 2;
  shadow.renderOrder = 2;
  return shadow;
}
