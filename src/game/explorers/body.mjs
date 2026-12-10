import * as THREE from 'three';
import { mat, add, cyl, boxG, sph, capG, loft } from './geo.mjs';

export const Y = {
  ground: 0, sole: 0.035, ankle: 0.12, bootTop: 0.505, knee: 0.515,
  hip: 0.935, waist: 1.055, belt: 1.03, chest: 1.30, shoulder: 1.435,
  neck: 1.50, chin: 1.552, head: 1.658, crown: 1.775,
};

export function makeArm(cfg, side) {
  const s = side === 'R' ? 1 : -1;
  const root = new THREE.Group();
  root.position.set(0.198 * s, Y.shoulder - 0.02, 0);
  const sleeve = mat(cfg.sleeve);
  add(root, capG(0.058, 0.16, 9), sleeve, [0, -0.128, 0]);
  add(root, sph(0.058, 10, 7), sleeve, [0, -0.232, 0]);
  const elbow = new THREE.Group();
  elbow.position.set(0, -0.238, 0);
  root.add(elbow);
  add(elbow, capG(0.049, 0.15, 9), sleeve, [0, -0.108, 0]);
  const wrist = new THREE.Group();
  wrist.position.set(0, -0.222, 0);
  elbow.add(wrist);
  // glove cuff
  add(wrist, cyl(0.056, 0.063, 0.075, 10), mat(cfg.glove, { rough: 0.62 }), [0, 0.012, 0]);
  add(wrist, cyl(0.056, 0.056, 0.010, 10), mat(cfg.brass2, { rough: 0.55, metal: 0.4 }), [0, -0.018, 0]);
  // hand: mitten palm + thumb
  const hand = new THREE.Group();
  hand.position.set(0, -0.062, 0);
  wrist.add(hand);
  const gl = mat(cfg.glove, { rough: 0.6 });
  add(hand, cyl(0.046, 0.050, 0.030, 9), gl, [0, 0.006, 0]);
  add(hand, sph(0.052, 10, 8), gl, [0, -0.028, 0.004], [0, 0, 0], [1.0, 1.15, 0.78]);
  add(hand, capG(0.019, 0.038, 6), gl, [-0.044 * s, -0.038, 0.012], [0.3, 0, 0.5 * s]);
  add(hand, sph(0.026, 8, 6), gl, [0, -0.072, 0.012], [0, 0, 0], [1.05, 0.9, 0.8]);
  return { root, elbow, wrist, hand, side };
}

export function makeBody(cfg, pose = {}) {
  const g = new THREE.Group();
  const skin = mat(cfg.skin, { rough: 0.72 });
  const trouser = mat(cfg.trouser, { flat: false, rough: 0.92 });

  const legs = [];
  // legs: one continuous tapered form per leg, no visible joints
  for (const s of [-1, 1]) {
    const lx = 0.082 * s;
    const pivot = new THREE.Group();
    pivot.position.set(lx, Y.hip, 0);
    g.add(pivot);
    legs.push(pivot);
    add(pivot, loft([
      { y: 0.38, rx: 0.057, rz: 0.060 },
      { y: 0.50, rx: 0.061, rz: 0.064 },
      { y: 0.58, rx: 0.063, rz: 0.066 },
      { y: 0.68, rx: 0.068, rz: 0.074 },
      { y: 0.80, rx: 0.074, rz: 0.084 },
      { y: 0.90, rx: 0.080, rz: 0.092 },
    ], 12), trouser, [0, -Y.hip, 0]);
  }
  add(g, loft([
    { y: 0.86, rx: 0.145, rz: 0.105 },
    { y: 0.95, rx: 0.152, rz: 0.112 },
    { y: 1.02, rx: 0.140, rz: 0.104 },
  ], 14), trouser);

  // torso core, slim and tapered (not top heavy)
  add(g, loft([
    { y: 1.015, rx: 0.138, rz: 0.100 },
    { y: 1.15, rx: 0.150, rz: 0.108 },
    { y: 1.27, rx: 0.178, rz: 0.118 },
    { y: 1.385, rx: 0.188, rz: 0.112 },
    { y: 1.44, rx: 0.160, rz: 0.098 },
    { y: 1.485, rx: 0.092, rz: 0.070 },
  ], 18), mat(cfg.torso));

  // neck + head
  add(g, cyl(0.049, 0.056, 0.085, 10), skin, [0, Y.neck - 0.035, 0.006]);
  const head = new THREE.Group();
  head.name = 'explorer-head';
  head.position.set(0, Y.head, 0.004);
  g.add(head);
  add(head, sph(0.098, 16, 12), skin, [0, 0.004, 0], [0, 0, 0], [1, 1.13, 0.95]);
  add(head, sph(0.083, 12, 9), skin, [0, -0.062, 0.014], [0, 0, 0], [1, 0.92, 0.92]); // jaw
  for (const s of [-1, 1]) add(head, sph(0.020, 7, 6), skin, [0.094 * s, -0.008, 0], [0, 0, 0], [0.55, 1, 0.9]);
  // eyes
  for (const s of [-1, 1]) {
    add(head, sph(0.0155, 8, 6), mat('#20201F', { rough: 0.4 }), [0.036 * s, 0.012, 0.083], [0, 0, 0], [1, 0.86, 0.5]);
    add(head, boxG(0.040, 0.008, 0.012), mat(cfg.hair, { rough: 0.9 }), [0.038 * s, 0.040, 0.084], [0, 0, -0.10 * s]);
  }
  // nose + mouth
  add(head, new THREE.ConeGeometry(0.014, 0.040, 4), skin, [0, -0.014, 0.092], [Math.PI / 2, 0, 0]);
  add(head, boxG(0.036, 0.007, 0.010), mat('#9A6255', { rough: 0.6 }), [0, -0.058, 0.082]);

  const arms = { R: makeArm(cfg, 'R'), L: makeArm(cfg, 'L') };
  for (const k of ['R', 'L']) {
    g.add(arms[k].root);
    const s = k === 'R' ? 1 : -1;
    // pose: relaxed, slight outward and forward
    arms[k].root.rotation.z = -0.13 * s;
    arms[k].root.rotation.x = pose[k] ?? -0.12;
  }
  return { group: g, head, arms, legs };
}