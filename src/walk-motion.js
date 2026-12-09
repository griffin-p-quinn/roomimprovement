import { Box3, Quaternion, Vector3 } from 'three';

// Match only furnishings that keep their identity when the rest of a layout changes.
const movable = [
  'Bed', 'Desk', 'Desk & monitors', 'Desk chair', 'Gaming PC tower', 'Existing oak dresser',
  'Existing 8-cube shelf', 'Existing fabric drawer tower', 'Laundry hamper', 'TV & support',
  'Coffee table', 'Counter tray', 'Area rug', 'Desk monitor',
];

function furnishing(root, name) {
  return root.getObjectByName(name) || (name === 'Bed' ? root.getObjectByName('Bedroom 1 bed') : undefined);
}

export function movableFurniture(root) {
  return movable.map((name) => furnishing(root, name)).filter(Boolean);
}

export function matchFurniture(before, after) {
  const moves = [];
  for (const name of movable) {
    const oldItem = furnishing(before, name);
    const item = furnishing(after, name);
    if (!oldItem || !item) continue;

    const box = new Box3().setFromObject(item);
    const oldBox = new Box3().setFromObject(oldItem);
    if (box.isEmpty() || oldBox.isEmpty()) continue;

    const center = box.getCenter(new Vector3());
    const oldCenter = oldBox.getCenter(new Vector3());
    const startRotation = item.parent.getWorldQuaternion(new Quaternion()).invert()
      .multiply(oldItem.getWorldQuaternion(new Quaternion()));
    const endRotation = item.quaternion.clone();
    const startCenter = item.parent.worldToLocal(oldCenter);
    const endCenter = item.parent.worldToLocal(center.clone());
    if (startCenter.distanceToSquared(endCenter) < .000025 && startRotation.angleTo(endRotation) < .01) continue;

    moves.push({
      item,
      startCenter, endCenter, startRotation, endRotation,
      pivotOffset: item.worldToLocal(center).multiply(item.scale),
      endPosition: item.position.clone(),
    });
  }

  const center = new Vector3();
  return (progress) => {
    for (const { item, startCenter, endCenter, startRotation, endRotation, pivotOffset, endPosition } of moves) {
      item.quaternion.slerpQuaternions(startRotation, endRotation, progress);
      if (progress === 1) item.position.copy(endPosition);
      else {
        center.copy(pivotOffset).applyQuaternion(item.quaternion);
        item.position.lerpVectors(startCenter, endCenter, progress).sub(center);
      }
    }
  };
}
