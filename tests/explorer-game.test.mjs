import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Guard the scene wiring: a working preview alone does not replace the playable mesh.
test('castle controller mounts the selected explorer rather than a separate avatar', () => {
  const source = readFileSync(new URL('../src/game/ExplorerController.tsx', import.meta.url), 'utf8');
  assert.ok(/buildExplorer\(loadout\.id, loadout\.lanternColor\)/.test(source), 'build the selected preview rig');
  assert.ok(/\.add\(rig\.model\)/.test(source), 'mount the rig on the player transform');
  assert.ok(!source.includes('<mesh '), 'no duplicate placeholder body');
});
