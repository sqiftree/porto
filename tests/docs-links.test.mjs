import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function docFiles() {
  const docs = readdirSync(resolve(root, "docs"))
    .filter((name) => name.endsWith(".md"))
    .map((name) => "docs/" + name);
  return ["README.md", "COMMANDS.md", "WORKLOG.md", ...docs];
}

// Tautan relatif saja. Anchor, http, mailto, dan tel diabaikan.
function relativeTargets(text) {
  const out = [];
  for (const m of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const raw = m[1].trim().split("#")[0];
    if (!raw) continue;
    if (/^(https?:|mailto:|tel:)/.test(raw)) continue;
    out.push(raw);
  }
  return out;
}

describe("Dokumentasi: tautan relatif", () => {
  it("setiap tautan relatif menunjuk berkas yang ada", () => {
    const missing = [];
    for (const file of docFiles()) {
      const text = readFileSync(resolve(root, file), "utf8");
      for (const target of relativeTargets(text)) {
        const path = resolve(root, dirname(file), target);
        if (!existsSync(path)) missing.push(file + " -> " + target);
      }
    }
    assert.deepEqual(missing, []);
  });

  it("anchor dan tautan eksternal tidak ikut diperiksa", () => {
    const found = relativeTargets("[arsip](#arsip) [prd](docs/PRD.md) [situs](https://example.com)");
    assert.deepEqual(found, ["docs/PRD.md"]);
    assert.ok(!existsSync(resolve(root, "docs/tidak-ada.md")));
  });

  it("README memang punya tautan relatif", () => {
    const text = readFileSync(resolve(root, "README.md"), "utf8");
    assert.ok(relativeTargets(text).length > 0);
  });
})
