import * as THREE from 'three';
import { mat, add, cyl, boxG, loft, inst } from './geo.mjs';

export const CREST_NAMES = { rani: 'crest-compass', damar: 'crest-relic' };

/* Short tailored shoulder mantle shared by both explorers.
   One open-front cloth loft, a sewn brass hem, and a small crest badge.
   Only the cut and the badge change between the two, so the silhouette
   stays distinct without adding cost to the rig, face or lamp. */
function compass(out, accent, x, y, z) {
  const c = new THREE.Group();
  c.name = CREST_NAMES.rani;
  out.add(c);
  c.position.set(x, y, z);
  c.rotation.x = -0.10;
  c.rotation.y = -0.50;
  add(c, cyl(0.030, 0.030, 0.006, 14), accent, [0, 0, 0], [Math.PI / 2, 0, 0]);
  add(c, new THREE.TorusGeometry(0.027, 0.0035, 4, 16), accent, [0, 0, 0.004]);
  add(c, boxG(0.006, 0.042, 0.005), mat('#E4D6B4', { rough: 0.4, metal: 0.3 }), [0, 0, 0.008], [0, 0, 0.62]);
  inst(new THREE.SphereGeometry(0.005, 6, 5), accent, c, [
    [0.027, 0.016, 0.006], [-0.027, -0.016, 0.006],
  ]);
}

function relic(out, accent, x, y, z) {
  const c = new THREE.Group();
  c.name = CREST_NAMES.damar;
  out.add(c);
  c.position.set(x, y, z);
  c.rotation.x = -0.10;
  c.rotation.y = 0.48;
  // diamond seal with a raised stone, a relic hunter's mark
  add(c, boxG(0.034, 0.034, 0.006), accent, [0, 0, 0], [0, 0, Math.PI / 4]);
  add(c, boxG(0.022, 0.022, 0.008), mat('#5A625D', { rough: 0.55, metal: 0.4 }), [0, 0, 0.003], [0, 0, Math.PI / 4]);
  add(c, new THREE.OctahedronGeometry(0.011, 0), mat('#C8D2CB', { rough: 0.25, metal: 0.65 }), [0, 0, 0.010]);
  inst(new THREE.SphereGeometry(0.004, 6, 5), accent, c, [
    [0.030, 0.030, 0.004], [-0.030, -0.030, 0.004],
  ]);
}

// A tiny woven atlas per garment, also usable by the headless rig preview.
export function brocade(base, thread, long = false) {
  const w = 256, h = long ? 128 : 64;
  const dye = new THREE.Color(base);
  const silk = new THREE.Color(thread);
  const rgb = new Uint8Array(w * h * 4);
  const relief = new Uint8Array(w * h);
  const pixel = new THREE.Color();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const twill = ((x + (y >> 1)) % 4) / 3;
    const dx = Math.abs(x % 16 - 8);
    const dy = Math.abs(y - (long ? 16 : 15));
    const border = long ? 28 : 25;
    const stitch = y === border || y === border + 3 || dx + dy === 7 || dx + dy <= 2;
    const damask = Math.abs(x % 32 - 16) + Math.abs(y % 32 - 16) === 15;
    pixel.copy(dye).multiplyScalar(0.80 + twill * 0.35)
      .lerp(silk, stitch ? 0.82 : damask ? 0.13 : 0).convertLinearToSRGB();
    rgb[4 * i] = pixel.r * 255;
    rgb[4 * i + 1] = pixel.g * 255;
    rgb[4 * i + 2] = pixel.b * 255;
    rgb[4 * i + 3] = 255;
    relief[i] = stitch ? 245 : 68 + twill * 60;
  }
  const cloth = mat('#ffffff', { rough: 0.86, double: true, flat: false });
  cloth.map = new THREE.DataTexture(rgb, w, h);
  cloth.map.colorSpace = THREE.SRGBColorSpace;
  cloth.bumpMap = new THREE.DataTexture(relief, w, h, THREE.RedFormat);
  cloth.bumpScale = 0.0015;
  for (const texture of [cloth.map, cloth.bumpMap]) {
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
  }
  return cloth;
}

export function mantle(cfg, o) {
  const cloth = brocade(o.cloth, cfg.brass);
  const band = mat(cfg.brass, { rough: 0.34, metal: 0.75 });
  const brass = mat(cfg.brass, { rough: 0.34, metal: 0.75 });

  const rings = [
    { y: o.top, rx: o.rTop, rz: o.rTop * 0.70 },
    { y: o.top - 0.032, rx: o.rShoulder, rz: o.rShoulder * 0.635, fold: 0.008, phase: 0.8 },
    { y: o.top - 0.120, rx: o.rMid, rz: o.rMid * 0.625, fold: 0.014, phase: 1.2 },
    { y: o.hem, rx: o.rHem, rz: o.rHem * 0.625, fold: 0.018, phase: 1.5, wave: 0.004 },
  ];

  add(o.parent, loft(rings, 26, o.gap), cloth).name = o.tag;
  // brass hem, a hair proud of the cloth so it reads as a sewn-in band
  add(o.parent, loft([
    { y: o.hem + 0.004, rx: o.rHem * 1.004, rz: o.rHem * 0.625 * 1.004, fold: 0.018, phase: 1.5, wave: 0.004 },
    { y: o.hem + 0.020, rx: o.rHem * 0.996, rz: o.rHem * 0.625 * 0.996, fold: 0.018, phase: 1.5, wave: 0.004 },
  ], 26, o.gap), band).name = `${o.tag}-trim`;

  // throat clasp for the mantle that has no other closure
  if (o.clasp) {
    add(o.parent, cyl(0.024, 0.024, 0.008, 10), brass, [0, o.top - 0.030, 0.146], [Math.PI / 2, 0, 0]);
    add(o.parent, boxG(0.038, 0.009, 0.006), mat(cfg.brass2, { rough: 0.45, metal: 0.6 }), [0, o.top - 0.030, 0.152]);
  }

  // heraldic badge on the front panel, clear of the collar and chest straps
  (o.crest === 'compass' ? compass : relic)(o.parent, brass, o.badgeX, o.badgeY, o.badgeZ);
}
