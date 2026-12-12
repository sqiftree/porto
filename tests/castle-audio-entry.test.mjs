import test, { mock } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const AUDIO_PATH = path.join(ROOT_DIR, "src/game/audio.ts");

async function importAudioEngine() {
  const source = fs.readFileSync(AUDIO_PATH, "utf8");
  const transpiled = ts.transpileModule(source, {
    fileName: AUDIO_PATH,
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

class FakeParam {
  constructor(value = 0) {
    this.value = value;
    this.events = [];
  }
  setValueAtTime(value, time) {
    this.value = value;
    this.events.push(["set", value, time]);
  }
  linearRampToValueAtTime(value, time) {
    this.value = value;
    this.events.push(["linear", value, time]);
  }
  exponentialRampToValueAtTime(value, time) {
    this.value = value;
    this.events.push(["exp", value, time]);
  }
  cancelScheduledValues(time) {
    this.events.push(["cancel", time]);
  }
}

class FakeNode {
  constructor(ctx) {
    this.ctx = ctx;
    this.connections = [];
    this.disconnected = 0;
  }
  connect(node) {
    this.connections.push(node);
    return node;
  }
  disconnect() {
    this.disconnected++;
    this.connections = [];
  }
}

class FakeGain extends FakeNode {
  constructor(ctx) {
    super(ctx);
    this.gain = new FakeParam(1);
  }
}

class FakeOscillator extends FakeNode {
  constructor(ctx) {
    super(ctx);
    this.type = "sine";
    this.frequency = new FakeParam(440);
    this.onended = null;
    this.started = null;
    this.stopped = null;
  }
  start(time) {
    this.started = time;
  }
  stop(time) {
    this.stopped = time;
  }
}

class FakeBufferSource extends FakeNode {
  constructor(ctx) {
    super(ctx);
    this.buffer = null;
    this.loop = false;
    this.onended = null;
    this.started = null;
    this.stopped = null;
  }
  start(time) {
    this.started = time;
  }
  stop(time) {
    this.stopped = time;
  }
}

class FakeBuffer {
  constructor(length) {
    this.length = length;
    this.channels = [new Float32Array(length)];
  }
  getChannelData(index) {
    return this.channels[index];
  }
}

class FakeBiquadFilter extends FakeNode {
  constructor(ctx) {
    super(ctx);
    this.type = "lowpass";
    this.frequency = new FakeParam(350);
    this.Q = new FakeParam(1);
  }
}

class FakeAudioContext {
  constructor({ state = "running" } = {}) {
    this.state = state;
    this.sampleRate = 8000;
    this.currentTime = 0;
    this.destination = new FakeNode(this);
    this.gains = [];
    this.oscillators = [];
    this.sources = [];
    this.pendingResume = null;
    this.resumeCalls = 0;
  }
  resume() {
    this.resumeCalls++;
    return new Promise((resolve, reject) => {
      this.pendingResume = { resolve, reject };
    });
  }
  createGain() {
    const node = new FakeGain(this);
    this.gains.push(node);
    return node;
  }
  createOscillator() {
    const node = new FakeOscillator(this);
    this.oscillators.push(node);
    return node;
  }
  createBufferSource() {
    const node = new FakeBufferSource(this);
    this.sources.push(node);
    return node;
  }
  createBuffer(channels, length) {
    return new FakeBuffer(length);
  }
  createBiquadFilter() {
    return new FakeBiquadFilter(this);
  }
}

function installWindow(ContextImpl) {
  globalThis.window = {
    AudioContext: ContextImpl,
    setTimeout: (...args) => globalThis.setTimeout(...args),
    clearTimeout: (...args) => globalThis.clearTimeout(...args),
  };
}

function latestMaster(ctx) {
  return ctx.gains.find((g) => g.connections.includes(ctx.destination)) ?? null;
}

function gainOf(osc) {
  // osc -> lowpass -> gain
  return osc.connections[0].connections[0];
}

function lastRamp(param) {
  const ramps = param.events.filter((e) => e[0] === "linear" || e[0] === "exp");
  return ramps.at(-1) ?? null;
}

test.beforeEach(() => {
  mock.timers.enable({ apis: ["setInterval", "setTimeout"] });
});

test.afterEach(() => {
  mock.timers.reset();
  delete globalThis.window;
});

test("gerbang masuk: unlock memainkan tema pelataran kastel, bukan aula", async () => {
  const { CastleAudioEngine } = await importAudioEngine();
  let ctx = null;
  installWindow(
    class extends FakeAudioContext {
      constructor() {
        super();
        ctx = this;
      }
    }
  );

  const engine = new CastleAudioEngine();
  engine.unlock();

  assert.equal(engine.isEnabled(), true, "gestur masuk harus mengaktifkan audio");
  const drones = ctx.oscillators.slice(0, 3).map((o) => o.frequency.value);
  assert.deepEqual(
    drones,
    [146.83, 174.61, 220.0],
    "tema pertama saat masuk harus CASTLE COURTYARD, bukan GRAND MAIN HALL"
  );
  assert.equal(engine.currentAreaLabel(), "Pelataran Kastil");
});

test("unlock mengulang resume tanpa menggandakan voice", async () => {
  const { CastleAudioEngine } = await importAudioEngine();
  let ctx = null;
  installWindow(
    class extends FakeAudioContext {
      constructor() {
        super({ state: "suspended" });
        ctx = this;
      }
    }
  );

  const engine = new CastleAudioEngine();
  engine.unlock();
  assert.equal(ctx.resumeCalls, 1, "unlock pertama meminta resume");
  assert.equal(ctx.oscillators.length, 3, "tiga drone tema pelataran");

  engine.unlock();
  assert.equal(ctx.resumeCalls, 2, "gestur berikutnya mencoba resume lagi");
  assert.equal(ctx.oscillators.length, 3, "tidak boleh menggandakan drone");
});

test("preferensi mute tersimpan dan dibaca ulang", async () => {
  const { readAudioMuted, writeAudioMuted, AUDIO_MUTED_STORAGE_KEY } =
    await importAudioEngine();
  const store = new Map();
  const fakeStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };

  assert.equal(AUDIO_MUTED_STORAGE_KEY, "castle-audio-muted");
  assert.equal(readAudioMuted(fakeStorage), false, "default tidak mute");
  writeAudioMuted(true, fakeStorage);
  assert.equal(store.get(AUDIO_MUTED_STORAGE_KEY), "1");
  assert.equal(readAudioMuted(fakeStorage), true);
  writeAudioMuted(false, fakeStorage);
  assert.equal(readAudioMuted(fakeStorage), false);
  assert.equal(readAudioMuted(null), false, "storage rusak atau tidak ada tetap aman");
});

test("volume master dan drone dinaikkan agar terdengar", async () => {
  const { CastleAudioEngine } = await importAudioEngine();
  let ctx = null;
  installWindow(
    class extends FakeAudioContext {
      constructor() {
        super();
        ctx = this;
      }
    }
  );

  const engine = new CastleAudioEngine();
  engine.unlock();

  const master = latestMaster(ctx);
  assert.ok(master.gain.value >= 0.5, `master ${master.gain.value} terlalu pelan`);
  for (const osc of ctx.oscillators.slice(0, 3)) {
    const ramp = lastRamp(gainOf(osc).gain);
    assert.ok(ramp, "drone harus punya ramp gain");
    assert.ok(ramp[1] >= 0.04, `gain drone ${ramp[1]} terlalu pelan`);
  }
});

test("setiap area punya motif arp khas yang berbeda", async () => {
  const { AREA_THEMES } = await importAudioEngine();
  const keys = Object.keys(AREA_THEMES);
  assert.equal(keys.length, 8, "delapan area kastil");

  const motifs = [];
  for (const key of keys) {
    const theme = AREA_THEMES[key];
    assert.ok(theme.arp, `area ${key} harus punya motif arp sendiri`);
    assert.ok(theme.arp.freqs.length >= 1);
    assert.ok(theme.arp.gain > 0 && theme.arp.gain < 0.2, `arp ${key} tetap lembut`);
    motifs.push(theme.arp.freqs.join("|"));
  }
  assert.equal(new Set(motifs).size, keys.length, "motif arp tiap area harus unik");
});

test("transisi area memakai crossfade halus minimal 1,5 detik", async () => {
  const { CastleAudioEngine } = await importAudioEngine();
  let ctx = null;
  installWindow(
    class extends FakeAudioContext {
      constructor() {
        super();
        ctx = this;
      }
    }
  );

  const engine = new CastleAudioEngine();
  engine.setArea("ARTISAN ATELIER");
  engine.unlock();
  const oldDrones = ctx.oscillators.slice(0, 3);

  ctx.currentTime = 5;
  engine.setArea("GRAND LIBRARY");

  for (const oldOsc of oldDrones) {
    const ramp = lastRamp(gainOf(oldOsc).gain);
    assert.ok(ramp, "voice lama harus di-ramp turun");
    assert.ok(ramp[2] >= 5 + 1.5, `fade keluar ${ramp[2] - 5}s terlalu mendadak`);
    assert.equal(ramp[1], 0.0001, "voice lama memudar sampai senyap");
    assert.ok(oldOsc.stopped >= 5 + 1.5, "voice lama berhenti setelah fade selesai");
  }

  const newDrones = ctx.oscillators
    .filter((o) => o.stopped === null && o.started === 5)
    .slice(0, 3);
  assert.equal(newDrones.length, 3, "tema baru membangun tiga drone");
  for (const newOsc of newDrones) {
    const ramp = lastRamp(gainOf(newOsc).gain);
    assert.ok(ramp && ramp[2] >= 5 + 1.5, "fade masuk minimal 1,5 detik");
  }
});

test("CastleGameRoot memakai unlock pada gestur masuk dan menyimpan mute", () => {
  const src = readSource("src/game/CastleGameRoot.tsx");
  assert.match(src, /CastleAudio\.unlock\(\)/g, "gestur masuk wajib memanggil unlock");
  assert.ok(
    (src.match(/CastleAudio\.unlock\(\)/g) ?? []).length >= 2,
    "skip sinematik dan tombol masuk sama-sama unlock"
  );
  assert.match(src, /readAudioMuted/, "preferensi mute dibaca saat mount");
  assert.match(src, /writeAudioMuted/, "perubahan mute disimpan");
});
