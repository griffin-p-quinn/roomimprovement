import * as THREE from 'three';
import { scanPlace } from './apartment.js';
import { bedroomTwo } from './bedroom-two.js';
import { living } from './common-measurements.js';
import { livingFurnishings, livingObjects, modeledLiving } from './furniture.js';

export function buildRoom(room, key) {
  if (room === 'bedroom2') {
    const { root, furniture, walls: { left, right, near, far } } = bedroomTwo(key);
    return { root, furniture, walls: [left, right, near, far],
      center: new THREE.Vector3(1.22, 0, 1.57), span: 3.5,
      eye: new THREE.Vector3(.68, 1.37, 2.90), look: new THREE.Vector3(1.28, .83, .67) };
  }
  const { root, westWall, eastWall, tvWall, northWall } = modeledLiving();
  const furniture = new THREE.Group();
  furniture.add(...livingFurnishings(key), ...livingObjects(key));
  root.add(furniture);
  const { floor: { west, east, south, north }, floorZ } = living;
  return { root, furniture, walls: [tvWall, northWall, eastWall, westWall], span: 6,
    center: new THREE.Vector3(...scanPlace((west + east) / 2, (south + north) / 2, floorZ)),
    eye: new THREE.Vector3(...scanPlace(-1.04, -2.75, floorZ + 1.37)),
    look: new THREE.Vector3(...scanPlace(.54, -1.68, floorZ + .89)) };
}
