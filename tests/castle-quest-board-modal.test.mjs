import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

test("modal quest board dari kastel memakai quest board yang sama tanpa duplikasi data", () => {
  const modal = fs.readFileSync(path.join(ROOT, "src/game/CastleQuestBoardModal.tsx"), "utf8");
  assert.match(modal, /import \{ PortfolioQuestBoard \} from "@\/components\/PortfolioQuestBoard"/);
  assert.doesNotMatch(modal, /portfolioQuests|QuestCard|localStorage/);
  assert.match(modal, /role="dialog"/);
  assert.match(modal, /aria-modal="true"/);
});

test("pintu masuk quest board dari kastel terpasang dan tidak mengubah state gameplay", () => {
  const hud = fs.readFileSync(path.join(ROOT, "src/game/CastleHUD.tsx"), "utf8");
  assert.match(hud, /onOpenQuestBoard: \(\) => void;/);
  assert.match(hud, /onClick=\{onOpenQuestBoard\}/);
  assert.match(hud, /\[Q\] quest/);

  const root = fs.readFileSync(path.join(ROOT, "src/game/CastleGameRoot.tsx"), "utf8");
  assert.match(root, /questBoardOpen/);
  assert.match(root, /anyModalOpen = mapOpen \|\| labyrinthOpen \|\| activePanel !== null \|\| projectModalOpen \|\| questBoardOpen/);
  assert.match(root, /<CastleQuestBoardModal/);
  // Modal quest board tidak boleh menulis progres gameplay
  assert.doesNotMatch(root, /setLeiCount\(\(v\) => v \+ 1\)[^;]*questBoard/);
});
