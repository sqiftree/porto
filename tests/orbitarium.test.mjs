import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function readSource(relPath) {
  return readFileSync(resolve(root, relPath), "utf8");
}

describe("Orbitarium: data & isolasi rute", () => {
  it("memetakan satu node per proyek dari projectsData", () => {
    const orbit = readSource("src/data/orbitarium.ts");
    const projects = readSource("src/data/projects.ts");
    // orbitarium memetakan projectsData satu-ke-satu
    assert.match(orbit, /projectsData\.map\(\(project,\s*index\)/, "harus memetakan projectsData");
    // tiap id proyek di katalog unik
    const ids = [...projects.matchAll(/^\s*id:\s*"([^"]+)"/gm)].map((m) => m[1]);
    assert.ok(ids.length >= 3, `diharapkan >= 3 proyek, dapat ${ids.length}`);
    assert.equal(new Set(ids).size, ids.length, "id proyek tidak boleh ganda");
    // orbitarium menetapkan projectId: project.id (bukan literal)
    assert.match(orbit, /projectId:\s*project\.id/, "projectId harus dari project.id");
  });

  it("node diturunkan dari projectsData (bukan data quest)", () => {
    const orbit = readSource("src/data/orbitarium.ts");
    assert.match(orbit, /projectsData\.map/, "memakai projectsData");
    assert.match(orbit, /coverAccent/, "memakai field proyek");
    assert.ok(!orbit.includes("portfolioQuests"), "tidak boleh memuat data quest");
    assert.ok(!orbit.includes("quest"), "tidak boleh memuat logika quest");
  });

  it("setiap node punya radius positif dan bertambah", () => {
    const orbit = readSource("src/data/orbitarium.ts");
    // rumus radius harus bertambah seiring index
    assert.match(orbit, /radius\s*=\s*[\d.]+\s*\+\s*index\s*\*\s*[\d.]+/, "radius = base + index * delta");
    const base = parseFloat(orbit.match(/radius\s*=\s*([\d.]+)/)[1]);
    const delta = parseFloat(orbit.match(/radius\s*=\s*[\d.]+\s*\+\s*index\s*\*\s*([\d.]+)/)[1]);
    assert.ok(base > 0 && delta > 0, "base dan delta radius harus positif");
  });

  it("komponen terisolasi dari state gameplay", () => {
    const comp = readSource("src/components/Orbitarium.tsx");
    assert.match(comp, /OrbitControls/, "pakai kamera bebas");
    assert.match(comp, /sphereGeometry/, "planet berbentuk bola");
    const forbidden = ["CastleArchitecture", "Medallion", "chamber", "localStorage", "useEffect"];
    for (const word of forbidden) {
      assert.ok(!comp.includes(word), `Orbitarium tidak boleh memakai ${word}`);
    }
  });

  it("rute isolasi terdaftar dan menautkan kembali ke kastel", () => {
    const page = readSource("src/app/orbitarium/page.tsx");
    assert.match(page, /OrbitariumScene/, "merender scene");
    assert.match(page, /href="\/"/, "punya tautan kembali ke kastel");
    assert.match(page, /ProjectModal/, "bisa membuka detail proyek");
  });
});
