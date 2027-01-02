import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("hero links to a downloadable PDF", () => {
  const hero = readFileSync("src/components/ClassicPortfolioView.tsx", "utf8");
  const file = "Yashif-Victoriawan-CV.pdf";
  assert.ok(hero.includes(`href="/${file}" download`));
  assert.equal(readFileSync(`public/${file}`).subarray(0, 5).toString(), "%PDF-");
});

test("arrival poster is a WebP served from public", () => {
  const css = readFileSync("src/components/CastleArrival.module.css", "utf8");
  assert.ok(css.includes("/castle-arrival.webp"));
  assert.equal(readFileSync("public/castle-arrival.webp").subarray(8, 12).toString(), "WEBP");
});
