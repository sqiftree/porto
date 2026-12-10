import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExplorer } from '../src/game/explorers/rig.mjs';

for (const id of ['rani', 'damar']) test(`${id}: playable explorer wears the approved portrait`, () => {
  const live = buildExplorer(id, '#ffbb44');
  try {
    const portraits = [];
    live.model.traverseVisible(node => { if (node.name === 'portrait-sculpt' && node.isMesh) portraits.push(node); });
    assert.equal(portraits.length, 1);
  } finally { live.dispose(); }
});
