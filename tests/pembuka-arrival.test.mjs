import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

function read(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8");
}

async function importTsModule(relPath) {
  const absPath = path.join(ROOT_DIR, relPath);
  const source = fs.readFileSync(absPath, "utf8");
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      strict: true,
    },
  });
  const encoded = Buffer.from(transpiled.outputText, "utf8").toString("base64");
  return import(`data:text/javascript;base64,${encoded}`);
}

const lib = await importTsModule("src/lib/pembuka.ts");

test("partikel deterministik, tersebar, dan tidak pernah keluar panggung", () => {
  const first = lib.buildPembukaParticles(28, 7);
  const second = lib.buildPembukaParticles(28, 7);
  assert.equal(first.length, 28);
  assert.deepEqual(first, second);
  assert.notDeepEqual(first, lib.buildPembukaParticles(28, 8));

  const ids = new Set();
  for (const particle of first) {
    assert.equal(Number.isFinite(particle.x), true);
    assert.equal(Number.isFinite(particle.y), true);
    assert.ok(particle.x >= 0 && particle.x <= 100, `x di luar panggung: ${particle.x}`);
    assert.ok(particle.y >= 0 && particle.y <= 100, `y di luar panggung: ${particle.y}`);
    assert.ok(particle.size > 0 && particle.size <= 3.5);
    assert.ok(particle.delay >= 0 && particle.delay <= 3);
    assert.ok(particle.duration >= 4 && particle.duration <= 12);
    assert.ok(Math.abs(particle.drift) <= 30);
    assert.ok(particle.opacity > 0 && particle.opacity <= 0.85);
    ids.add(particle.id);
  }
  assert.equal(ids.size, 28);
});

test("durasi minimum tidak menggantikan frame siap", () => {
  const arrival = read("src/components/CastleArrival.tsx");
  const home = read("src/app/page.tsx");

  assert.ok(arrival.includes("arrivalDelay("));
  assert.ok(arrival.includes("clearTimeout(timer)"));
  assert.ok(home.includes("arrivalOpen(frameReady, activated, compact)"));
  assert.ok(!arrival.includes("setInterval"));
  assert.ok(home.includes("showArrival && ("));
  assert.ok(home.includes("onReady={reveal}"));
  assert.ok(home.includes("setShowArrival(false)"));
  assert.ok(home.includes("visibility: ready ? \"visible\" : \"hidden\""));
});

test("satu layar pembuka saja, tanpa splash tambahan dan tanpa intro ganda", () => {
  const home = read("src/app/page.tsx");

  assert.ok(!home.includes("PembukaSqiftree"));
  assert.ok(home.includes("arrivalSeen"));
  assert.ok(home.includes("useState(() => arrivalSeen)"));
  assert.ok(home.includes("compact={compact}"));
  assert.ok(!fs.existsSync(path.join(ROOT_DIR, "src/components/PembukaSqiftree.tsx")));
  assert.ok(!fs.existsSync(path.join(ROOT_DIR, "src/components/PembukaSqiftree.module.css")));
});

test("mode baca tetap bisa dicapai dari layar pembuka", () => {
  const arrival = read("src/components/CastleArrival.tsx");

  assert.ok(arrival.includes('href="?mode=classic"'));
  assert.ok(arrival.includes("onClassic"));
  assert.ok(arrival.includes("Langsung ke mode baca"));
});

test("layar pembuka memakai lambang pohon, partikel, dan gerak yang tenang", () => {
  const arrival = read("src/components/CastleArrival.tsx");
  const css = read("src/components/CastleArrival.module.css");

  assert.ok(arrival.includes('viewBox="0 0 240 264"'));
  assert.ok(arrival.includes("buildPembukaParticles"));
  assert.ok(arrival.includes("compact"));
  assert.ok(arrival.includes('role="status"'));
  assert.ok(css.includes("@media (prefers-reduced-motion: reduce)"));
  assert.ok(css.includes("animation: none"));
  assert.ok(css.includes("#c5a059") || css.includes("#C5A059"));
  assert.ok(css.includes("#080a0e") || css.includes("#0a0c11"));
});
test("frame cepat tidak melewati segel, frame lambat tidak bisa dipaksa", () => {
  assert.equal(typeof lib.arrivalOpen, "function");
  assert.equal(lib.arrivalOpen(true, false, false), false);
  assert.equal(lib.arrivalOpen(false, true, false), false);
  assert.equal(lib.arrivalOpen(true, true, false), true);
  assert.equal(lib.arrivalOpen(false, false, true), false);
  assert.equal(lib.arrivalOpen(true, false, true), true);
});

test("segel menunggu animasi pembuka dan bisa dipicu dengan keyboard", () => {
  const arrival = read("src/components/CastleArrival.tsx");
  assert.ok(arrival.includes("getAnimations("));
  assert.ok(arrival.includes('aria-label="Nyalakan segel"'));
  assert.ok(arrival.includes('event.key === "Enter"'));
  assert.ok(read("src/app/page.tsx").includes("arrivalOpen(frameReady, activated, compact)"));
});

test("ketukan awal menyisakan waktu gambar, ketukan akhir tidak mengulang intro", () => {
  assert.equal(lib.arrivalDelay(0, false), 3200);
  assert.equal(lib.arrivalDelay(850, false), 2350);
  assert.equal(lib.arrivalDelay(4050, false), 0);
  assert.equal(lib.arrivalDelay(0, true), 0);
});

