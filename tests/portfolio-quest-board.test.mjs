import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = process.cwd();

async function importQuestData() {
  const source = fs.readFileSync(path.join(ROOT, "src/data/portfolioQuests.ts"), "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(output).toString("base64")}`);
}

test("quest board memiliki tiga quest dengan status dan bukti yang valid", async () => {
  const { portfolioQuests, getQuestStatusLabel } = await importQuestData();
  assert.equal(portfolioQuests.length, 3);
  assert.deepEqual(new Set(portfolioQuests.map((quest) => quest.id)).size, 3);

  for (const quest of portfolioQuests) {
    assert.ok(quest.title.trim());
    assert.ok(["available", "in-progress", "complete"].includes(quest.status));
    assert.ok(quest.problem.trim());
    assert.ok(quest.contribution.length >= 1);
    assert.ok(quest.evidence.length >= 1);
    assert.ok(quest.outcome.trim());
    assert.ok(getQuestStatusLabel(quest.status).trim());
  }
});

test("komponen quest board terisolasi dan tidak mengambil alih state gameplay", () => {
  const component = fs.readFileSync(path.join(ROOT, "src/components/PortfolioQuestBoard.tsx"), "utf8");
  assert.match(component, /aria-labelledby="quest-board-title"/);
  assert.match(component, /aria-expanded=\{open\}/);
  assert.doesNotMatch(component, /localStorage|CastleGameRoot|Canvas|onSwitchToClassic/);
});

test("quest board terpasang pada mode baca klasik", () => {
  const page = fs.readFileSync(path.join(ROOT, "src/components/ClassicPortfolioView.tsx"), "utf8");
  assert.match(page, /import \{ PortfolioQuestBoard \}/);
  assert.match(page, /<PortfolioQuestBoard \/>/);
});
