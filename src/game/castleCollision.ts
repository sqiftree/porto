/**
 * Geometri tabrakan kastil yang murni (tanpa `three`/React) agar bisa diuji
 * langsung oleh Node test runner. Kotak dinding diteruskan sebagai parameter
 * supaya modul ini tidak bergantung pada data dunia atau alias `@/`.
 */

export type WallBox = readonly [number, number, number, number];

export const WALK_BOUNDS = {
  minX: -13.3,
  maxX: 13.3,
  minZ: -15.3,
  maxZ: 21.5,
} as const;

/** Radius tubuh kamera saat menyapu dinding (lebih kecil dari radius pemain). */
export const CAMERA_SWEEP_RADIUS = 0.28;
/** Jarak minimum kamera OTS dari pusat pemain saat sapuan terblokir dekat origin. */
export const CAMERA_MIN_STANDOFF = 0.7;
/** Radius pemain saat didorong keluar dari dinding dan penghalang. */
export const PLAYER_RADIUS = 0.42;
const SWEEP_STEPS = 18;

export function isInsideAnyWall(
  x: number,
  z: number,
  radius: number,
  walls: readonly WallBox[]
): boolean {
  if (
    x < WALK_BOUNDS.minX + radius ||
    x > WALK_BOUNDS.maxX - radius ||
    z < WALK_BOUNDS.minZ + radius ||
    z > WALK_BOUNDS.maxZ - radius
  ) {
    return true;
  }
  for (const [cx, cz, w, d] of walls) {
    const hx = w / 2 + radius;
    const hz = d / 2 + radius;
    if (Math.abs(x - cx) < hx && Math.abs(z - cz) < hz) {
      return true;
    }
  }
  return false;
}

export function pushAgainstCastleWalls(
  x: number,
  z: number,
  walls: readonly WallBox[],
  obstacles: readonly WallBox[] = []
): [number, number] {
  // Walkable perimeter clamp (keeps player inside approach road, courtyard, or castle)
  if (z >= 14.6) {
    x = Math.min(4.2, Math.max(-4.2, x));
  } else if (z > 0.4) {
    x = Math.min(10.4, Math.max(-10.4, x));
  } else {
    x = Math.min(WALK_BOUNDS.maxX, Math.max(WALK_BOUNDS.minX, x));
  }
  z = Math.min(WALK_BOUNDS.maxZ, Math.max(WALK_BOUNDS.minZ, z));

  for (const [cx, cz, w, d] of [...walls, ...obstacles]) {
    const hx = w / 2 + PLAYER_RADIUS;
    const hz = d / 2 + PLAYER_RADIUS;
    const dx = x - cx;
    const dz = z - cz;
    if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
      if (hx - Math.abs(dx) < hz - Math.abs(dz)) {
        x = cx + Math.sign(dx || 1) * hx;
      } else {
        z = cz + Math.sign(dz || 1) * hz;
      }
    }
  }
  return [x, z];
}

/**
 * Menyapu garis pemain ke kamera dan berhenti pada titik aman terakhir sebelum
 * menembus dinding, sehingga kamera OTS tidak pernah keluar dari ruang main.
 */
export function sweepCameraAgainstWalls(
  originX: number,
  originZ: number,
  targetX: number,
  targetZ: number,
  walls: readonly WallBox[],
  obstacles: readonly WallBox[] = []
): [number, number] {
  let safeX = originX;
  let safeZ = originZ;
  let safeDistance = 0;
  let blocked = false;
  for (let i = 1; i <= SWEEP_STEPS; i++) {
    const t = i / SWEEP_STEPS;
    const tx = originX + (targetX - originX) * t;
    const tz = originZ + (targetZ - originZ) * t;
    if (isInsideAnyWall(tx, tz, CAMERA_SWEEP_RADIUS, walls)) {
      blocked = true;
      break;
    }
    safeX = tx;
    safeZ = tz;
    safeDistance = Math.hypot(tx - originX, tz - originZ);
  }
  if (blocked && safeDistance < CAMERA_MIN_STANDOFF) {
    const dx = targetX - originX;
    const dz = targetZ - originZ;
    const distance = Math.hypot(dx, dz);
    if (distance > 1e-6) {
      safeX = originX + (dx / distance) * CAMERA_MIN_STANDOFF;
      safeZ = originZ + (dz / distance) * CAMERA_MIN_STANDOFF;
    }
  }
  return pushAgainstCastleWalls(safeX, safeZ, walls, obstacles);
}
