import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';

for (const id of ['rani', 'damar']) test(`${id}: full-height model, animated boots and hand-held lamp`, async () => {
  const { buildExplorer } = await import('../src/game/explorers/rig.mjs');
  const rig = buildExplorer(id, '#ffbb11');
  const size = new Box3().setFromObject(rig.model).getSize(new Vector3());
  assert.ok(size.y > 1.72 && size.y < 1.85);
  const start = rig.lamp.getWorldPosition(new Vector3());
  rig.pose(0.3, 0.02);
  assert.ok(start.distanceTo(rig.lamp.getWorldPosition(new Vector3())) > 0.01);
  assert.equal(rig.legs[0].rotation.x, -rig.legs[1].rotation.x);
  assert.notEqual(rig.legs[0].rotation.x, 0);
  rig.setLit(false);
  assert.equal(rig.lamp.material.emissiveIntensity, 0);
  rig.setLit(true);
  assert.ok(rig.lamp.material.emissiveIntensity > 0);
  rig.dispose();
});
