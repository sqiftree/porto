export type PembukaParticle = {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  opacity: number;
};

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function between(random: () => number, min: number, max: number): number {
  return min + random() * (max - min);
}

/**
 * Sebaran partikel emas yang deterministik supaya render server dan klien sama
 * dan tidak ada bara yang melompat saat hidrasi.
 */
export function buildPembukaParticles(count = 26, seed = 0x5eed1a): PembukaParticle[] {
  const random = mulberry32(seed);
  const particles: PembukaParticle[] = [];

  for (let index = 0; index < count; index += 1) {
    particles.push({
      id: index,
      x: Number(between(random, 6, 94).toFixed(2)),
      y: Number(between(random, 18, 96).toFixed(2)),
      size: Number(between(random, 0.9, 2.8).toFixed(2)),
      delay: Number(between(random, 0, 2.6).toFixed(2)),
      duration: Number(between(random, 5, 10).toFixed(2)),
      drift: Number(between(random, -18, 18).toFixed(2)),
      opacity: Number(between(random, 0.22, 0.78).toFixed(2)),
    });
  }

  return particles;
}
export function arrivalOpen(frameReady: boolean, activated: boolean, compact: boolean) {
  return frameReady && (activated || compact);
}

// Dihitung sejak panel muncul, bukan sejak pemain menekan segel.
const MIN_ARRIVAL_MS = 3200;
export function arrivalDelay(elapsedMs: number, reducedMotion: boolean) {
  return reducedMotion ? 0 : Math.max(0, MIN_ARRIVAL_MS - elapsedMs);
}

