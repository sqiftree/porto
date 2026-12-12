import * as THREE from 'three';
import { mat, add, cyl, boxG, sph, capG, loft, wedge, inst, lantern } from './geo.mjs';
import { makeBody, Y } from './body.mjs';
import { brocade, mantle } from './mantle.mjs';

export function buildA(cfg) {
  const { group, head, arms, legs } = makeBody(cfg, { R: -0.16, L: -0.05 });
  const out = new THREE.Group();
  out.add(group);

  const coat = mat(cfg.coat);
  const coatDark = mat(cfg.coatDark);
  const cloak = brocade(cfg.cloak, cfg.brass, true);
  const trim = mat(cfg.brass, { rough: 0.38, metal: 0.7 });
  const leather = mat(cfg.leather, { rough: 0.6 });
  const leatherDk = mat(cfg.leather2, { rough: 0.66 });
  const boot = mat(cfg.boot, { rough: 0.5 });

  /* ---------------------------------------------------------------- coat */
  add(out, loft([
    { y: 0.75, rx: 0.205, rz: 0.155, fold: 0.035, phase: 0.6 },
    { y: 0.90, rx: 0.185, rz: 0.140, fold: 0.03, phase: 0.6 },
    { y: 1.02, rx: 0.158, rz: 0.118 },
    { y: 1.16, rx: 0.163, rz: 0.116 },
    { y: 1.30, rx: 0.190, rz: 0.124 },
    { y: 1.40, rx: 0.196, rz: 0.118 },
    { y: 1.455, rx: 0.150, rz: 0.096 },
  ], 20, 0.34, 0.4), coat, [0, 0, 0]);

  // coat front placket + buttons (offset to one side, grounded, not ornate)
  add(out, boxG(0.048, 0.40, 0.010), coatDark, [0.042, 1.215, 0.121]);
  inst(new THREE.SphereGeometry(0.011, 8, 6), trim, out, [
    [0.042, 1.36, 0.136], [0.042, 1.285, 0.138], [0.042, 1.21, 0.139], [0.042, 1.135, 0.136],
  ]);
  // waist belt over the coat
  add(out, cyl(0.166, 0.172, 0.062, 18), leather, [0, 1.035, 0]);
  add(out, boxG(0.070, 0.052, 0.016), trim, [0, 1.035, 0.172]);
  add(out, boxG(0.024, 0.030, 0.020), leatherDk, [0, 1.035, 0.180]);

  /* --------------------------------------------------------------- cloak */
  const cloakRings = [
    { y: 1.492, rx: 0.135, rz: 0.098, z: -0.012 },
    { y: 1.44, rx: 0.208, rz: 0.150, z: -0.020, fold: 0.012, phase: 0.3 },
    { y: 1.33, rx: 0.238, rz: 0.172, z: -0.030, fold: 0.018, phase: 0.55 },
    { y: 1.16, rx: 0.272, rz: 0.196, z: -0.038, fold: 0.026, phase: 0.85 },
    { y: 0.94, rx: 0.300, rz: 0.216, z: -0.042, fold: 0.032, phase: 1.1 },
    { y: 0.72, rx: 0.324, rz: 0.234, z: -0.044, fold: 0.038, phase: 1.35 },
    { y: 0.48, rx: 0.344, rz: 0.250, z: -0.044, fold: 0.044, phase: 1.6, wave: 0.016 },
    { y: 0.425, rx: 0.350, rz: 0.255, z: -0.044, fold: 0.044, phase: 1.6, wave: 0.024 },
  ];
  add(out, loft(cloakRings, 30, 1.42), cloak).name = 'cloak-rani';
  // stitched hem band
  add(out, loft([
    { y: 0.425, rx: 0.350, rz: 0.255, z: -0.044, fold: 0.044, phase: 1.6, wave: 0.024 },
    { y: 0.454, rx: 0.348, rz: 0.253, z: -0.044, fold: 0.044, phase: 1.6, wave: 0.024 },
  ], 30, 1.42), mat(cfg.trim, { rough: 0.7 }));

  // standing collar
  add(out, loft([
    { y: 1.455, rx: 0.118, rz: 0.092, fold: 0.006 },
    { y: 1.545, rx: 0.132, rz: 0.104, fold: 0.008 },
    { y: 1.605, rx: 0.146, rz: 0.116, fold: 0.010 },
  ], 22, 1.5), mat(cfg.coatDark, { double: true }));
  add(out, loft([
    { y: 1.598, rx: 0.148, rz: 0.118, fold: 0.01 },
    { y: 1.612, rx: 0.149, rz: 0.119, fold: 0.01 },
  ], 22, 1.5), mat(cfg.trim, { rough: 0.72 }));

  // clasp + short chain across the chest
  add(out, cyl(0.024, 0.024, 0.010, 8), trim, [0, 1.452, 0.128], [Math.PI / 2, 0, 0]);
  add(out, sph(0.013, 8, 6), mat('#63B5A3', { metal: 0.28, rough: 0.2 }), [0, 1.452, 0.136]);
  const chain = [];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    chain.push([0.018 + t * 0.098, 1.452 + Math.sin(t * Math.PI) * 0.028, 0.118 + Math.sin(t * Math.PI) * 0.008, 0, 0, 0, 1]);
  }
  inst(new THREE.TorusGeometry(0.006, 0.0022, 4, 7), trim, out, chain);

  // leather shoulder yoke under the cloak (reads at the collar)
  add(out, loft([
    { y: 1.40, rx: 0.199, rz: 0.121 },
    { y: 1.452, rx: 0.160, rz: 0.102 },
  ], 18), leatherDk);

  /* ---------------------------------------------------------------- boots */
  for (const s of [-1, 1]) {
    const leg = legs[s === -1 ? 0 : 1];
    const bootParts = new THREE.Group();
    leg.add(bootParts);
    bootParts.position.copy(leg.position).multiplyScalar(-1);
    const x = 0.083 * s;
    add(bootParts, capG(0.058, 0.10, 9), mat(cfg.trouser), [x, 0.555, 0]);        // calf
    add(bootParts, cyl(0.086, 0.076, 0.375, 12), boot, [x, 0.318, 0]);            // shaft
    add(bootParts, cyl(0.078, 0.084, 0.045, 12), boot, [x, 0.125, 0]);             // ankle bridge
    add(bootParts, cyl(0.094, 0.088, 0.052, 12), mat(cfg.bootLeather), [x, 0.512, 0]); // cuff
    add(bootParts, boxG(0.086, 0.020, 0.028), leather, [x, 0.486, 0.062]);        // buckle strap
    add(bootParts, boxG(0.028, 0.026, 0.014), trim, [x + 0.030 * s, 0.486, 0.070]);
    add(bootParts, boxG(0.100, 0.075, 0.245), boot, [x, 0.078, 0.048]);           // foot
    add(bootParts, wedge(0.100, 0.058, 0.090, 0.86, 1), boot, [x, 0.075, 0.185]);  // toe
    add(bootParts, boxG(0.108, 0.030, 0.270), mat(cfg.sole, { rough: 0.8 }), [x, 0.032, 0.056]);
    add(bootParts, boxG(0.094, 0.052, 0.070), boot, [x, 0.055, -0.062]);           // heel
    add(bootParts, boxG(0.108, 0.026, 0.070), mat(cfg.sole, { rough: 0.8 }), [x, 0.016, -0.062]);
    add(bootParts, cyl(0.087, 0.087, 0.014, 10), leatherDk, [x, 0.152, 0]);        // ankle strap
    // lace bars, practical not decorative
    inst(new THREE.BoxGeometry(0.052, 0.006, 0.006), mat(cfg.trim, { rough: 0.5 }), bootParts, [
      [x, 0.44, 0.075], [x, 0.395, 0.077], [x, 0.35, 0.078], [x, 0.305, 0.079],
    ]);
  }

  /* ------------------------------------------------------------ accessories */
  // satchel on the left hip, strap over the right shoulder
  add(out, boxG(0.115, 0.135, 0.055), leather, [-0.205, 0.885, 0.095], [0, 0.25, 0.06]);
  add(out, boxG(0.118, 0.060, 0.060), leatherDk, [-0.205, 0.945, 0.096], [0, 0.25, 0.06]);
  add(out, boxG(0.020, 0.022, 0.014), trim, [-0.205, 0.895, 0.126]);
  const strap = new THREE.Group();
  out.add(strap);
  add(strap, boxG(0.040, 0.40, 0.012), leatherDk, [0.088, 1.245, 0.112], [0, 0, 0.52]);
  add(strap, boxG(0.040, 0.52, 0.012), leatherDk, [-0.10, 1.10, -0.085], [0, 0, -0.42]);

  // rope coil on the right hip
  for (let i = 0; i < 3; i++)
    add(out, new THREE.TorusGeometry(0.048 - i * 0.004, 0.008, 4, 10), mat(cfg.rope, { rough: 0.9 }),
      [0.196, 1.010 - i * 0.014, 0.036], [Math.PI / 2.1, 0.2, 0]);

  /* ----------------------------------------------------------------- hair */
  const hairM = mat(cfg.hair, { rough: 0.92 });
  add(head, sph(0.104, 14, 10), hairM, [0, 0.010, -0.006], [0, 0, 0], [1.0, 1.06, 1.0]);
  // open the face: a shell over the back and sides
  add(head, new THREE.SphereGeometry(0.105, 14, 10, Math.PI * 0.62, Math.PI * 1.76, 0, Math.PI * 0.72), hairM, [0, 0.012, -0.004]);
  add(head, sph(0.062, 10, 8), hairM, [0, -0.075, -0.052], [0, 0, 0], [1.5, 1.0, 0.9]); // nape
  // fringe: thin curved shell hugging the forehead, clear of the brows
  add(head, new THREE.SphereGeometry(0.1015, 16, 8, Math.PI * 1.05, Math.PI * 0.9, Math.PI * 0.30, Math.PI * 0.24),
    hairM, [0, 0.012, 0.002], [0, 0, 0], [1.02, 1.10, 0.99]);
  add(head, sph(0.040, 8, 6), hairM, [-0.062, 0.052, 0.058], [0.2, 0, 0], [0.85, 0.75, 0.8]);
  add(head, sph(0.034, 8, 6), hairM, [0.060, 0.048, 0.056], [0.2, 0, 0], [0.85, 0.7, 0.8]);

  /* --------------------------------------------------------------- mantle */
  // tailored shoulder mantle over the cloak: short, open front, brass hem
  mantle(cfg, {
    parent: out, tag: 'mantle-rani', cloth: cfg.coatDark,
    top: 1.488, hem: 1.245,
    rTop: 0.150, rShoulder: 0.226, rMid: 0.258, rHem: 0.272,
    gap: 0.95, clasp: false,
    crest: 'compass', badgeX: -0.155, badgeY: 1.398, badgeZ: 0.120,
  });

  /* ---------------------------------------------------------------- hands */
  // right hand carries the lantern, forearm slightly forward
  arms.R.elbow.rotation.x = -0.30;
  arms.R.wrist.rotation.x = -0.10;
  arms.R.root.rotation.z = -0.10;
  const lamp = lantern({ brass: cfg.brass, brass2: cfg.brass2, glass: cfg.lampGlass, scale: 1.0 });
  lamp.position.set(0.004, -0.075, 0.012);
  arms.R.hand.add(lamp);
  arms.R.hand.rotation.x = 0.12;

  // left glove: strap detail
  add(arms.L.wrist, boxG(0.020, 0.014, 0.060), mat(cfg.trim, { rough: 0.55 }), [0.050, 0.010, 0]);

  return { model: out, legs, arms, lamp: lamp.getObjectByName('lampGlass') };
}