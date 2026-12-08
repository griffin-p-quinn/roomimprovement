export const walkRadius = .235;
export const shimmyRadius = .15;

export function rect(a, b) {
  return { minX: Math.min(a[0], b[0]), maxX: Math.max(a[0], b[0]), minZ: Math.min(a[2], b[2]), maxZ: Math.max(a[2], b[2]) };
}

const inside = (x, z, area) => x >= area.minX && x <= area.maxX && z >= area.minZ && z <= area.maxZ;
const offsets = Array.from({ length: 12 }, (_, i) => {
  const angle = i * Math.PI / 6;
  return [Math.cos(angle), Math.sin(angle)];
});

export function walkable(x, z, radius, floors, obstacles) {
  if (!floors.some((floor) => inside(x, z, floor))) return false;
  if (radius > 0 && offsets.some(([dx, dz]) => !floors.some((floor) => inside(x + dx * radius, z + dz * radius, floor)))) return false;
  return !obstacles.some((item) => {
    if (item.active && !item.active()) return false;
    if (radius === 0) return inside(x, z, item);
    const ox = Math.max(item.minX - x, 0, x - item.maxX);
    const oz = Math.max(item.minZ - z, 0, z - item.maxZ);
    return ox * ox + oz * oz < radius * radius;
  });
}

export function movePlayer(player, dx, dz, radius, floors, obstacles) {
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .044));
  const stepX = dx / count;
  const stepZ = dz / count;
  const slide = .018;
  for (let i = 0; i < count; i++) {
    if (walkable(player.x + stepX, player.z + stepZ, radius, floors, obstacles)) {
      player.x += stepX;
      player.z += stepZ;
    } else {
      let moved = false;
      if (Math.abs(stepX) > 1e-6 && walkable(player.x + stepX, player.z, radius, floors, obstacles)) {
        player.x += stepX;
        moved = true;
      }
      if (Math.abs(stepZ) > 1e-6 && walkable(player.x, player.z + stepZ, radius, floors, obstacles)) {
        player.z += stepZ;
        moved = true;
      }
      if (!moved) {
        if (Math.abs(stepX) > 1e-4) {
          const dir = stepZ >= 0 ? 1 : -1;
          for (const sign of [dir, -dir]) {
            if (walkable(player.x + stepX * .5, player.z + sign * slide, radius, floors, obstacles) &&
                walkable(player.x + stepX, player.z + sign * slide, radius, floors, obstacles)) {
              player.x += stepX;
              player.z += sign * slide;
              break;
            }
          }
        } else if (Math.abs(stepZ) > 1e-4) {
          const dir = stepX >= 0 ? 1 : -1;
          for (const sign of [dir, -dir]) {
            if (walkable(player.x + sign * slide, player.z + stepZ * .5, radius, floors, obstacles) &&
                walkable(player.x + sign * slide, player.z + stepZ, radius, floors, obstacles)) {
              player.x += sign * slide;
              player.z += stepZ;
              break;
            }
          }
        }
      }
    }
  }
}

export function nearestWalkable(position, roomFloors, floors, obstacles) {
  for (const radius of [walkRadius, shimmyRadius]) {
    if (walkable(position.x, position.z, radius, floors, obstacles)) return position;
    let best = null;
    let distance = Infinity;
    for (const area of roomFloors) {
      for (let x = area.minX + .025; x < area.maxX; x += .065) {
        for (let z = area.minZ + .025; z < area.maxZ; z += .065) {
          const separation = (x - position.x) ** 2 + (z - position.z) ** 2;
          if (separation >= distance || !walkable(x, z, radius, floors, obstacles)) continue;
          distance = separation;
          best = { x, z };
        }
      }
    }
    if (best) return best;
  }
  return null;
}
