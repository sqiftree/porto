"use client";

/**
 * Zero-dependency Web Audio Synthesizer for Castle Sqiftree.
 * Generates cold Carpathian winter wind, deep D-minor gothic ambient drone,
 * snow/stone footsteps, iron gate creaks, medallion shatters, and parchment chimes.
 *
 * Sejak pembaruan "musik per area", mesin memainkan tema atmosfer yang
 * berbeda untuk tiap sayap kastel. Tiap tema membawa timbre drone, tingkat
 * angin, kecerahan filter, dan (opsional) pola arpeggio khas, lalu di-crossfade
 * halus saat penjelajah berpindah area.
 */

export type OscillatorType = "sine" | "square" | "sawtooth" | "triangle";

export interface AreaTheme {
  /** Nama tampilan manusiawi untuk HUD / panel kendali. */
  label: string;
  /** Intensitas angin dingin, 0..1. */
  wind: number;
  /** Frekuensi drone chord (Hz). */
  drone: number[];
  /** Bentuk gelombang tiap nada drone (sejajar dengan `drone`). */
  droneTypes: OscillatorType[];
  /** Frekuensi cutoff low-pass global untuk timbre area. */
  filterFreq: number;
  /** Pola melodi lembut opsional yang berulang. */
  arp?: {
    freqs: number[];
    interval: number;
    type: OscillatorType;
    gain: number;
    decay: number;
  };
}

/**
 * Tema atmosfer tiap area, dipetakan berdasarkan hasil `getWingName(x, z)`.
 * Kunci harus persis sama dengan string yang dikembalikan `getWingName`.
 */
export const AREA_THEMES: Record<string, AreaTheme> = {
  "CARPATHIAN RIDGE": {
    label: "Puncak Carpathian",
    wind: 0.14,
    drone: [73.42, 110.0],
    droneTypes: ["triangle", "sine"],
    filterFreq: 340,
    arp: { freqs: [1318.5], interval: 2.6, type: "sine", gain: 0.035, decay: 1.8 },
  },
  "CASTLE COURTYARD": {
    label: "Pelataran Kastil",
    wind: 0.09,
    drone: [146.83, 174.61, 220.0],
    droneTypes: ["sine", "sine", "sine"],
    filterFreq: 520,
  },
  "GRAND MAIN HALL": {
    label: "Aula Utama",
    wind: 0.04,
    drone: [73.42, 110.0, 146.83],
    droneTypes: ["triangle", "sine", "sine"],
    filterFreq: 420,
  },
  "CLOCKWORK OBSERVATORY": {
    label: "Observatorium Jam",
    wind: 0.02,
    drone: [110.0, 164.81, 220.0],
    droneTypes: ["sine", "sine", "sine"],
    filterFreq: 1400,
    arp: { freqs: [880.0, 1108.73, 1318.51], interval: 0.9, type: "sine", gain: 0.04, decay: 0.7 },
  },
  "GRAND LIBRARY": {
    label: "Perpustakaan Agung",
    wind: 0.03,
    drone: [98.0, 146.83, 233.08],
    droneTypes: ["sine", "sine", "sine"],
    filterFreq: 360,
  },
  "ARTISAN ATELIER": {
    label: "Atelier Perajin",
    wind: 0.04,
    drone: [98.0, 116.54, 146.83],
    droneTypes: ["triangle", "sine", "sine"],
    filterFreq: 720,
    arp: { freqs: [392.0, 440.0, 587.33, 659.25], interval: 0.6, type: "triangle", gain: 0.05, decay: 0.5 },
  },
  "HALL OF CHRONICLES": {
    label: "Balai Tawarikh",
    wind: 0.05,
    drone: [73.42, 110.0, 174.61],
    droneTypes: ["triangle", "sine", "sine"],
    filterFreq: 320,
    arp: { freqs: [146.83, 174.61, 220.0], interval: 2.0, type: "triangle", gain: 0.05, decay: 1.6 },
  },
  "MERCHANT'S STUDY": {
    label: "Ruang Saudagar",
    wind: 0.03,
    drone: [116.54, 174.61, 293.66],
    droneTypes: ["sine", "sine", "sine"],
    filterFreq: 600,
  },
};

export const DEFAULT_THEME_KEY = "GRAND MAIN HALL";

function themeForKey(key: string): AreaTheme {
  return AREA_THEMES[key] ?? AREA_THEMES[DEFAULT_THEME_KEY];
}

interface Voice {
  osc: OscillatorNode;
  gain: GainNode;
}

class CastleAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private masterGain: GainNode | null = null;

  private areaKey = "";
  private droneVoices: Voice[] = [];
  private windVoice: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private arpTimer: number | null = null;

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
      this.startAreaTheme(this.areaKey || DEFAULT_THEME_KEY);
    } else {
      this.stopAreaTheme();
    }
  }

  /** Ganti tema atmosfer mengikuti area penjelajah. No-op bila area sama. */
  public setArea(key: string): void {
    if (key === this.areaKey) return;
    this.areaKey = key;
    if (this.enabled) {
      this.startAreaTheme(key);
    }
  }

  public currentAreaLabel(): string {
    return themeForKey(this.areaKey || DEFAULT_THEME_KEY).label;
  }

  private startAreaTheme(key: string): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const theme = themeForKey(key);
    const now = ctx.currentTime;
    const fade = 1.4;
    const master = this.masterGain;

    this.crossfadeOutVoices(now, fade);

    // Wind layer
    this.windVoice = this.buildWind(ctx, master, theme.wind, now, fade);

    // Drone chord layer
    this.droneVoices = theme.drone.map((freq, i) =>
      this.buildDrone(ctx, master, freq, theme.droneTypes[i] ?? "sine", theme.filterFreq, now, fade)
    );

    // Melodic arpeggio layer
    this.stopArp();
    if (theme.arp) {
      this.startArp(ctx, master, theme.arp);
    }
  }

  private buildWind(
    ctx: AudioContext,
    master: GainNode,
    level: number,
    now: number,
    fade: number
  ): { src: AudioBufferSourceNode; gain: GainNode } {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 340;
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, level), now + fade);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(now);
    return { src, gain };
  }

  private buildDrone(
    ctx: AudioContext,
    master: GainNode,
    freq: number,
    type: OscillatorType,
    filterFreq: number,
    now: number,
    fade: number
  ): Voice {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    osc.type = type;
    osc.frequency.value = freq;
    lp.type = "lowpass";
    lp.frequency.value = filterFreq;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.03 / Math.cbrt(freq / 73), now + fade);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(master);
    osc.start(now);
    return { osc, gain };
  }

  private crossfadeOutVoices(now: number, fade: number): void {
    for (const v of this.droneVoices) {
      try {
        v.gain.gain.cancelScheduledValues(now);
        v.gain.gain.setValueAtTime(v.gain.gain.value, now);
        v.gain.gain.linearRampToValueAtTime(0.0001, now + fade);
        v.osc.stop(now + fade + 0.1);
      } catch {
        // ignore
      }
    }
    this.droneVoices = [];

    if (this.windVoice) {
      try {
        this.windVoice.gain.gain.cancelScheduledValues(now);
        this.windVoice.gain.gain.setValueAtTime(this.windVoice.gain.gain.value, now);
        this.windVoice.gain.gain.linearRampToValueAtTime(0.0001, now + fade);
        this.windVoice.src.stop(now + fade + 0.1);
      } catch {
        // ignore
      }
      this.windVoice = null;
    }
  }

  private startArp(
    ctx: AudioContext,
    master: GainNode,
    arp: NonNullable<AreaTheme["arp"]>
  ): void {
    let step = 0;
    const tick = () => {
      if (!this.enabled || !this.ctx) return;
      this.playArpNote(ctx, master, arp.freqs[step % arp.freqs.length], arp.type, arp.gain, arp.decay);
      step++;
    };
    tick();
    this.arpTimer = window.setInterval(tick, arp.interval * 1000);
  }

  private playArpNote(
    ctx: AudioContext,
    master: GainNode,
    freq: number,
    type: OscillatorType,
    gain: number,
    decay: number
  ): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + decay + 0.1);
  }

  private stopArp(): void {
    if (this.arpTimer !== null) {
      window.clearInterval(this.arpTimer);
      this.arpTimer = null;
    }
  }

  private stopAreaTheme(): void {
    this.stopArp();
    if (this.droneVoices.length || this.windVoice) {
      const now = this.ctx?.currentTime ?? 0;
      this.crossfadeOutVoices(now, 0.3);
    }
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
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    [293.66, 349.23, 440, 587.33].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, now + i * 0.11);
      g.gain.setValueAtTime(0.1, now + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.75);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.78);
    });
  }
}

export const CastleAudio = new CastleAudioEngine();