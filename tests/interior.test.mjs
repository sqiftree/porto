import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

function load(file) {
  const source = readFileSync(new URL(`../src/${file}.ts`, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", outputText)(exports);
  return exports;
}

const { CHAMBERS, CASTLE_WALLS, CASTLE_OBSTACLES, findWaypointPath } = load("data/world");
const { pushAgainstCastleWalls, PLAYER_RADIUS } = load("game/castleCollision");
const walk = (x, z) => pushAgainstCastleWalls(x, z, CASTLE_WALLS, CASTLE_OBSTACLES);

test("pemain berhenti di depan rak, meja, perapian dan alas pameran", () => {
  for (const [x, z] of [
    [-13.2, -4], [-13.2, -12], [13.2, -4], [13.2, -12], [4.2, -15],
    ...CHAMBERS.map(({ position: [x, , z] }) => [x, z]),
  ]) {
    const [px, pz] = walk(x, z);
    assert.ok(Math.hypot(px - x, pz - z) >= PLAYER_RADIUS, `tembus di ${x}, ${z}`);
  }
});

test("rute dari pintu ke semua titik interaksi bebas furnitur", () => {
  for (const chamber of CHAMBERS) {
    const route = findWaypointPath(0, 1.8, chamber.id);
    assert.deepEqual(route.at(-1), chamber.waypoint);
    let [x, z] = [0, 1.8];
    for (const [tx, tz] of route) {
      const steps = Math.ceil(Math.hypot(tx - x, tz - z) / 0.05);
      for (let i = 1; i <= steps; i++) {
        const px = x + ((tx - x) * i) / steps;
        const pz = z + ((tz - z) * i) / steps;
        assert.deepEqual(walk(px, pz), [px, pz], `${chamber.id} terhalang di ${px}, ${pz}`);
      }
      [x, z] = [tx, tz];
    }
    assert.ok(Math.hypot(x - chamber.position[0], z - chamber.position[2]) < 2.6);
  }
});
