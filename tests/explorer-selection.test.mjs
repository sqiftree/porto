import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/world.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } });
const world = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

test('the title offers the two approved explorers', () => {
  assert.deepEqual(world.EXPLORER_LOADOUTS.map(({ id, name }) => [id, name]), [
    ['rani', 'Rani Sekarwangi'], ['damar', 'Damar Wicaksono'],
  ]);
});

test('restores both outfits and upgrades retired palette IDs', () => {
  for (const [saved, expected] of [
    ['rani', 'rani'], ['damar', 'damar'], ['winter', 'rani'], ['crimson', 'rani'],
    ['obsidian', 'damar'], [null, 'rani'], ['unknown', 'rani'],
  ]) assert.equal(world.restoreExplorerId(saved), expected);
});
