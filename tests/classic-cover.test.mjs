import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Sampul menampilkan navigasi bab tanpa label edisi', () => {
  const cover = readFileSync('src/components/ClassicPortfolioView.tsx', 'utf8');
  assert.equal(/\bedisi\b/i.test(cover), false);
  assert.match(cover, /aria-label="Daftar isi"/);
  assert.match(cover, /href=\{item.href\}/);
});
