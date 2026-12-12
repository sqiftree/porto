"use client";

/**
 * Zero-dependency Web Audio Synthesizer for Castle Sqiftree.
 * Generates cold Carpathian winter wind, deep D-minor gothic ambient drone,
 * snow/stone footsteps, iron gate creaks, medallion shatters, and parchment chimes.
 */
class CastleAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private masterGain: GainNode | null = null;
  private windNode: AudioBufferSourceNode | null = null;
  private droneOscs: OscillatorNode[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.35;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      this.startAmbience();
    } else {
      this.stopAmbience();
    }
  }

  private startAmbience(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.stopAmbienceNodes();

    // 1. Cold winter wind (filtered white noise)
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const wind = ctx.createBufferSource();
    wind.buffer = buffer;
    wind.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 340;
    filter.Q.value = 1.8;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.055;

    wind.connect(filter);
    filter.connect(windGain);
    windGain.connect(this.masterGain);
    wind.start();
    this.windNode = wind;

    // 2. Dark D-minor gothic cathedral pad (D2, A2, F3)
    const freqs = [73.42, 110.0, 174.61];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.value = f;
      lp.type = "lowpass";
      lp.frequency.value = 420;
      gain.gain.value = idx === 0 ? 0.045 : 0.025;
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.masterGain!);
      osc.start();
      this.droneOscs.push(osc);
    });
  }

  private stopAmbienceNodes(): void {
    if (this.windNode) {
      try {
        this.windNode.stop();
        this.windNode.disconnect();
      } catch {
        // ignore
      }
      this.windNode = null;
    }
    this.droneOscs.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {
        // ignore
      }
    });
    this.droneOscs = [];
  }

  private stopAmbience(): void {
    this.stopAmbienceNodes();
  }

  public playFootstep(outdoors: boolean): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    if (outdoors) {
      // Muffled crisp snow crunch
      const len = Math.floor(ctx.sampleRate * 0.09);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1100;
      const g = ctx.createGain();
      g.gain.value = 0.09;
      src.connect(bp);
      bp.connect(g);
      g.connect(this.masterGain);
      src.start(now);
    } else {
      // Resonant stone boot step
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.08);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.095);
    }
  }

  public playLanternClick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playParchment(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [440, 554.37, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      g.gain.setValueAtTime(0.06, now + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.35);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.36);
    });
  }

  public playGateCreak(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(62, now);
    osc.frequency.linearRampToValueAtTime(94, now + 0.65);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 260;
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  public playMedallionShatter(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [1318.5, 1760, 2093, 2637].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now + i * 0.03);
      osc.frequency.exponentialRampToValueAtTime(f * 0.65, now + 0.35);
      g.gain.setValueAtTime(0.08, now + i * 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.03);
      osc.stop(now + 0.42);
    });
  }

  public playQuestComplete(): void {
    this.playPuzzleCue((ctx, master) => {
      const now = ctx.currentTime;
      [293.66, 349.23, 440, 587.33].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + i * 0.11);
        g.gain.setValueAtTime(0.1, now + i * 0.11);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.75);
        osc.connect(g);
        g.connect(master);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 0.78);
      });
    });
  }

  private playPuzzleCue(play: (ctx: AudioContext, master: GainNode) => void): void {
    if (!this.enabled) return;
    try {
      const ctx = this.ensureContext();
      const master = this.masterGain;
      if (ctx && master) play(ctx, master);
    } catch {
      // Audio is optional; never interrupt the puzzle loop.
    }
  }

  public playPuzzleStart(): void {
    this.playPuzzleCue((ctx, master) => {
      const now = ctx.currentTime;
      [220, 277.18, 329.63].forEach((frequency, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const at = now + index * 0.09;
        osc.type = "sine";
        osc.frequency.setValueAtTime(frequency, at);
        gain.gain.setValueAtTime(0.001, at);
        gain.gain.linearRampToValueAtTime(0.07, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.34);
        osc.connect(gain);
        gain.connect(master);
        osc.start(at);
        osc.stop(at + 0.36);
      });
    });
  }

  public playPuzzleRune(): void {
    this.playPuzzleCue((ctx, master) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  public playPuzzleFail(): void {
    this.playPuzzleCue((ctx, master) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.32);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.38);
    });
  }
}

export const CastleAudio = new CastleAudioEngine();
