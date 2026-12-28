import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function read(relPath) {
  return readFileSync(resolve(root, relPath), "utf8");
}

// Target yang benar-benar didefinisikan di Makefile (kolom pertama, diakhiri titik dua).
function makeTargets(makefile) {
  return new Set([...makefile.matchAll(/^([A-Za-z0-9_.-]+):/gm)].map((m) => m[1]));
}

// `make X` hanya dihitung kalau ditulis sebagai perintah: di dalam backtick atau blok kode.
function documentedTargets(text) {
  const snippets = [];
  for (const m of text.matchAll(/`([^`\n]+)`/g)) snippets.push(m[1]);
  for (const m of text.matchAll(/^```[a-z]*\n([\s\S]*?)^```/gm)) snippets.push(m[1]);
  const found = new Set();
  for (const snippet of snippets) {
    for (const m of snippet.matchAll(/\bmake\s+([a-z][a-z0-9-]*)/g)) found.add(m[1]);
  }
  return found;
}

function docFiles() {
  const docs = readdirSync(resolve(root, "docs"))
    .filter((name) => name.endsWith(".md"))
    .map((name) => `docs/${name}`);
  return ["README.md", "COMMANDS.md", ...docs];
}

describe("Makefile: target yang dirujuk dokumentasi", () => {
  it("setiap perintah make di README, COMMANDS, dan docs ada target-nya", () => {
    const targets = makeTargets(read("Makefile"));
    const missing = [];
    for (const file of docFiles()) {
      for (const target of documentedTargets(read(file))) {
        if (!targets.has(target)) missing.push(`${file}: make ${target}`);
      }
    }
    assert.deepEqual(missing, []);
  });

  it("setiap target .PHONY muncul di make help kecuali help sendiri", () => {
    const makefile = read("Makefile");
    const phony = makefile.match(/^\.PHONY:[ \t]*(.+)$/m);
    assert.ok(phony, "Makefile harus punya baris .PHONY");
    const listed = new Set(
      [...makefile.matchAll(/make\s+([a-z][a-z0-9-]*)\s+-\s/g)].map((m) => m[1]),
    );
    const missing = phony[1].trim().split(/\s+/).filter((t) => t !== "help" && !listed.has(t));
    assert.deepEqual(missing, []);
  });

  it("target yang tidak ada tidak ikut terhitung", () => {
    const targets = makeTargets(read("Makefile"));
    assert.ok(targets.has("dev"), "Makefile harus punya target dev");
    assert.ok(!targets.has("tidak-ada"), "target karangan tidak boleh lolos");
  });
})
