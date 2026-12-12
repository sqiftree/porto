import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

const audioSource = fs.readFileSync(new URL("../src/game/audio.ts", import.meta.url), "utf8");
const puzzleSource = fs.readFileSync(new URL("../src/game/LabyrinthMiniGame.tsx", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(audioSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const methods = ["playPuzzleStart", "playPuzzleRune", "playPuzzleFail"];

function loadAudio(window) {
  const exports = {};
  new Function("window", "exports", outputText)(window, exports);
  return exports.CastleAudio;
}

function fakeContext() {
  const voices = [];
  const param = () => ({ setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ connect(target) { this.target = target; }, disconnect() {}, start(time) { this.started = time; }, stop(time) { this.stopped = time; } });
  class Context {
    currentTime = 1;
    sampleRate = 10;
    destination = {};
    createGain() { return { ...node(), gain: param() }; }
    createBuffer() { return { getChannelData: () => new Float32Array(30) }; }
    createBufferSource() { return node(); }
    createBiquadFilter() { return { ...node(), frequency: param(), Q: param() }; }
    createOscillator() {
      const osc = { ...node(), frequency: param() };
      voices.push(osc);
      return osc;
    }
  }
  return { Context, voices };
}

test("puzzle cues connect to the master and schedule finite notes", () => {
  const { Context, voices } = fakeContext();
  const audio = loadAudio({ AudioContext: Context });
  audio.setEnabled(true);
  const master = voices[0].target.target.target;
  voices.length = 0;
  for (const method of methods) audio[method]();
  assert.deepEqual(voices.map(voice => voice.type), ["sine", "sine", "sine", "triangle", "sawtooth"]);
  assert(voices[0].started < voices[1].started && voices[1].started < voices[2].started);
  for (const voice of voices) {
    assert.equal(voice.target.target, master);
    assert(voice.stopped > voice.started && voice.stopped < 1.6);
  }
  audio.setEnabled(false);
  const count = voices.length;
  for (const method of methods) audio[method]();
  assert.equal(voices.length, count);
});

test("puzzle cues do not interrupt gameplay when oscillator creation fails", (t) => {
  const { Context } = fakeContext();
  const audio = loadAudio({ AudioContext: Context });
  audio.setEnabled(true);
  t.after(() => audio.setEnabled(false));
  Context.prototype.createOscillator = () => { throw new Error("Audio unavailable"); };
  for (const method of [...methods, "playQuestComplete"]) assert.doesNotThrow(() => audio[method]());
});

test("puzzle cues no-op without Web Audio", () => {
  const audio = loadAudio({});
  audio.setEnabled(true);
  for (const method of methods) assert.doesNotThrow(() => audio[method]());
});

test("labyrinth wires distinct cues and retains the victory chime", () => {
  assert.match(puzzleSource, /resetBoard = \(\) => \{[^]*?CastleAudio.playPuzzleStart\(\);\s*\};/);
  assert.match(puzzleSource, /open && !openedRef\.current\) \{\s*resetBoard\(\)/);
  assert.match(puzzleSource, /setRunesCount\(count\);\s*CastleAudio\.playPuzzleRune\(\)/);
  assert.match(puzzleSource, /statusRef\.current = "fell";\s*setStatus\("fell"\);\s*CastleAudio\.playPuzzleFail\(\)/);
  assert.match(puzzleSource, /setStatus\("won"\);\s*CastleAudio\.playQuestComplete\(\)/);
});
