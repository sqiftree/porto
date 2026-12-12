import { buildA } from './charA.mjs';
import { buildB } from './charB.mjs';
import { palettes } from './palette.mjs';
import { applyPortrait } from './portrait.mjs';

export function buildExplorer(id, lanternColor) {
  const { model, legs, arms, lamp } = (id === 'damar' ? buildB : buildA)({ ...palettes[id], lampGlass: lanternColor });
  if (!lamp) throw new Error(`Missing lantern glass on explorer ${id}`);
  applyPortrait(model, id);
  const rest = [arms.L.root.rotation.x, arms.R.root.rotation.x];
  return {
    model, legs, lamp,
    pose(stride, bob) {
      legs[0].rotation.x = stride;
      legs[1].rotation.x = -stride;
      // Only the free arm counter-swings; the lantern hand stays planted.
      arms.L.root.rotation.x = rest[0] + (id === 'rani' ? -stride * 0.65 : 0);
      arms.R.root.rotation.x = rest[1] + (id === 'damar' ? stride * 0.65 : 0);
      model.position.y = bob;
    },
    setLit(on) { lamp.material.emissiveIntensity = on ? 1.9 : 0; },
    dispose() {
      const resources = new Set();
      model.traverse(node => {
        if (!node.isMesh) return;
        resources.add(node.geometry);
        resources.add(node.material);
        for (const texture of [node.material.map, node.material.bumpMap]) {
          if (texture?.isDataTexture) resources.add(texture);
        }
        if (node.isInstancedMesh) node.dispose();
      });
      for (const resource of resources) resource.dispose();
    },
  };
}
