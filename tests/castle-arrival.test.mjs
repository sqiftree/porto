import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(path, "utf8");
test("arrival covers the async import and waits for the castle frame", () => {
  const home = read("src/app/page.tsx");
  const scene = read("src/game/CastleGameRoot.tsx");
  assert.ok(home.includes("showArrival && ("));
  assert.ok(home.includes("leaving={ready}"));
  assert.ok(home.includes('visibility: ready ? "visible" : "hidden"'));
  assert.ok(/<Canvas[\s\S]*<FirstFrame[\s\S]*<\/Canvas>/.test(scene));
  assert.ok(scene.includes("cancelAnimationFrame"));
});
test("arrival offers a direct reading route and respects reduced motion", () => {
  assert.ok(read("src/components/CastleArrival.tsx").includes('href="?mode=classic"'));
  assert.ok(read("src/components/CastleArrival.module.css").includes("prefers-reduced-motion"));
});
