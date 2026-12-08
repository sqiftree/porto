import * as THREE from 'three';
import { add, loft, mat, sph } from './geo.mjs';
import { palettes } from './palette.mjs';

// A fitted hairline, short over the brow and longer behind the ear.
function hairCap(rani) {
  const geo = sph(1, 24, 12), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const angle = Math.atan2(p.getX(i), p.getZ(i));
    const t = geo.attributes.uv.getX(i);
    const a = Math.abs(p.getY(i)) > 0.999 ? (t - 0.25) * 2 * Math.PI : angle;
    const front = Math.max(0, Math.cos(a));
    const end = 2.12 - front * (rani ? 1.14 : 1.23) + (rani ? 0.24 : 0.11) * Math.sin(2 * a) * front;
    const lat = (1 - geo.attributes.uv.getY(i)) * end;
    p.setXYZ(i, 0.102 * Math.sin(lat) * Math.sin(a), 0.014 + 0.111 * Math.cos(lat), -0.005 + 0.103 * Math.sin(lat) * Math.cos(a));
  }
  geo.computeVertexNormals();
  return geo;
}

export function applyPortrait(model, id) {
  const head = model.getObjectByName('explorer-head');
  // Original parts stay attached so the rig still owns and disposes their resources.
  for (const child of head.children) child.visible = false;
  const rani = id === 'rani';
  const { skin, hair } = palettes[id];
  const flesh = mat(skin, { flat: false });
  const locks = mat(hair, { flat: false, double: true });
  const dark = mat(rani ? '#462c29' : '#312320');
  const rings = [
    [-0.112, rani ? 0.020 : 0.037, 0.040], [-0.096, rani ? 0.046 : 0.067, 0.063],
    [-0.065, rani ? 0.070 : 0.085, 0.084], [-0.027, 0.091, 0.094],
    [0.016, rani ? 0.096 : 0.099, 0.097], [0.060, 0.089, 0.086], [0.090, 0.071, 0.067], [0.111, 0.039, 0.034],
  ].map(([y, rx, rz]) => ({ y, rx, rz }));
  add(head, loft(rings, 24), flesh).name = 'portrait-sculpt';
  add(head, loft([
    { y: -0.173, rx: 0.051, rz: 0.048 },
    { y: -0.131, rx: 0.044, rz: 0.043 },
    { y: -0.082, rx: 0.049, rz: 0.046 },
  ], 18), flesh, [0, 0, -0.009]);
  function surface(x, y) {
    const n = Math.max(1, rings.findIndex(r => r.y >= y));
    const a = rings[n - 1], b = rings[n], t = (y - a.y) / (b.y - a.y);
    return (a.rz + t * (b.rz - a.rz)) * Math.sqrt(Math.max(0, 1 - (x / (a.rx + t * (b.rx - a.rx))) ** 2));
  }
  // Small curved ribbons follow the cheek, rather than hovering on a flat plane.
  function ribbon(points, widths, material, lift = 0.0015) {
    const v = [], idx = [];
    points.forEach(([x, y], i) => {
      for (const sign of [-1, 1]) {
        const yy = y + sign * widths[i];
        v.push(x, yy, surface(x, yy) + lift);
      }
      if (i) { const n = i * 2; idx.push(n-2, n, n-1, n-1, n, n+1); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
    return add(head, g, material);
  }
  function blob(x, y, z, scale, material, rot = 0) {
    return add(head, sph(1, 16, 10), material, [x,y,z], [0,0,rot], scale);
  }
  const ivory = mat('#F1DDC6', { flat: false }), iris = mat(rani ? '#654031' : '#493529', { flat: false });
  const pupil = mat('#271E1C'), highlight = mat('#FFF3D8');
  for (const s of [-1,1]) {
    blob(s*0.094,-0.010,-0.001,[0.015,0.025,0.014], flesh, -s*0.18);
    const x = s*0.039, y = rani ? 0.007 : 0.005;
    const h = rani ? 0.0108 : 0.0088;
    const eye = new THREE.Group(); head.add(eye); eye.position.set(x,y,surface(x,y)-0.0008); eye.rotation.y = s*0.38;
    add(eye,sph(1,16,10),ivory,[0,0,0],[0,0,s*0.06],[0.022,h,0.005]);
    add(eye,sph(1,16,10),iris,[0,0,0.003],[0,0,0],[h*0.9,h*0.96,0.0035]);
    add(eye,sph(1,12,8),pupil,[0,0,0.006],[0,0,0],[h*0.48,h*0.64,0.0017]);
    add(eye,sph(1,8,6),highlight,[-0.003,0.0036,0.0078],[0,0,0],[0.0025,0.0025,0.001]);
    const arch = rani ? 0.035 : 0.031;
    const brow = [[0.018,0.027],[0.031,arch],[0.049,arch+0.001],[0.064,0.025]].map(([u,v])=>[u*s,v]);
    if (s < 0) brow.reverse();
    const widths = rani ? [0.002,0.0038,0.003,0.0007] : [0.0042,0.0055,0.0042,0.0015];
    ribbon(brow,s<0? widths.reverse():widths,dark);
  }
  blob(0,-0.019,0.094,[rani?0.010:0.014,0.023,0.011],flesh);
  blob(0,-0.029,0.101,[rani?0.012:0.016,0.009,0.013],flesh);
  const lip = mat(rani ? '#A35852' : '#804A3F');
  const smile = [[-0.032,-0.054],[-0.020,-0.060],[0,-0.063],[0.019,-0.060],[0.032,rani?-0.054:-0.051]];
  ribbon(smile,[0.001,0.0032,0.0043,0.0032,0.001],lip,0.0018);
  ribbon(smile.map(([x,y])=>[x,y+0.001]),[0.0006,0.001,0.0013,0.001,0.0006],dark,0.0031);
  add(head,hairCap(rani),locks);
  if (rani) {
    blob(0.035,-0.030,-0.094,[0.061,0.057,0.057],locks,-0.3);
    blob(-0.087,-0.002,0.031,[0.016,0.060,0.020],locks,-0.18);
    blob(0.092,0.008,0.018,[0.013,0.043,0.017],locks,0.12);
  } else {
    blob(-0.023,0.102,0.019,[0.062,0.031,0.051],locks,-0.22);
    blob(0.031,0.095,0.032,[0.048,0.029,0.046],locks,0.30);
  }
}
