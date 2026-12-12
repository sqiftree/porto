"use client";

import * as THREE from "three";

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const cache = new Map<string, unknown>();

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Weathered Carpathian ashlar limestone blocks with dark mortar & chisel grain.
 */
export function getStoneWallTextures(repeatX = 3, repeatY = 2): PBRTextureSet | null {
  const key = `stone-${repeatX}-${repeatY}`;
  if (cache.has(key)) return cache.get(key) as PBRTextureSet;

  const diff = createCanvas(512, 512);
  const bump = createCanvas(512, 512);
  if (!diff || !bump) return null;

  const [cDiff, ctxD] = diff;
  const [cBump, ctxB] = bump;

  // Mortar base: dark enough for joint contrast, but still a midtone albedo
  ctxD.fillStyle = "#474C56";
  ctxD.fillRect(0, 0, 512, 512);
  ctxB.fillStyle = "#181818";
  ctxB.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let r = 0; r < rows; r++) {
    const cols = 4 + (r % 2);
    const colW = 512 / cols;
    const offset = r % 2 === 1 ? colW * 0.45 : 0;

    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const tone = 96 + Math.floor(rand() * 30);
      const blueTint = 5 + Math.floor(rand() * 9);

      ctxD.fillStyle = `rgb(${tone}, ${tone + 2}, ${tone + blueTint})`;
      ctxD.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      const bumpVal = 140 + Math.floor(rand() * 65);
      ctxB.fillStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
      ctxB.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      // Subtle weathering / moss speckles
      for (let s = 0; s < 18; s++) {
        const sx = x + 6 + rand() * (colW - 12);
        const sy = y + 6 + rand() * (rowH - 12);
        const sz = 2 + rand() * 5;
        ctxD.fillStyle = rand() > 0.5 ? "rgba(52,57,67,0.30)" : "rgba(176,187,204,0.18)";
        ctxD.fillRect(sx, sy, sz, sz);
        ctxB.fillStyle = rand() > 0.5 ? "rgba(70,70,70,0.35)" : "rgba(235,235,235,0.25)";
        ctxB.fillRect(sx, sy, sz, sz);
      }
    }
  }

  const res: PBRTextureSet = {
    map: finalizeTexture(cDiff, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
  cache.set(key, res);
  return res;
}

// One recessed flute per face. The bands line up around the full shaft.
export function getColumnTextures(): PBRTextureSet | null {
  const key = "limestone-column";
  if (cache.has(key)) return cache.get(key) as PBRTextureSet;
  const color = createCanvas(32, 512);
  const relief = createCanvas(32, 512);
  if (!color || !relief) return null;

  for (const [, ctx] of [color, relief]) {
    const heightMap = ctx === relief[1];
    for (let x = 0; x < 32; x++) {
      const depth = Math.sin(Math.PI * (x + 0.5) / 32) ** 2;
      const v = Math.round(heightMap ? 182 - 96 * depth : 148 - 43 * depth);
      ctx.fillStyle = heightMap ? `rgb(${v},${v},${v})` : `rgb(${v},${v + 3},${v + 10})`;
      ctx.fillRect(x, 0, 1, 512);
    }
    for (const y of [22, 480]) {
      ctx.fillStyle = heightMap ? "#515151" : "#46404A";
      ctx.fillRect(0, y, 32, 10);
      ctx.fillStyle = heightMap ? "#CCCCCC" : "#B39765";
      ctx.fillRect(0, y + 2, 32, 6);
    }
  }
  const result = {
    map: finalizeTexture(color[0], 12, 1),
    bumpMap: finalizeTexture(relief[0], 12, 1, false),
  };
  cache.set(key, result);
  return result;
}

/**
 * Winter snow courtyard & cobblestone texture
 */
export function getSnowCourtyardTextures(repeatX = 6, repeatY = 6): PBRTextureSet | null {
  const key = `snow-${repeatX}-${repeatY}`;
  if (cache.has(key)) return cache.get(key) as PBRTextureSet;

  const diff = createCanvas(512, 512);
  const bump = createCanvas(512, 512);
  if (!diff || !bump) return null;

  const [cDiff, ctxD] = diff;
  const [cBump, ctxB] = bump;

  ctxD.fillStyle = "#D5DFEA";
  ctxD.fillRect(0, 0, 512, 512);
  ctxB.fillStyle = "#888888";
  ctxB.fillRect(0, 0, 512, 512);

  let seed = 109;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Subtle snow drifts & frozen stones peeking through
  for (let i = 0; i < 650; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 4 + rand() * 18;
    const bright = rand() > 0.25;
    ctxD.fillStyle = bright
      ? `rgba(218, 228, 240, ${0.15 + rand() * 0.25})`
      : `rgba(124, 136, 154, ${0.18 + rand() * 0.22})`;
    ctxD.beginPath();
    ctxD.arc(x, y, r, 0, Math.PI * 2);
    ctxD.fill();

    ctxB.fillStyle = bright ? "rgba(220,220,220,0.22)" : "rgba(50,50,50,0.22)";
    ctxB.beginPath();
    ctxB.arc(x, y, r, 0, Math.PI * 2);
    ctxB.fill();
  }

  const res: PBRTextureSet = {
    map: finalizeTexture(cDiff, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
  cache.set(key, res);
  return res;
}

/**
 * Cobblestone approach path
 */
export function getCobbleTextures(repeatX = 2, repeatY = 8): PBRTextureSet | null {
  const key = `cobble-${repeatX}-${repeatY}`;
  if (cache.has(key)) return cache.get(key) as PBRTextureSet;

  const diff = createCanvas(256, 256);
  const bump = createCanvas(256, 256);
  if (!diff || !bump) return null;

  const [cDiff, ctxD] = diff;
  const [cBump, ctxB] = bump;

  ctxD.fillStyle = "#3F4650";
  ctxD.fillRect(0, 0, 256, 256);
  ctxB.fillStyle = "#202020";
  ctxB.fillRect(0, 0, 256, 256);

  let seed = 77;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 6; col++) {
      const cx = col * 42 + (row % 2 ? 18 : 4);
      const cy = row * 32 + 4;
      const v = 96 + Math.floor(rand() * 34);
      ctxD.fillStyle = `rgb(${v}, ${v + 4}, ${v + 12})`;
      ctxD.beginPath();
      ctxD.roundRect(cx, cy, 34, 24, 6);
      ctxD.fill();

      const bv = 140 + Math.floor(rand() * 80);
      ctxB.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      ctxB.beginPath();
      ctxB.roundRect(cx, cy, 34, 24, 6);
      ctxB.fill();
    }
  }

  // Dusting of frost along edges
  ctxD.fillStyle = "rgba(214, 228, 242, 0.20)";
  ctxD.fillRect(0, 0, 22, 256);
  ctxD.fillRect(234, 0, 22, 256);

  const res: PBRTextureSet = {
    map: finalizeTexture(cDiff, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
  cache.set(key, res);
  return res;
}

/**
 * Veined obsidian & slate gothic marble checkerboard floor
 */
export function getMarbleFloorTextures(repeatX = 7, repeatY = 5): PBRTextureSet | null {
  const key = `marble-${repeatX}-${repeatY}`;
  if (cache.has(key)) return cache.get(key) as PBRTextureSet;

  const diff = createCanvas(512, 512);
  const bump = createCanvas(512, 512);
  if (!diff || !bump) return null;

  const [cDiff, ctxD] = diff;
  const [cBump, ctxB] = bump;

  const tiles = 4;
  const sz = 512 / tiles;

  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const dark = (x + y) % 2 === 0;
      ctxD.fillStyle = dark ? "#4C525D" : "#767C88";
      ctxD.fillRect(x * sz, y * sz, sz, sz);

      ctxB.fillStyle = "#B8B8B8";
      ctxB.fillRect(x * sz + 2, y * sz + 2, sz - 4, sz - 4);

      // Marble veins
      ctxD.strokeStyle = dark ? "rgba(190,200,218,0.16)" : "rgba(206,170,96,0.22)";
      ctxD.lineWidth = 1.5;
      ctxD.beginPath();
      ctxD.moveTo(x * sz, y * sz + sz * 0.3);
      ctxD.bezierCurveTo(
        x * sz + sz * 0.4,
        y * sz + sz * 0.1,
        x * sz + sz * 0.6,
        y * sz + sz * 0.85,
        x * sz + sz,
        y * sz + sz * 0.6
      );
      ctxD.stroke();

      // Grout border
      ctxD.strokeStyle = "#262B34";
      ctxD.lineWidth = 3;
      ctxD.strokeRect(x * sz, y * sz, sz, sz);
    }
  }

  const res: PBRTextureSet = {
    map: finalizeTexture(cDiff, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
  cache.set(key, res);
  return res;
}

/**
 * Royal crimson velvet carpet runner with antique-gold brocade edges
 */
export function getCrimsonCarpetTextures(): PBRTextureSet | null {
  const key = "carpet";
  if (cache.has(key)) return cache.get(key) as PBRTextureSet;
  const color = createCanvas(512, 512);
  const relief = createCanvas(512, 512);
  if (!color || !relief) return null;

  // The runner shares its compass and diamond stitches with the explorers.
  for (const [, ctx] of [color, relief]) {
    const height = ctx === relief[1];
    ctx.fillStyle = height ? "#707070" : "#801C2B";
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = height ? "#949494" : "rgba(255,191,116,0.08)";
    for (let y = 0; y < 512; y += 4) ctx.fillRect(0, y, 512, 1);
    ctx.fillStyle = height ? "#585858" : "rgba(33,8,22,0.14)";
    for (let x = 0; x < 512; x += 4) ctx.fillRect(x, 0, 1, 512);

    const gold = height ? "#CDCDCD" : "#CDA75D";
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    for (const x of [48, 464]) {
      ctx.fillStyle = height ? "#888888" : "#481927";
      ctx.fillRect(x - 26, 0, 52, 512);
      ctx.fillStyle = gold;
      for (const dx of [-31, -24, 24, 31]) ctx.fillRect(x + dx - 1, 0, 3, 512);
      for (let y = 32; y < 512; y += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y - 32);
        ctx.lineTo(x + 18, y);
        ctx.lineTo(x, y + 32);
        ctx.lineTo(x - 18, y);
        ctx.closePath();
        ctx.stroke();
        ctx.fillRect(x - 4, y - 4, 8, 8);
      }
    }
    ctx.translate(256, 256);
    ctx.strokeStyle = height ? "#AAAAAA" : "#AF6243";
    for (const radius of [76, 86]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(15, -38);
      ctx.lineTo(0, i % 2 ? -66 : -126);
      ctx.lineTo(-15, -38);
      ctx.closePath();
      ctx.stroke();
      ctx.rotate(Math.PI / 4);
    }
  }
  const tile = {
    map: finalizeTexture(color[0], 1, 5, true),
    bumpMap: finalizeTexture(relief[0], 1, 5, false),
  };
  cache.set(key, tile);
  return tile;
}

/**
 * Dark carved oak wood texture
 */
export function getDarkWoodTextures(repeatX = 2, repeatY = 2): PBRTextureSet | null {
  const key = `wood-${repeatX}-${repeatY}`;
  if (cache.has(key)) return cache.get(key) as PBRTextureSet;

  const diff = createCanvas(256, 256);
  const bump = createCanvas(256, 256);
  if (!diff || !bump) return null;

  const [cDiff, ctxD] = diff;
  const [cBump, ctxB] = bump;

  ctxD.fillStyle = "#5E4632";
  ctxD.fillRect(0, 0, 256, 256);
  ctxB.fillStyle = "#888888";
  ctxB.fillRect(0, 0, 256, 256);

  // Keep the ends level so the grain wraps along each beam.
  for (const ctx of [ctxD, ctxB]) {
    const relief = ctx === ctxB;
    for (let row = 0; row < 64; row++) {
      const y = row * 4 + 2;
      const knotX = y < 128 ? 78 : 176;
      const distance = y - (y < 128 ? 64 : 188);
      const bend = Math.sign(distance) * 11 * Math.exp(-Math.abs(distance) / 14);
      const wave = 2.5 * Math.sin(row * 0.37);
      const dark = row % 3 === 0;
      ctx.strokeStyle = relief
        ? (dark ? "#585858" : "#A4A4A4")
        : (dark ? "rgba(46,32,21,0.5)" : "rgba(161,116,76,0.32)");
      ctx.lineWidth = dark ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(32, y, knotX - 26, y + wave + bend, knotX, y + bend);
      ctx.bezierCurveTo(knotX + 26, y + bend - wave, 224, y, 256, y);
      ctx.stroke();
    }
    for (const [x, y] of [[78, 64], [176, 188]]) {
      ctx.strokeStyle = relief ? "#555555" : "#432B1D";
      for (const radius of [5, 12, 19]) {
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // Plank seams
  ctxD.fillStyle = "#38261A";
  ctxD.fillRect(0, 126, 256, 4);
  ctxB.fillStyle = "#222222";
  ctxB.fillRect(0, 126, 256, 4);

  const res: PBRTextureSet = {
    map: finalizeTexture(cDiff, repeatX, repeatY, true),
    bumpMap: finalizeTexture(cBump, repeatX, repeatY, false),
  };
  cache.set(key, res);
  return res;
}

/**
 * Glowing Gothic Stained Glass Lancet Window
 */
export function getStainedGlassTexture(): THREE.CanvasTexture | null {
  const key = "stained-glass";
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const res = createCanvas(256, 512);
  if (!res) return null;
  const [canvas, ctx] = res;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#E6C983");
  grad.addColorStop(0.35, "#C87A32");
  grad.addColorStop(0.7, "#8C1D24");
  grad.addColorStop(1, "#243554");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Lead tracery grid
  ctx.strokeStyle = "#090B10";
  ctx.lineWidth = 6;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Gothic rose rosette near top
  ctx.beginPath();
  ctx.arc(128, 128, 56, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(230, 201, 131, 0.55)";
  ctx.fill();
  ctx.stroke();

  const tex = finalizeTexture(canvas, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * MAVLink Ground Control Station Screen Texture (Narash BUV)
 */
export function getTelemetryScreenTexture(): THREE.CanvasTexture | null {
  const key = "gcs-screen";
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const res = createCanvas(512, 320);
  if (!res) return null;
  const [canvas, ctx] = res;

  ctx.fillStyle = "#07131B";
  ctx.fillRect(0, 0, 512, 320);

  // Artificial Horizon
  ctx.fillStyle = "#0C3B59";
  ctx.fillRect(28, 42, 210, 110);
  ctx.fillStyle = "#3E2A1B";
  ctx.fillRect(28, 152, 210, 110);
  ctx.strokeStyle = "#E6C983";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, 152);
  ctx.lineTo(238, 152);
  ctx.stroke();

  // Pitch ladder
  ctx.strokeStyle = "#7CE3FF";
  ctx.lineWidth = 1.5;
  for (const offset of [-45, -22, 22, 45]) {
    ctx.beginPath();
    ctx.moveTo(100, 152 + offset);
    ctx.lineTo(166, 152 + offset);
    ctx.stroke();
  }

  // Waypoint Leaflet map box on right
  ctx.fillStyle = "#0B1F1A";
  ctx.fillRect(260, 42, 224, 220);
  ctx.strokeStyle = "#2E6F5E";
  ctx.strokeRect(260, 42, 224, 220);

  ctx.strokeStyle = "#C8A252";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(290, 220);
  ctx.lineTo(340, 140);
  ctx.lineTo(420, 100);
  ctx.lineTo(450, 180);
  ctx.stroke();

  // Header text
  ctx.fillStyle = "#E6C983";
  ctx.font = "bold 15px monospace";
  ctx.fillText("NARASH BUV · MAVLINK GCS · 50Hz OK", 28, 26);
  ctx.fillStyle = "#8DF5B6";
  ctx.font = "13px monospace";
  ctx.fillText("ALT: 124m   SPD: 19.4 m/s   BAT: 22.8V", 28, 294);

  const tex = finalizeTexture(canvas, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Parchment engineering blueprint texture
 */
export function getBlueprintTexture(): THREE.CanvasTexture | null {
  const key = "blueprint";
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const res = createCanvas(256, 256);
  if (!res) return null;
  const [canvas, ctx] = res;

  ctx.fillStyle = "#182436";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(154, 180, 204, 0.25)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 256; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  ctx.strokeStyle = "#E6C983";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 200, 200);
  ctx.beginPath();
  ctx.arc(128, 128, 54, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(40, 128);
  ctx.lineTo(216, 128);
  ctx.stroke();

  const tex = finalizeTexture(canvas, 1, 1, true);
  cache.set(key, tex);
  return tex;
}

/**
 * Soft circular radial alpha texture so snow & ember particles look organic, not blocky squares.
 */
export function getSoftParticleTexture(): THREE.CanvasTexture | null {
  const key = "soft-particle";
  if (cache.has(key)) return cache.get(key) as THREE.CanvasTexture;

  const res = createCanvas(64, 64);
  if (!res) return null;
  const [canvas, ctx] = res;

  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.45, "rgba(235, 245, 255, 0.72)");
  grad.addColorStop(1, "rgba(235, 245, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}
