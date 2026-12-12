import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { Box3, DoubleSide, Vector3 } from 'three';
import { buildExplorer } from '../src/game/explorers/rig.mjs';

const built = new Map();
for (const id of ['rani', 'damar']) {
  const rig = buildExplorer(id, '#ffbb44');
  built.set(id, rig);
}

after(() => { for (const rig of built.values()) rig.dispose(); });

const hems = {};

for (const id of ['rani', 'damar']) test(`${id}: tailored shoulder mantle with brass hem and own crest`, () => {
  const rig = built.get(id);
  rig.model.updateMatrixWorld(true);
  const mantle = rig.model.getObjectByName(`mantle-${id}`);
  assert.ok(mantle?.isMesh, 'mantle mesh present');
  assert.equal(mantle.material.side, DoubleSide, 'cloth is visible from inside the open front');

  const trim = rig.model.getObjectByName(`mantle-${id}-trim`);
  assert.ok(trim?.isMesh, 'sewn brass hem present');

  const box = new Box3().setFromObject(mantle);
  const size = box.getSize(new Vector3());
  assert.ok(box.min.y > 1.15 && box.max.y < 1.52, 'mantle stays on the shoulders');
  assert.ok(size.x < 0.6 && size.z < 0.4, 'mantle stays a short capelet');
  hems[id] = box.min.y;

  const crest = rig.model.getObjectByName(id === 'rani' ? 'crest-compass' : 'crest-relic');
  assert.ok(crest, `${id} crest present`);
  assert.ok(crest.children.length >= 3, 'crest is built, not a flat decal');
  const at = crest.getWorldPosition(new Vector3());
  assert.ok(at.z > 0.1, 'crest sits on the front panel');
  assert.ok(id === 'rani' ? at.x < 0 : at.x > 0, 'each badge sits on its own side');

  let tris = 0;
  for (const node of [mantle, trim, crest]) node.traverse(n => {
    if (!n.isMesh) return;
    const g = n.geometry;
    tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
  });
  assert.ok(tris < 1400, `mantle stays light (${tris} tris)`);
});

test('the two silhouettes differ: Rani drapes lower than Damar', () => {
  assert.ok(hems.rani < hems.damar - 0.04, `${hems.rani} vs ${hems.damar}`);
});

for (const id of ['rani', 'damar']) test(`${id}: face, rig, lamp and portrait untouched`, () => {
  const rig = built.get(id);
  const portraits = [];
  rig.model.traverseVisible(n => { if (n.name === 'portrait-sculpt' && n.isMesh) portraits.push(n); });
  assert.equal(portraits.length, 1);
  assert.equal(rig.legs.length, 2);
  assert.ok(rig.lamp?.isMesh);
  rig.pose(0.4, 0.03);
  assert.notEqual(rig.legs[0].rotation.x, 0);
  rig.setLit(true);
  assert.ok(rig.lamp.material.emissiveIntensity > 0);
  const size = new Box3().setFromObject(rig.model).getSize(new Vector3());
  assert.ok(size.y > 1.72 && size.y < 1.85, 'full-height model preserved');
});
for (const id of ['rani', 'damar']) test(`${id}: woven mantle has UVs, relief and a disposable atlas`, () => {
  const rig = buildExplorer(id, '#ffbb44');
  const { geometry, material } = rig.model.getObjectByName(`mantle-${id}`);
  assert.equal(geometry.attributes.uv?.count, geometry.attributes.position.count);
  assert.ok(material.map?.isDataTexture);
  assert.ok(material.bumpMap?.isDataTexture);
  const disposed = new Set();
  for (const tex of [material.map, material.bumpMap]) tex.addEventListener('dispose', () => disposed.add(tex));
  rig.dispose();
  assert.equal(disposed.size, 2);
});

for (const [id, name] of [['rani', 'cloak-rani'], ['damar', 'surcoat-damar']]) {
  test(`${id}: embroidered outer layer stays clear of the boots`, () => {
    const garment = built.get(id).model.getObjectByName(name);
    assert.ok(garment?.material.map?.isDataTexture, name);
    const uv = garment.geometry.attributes.uv;
    assert.equal(uv.count, garment.geometry.attributes.position.count);
    const { min } = new Box3().setFromObject(garment);
    assert.ok(min.y > 0.35 && min.y < 0.80);
  });
}
