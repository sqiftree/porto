import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

function walkFiles(dirPath, extensions) {
  const collected = [];
  if (!fs.existsSync(dirPath)) return collected;

  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collected.push(...walkFiles(fullPath, extensions));
    } else if (entry.isFile() && extensions.includes(path.extname(entry.name))) {
      collected.push(fullPath);
    }
  }
  return collected.sort();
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

function readSource(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8");
}

const PLAY_AND_DOC_FILES = [
  ...walkFiles(path.join(ROOT_DIR, "src"), [".ts", ".tsx"]),
  ...walkFiles(path.join(ROOT_DIR, "docs"), [".md"]),
];

test("kamera pengamat jauh hilang dari logika, kontrol UI, dan dokumentasi kontrol aktif", () => {
  assert.ok(PLAY_AND_DOC_FILES.length >= 20, "Cakupan pemindaian kamera terlalu kecil");

  const forbidden = [
    { label: "mode tactical", pattern: /\btactical\b/i },
    { label: "label CASTLE CAM", pattern: /castle\s*cam/i },
    { label: "label ORBIT", pattern: /\borbit\b/i },
    { label: "kamera overhead", pattern: /\boverhead\b/i },
  ];

  const violations = [];
  for (const filePath of PLAY_AND_DOC_FILES) {
    const raw = fs.readFileSync(filePath, "utf8");
    for (const { label, pattern } of forbidden) {
      if (pattern.test(raw)) {
        violations.push(`${path.relative(ROOT_DIR, filePath)}: ${label}`);
      }
    }
  }

  assert.deepEqual(violations, [], `Sisa referensi kamera jauh: ${violations.join(", ")}`);

  const controller = readSource("src/game/ExplorerController.tsx");
  assert.match(
    controller,
    /export type CameraMode = PlayCameraMode;/,
    "CameraMode harus memakai union PlayCameraMode"
  );
  assert.equal(
    /cameraMode\s*===\s*"tactical"/.test(controller),
    false,
    "ExplorerController tidak boleh lagi bercabang ke mode tactical"
  );

  const rig = readSource("src/game/cameraRig.ts");
  assert.match(rig, /export type PlayCameraMode = "ots" \| "fps";/, "Mode play wajib hanya ots dan fps");

  const hud = readSource("src/game/CastleHUD.tsx");
  assert.match(
    hud,
    /cameraFullLabel = cameraMode === "ots" \? "OTS \[V\]" : "FPS \[V\]";/,
    "Label tombol kamera hanya boleh menyebut OTS dan FPS"
  );

  const root = readSource("src/game/CastleGameRoot.tsx");
  const cycles = root.match(/setCameraMode\(\(m\) => \(m === "ots" \? "fps" : "ots"\)\)/g) || [];
  assert.equal(cycles.length, 2, "Kedua handler siklus kamera harus hanya menukar OTS dan FPS");

  const docs = readSource("docs/UI_UX_PLAN.md");
  assert.match(docs, /dua perspektif \(`OTS VIEW`, `FIRST PERSON`\)/, "Dokumen kontrol harus menyebut dua perspektif");
});

test("kamera OTS selalu di bawah batas tinggi, dekat pemain, dan tidak menukik ke atas kastil", async () => {
  const rig = await importTsModule("src/game/cameraRig.ts");
  const { PLAY_CAMERA, computeOtsCamera, downwardTilt, clampPlayCameraHeight } = rig;

  assert.ok(PLAY_CAMERA.maxHeight <= 3.0, "Batas tinggi kamera play harus rendah (maksimum 3 m)");
  assert.ok(PLAY_CAMERA.otsDistance <= 3.5, "Kamera OTS tidak boleh memakai jarak bidikan jauh");

  assert.equal(clampPlayCameraHeight(99), PLAY_CAMERA.maxHeight);
  assert.equal(clampPlayCameraHeight(-5), PLAY_CAMERA.minHeight);

  const maxHorizontal = PLAY_CAMERA.otsDistance + Math.abs(PLAY_CAMERA.otsShoulder) + 1e-6;
  const positions = [
    { x: 0, y: 0, z: 10 },
    { x: 3.4, y: 0, z: 18.5 },
    { x: -10.2, y: 0, z: 5.5 },
    { x: 12.8, y: 0, z: -14.9 },
    { x: 0, y: 1.2, z: 0 },
  ];

  for (const position of positions) {
    for (let yawIndex = 0; yawIndex < 24; yawIndex += 1) {
      const yaw = (yawIndex / 24) * Math.PI * 2;
      for (let pitchIndex = 0; pitchIndex <= 24; pitchIndex += 1) {
        const pitch = -1.4 + (pitchIndex / 24) * 2.8;
        const shot = computeOtsCamera(position, yaw, pitch);

        assert.ok(
          Number.isFinite(shot.position.x) &&
            Number.isFinite(shot.position.y) &&
            Number.isFinite(shot.position.z),
          "Posisi OTS harus selalu berhingga"
        );
        assert.ok(
          shot.position.y >= PLAY_CAMERA.minHeight && shot.position.y <= PLAY_CAMERA.maxHeight,
          `Tinggi kamera OTS ${shot.position.y} keluar dari batas ${PLAY_CAMERA.minHeight}..${PLAY_CAMERA.maxHeight}`
        );

        const horizontal = Math.hypot(
          shot.position.x - position.x,
          shot.position.z - position.z
        );
        assert.ok(
          horizontal <= maxHorizontal,
          `Kamera OTS terlalu jauh (${horizontal}) pada pitch ${pitch}`
        );

        const tilt = downwardTilt(shot);
        assert.ok(
          tilt <= 0.3,
          `Kamera OTS menukik terlalu tajam (${tilt} rad) pada pitch ${pitch}`
        );
      }
    }
  }
});

test("sapuan kamera OTS berhenti sebelum dinding dan tetap di dalam batas jalan", async () => {
  const collision = await importTsModule("src/game/castleCollision.ts");
  const {
    CAMERA_SWEEP_RADIUS,
    CAMERA_MIN_STANDOFF,
    WALK_BOUNDS,
    isInsideAnyWall,
    pushAgainstCastleWalls,
    sweepCameraAgainstWalls,
  } = collision;

  // Dinding melintang z = 0 selebar halaman, kamera ditarik menembusnya.
  const walls = [[0, 0, 24, 0.6]];
  const [sweptX, sweptZ] = sweepCameraAgainstWalls(0, 3, 0, -3, walls);

  assert.ok(sweptZ > 0.3, `Kamera menembus dinding, berhenti di z=${sweptZ}`);
  assert.equal(
    isInsideAnyWall(sweptX, sweptZ, CAMERA_SWEEP_RADIUS, walls),
    false,
    "Titik kamera hasil sapuan tidak boleh berada di dalam dinding"
  );

  const [openX, openZ] = sweepCameraAgainstWalls(0, 3, 0, 3.2, []);
  assert.ok(Math.abs(openZ - 3.2) < 0.05, "Tanpa dinding, kamera tetap mendekati target semula");
  assert.ok(Math.abs(openX) < 1e-6, "Sapuan tanpa dinding tidak boleh menggeser sumbu X");

  // Saat punggung pemain menempel tembok, titik pertama ke arah kamera bisa
  // langsung terblokir. Kamera tetap harus menjaga jarak dari tubuh pemain.
  const closeWall = [[0, 0.34, 4, 0.2]];
  const [closeX, closeZ] = sweepCameraAgainstWalls(0, 0, 0, 3.2, closeWall);
  assert.ok(
    Math.hypot(closeX, closeZ) >= CAMERA_MIN_STANDOFF - 1e-6,
    `Kamera menempel ke tubuh pemain pada jarak ${Math.hypot(closeX, closeZ)}`
  );
  assert.equal(
    isInsideAnyWall(closeX, closeZ, CAMERA_SWEEP_RADIUS, closeWall),
    false,
    "Fallback kamera tidak boleh masuk ke dinding dekat pemain"
  );

  const [clampedX, clampedZ] = pushAgainstCastleWalls(0, 999, [], []);
  assert.ok(clampedZ <= WALK_BOUNDS.maxZ, "Pemain tidak boleh melewati batas selatan");
  assert.ok(clampedX >= WALK_BOUNDS.minX && clampedX <= WALK_BOUNDS.maxX);

  const pushed = pushAgainstCastleWalls(0, 0.2, walls, []);
  assert.ok(pushed[1] > 0.3 + 0.2, "Pemain di dalam dinding harus didorong keluar");
});

test("sinematik judul dan pendekatan tidak pernah memotret kastil dari atas", async () => {
  const rig = await importTsModule("src/game/cameraRig.ts");
  const { CINEMATIC_CAMERA, computeCinematicCamera, computeTitleCamera, downwardTilt } = rig;

  assert.ok(CINEMATIC_CAMERA.maxHeight <= 4.5, "Bingkai sinematik tidak boleh naik ke udara");

  const samples = [];
  for (let t = 0; t <= 60; t += 0.25) {
    samples.push({ label: `title t=${t}`, shot: computeTitleCamera(t) });
  }
  for (let progress = 0; progress <= 1.0001; progress += 0.005) {
    samples.push({
      label: `cinematic p=${progress.toFixed(3)}`,
      shot: computeCinematicCamera(progress),
    });
  }

  for (const { label, shot } of samples) {
    assert.ok(
      shot.position.y >= CINEMATIC_CAMERA.minHeight &&
        shot.position.y <= CINEMATIC_CAMERA.maxHeight + 1e-6,
      `${label}: tinggi kamera ${shot.position.y} keluar dari batas sinematik`
    );
    const tilt = downwardTilt(shot);
    assert.ok(
      tilt <= CINEMATIC_CAMERA.maxDownwardTilt,
      `${label}: kamera menukik ${tilt} rad melewati batas ${CINEMATIC_CAMERA.maxDownwardTilt}`
    );
  }

  const cinematicSource = readSource("src/game/CastleCinematic.tsx");
  assert.match(cinematicSource, /from "\.\/cameraRig"/, "CastleCinematic wajib memakai rig kamera bersama");
  assert.match(cinematicSource, /computeCinematicCamera\(progress\)/, "Bingkai sinematik wajib dari rig");
  assert.match(cinematicSource, /computeTitleCamera\(t\)/, "Bingkai judul wajib dari rig");
});
