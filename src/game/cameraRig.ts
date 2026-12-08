/**
 * Matematika murni untuk rig kamera kastil.
 *
 * Modul ini sengaja bebas dari `three`, React, dan JSX supaya bisa diuji
 * langsung oleh Node test runner. Seluruh batas di sini adalah kontrak:
 * kamera bermain hanya boleh OTS atau FPS, dan tidak pernah naik ke posisi
 * tinggi yang memperlihatkan kastil dari atas.
 */

export type PlayCameraMode = "ots" | "fps";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraSample {
  position: Vec3;
  target: Vec3;
}

export const PLAY_CAMERA = {
  /** Pitch minimum saat menarik mouse (menengadah). */
  minPitch: -0.25,
  /** Pitch maksimum mode OTS: cukup untuk melihat lantai dekat kaki, bukan atap kastil. */
  maxPitch: 0.42,
  /** Batas keras tinggi kamera bermain di atas permukaan lantai. */
  minHeight: 0.6,
  maxHeight: 2.85,
  /** Tinggi pivot bahu penjelajah. */
  eyeHeight: 1.52,
  /** Tinggi mata kamera FPS. */
  fpsEyeHeight: 1.62,
  /** Jarak kamera di belakang pemain (tidak pernah menjadi bidikan jauh). */
  otsDistance: 3.2,
  /** Geser bahu kanan agar siluet penjelajah tidak menutupi reticle. */
  otsShoulder: 0.62,
  /** Tinggi titik pandang OTS relatif pivot. */
  otsLookHeight: 1.45,
  /** Jarak titik pandang di depan pemain. */
  otsLookAhead: 2.2,
} as const;

/** Durasi sinematik pendekatan kastil dalam detik. */
export const CINEMATIC_DURATION = 6.2;

export const CINEMATIC_CAMERA = {
  /** Sinematik pembuka tetap berada di ketinggian jalan masuk, bukan di angkasa. */
  minHeight: 1.4,
  maxHeight: 4.0,
  /** Kemiringan ke bawah maksimum (radian) agar atap kastil tidak pernah terlihat dari atas. */
  maxDownwardTilt: 0.12,
} as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(from: number, to: number, k: number): number {
  return from + (to - from) * k;
}

/** Pitch OTS dijepit agar kamera tidak pernah mengangkat diri ke atas kastil. */
export function clampOtsPitch(pitch: number): number {
  if (!Number.isFinite(pitch)) return 0;
  return clamp(pitch, PLAY_CAMERA.minPitch, PLAY_CAMERA.maxPitch);
}

/** Batas keras tinggi kamera bermain, termasuk saat pemain berada di tanjakan. */
export function clampPlayCameraHeight(y: number): number {
  if (!Number.isFinite(y)) return PLAY_CAMERA.minHeight;
  return clamp(y, PLAY_CAMERA.minHeight, PLAY_CAMERA.maxHeight);
}

export function computeOtsCamera(position: Vec3, yaw: number, pitch: number): CameraSample {
  const otsPitch = clampOtsPitch(pitch);
  const horizontal = Math.cos(otsPitch) * PLAY_CAMERA.otsDistance;

  return {
    position: {
      x: position.x + Math.sin(yaw) * horizontal + Math.cos(yaw) * PLAY_CAMERA.otsShoulder,
      y: clampPlayCameraHeight(
        position.y + PLAY_CAMERA.eyeHeight + Math.sin(otsPitch) * PLAY_CAMERA.otsDistance
      ),
      z: position.z + Math.cos(yaw) * horizontal - Math.sin(yaw) * PLAY_CAMERA.otsShoulder,
    },
    target: {
      x: position.x - Math.sin(yaw) * PLAY_CAMERA.otsLookAhead,
      y: position.y + PLAY_CAMERA.otsLookHeight,
      z: position.z - Math.cos(yaw) * PLAY_CAMERA.otsLookAhead,
    },
  };
}

/** Latar judul: drift pelan di punggung bukit, menengadah ke menara. */
export function computeTitleCamera(t: number): CameraSample {
  return {
    position: {
      x: Math.sin(t * 0.14) * 1.4,
      y: 3.8 + Math.sin(t * 0.22) * 0.2,
      z: 23.4 + Math.cos(t * 0.12) * 0.9,
    },
    target: { x: 1.6, y: 6.6, z: -4.0 },
  };
}

/**
 * Sinematik 3 babak menuju posisi OTS. Semua bingkai berada di ketinggian
 * jalan masuk dan menengadah atau mendatar, tidak pernah menukik ke atap.
 */
export function computeCinematicCamera(progress: number): CameraSample {
  const p = clamp(Number.isFinite(progress) ? progress : 0, 0, 1);

  if (p < 0.35) {
    const k = p / 0.35;
    return {
      position: { x: Math.sin(k * 1.5) * 1.2, y: lerp(1.9, 3.4, k), z: lerp(22.0, 15.2, k) },
      target: { x: 0, y: 6.8 - k * 2.2, z: -2.0 },
    };
  }

  if (p < 0.72) {
    const k = (p - 0.35) / 0.37;
    return {
      position: { x: lerp(1.0, -0.8, k), y: lerp(3.4, 2.5, k), z: lerp(15.2, 6.5, k) },
      target: { x: 0, y: 2.6, z: -6.0 },
    };
  }

  const k = (p - 0.72) / 0.28;
  return {
    position: { x: lerp(-0.8, 0.62, k), y: lerp(2.5, 1.95, k), z: lerp(6.5, 11.2, k) },
    // Titik pandang turun perlahan seiring kamera turun agar bingkai pembuka
    // babak ini mendatar, bukan menukik ke atap.
    target: { x: 0, y: lerp(2.2, 1.5, k), z: 0 },
  };
}

/** Sudut menukik kamera terhadap garis horizon (radian, positif = melihat ke bawah). */
export function downwardTilt(sample: CameraSample): number {
  const dx = sample.target.x - sample.position.x;
  const dz = sample.target.z - sample.position.z;
  const horizontal = Math.hypot(dx, dz);
  const drop = sample.position.y - sample.target.y;
  if (horizontal <= 1e-6) return Math.PI / 2;
  return Math.atan2(drop, horizontal);
}
