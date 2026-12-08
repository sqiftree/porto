import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Nominal influence, not pixel brightness: matches Three's punctual falloff before BRDF/tone mapping.
function attenuated(light, d) {
  const cutoff = Math.max(0, 1 - (d / light.distance) ** 4) ** 2;
  return light.intensity * cutoff / (d ** light.decay);
}

test('lentera menguasai detail dekat tanpa menerangi seluruh aula', () => {
  const file = new URL('../src/game/lighting.json', import.meta.url);
  assert.ok(fs.existsSync(file), 'preset bersama untuk perbandingan isi ruang dan lentera');
  const { ambient, hemisphere, lantern } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const fill = ambient + hemisphere;
  assert.ok(fill > 0, 'jalur tidak bergantung pada lentera');
  assert.ok(attenuated(lantern, 2) > fill, 'pada 2 m lentera harus menambah detail');
  assert.ok(attenuated(lantern, 6) < fill * 0.12, 'pada 6 m lentera tidak menjadi lampu ruangan');
});
