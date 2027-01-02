import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("entry names the 3D route and motion is optional", () => {
  const arrival = read("src/components/CastleArrival.tsx");
  assert.match(arrival, /Masuk kastel 3D/);
  assert.match(read("src/components/CastleArrival.module.css"), /prefers-reduced-motion: no-preference[\s\S]*sealLight/);
  assert.match(read("src/game/CastleHUD.tsx"), /key=\{currentWing\}/);
});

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

test("CV can be downloaded without entering the castle", () => {
  assert.ok(read("src/components/CastleArrival.tsx").includes('href="/Yashif-Victoriawan-CV.pdf" download'));
});
test("arrival depth is optional and does not track touch gestures", () => {
  const css = read("src/components/CastleArrival.module.css");
  assert.ok(css.includes("(prefers-reduced-motion: no-preference) and (pointer: fine)"));
  assert.ok(read("src/components/CastleArrival.tsx").includes('pointerType !== "mouse"'));
});
