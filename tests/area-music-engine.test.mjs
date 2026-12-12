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
  finish() {
    if (this.onended) this.onended();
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
  finish() {
    if (this.onended) this.onended();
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

class FakeAudioContext {
  constructor({ state = "running", failOn = null } = {}) {
    this.state = state;
    this.sampleRate = 8000;
    this.currentTime = 0;
    this.destination = new FakeNode(this);
    this.gains = [];
    this.oscillators = [];
    this.sources = [];
    this.failOn = failOn;
    this.pendingResume = null;
    this.resumeCalls = 0;
    this.closed = false;
  }
  resume() {
    this.resumeCalls++;
    return new Promise((resolve, reject) => {
      this.pendingResume = { resolve, reject };
    });
  }
  createGain() {
    if (this.failOn === "createGain") throw new Error("gain gagal");
    const node = new FakeGain(this);
    this.gains.push(node);
    return node;
  }
  createOscillator() {
    if (this.failOn === "createOscillator") throw new Error("osc gagal");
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
    return {
      type: "lowpass",
      frequency: new FakeParam(350),
      Q: new FakeParam(1),
      connect(node) {
        this.connections = [...(this.connections ?? []), node];
        return node;
      },
      disconnect() {},
    };
  }
}

function installWindow(ContextImpl) {
  const fakeWindow = {
    AudioContext: ContextImpl,
    setTimeout: (...args) => globalThis.setTimeout(...args),
    clearTimeout: (...args) => globalThis.clearTimeout(...args),
  };
  globalThis.window = fakeWindow;
  return fakeWindow;
}

function latestMaster(ctx) {
  return ctx.gains.find((g) => g.connections.includes(ctx.destination)) ?? null;
}

test.beforeEach(() => {
  mock.timers.enable({ apis: ["setInterval", "setTimeout"] });
});

test.afterEach(() => {
  mock.timers.reset();
  delete globalThis.window;
});

test("sakelar audio idempoten: toggle ganda tidak menggandakan voice atau master", async () => {
  const { CastleAudioEngine } = await importAudioEngine();
  let ctx = null;
  installWindow(class extends FakeAudioContext {
    constructor() {
      super();
      ctx = this;
    }
  });

  const engine = new CastleAudioEngine();
  engine.setEnabled(true);
  engine.setEnabled(true);

  assert.equal(ctx.oscillators.length, 4, "tiga drone dan satu nada pembuka pelataran");
  assert.equal(ctx.sources.length, 1, "angin hanya satu sumber");
  const firstMaster = latestMaster(ctx);
  assert.ok(firstMaster, "master gain harus terhubung ke destination");

  engine.setEnabled(false);
  engine.setEnabled(false);
  assert.equal(firstMaster.disconnected, 1, "master lama diputus tepat sekali");

  engine.setEnabled(true);
  const secondMaster = latestMaster(ctx);
  assert.ok(secondMaster, "master baru harus terhubung saat reenable");
  assert.notEqual(secondMaster, firstMaster, "reenable memperbarui master gain");
  assert.equal(engine.isEnabled(), true);
});

test("audio nonaktif membisukan suara yang masih mengantre", async () => {
  const { CastleAudioEngine } = await importAudioEngine();
  let ctx = null;
  installWindow(class extends FakeAudioContext {
    constructor() {
      super();
      ctx = this;
    }
  });

  const engine = new CastleAudioEngine();
  engine.setEnabled(true);
  const oldMaster = latestMaster(ctx);
  const before = ctx.oscillators.length;
  engine.playQuestComplete();
  assert.ok(ctx.oscillators.length > before, "SFX panjang membuat node baru");

  engine.setEnabled(false);
  assert.equal(oldMaster.disconnected, 1, "master lama dilepas agar antrean senyap");

  engine.playQuestComplete();
  assert.equal(
    ctx.oscillators.length,
    before + 4,
    "SFX tidak boleh membuat node saat audio nonaktif"
  );

  engine.setEnabled(true);
  const newMaster = latestMaster(ctx);
  assert.notEqual(newMaster, oldMaster, "master baru dipakai setelah reenable");
  engine.playLanternClick();
  const click = ctx.oscillators.at(-1);
  const clickGain = click.connections[0];
  assert.ok(
    clickGain.connections.some((n) => n === newMaster),
    "SFX baru menuju master baru"
  );
});

test("arp tidak dijadwalkan saat context suspended dan pulih setelah resume", async () => {
  const { CastleAudioEngine } = await importAudioEngine();
  let ctx = null;
  installWindow(class extends FakeAudioContext {
    constructor() {
      super({ state: "suspended" });
      ctx = this;
    }
  });

  const engine = new CastleAudioEngine();
  engine.setArea("CLOCKWORK OBSERVATORY");
  engine.setEnabled(true);

  const droneCount = ctx.oscillators.length;
  assert.equal(droneCount, 3, "drone tetap dibangun walau context suspended");
  mock.timers.tick(10_000);
  assert.equal(ctx.oscillators.length, droneCount, "tidak ada nada arp menumpuk saat suspended");

  ctx.state = "running";
  ctx.currentTime = 1;
  ctx.pendingResume.resolve();
  await Promise.resolve();
  await Promise.resolve();
  assert.ok(ctx.oscillators.length > droneCount, "arp mulai setelah resume");

  const afterResume = ctx.oscillators.length;
  mock.timers.tick(900);
  assert.equal(ctx.oscillators.length, afterResume + 1, "interval arp berjalan setelah resume");
});

test("arp pulih saat context menjadi running tanpa promise resume selesai", async () => {
  const { CastleAudioEngine } = await importAudioEngine();
  let ctx = null;
  installWindow(class extends FakeAudioContext {
    constructor() {
      super({ state: "suspended" });
      ctx = this;
    }
  });

  const engine = new CastleAudioEngine();
  engine.setArea("CLOCKWORK OBSERVATORY");
  engine.setEnabled(true);
  const droneCount = ctx.oscillators.length;

  mock.timers.tick(2_000);
  assert.equal(ctx.oscillators.length, droneCount, "timer suspended tidak menumpuk nada");

  ctx.state = "running";
  mock.timers.tick(900);
  assert.ok(
    ctx.oscillators.length > droneCount,
    "tick berikutnya memulihkan arp tanpa menunggu promise resume"
  );
});

test("perpindahan area membersihkan timer arp dan memutus voice lama", async () => {
  const { CastleAudioEngine } = await importAudioEngine();
  let ctx = null;
  installWindow(class extends FakeAudioContext {
    constructor() {
      super();
      ctx = this;
    }
  });

  const engine = new CastleAudioEngine();
  engine.setArea("ARTISAN ATELIER");
  engine.setEnabled(true);
  const arpCount = ctx.oscillators.length;
  mock.timers.tick(600);
  assert.equal(ctx.oscillators.length, arpCount + 1, "arp atelier berdetak");

  engine.setArea("GRAND LIBRARY");
  const afterSwitch = ctx.oscillators.length;
  engine.setArea("GRAND LIBRARY");
  assert.equal(ctx.oscillators.length, afterSwitch, "area sama tidak membangun voice baru");
  mock.timers.tick(1_399);
  assert.equal(ctx.oscillators.length, afterSwitch, "atelier berhenti sebelum ketukan perpustakaan");
  mock.timers.tick(1);
  assert.equal(
    ctx.oscillators.length,
    afterSwitch + 1,
    "timer arp area lama harus dibersihkan, bukan terus berbunyi"
  );

  const oldDrone = ctx.oscillators.find((o) => o.stopped !== null);
  assert.ok(oldDrone, "voice lama dijadwalkan berhenti");
  oldDrone.finish();
  assert.ok(oldDrone.disconnected > 0, "node lama diputus setelah selesai");

  engine.setEnabled(false);
  assert.ok(ctx.sources.every((s) => s.stopped !== null), "sumber angin ikut dihentikan");
});

test("kegagalan audio tidak melempar ke pemanggil", async () => {
  const { CastleAudioEngine } = await importAudioEngine();

  installWindow(class extends FakeAudioContext {
    constructor() {
      throw new Error("AudioContext diblokir");
    }
  });
  const blocked = new CastleAudioEngine();
  assert.doesNotThrow(() => blocked.setEnabled(true));
  assert.doesNotThrow(() => blocked.setArea("CARPATHIAN RIDGE"));
  assert.doesNotThrow(() => blocked.setEnabled(false));

  let broken = null;
  installWindow(class extends FakeAudioContext {
    constructor() {
      super();
      broken = this;
    }
    createGain() {
      throw new Error("gain rusak");
    }
  });
  const noMaster = new CastleAudioEngine();
  assert.doesNotThrow(() => noMaster.setEnabled(true));
  assert.equal(broken.gains.length, 0);

  installWindow(class extends FakeAudioContext {
    constructor() {
      super({ state: "suspended" });
    }
    resume() {
      return Promise.reject(new Error("resume ditolak"));
    }
  });
  const rejected = new CastleAudioEngine();
  assert.doesNotThrow(() => rejected.setEnabled(true));
  await Promise.resolve();
  await Promise.resolve();
});
