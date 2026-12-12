import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as THREE from "three";

function loadTextures() {
  const source = readFileSync(new URL("../src/game/textures.ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  const document = { createElement: () => {
    const curves = [];
    const ctx = new Proxy({
      bezierCurveTo: (...points) => curves.push(points),
    }, { get: (target, prop) => target[prop] ?? (() => {}) });
    return { curves, getContext: () => ctx };
  } };
  new Function("require", "exports", "document", outputText)(() => THREE, exports, document);
  return exports;
}

test("hall runner caches matching color and relief tiles without mixing color spaces", () => {
  const exports = loadTextures();
  const carpet = exports.getCrimsonCarpetTextures();
  assert.equal(carpet, exports.getCrimsonCarpetTextures());
  assert.notEqual(carpet.map.image, carpet.bumpMap.image);
  assert.equal(carpet.map.colorSpace, THREE.SRGBColorSpace);
  assert.equal(carpet.bumpMap.colorSpace, THREE.NoColorSpace);
  assert.deepEqual(carpet.map.repeat.toArray(), carpet.bumpMap.repeat.toArray());
  for (const texture of [carpet.map, carpet.bumpMap]) {
    assert.equal(texture.image.width, 512);
    assert.equal(texture.image.height, 512);
    assert.equal(texture.wrapT, THREE.RepeatWrapping);
  }
});

test("oak grain bends around knots in both color and relief without a tile seam", () => {
  const { getDarkWoodTextures } = loadTextures();
  // Each pair of curves should join the next tile on a horizontal tangent.
  const wood = getDarkWoodTextures();
  const curves = wood.map.image.curves;
  assert.ok(curves.length > 0, "expected curved wood grain");
  assert.deepEqual(curves, wood.bumpMap.image.curves);
  assert.ok(curves.some(([, y1, , y2]) => y1 !== y2));
  for (let i = 0; i < curves.length; i += 2) {
    const [, startY] = curves[i];
    const [, , , endY, endX, y] = curves[i + 1];
    assert.equal(endX, wood.map.image.width);
    assert.equal(endY, y);
    assert.equal(startY, y);
  }
  assert.equal(wood, getDarkWoodTextures());
});

test("limestone shafts have a dedicated wrap with one flute per face and aligned relief", () => {
  const { getColumnTextures, getStoneWallTextures } = loadTextures();
  const shaft = getColumnTextures();
  assert.equal(shaft, getColumnTextures());
  assert.notEqual(shaft.map, getStoneWallTextures().map);
  assert.deepEqual(shaft.map.repeat.toArray(), [12, 1]);
  assert.deepEqual(shaft.bumpMap.repeat.toArray(), [12, 1]);
  assert.equal(shaft.map.colorSpace, THREE.SRGBColorSpace);
  assert.equal(shaft.bumpMap.colorSpace, THREE.NoColorSpace);
});
