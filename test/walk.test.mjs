import { strict as assert } from 'node:assert';
import test from 'node:test';
import { homeNavigation, walkStarts } from '../src/walk-home.js';
import { movePlayer, nearestWalkable, shimmyRadius, walkRadius, walkable } from '../src/walk-physics.js';

test('walkthrough starts are safe and every room is connected through the modeled door openings', () => {
  const { floors, obstacles } = homeNavigation();
  for (const { point: [x, , z], label } of Object.values(walkStarts)) {
    assert.ok(walkable(x, z, walkRadius, floors, obstacles), `${label} start overlaps furniture`);
  }
  const [kx, , kz] = walkStarts.kitchen.point;
  const yaw = walkStarts.kitchen.yaw;
  const exiting = { x: kx, z: kz };
  movePlayer(exiting, -Math.sin(yaw) * 1.10, Math.cos(yaw) * 1.10, walkRadius, floors, obstacles);
  assert.ok(floors.some(({ room, minX, maxX, minZ, maxZ }) => room === 'living'
    && exiting.x > minX && exiting.x < maxX && exiting.z > minZ && exiting.z < maxZ), 'Kitchen spawn should back out through the doorway');

  const [x, , z] = walkStarts.living.point;
  const neighbors = [[0, 1], [1, 0], [-1, 0], [0, -1]];
  const step = .055;
  const seen = new Set(['0,0']);
  const queue = [[0, 0]];
  for (let i = 0; i < queue.length; i++) {
    const [a, b] = queue[i];
    for (const [dx, dz] of neighbors) {
      const u = a + dx;
      const v = b + dz;
      const key = `${u},${v}`;
      if (seen.has(key) || !walkable(x + u * step, z + v * step, shimmyRadius, floors, obstacles)) continue;
      seen.add(key);
      queue.push([u, v]);
    }
  }
  for (const { point: [tx, , tz], label } of Object.values(walkStarts)) {
    assert.ok(queue.some(([a, b]) => Math.hypot(x + a * step - tx, z + b * step - tz) < .12), `No route to ${label}`);
  }
});

test('shimmy passes a narrow doorway that blocks walking, and movement cannot jump through a wall', () => {
  const floors = [
    { minX: 0, maxX: 1, minZ: 0, maxZ: 1 },
    { minX: 1, maxX: 1.6, minZ: .31, maxZ: .69 },
    { minX: 1.6, maxX: 3, minZ: 0, maxZ: 1 },
  ];
  const standing = { x: .55, z: .50 };
  movePlayer(standing, 1.3, 0, walkRadius, floors, []);
  assert.ok(standing.x < 1);
  const turned = { x: .55, z: .50 };
  movePlayer(turned, 1.3, 0, shimmyRadius, floors, []);
  assert.ok(turned.x > 1.6);
  movePlayer(turned, 1, 0, shimmyRadius, floors, [{ minX: 2, maxX: 2.011, minZ: 0, maxZ: 1 }]);
  assert.ok(turned.x < 2);
});

test('a layout swap keeps a valid viewpoint or moves it clear of new furniture', () => {
  const room = { minX: 0, maxX: 2, minZ: 0, maxZ: 2 };
  const nextRoom = { minX: 2, maxX: 3, minZ: 0, maxZ: 2 };
  const floors = [room, nextRoom];
  const newBed = { minX: .1, maxX: 1.6, minZ: .1, maxZ: 1.35 };
  const clear = { x: 1.1, z: 1.7 };
  assert.equal(nearestWalkable(clear, [room], floors, [newBed]), clear);
  const moved = nearestWalkable({ x: .9, z: 1.25 }, [room], floors, [newBed]);
  assert.ok(moved && moved.z > newBed.maxZ && moved.x < room.maxX);
  assert.ok(walkable(moved.x, moved.z, walkRadius, floors, [newBed]));
  assert.equal(nearestWalkable({ x: 1, z: 1 }, [room], floors, [room]), null);
});
