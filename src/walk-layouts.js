import * as THREE from 'three';
import { reviseOptions } from './apartment.js';
import { annexScene } from './annex.js';
import { bathProducts, livingFurnishings, livingObjects } from './furniture.js';
import { bedroomLayoutModel } from './room-model.js';

let catalog;
export function walkLayouts() {
  if (!catalog) {
    catalog = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL('assets/layouts.js', document.baseURI).href;
      script.onload = () => {
        script.remove();
        if (window.roomData?.options) resolve(reviseOptions(window.roomData.options));
        else reject(new Error('Room layouts are unavailable.'));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('Could not load the room layouts.'));
      };
      document.head.append(script);
    });
    catalog.catch(() => { catalog = undefined; });
  }
  return catalog;
}

function disposeTree(object) {
  object?.traverse((item) => {
    item.geometry?.dispose();
    if (Array.isArray(item.material)) item.material.forEach((m) => m?.dispose());
    else item.material?.dispose();
  });
}

export async function layoutFurniture({ room, key, ...option }) {
  if (room === 'bedroom') return (await bedroomLayoutModel({ room, key, ...option })).root;
  if (room === 'living') return new THREE.Group().add(...livingFurnishings(key), ...livingObjects(key));
  if (room === 'bath') {
    const items = bathProducts(key);
    const group = new THREE.Group();
    if (items.length) group.add(...items);
    return group;
  }
  const parts = annexScene(room, key);
  disposeTree(parts.shell);
  if (room === 'bedroom2') return parts.furniture;
  const tray = parts.furniture.getObjectByName('Counter tray');
  disposeTree(parts.fridge);
  return new THREE.Group().add(tray);
}
