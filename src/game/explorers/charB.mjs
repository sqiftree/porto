import * as THREE from 'three';
import { mat, add, cyl, boxG, sph, capG, loft, wedge, plate, inst, lantern } from './geo.mjs';
import { makeBody, Y } from './body.mjs';
import { brocade, mantle } from './mantle.mjs';

/* B: fitted jacket, split surcoat. Compact silhouette, utility straps,
   mid-calf laced boots, short hair, lamp in the left hand. */
export function buildB(cfg) {
  const { group, head, arms, legs } = makeBody(cfg, { R: -0.06, L: -0.10 });
  const out = new THREE.Group();
  out.add(group);

  const jacket = mat(cfg.coat, { rough: 0.82 });
  const jacketDk = mat(cfg.coatDark);
  const lining = mat(cfg.lining, { rough: 0.9 });
  const leather = mat(cfg.leather, { rough: 0.55 });
  const leatherDk = mat(cfg.leather2, { rough: 0.6 });
  const metal = mat(cfg.brass, { rough: 0.36, metal: 0.8 });
  const metalDk = mat(cfg.brass2, { rough: 0.45, metal: 0.7 });

  /* ------------------------------------------------------------- jacket */
  add(out, loft([
    { y: 0.845, rx: 0.186, rz: 0.136, fold: 0.014, phase: 0.9 },
    { y: 0.95, rx: 0.170, rz: 0.126 },
    { y: 1.03, rx: 0.157, rz: 0.117 },
    { y: 1.12, rx: 0.160, rz: 0.114 },
    { y: 1.24, rx: 0.180, rz: 0.120 },
    { y: 1.34, rx: 0.190, rz: 0.121 },
    { y: 1.41, rx: 0.186, rz: 0.114 },
    { y: 1.455, rx: 0.135, rz: 0.093 },
  ], 22, 0.0, 0.2), jacket);

  // open V front: shirt panel + lapels
  add(out, plate(0.115, 0.26, 0.010, 0.012), mat(cfg.shirt, { rough: 0.8 }), [0, 1.335, 0.118], [-0.06, 0, 0]);
  for (const s of [-1, 1]) {
    add(out, plate(0.062, 0.28, 0.014, 0.008), jacketDk, [0.058 * s, 1.325, 0.121], [-0.05, 0.34 * s, 0.10 * s]);
  }
  // double breasted clasp rows
  const clasps = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    clasps.push([0.052 * s, 1.30 - i * 0.082, 0.126, 0, 0, 0, 1]);
  inst(boxG(0.030, 0.014, 0.010), metal, out, clasps);

  // quilted chest yoke
  add(out, plate(0.150, 0.085, 0.008, 0.010), jacketDk, [0, 1.398, 0.118], [-0.22, 0, 0]);
  inst(new THREE.SphereGeometry(0.006, 6, 5), metalDk, out, [
    [-0.045, 1.398, 0.128], [0.045, 1.398, 0.128],
  ]);

  // shoulder epaulettes
  for (const s of [-1, 1]) {
    add(out, wedge(0.098, 0.020, 0.070, 0.7, 0.75), jacketDk, [0.128 * s, 1.432, 0.004], [0, 0, -0.10 * s]);
    add(out, cyl(0.008, 0.008, 0.010, 6), metal, [0.168 * s, 1.438, 0.004]);
  }

  // collar: low stand collar, hood bunched behind the neck
  add(out, loft([
    { y: 1.448, rx: 0.122, rz: 0.098 },
    { y: 1.508, rx: 0.132, rz: 0.106, fold: 0.006 },
    { y: 1.552, rx: 0.140, rz: 0.114, fold: 0.008 },
  ], 20, 1.9), jacketDk, [0, 0, 0]);
  for (let i = 0; i < 3; i++)
    add(out, sph(0.062 - i * 0.008, 10, 8), lining, [-0.055 + i * 0.055, 1.452 - i * 0.012, -0.088], [0.35, 0, 0], [1.35, 0.62, 0.85]);

  // Split, hip-length surcoat tucked beneath the belt.
  add(out, loft([
    { y: 0.665, rx: 0.24, rz: 0.184, fold: 0.056, wave: 0.019 },
    { y: 0.815, rx: 0.21, rz: 0.157, fold: 0.038 },
    { y: 0.935, rx: 0.181, rz: 0.135, fold: 0.028 },
    { y: 1.03, rx: 0.161, rz: 0.122 },
  ], 28, 0.96, 0.9), brocade(cfg.coat, cfg.brass, true)).name = 'surcoat-damar';

  // waist belt + tool loops
  add(out, cyl(0.160, 0.166, 0.056, 20), leather, [0, 1.028, 0]);
  add(out, boxG(0.062, 0.046, 0.014), metalDk, [0.006, 1.028, 0.163]);
  add(out, boxG(0.022, 0.062, 0.024), leatherDk, [-0.128, 1.020, 0.096]);
  add(out, cyl(0.010, 0.010, 0.070, 6), metal, [0.140, 1.014, 0.084]);

  /* -------------------------------------------------------- chest harness */
  add(out, boxG(0.044, 0.62, 0.010), leatherDk, [0.052, 1.235, 0.108], [0, 0, 0.46]);
  add(out, boxG(0.044, 0.40, 0.010), leatherDk, [-0.062, 1.245, 0.108], [0, 0, -0.40]);
  add(out, boxG(0.030, 0.030, 0.016), metalDk, [0.070, 1.105, 0.118]);
  // shoulder-mounted lamp clip hardware
  add(out, boxG(0.046, 0.038, 0.026), leather, [-0.176, 1.318, 0.062], [0, 0.3, 0]);

  /* ---------------------------------------------------------------- boots */
  for (const s of [-1, 1]) {
    const leg = legs[s === -1 ? 0 : 1];
    const bootParts = new THREE.Group();
    leg.add(bootParts);
    bootParts.position.copy(leg.position).multiplyScalar(-1);
    const x = 0.083 * s;
    add(bootParts, cyl(0.088, 0.068, 0.345, 12), mat(cfg.boot, { rough: 0.45 }), [x, 0.278, 0]);
    add(bootParts, cyl(0.091, 0.087, 0.036, 12), mat(cfg.bootLeather), [x, 0.462, 0]);
    add(bootParts, cyl(0.083, 0.086, 0.020, 12), mat(cfg.bootLeather), [x, 0.476, 0]);
    add(bootParts, cyl(0.079, 0.085, 0.040, 12), mat(cfg.boot, { rough: 0.45 }), [x, 0.122, 0]); // ankle
    add(bootParts, boxG(0.092, 0.070, 0.234), mat(cfg.boot, { rough: 0.45 }), [x, 0.074, 0.044]);
    add(bootParts, wedge(0.098, 0.056, 0.086, 0.86, 1), mat(cfg.bootLeather), [x, 0.072, 0.178]);
    add(bootParts, boxG(0.106, 0.034, 0.266), mat(cfg.sole, { rough: 0.85 }), [x, 0.028, 0.050]);
    add(bootParts, boxG(0.092, 0.050, 0.068), mat(cfg.boot), [x, 0.052, -0.062]);
    add(bootParts, boxG(0.106, 0.026, 0.068), mat(cfg.sole, { rough: 0.85 }), [x, 0.014, -0.062]);
    // laced front, six pairs of eyelets
    const lace = [], eyes = [];
    for (let i = 0; i < 5; i++) {
      const y = 0.400 - i * 0.048;
      lace.push([x, y, 0.075, 0.0, 0, (i % 2 ? 0.10 : -0.10)]);
      eyes.push([x - 0.030, y, 0.079], [x + 0.030, y, 0.079]);
    }
    inst(boxG(0.058, 0.005, 0.005), mat(cfg.trim, { rough: 0.6 }), bootParts, lace);
    inst(cyl(0.007, 0.007, 0.006, 6), metal, bootParts, eyes.map(e => [e[0], e[1], e[2], Math.PI / 2, 0, 0]));
    // side buckle strap
    add(bootParts, boxG(0.020, 0.014, 0.066), leatherDk, [x + 0.078 * s, 0.300, 0.014]);
    add(bootParts, boxG(0.012, 0.020, 0.018), metalDk, [x + 0.086 * s, 0.300, 0.036]);
  }

  // knee reinforcements + thigh strap with tool sheath (right leg)
  for (const s of [-1, 1]) {
    add(legs[s === -1 ? 0 : 1], plate(0.080, 0.100, 0.010, 0.008), leatherDk, [0, 0.548 - Y.hip, 0.060], [-0.05, 0, 0]);
  }
  add(legs[1], cyl(0.083, 0.083, 0.036, 12), leatherDk, [0, 0.735 - Y.hip, 0], [0, 0, 0.02]);
  add(legs[1], boxG(0.030, 0.115, 0.036), leather, [0.068, 0.700 - Y.hip, 0.030], [0, 0, 0.10]);
  add(legs[1], cyl(0.011, 0.011, 0.058, 6), mat(cfg.hair, { rough: 0.7 }), [0.068, 0.780 - Y.hip, 0.030]);

  /* --------------------------------------------------------------- scarf */
  const scarf = mat(cfg.scarf, { rough: 0.95 });
  add(out, new THREE.TorusGeometry(0.112, 0.037, 8, 20), scarf, [0, 1.472, 0.016], [Math.PI / 2.1, 0, 0], [1, 0.95, 1]);
  add(out, boxG(0.070, 0.185, 0.026), scarf, [-0.052, 1.392, -0.078], [0.14, 0, 0.05]);
  add(out, boxG(0.062, 0.058, 0.024), scarf, [-0.058, 1.310, -0.090], [0.20, 0, 0.10]);
  inst(boxG(0.010, 0.030, 0.018), scarf, out, [
    [-0.080, 1.284, -0.094], [-0.062, 1.282, -0.096], [-0.044, 1.286, -0.094], [-0.028, 1.288, -0.092],
  ]);

  /* ----------------------------------------------------------------- hair */
  const hairM = mat(cfg.hair, { rough: 0.9 });
  add(head, new THREE.SphereGeometry(0.1035, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairM, [0, 0.008, -0.004], [0, 0, 0], [1.01, 1.06, 1.0]);
  add(head, sph(0.052, 10, 8), hairM, [0.012, -0.040, -0.070], [0, 0, 0], [1.30, 0.95, 0.80]);
  // swept tuft, low volume so the head stays in proportion
  add(head, new THREE.ConeGeometry(0.042, 0.072, 5), hairM, [0.048, 0.088, 0.044], [0.55, 0.3, -0.85]);
  add(head, sph(0.030, 8, 6), hairM, [-0.040, 0.070, 0.058], [-0.4, 0, 0.2], [1.1, 0.7, 0.9]);
  // leather headband
  add(head, new THREE.TorusGeometry(0.0985, 0.009, 5, 18), leatherDk, [0, 0.052, 0.006], [Math.PI / 2 - 0.14, 0, 0], [1.02, 1.0, 1]);
  // sideburns
  for (const s of [-1, 1]) add(head, boxG(0.014, 0.048, 0.020), hairM, [0.090 * s, -0.006, 0.010]);

  /* --------------------------------------------------------------- mantle */
  // shorter shoulder mantle, high brass clasp, relic badge on the free side
  mantle(cfg, {
    parent: out, tag: 'mantle-damar', cloth: cfg.lining,
    top: 1.478, hem: 1.302,
    rTop: 0.142, rShoulder: 0.215, rMid: 0.238, rHem: 0.246,
    gap: 0.85, clasp: true,
    crest: 'relic', badgeX: 0.145, badgeY: 1.365, badgeZ: 0.122,
  });

  /* ---------------------------------------------------------------- hands */
  // left hand holds the lamp slightly forward and above hip height
  arms.L.root.rotation.z = 0.16;
  arms.L.root.rotation.x = -0.30;
  arms.L.elbow.rotation.x = -0.45;
  arms.L.wrist.rotation.x = 0.05;
  const lamp = lantern({ brass: cfg.brass, brass2: cfg.brass2, glass: cfg.lampGlass, scale: 0.86 });
  lamp.position.set(-0.004, -0.072, 0.010);
  arms.L.hand.add(lamp);
  // glove knuckle plate on the free hand
  add(arms.R.hand, plate(0.048, 0.030, 0.010, 0.006), metalDk, [0, -0.024, 0.044]);
  add(arms.R.wrist, boxG(0.022, 0.016, 0.062), leatherDk, [-0.050, 0.006, 0]);

  return { model: out, legs, arms, lamp: lamp.getObjectByName('lampGlass') };
}