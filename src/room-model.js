import * as THREE from 'three';
import { RIGHT_WALL_BED } from './apartment.js';
import { applyBedroomLayout, makeBedroomDresser, makeCubeShelf, makeGamingPC, makeLaundryHamper, makeSecretlabTitanChair, makeStandingDesk, placePivot, tvPedestal, windowBedroom } from './furniture.js';

const pending = new Map();
const decoded = new Map();

function scriptPayload(key) {
  if (pending.has(key)) return pending.get(key);
  const embedded = document.getElementById(`asset-${key}`);
  if (embedded) return Promise.resolve(embedded.textContent);
  window.roomPayloads ||= Object.create(null);
  const promise = new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = new URL(`assets/${key}.data.js`, document.baseURI).href;
    tag.onload = () => {
      tag.remove();
      const encoded = window.roomPayloads?.[key];
      if (!encoded) return reject(new Error(`Missing ${key} data`));
      delete window.roomPayloads[key];
      resolve(encoded);
    };
    tag.onerror = () => { tag.remove(); reject(new Error(`Could not open ${key} data`)); };
    document.head.append(tag);
  });
  pending.set(key, promise);
  promise.catch(() => pending.delete(key));
  return promise;
}

export const array = (encoded, Type) => new Type(Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)).buffer);
const meters = (encoded) => Float32Array.from(array(encoded, Int16Array), (mm) => mm * 0.001);

export function payload(key) {
  if (!decoded.has(key)) {
    const promise = scriptPayload(key).then(async (encoded) => {
      const stream = new Blob([array(encoded, Uint8Array)]).stream();
      return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).json();
    });
    decoded.set(key, promise);
    promise.catch(() => decoded.delete(key));
  }
  return decoded.get(key);
}

export function geometry(pos, indices, normal) {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(meters(pos), 3));
  if (indices) geom.setIndex(new THREE.BufferAttribute(array(indices, Uint32Array), 1));
  if (normal) geom.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(array(normal, Int8Array), (x) => x / 127), 3));
  geom.computeBoundingSphere();
  return geom;
}

export function makeModel(parts, shellWalls) {
  const isShell = Boolean(shellWalls);
  const root = new THREE.Group();
  const groups = new Map();
  const materials = new Map();
  for (const [layer, name, material, rgb, roughness, pos, normal, indices] of parts) {
    const groupKey = isShell ? layer : name;
    if (!groups.has(groupKey)) {
      const group = new THREE.Group();
      group.name = groupKey;
      root.add(group);
      groups.set(groupKey, group);
      if (isShell) shellWalls.set(layer, group);
    }
    if (!materials.has(material)) {
      const color = new THREE.Color().setRGB(...rgb);
      const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02, side: THREE.DoubleSide });
      if (material === 'Daylit window') {
        mat.emissive.setRGB(0.19, 0.25, 0.29);
        mat.emissiveIntensity = 0.45;
      }
      materials.set(material, mat);
    }
    const mesh = new THREE.Mesh(geometry(pos, indices, normal), materials.get(material));
    mesh.name = name;
    mesh.userData.item = name;
    mesh.userData.finish = material;
    mesh.castShadow = !isShell;
    mesh.receiveShadow = true;
    groups.get(groupKey).add(mesh);
  }
  return root;
}


const world = (u, v, z) => [u * .0254, z * .0254, v * .0254];

export async function bedroomLayoutModel(option) {
  const { key } = option;
  const [model, baseline] = await Promise.all([payload(option.base || key), payload('current')]);
  const useOriginalTv = option.tvType === 'existing';
  const omitOak = key === 'remove-oak' || option.replacesOak;
  const omitFabric = Boolean(option.replacesFabric);
  const useCompactDesk = key === 'desk-in-back';
  const parts = model.parts.filter(([, name]) => name !== 'Desk chair' && name !== 'Laundry hamper' && name !== 'Existing 8-cube shelf' && name !== 'TV & support' && (useCompactDesk || name !== 'Desk & monitors') && (!omitOak || name !== 'Existing oak dresser') && (!omitFabric || name !== 'Existing fabric drawer tower'));
  parts.push(...baseline.parts.filter(([, name]) => useOriginalTv && name === 'TV & support'));
  const root = makeModel(parts);
  if (!useCompactDesk) root.add(makeStandingDesk());
  root.add(makeGamingPC(), makeCubeShelf(option), makeSecretlabTitanChair(), makeLaundryHamper(), ...makeBedroomDresser(option));
  if (option.tvType === 'floor') root.add(tvPedestal(option.tv));
  root.children.forEach(placePivot);
  let bed = model.bed;
  if (option.turn) {
    windowBedroom(root, option);
    bed = [world(64.75, 15, 42), world(66, 104, 46)];
  } else {
    applyBedroomLayout(root, option);
    if (key === 'bedroom-right-wall') {
      const [u, v, w, d] = RIGHT_WALL_BED;
      bed = [world(u + w / 2, v + d - 12, 43), world(option.tv[0], option.tv[1], 46)];
    }
  }
  return { root, bed };
}
