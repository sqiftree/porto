import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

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

function readSource(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8");
}

test("musik per area: setiap hasil getWingName punya tema atmosfer", async () => {
  const world = await importTsModule("src/data/world.ts");
  const audio = await importTsModule("src/game/audio.ts");
  const { AREA_THEMES, DEFAULT_THEME_KEY } = audio;

  // Sampel posisi representatif tiap area + batas tepi peta
  const samples = [
    [0, 18.5], // CARPATHIAN RIDGE
    [0, 8], // CASTLE COURTYARD
    [-9, -12], // CLOCKWORK OBSERVATORY
    [-9, -3.8], // GRAND LIBRARY
    [9, -12], // ARTISAN ATELIER
    [9, -4.4], // HALL OF CHRONICLES
    [9.2, -2.2], // MERCHANT'S STUDY
    [0, -8], // GRAND MAIN HALL
    [-13.2, -15.2], // sudut barat daya
    [13.2, -15.2], // sudut timur daya
  ];
  const seen = new Set();
  for (const [x, z] of samples) {
    const wing = world.getWingName(x, z);
    assert.ok(
      AREA_THEMES[wing],
      `area "${wing}" (x=${x}, z=${z}) tidak punya tema di AREA_THEMES`
    );
    seen.add(wing);
  }
  assert.equal(seen.size, 8, "delapan area kastil harus tercakup");

  // Tema default harus valid dan dipakai sebagai fallback
  assert.ok(AREA_THEMES[DEFAULT_THEME_KEY], "tema default harus ada");
});

test("musik per area: struktur tema valid dan bervariasi antar area", async () => {
  const audio = await importTsModule("src/game/audio.ts");
  const { AREA_THEMES } = audio;
  const keys = Object.keys(AREA_THEMES);

  assert.ok(keys.length >= 8, `diharapkan >= 8 tema, dapat ${keys.length}`);
  for (const key of keys) {
    const t = AREA_THEMES[key];
    assert.ok(t.label, `tema ${key} harus punya label`);
    assert.ok(
      Number.isFinite(t.wind) && t.wind >= 0 && t.wind <= 1,
      `tema ${key}: wind harus 0..1`
    );
    assert.ok(t.drone.length >= 2, `tema ${key}: minimal dua nada drone`);
    assert.equal(
      t.drone.length,
      t.droneTypes.length,
      `tema ${key}: droneTypes harus sejajar dengan drone`
    );
    for (const f of t.drone) {
      assert.ok(f > 40 && f < 500, `tema ${key}: frekuensi drone ${f} di luar jangkauan wajar`);
    }
    assert.ok(
      Number.isFinite(t.filterFreq) && t.filterFreq > 100,
      `tema ${key}: filterFreq harus positif`
    );
    if (t.arp) {
      assert.ok(t.arp.freqs.length >= 1, `tema ${key}: arp harus punya nada`);
      assert.ok(t.arp.interval > 0.2, `tema ${key}: interval arp terlalu rapat`);
      assert.ok(t.arp.gain > 0 && t.arp.gain < 0.2, `tema ${key}: gain arp harus lembut`);
    }
  }

  // Setiap area harus punya identitas musik berbeda: chord drone unik
  const chords = keys.map((k) => AREA_THEMES[k].drone.join("|"));
  assert.equal(
    new Set(chords).size,
    chords.length,
    "chord drone tiap area harus unik (musik berbeda per area)"
  );
});

test("musik per area: ExplorerController memanggil setArea tiap frame HUD", () => {
  const src = readSource("src/game/ExplorerController.tsx");
  assert.match(src, /getWingName\(/, "wing tetap dideteksi lewat getWingName");
  assert.match(
    src,
    /CastleAudio\.setArea\(wing\)/,
    "perlu memanggil CastleAudio.setArea(wing)"
  );
});

test("musik per area: tema default dimainkan sebelum area pertama diketahui", async () => {
  const src = readSource("src/game/audio.ts");
  assert.match(src, /DEFAULT_THEME_KEY/, "harus ada tema default");
  assert.match(
    src,
    /this\.areaKey = key;/,
    "setArea harus mengingat area aktif agar crossfade hanya saat berubah"
  );
  assert.match(
    src,
    /crossfadeOutVoices/,
    "pergantian tema harus crossfade, bukan potong mendadak"
  );
});

test("musik per area: SFX lama tetap utuh", async () => {
  const src = readSource("src/game/audio.ts");
  for (const name of [
    "playFootstep",
    "playLanternClick",
    "playParchment",
    "playGateCreak",
    "playMedallionShatter",
    "playQuestComplete",
  ]) {
    assert.ok(
      src.includes(`public ${name}(`),
      `SFX ${name} harus tetap ada di engine audio`
    );
  }
});
