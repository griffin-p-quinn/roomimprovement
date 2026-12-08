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

export async function layoutFurniture({ room, key, ...option }) {
  if (room === 'bedroom') return (await bedroomLayoutModel({ room, key, ...option })).root;
  if (room === 'living') return new THREE.Group().add(...livingFurnishings(key), ...livingObjects(key));
  if (room === 'bath') return new THREE.Group().add(...bathProducts(key));
  const parts = annexScene(room, key);
  parts.shell.traverse((item) => item.geometry?.dispose());
  if (room === 'bedroom2') return parts.furniture;
  const tray = parts.furniture.getObjectByName('Counter tray');
  parts.fridge.traverse((item) => item.geometry?.dispose());
  return new THREE.Group().add(tray);
}
