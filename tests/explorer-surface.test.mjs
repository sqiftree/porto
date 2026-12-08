import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { loft } from '../src/game/explorers/geo.mjs';

const rings = [{ y: 0, rx: 0.2 }, { y: 1, rx: 0.2 }];
for (const order of [rings, [...rings].reverse()]) test(`solid loft starting at height ${order[0].y} blocks exterior rays`, () => {
  const shell = new Mesh(loft(order, 16), new MeshBasicMaterial());
  for (const [origin, dir, distance] of [
    [[0, 0.5, 1], [0, 0, -1], 0.8], [[0, 2, 0], [0, -1, 0], 1], [[0, -1, 0], [0, 1, 0], 1],
  ]) {
    const hit = new Raycaster(new Vector3(...origin), new Vector3(...dir)).intersectObject(shell)[0];
    assert.ok(hit && Math.abs(hit.distance - distance) < 1e-5, `missing exterior at ${origin}`);
  }
});
