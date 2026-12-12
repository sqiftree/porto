import * as THREE from 'three';

export const mat = (hex, o = {}) =>
  new THREE.MeshStandardMaterial({
    color: hex,
    roughness: o.rough ?? 0.86,
    metalness: o.metal ?? 0.0,
    flatShading: o.flat ?? true,
    side: o.double ? THREE.DoubleSide : THREE.FrontSide,
  });

export function add(parent, geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (Array.isArray(scl)) m.scale.set(...scl); else m.scale.setScalar(scl);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export const cyl = (rTop, rBot, h, seg = 12, open = false) =>
  new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, open);

export const boxG = (sx, sy, sz) => new THREE.BoxGeometry(sx, sy, sz);
export const sph = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h);
export const capG = (r, len, seg = 10) => new THREE.CapsuleGeometry(r, len, 4, seg);

/* Loft a stack of elliptical rings with optional vertical drape folds.
   rings: [{ y, rx, rz?, z?, fold?, phase? }] */
export function loft(rings, seg = 26, gap = 0, seed = 0) {
  // Build from bottom to top so every side faces out, including descending cloak rings.
  if (rings[0].y > rings[rings.length - 1].y) rings = [...rings].reverse();
  const v = [], idx = [];
  const gapHalf = gap / 2;
  const inGap = (t) => gap > 0 && (t < gapHalf || t > Math.PI * 2 - gapHalf);
  const point = (r, i) => {
    const t = (i / seg) * Math.PI * 2;
    const foldA = r.fold ?? 0;
    const ph = (r.phase ?? seed);
    const f = foldA
      ? 1 + foldA * (Math.sin(t * 7 + ph) * 0.78 + Math.sin(t * 13 + ph * 1.9) * 0.30)
      : 1;
    const rx = r.rx * f, rz = (r.rz ?? r.rx) * f;
    const wave = (r.wave ?? 0) * Math.cos(t * 7 + ph + 0.4);
    return [Math.sin(t) * rx, r.y + wave, Math.cos(t) * rz + (r.z ?? 0)];
  };
  for (const r of rings) for (let i = 0; i < seg; i++) v.push(...point(r, i));
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < seg; i++) {
      const t = (i / seg) * Math.PI * 2;
      const j = (i + 1) % seg;
      if (inGap(t) || inGap((j / seg) * Math.PI * 2)) continue;
      const a = r * seg + i, b = r * seg + j, c = (r + 1) * seg + j, d = (r + 1) * seg + i;
      idx.push(a, b, c, a, c, d);
    }
  }
  // Solid forms need lids; collars and open-front drapes must stay open.
  if (!gap) for (const r of [0, rings.length - 1]) {
    const edge = v.length / 3;
    for (let i = 0; i < seg; i++) v.push(...point(rings[r], i));
    const center = v.length / 3;
    v.push(0, rings[r].y, rings[r].z ?? 0);
    for (let i = 0; i < seg; i++) {
      const a = edge + i, b = edge + (i + 1) % seg;
      if (r === 0) idx.push(center, b, a); else idx.push(center, a, b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  // The opening hides the UV seam. Use actual heights so seams follow the hem.
  if (gap) {
    const uv = [];
    const height = rings[rings.length - 1].y - rings[0].y;
    for (const r of rings) for (let i = 0; i < seg; i++) {
      uv.push(i / seg, (r.y - rings[0].y) / height);
    }
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  }
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* simple tapered box (shoulder pads, boot shafts, straps) */
export function wedge(sx, sy, sz, topSX = 1, topSZ = 1) {
  const g = new THREE.BoxGeometry(sx, sy, sz, 1, 1, 1);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > 0) {
      p.setX(i, p.getX(i) * topSX);
      p.setZ(i, p.getZ(i) * topSZ);
    }
  }
  g.computeVertexNormals();
  return g;
}

/* panel: thin curved plate for armour/cloth facing */
export function plate(w, h, d, curve = 0.02) {
  const g = new THREE.BoxGeometry(w, h, d, 3, 3, 1);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, p.getZ(i) + curve * (1 - Math.pow(x / (w / 2), 2)));
  }
  g.computeVertexNormals();
  return g;
}

export function inst(geo, material, parent, place) {
  const m = new THREE.InstancedMesh(geo, material, place.length);
  const d = new THREE.Object3D();
  place.forEach((p, i) => {
    d.position.set(p[0], p[1], p[2]);
    d.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0);
    d.scale.setScalar(p[6] || 1);
    d.updateMatrix();
    m.setMatrixAt(i, d.matrix);
  });
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/* brass oil lantern, returns group centred on the bail (grip point) */
export function lantern(cfg) {
  const g = new THREE.Group();
  const brass = mat(cfg.brass, { rough: 0.34, metal: 0.85 });
  const brassDark = mat(cfg.brass2, { rough: 0.45, metal: 0.7 });
  const glass = new THREE.MeshStandardMaterial({
    color: cfg.glass, emissive: cfg.glass, emissiveIntensity: 1.9,
    roughness: 0.25, metalness: 0.0, transparent: true, opacity: 0.92,
  });
  const s = cfg.scale ?? 1;

  // bail handle (vertical ring gripped by the hand)
  add(g, new THREE.TorusGeometry(0.032 * s, 0.005 * s, 5, 14), brass, [0, -0.012 * s, 0], [Math.PI / 2, 0, 0]);
  add(g, cyl(0.030 * s, 0.036 * s, 0.020 * s, 8), brass, [0, -0.048 * s, 0]);
  add(g, cyl(0.043 * s, 0.052 * s, 0.020 * s, 10), brassDark, [0, -0.062 * s, 0]);
  add(g, cyl(0.040 * s, 0.040 * s, 0.092 * s, 8), glass, [0, -0.116 * s, 0]).name = "lampGlass";
  // cage ribs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    add(g, boxG(0.006 * s, 0.098 * s, 0.006 * s), brass,
      [Math.cos(a) * 0.041 * s, -0.116 * s, Math.sin(a) * 0.041 * s]);
  }
  add(g, cyl(0.044 * s, 0.050 * s, 0.016 * s, 10), brass, [0, -0.168 * s, 0]);
  add(g, cyl(0.036 * s, 0.026 * s, 0.014 * s, 8), brassDark, [0, -0.180 * s, 0]);
  // flame
  add(g, new THREE.ConeGeometry(0.012 * s, 0.040 * s, 6), glass, [0, -0.112 * s, 0]);
  return g;
}