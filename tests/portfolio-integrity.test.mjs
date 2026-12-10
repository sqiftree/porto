import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const EM_DASH = "\u2014";

function walkFiles(dirPath, extensions = null) {
  const collected = [];
  if (!fs.existsSync(dirPath)) return collected;

  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collected.push(...walkFiles(fullPath, extensions));
    } else if (
      entry.isFile() &&
      (!extensions || extensions.includes(path.extname(entry.name)))
    ) {
      collected.push(fullPath);
    }
  }
  return collected.sort();
}

async function importTsDataModule(relPath) {
  const absPath = path.join(ROOT_DIR, relPath);
  const source = fs.readFileSync(absPath, "utf8");
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      strict: true,
    },
  });
  const encoded = Buffer.from(transpiled.outputText, "utf8").toString("base64");
  return import(`data:text/javascript;base64,${encoded}`);
}

function assertValidPublicUrl(rawUrl, contextLabel) {
  assert.equal(typeof rawUrl, "string", `${contextLabel} harus berupa string`);
  assert.ok(rawUrl.trim().length > 0, `${contextLabel} tidak boleh string kosong`);

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    assert.fail(`${contextLabel} bukan URL valid: ${rawUrl}`);
  }

  assert.ok(
    parsed.protocol === "https:" || parsed.protocol === "http:",
    `${contextLabel} harus memakai protokol http/https: ${rawUrl}`
  );
  assert.ok(parsed.hostname.length > 0, `${contextLabel} harus punya hostname: ${rawUrl}`);
  assert.notEqual(
    parsed.hostname,
    "example.com",
    `${contextLabel} tidak boleh memakai domain placeholder example.com`
  );
}

test("seluruh kode sumber, data, dan dokumentasi wajib ada serta bebas karakter em-dash (U+2014)", () => {
  const requiredSingleFiles = [
    "README.md",
    "WORKLOG.md",
    "COMMANDS.md",
    "docs/PRD.md",
    "docs/UI_UX_PLAN.md",
    "public/models/CREDITS.md",
  ];

  for (const rel of requiredSingleFiles) {
    const abs = path.join(ROOT_DIR, rel);
    assert.ok(fs.existsSync(abs), `File wajib belum tersedia: ${rel}`);
    const content = fs.readFileSync(abs, "utf8");
    assert.ok(content.trim().length > 0, `File wajib tidak boleh kosong: ${rel}`);
  }

  const targetFiles = [
    ...walkFiles(path.join(ROOT_DIR, "src", "data"), [".ts", ".tsx"]),
    ...walkFiles(path.join(ROOT_DIR, "src", "components"), [".ts", ".tsx"]),
    ...walkFiles(path.join(ROOT_DIR, "src", "app"), [".ts", ".tsx", ".css"]),
    ...walkFiles(path.join(ROOT_DIR, "src", "game"), [".ts", ".tsx"]),
    ...walkFiles(path.join(ROOT_DIR, "docs"), [".md"]),
    ...walkFiles(path.join(ROOT_DIR, "tests"), [".mjs", ".js", ".ts"]),
    ...requiredSingleFiles.map((rel) => path.join(ROOT_DIR, rel)),
  ];

  const uniqueFiles = [...new Set(targetFiles)];
  assert.ok(uniqueFiles.length >= 35, "Jumlah file yang diperiksa harus mencakup seluruh modul utama");

  const violations = [];
  for (const filePath of uniqueFiles) {
    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (line.includes(EM_DASH)) {
        violations.push(`${path.relative(ROOT_DIR, filePath)}:${idx + 1}`);
      }
    });
  }

  assert.deepEqual(
    violations,
    [],
    `Ditemukan karakter em-dash terlarang pada: ${violations.join(", ")}`
  );
});

test("src/data/skills.ts dan komponen skill bebas persentase palsu serta semua bukti valid", async () => {
  const skillsRaw = fs.readFileSync(path.join(ROOT_DIR, "src/data/skills.ts"), "utf8");
  const rankedListRaw = fs.readFileSync(
    path.join(ROOT_DIR, "src/components/RankedSkillList.tsx"),
    "utf8"
  );
  const statBarRaw = fs.readFileSync(path.join(ROOT_DIR, "src/components/StatBar.tsx"), "utf8");

  assert.equal(
    /\blevel\s*:\s*\d+/i.test(skillsRaw),
    false,
    "src/data/skills.ts tidak boleh memiliki properti level numerik"
  );
  assert.equal(
    /\b(?:percent|percentage|proficiency)\s*:/i.test(skillsRaw),
    false,
    "src/data/skills.ts tidak boleh memiliki properti persentase kemahiran"
  );
  assert.equal(
    /\b\d{1,3}\s*%/.test(skillsRaw),
    false,
    "src/data/skills.ts tidak boleh memuat angka persentase"
  );
  assert.equal(
    /width:\s*`\$\{[^}]+\}%`/.test(rankedListRaw),
    false,
    "RankedSkillList.tsx tidak boleh merender progress bar persentase"
  );
  assert.equal(
    /\b\d{1,3}\s*%/.test(statBarRaw),
    false,
    "StatBar.tsx tidak boleh menampilkan angka persentase statis"
  );

  const skillsMod = await importTsDataModule("src/data/skills.ts");
  const projectsMod = await importTsDataModule("src/data/projects.ts");

  const { topSkillsData, capabilityRadarData, skillCategories } = skillsMod;
  const { projectsData } = projectsMod;

  assert.ok(Array.isArray(topSkillsData) && topSkillsData.length >= 6);
  assert.ok(Array.isArray(projectsData) && projectsData.length === 4);

  const projectIds = new Set(projectsData.map((p) => p.id));
  const validCategories = new Set(skillCategories.filter((c) => c !== "All"));
  const validTiers = new Set(["Utama", "Aktif", "Fondasi"]);
  const forbiddenSkillKeys = ["level", "percent", "percentage", "proficiency", "score"];

  topSkillsData.forEach((skill, idx) => {
    assert.ok(skill && typeof skill === "object", `Item skill ke-${idx} tidak valid`);
    assert.equal(skill.rank, idx + 1, `Rank skill ${skill.name} harus berurutan`);
    assert.ok(skill.name.trim().length > 0, "Nama skill wajib diisi");
    assert.ok(validCategories.has(skill.category), `Kategori tidak dikenal pada ${skill.name}`);
    assert.ok(validTiers.has(skill.tier), `Tier tidak valid pada ${skill.name}: ${skill.tier}`);
    assert.ok(skill.context.trim().length > 0, `Context kosong pada ${skill.name}`);
    assert.ok(
      skill.evidenceSummary.trim().length > 0,
      `evidenceSummary kosong pada ${skill.name}`
    );
    assert.ok(skill.description.trim().length > 0, `Deskripsi kosong pada ${skill.name}`);

    for (const forbidden of forbiddenSkillKeys) {
      assert.equal(
        forbidden in skill,
        false,
        `Skill ${skill.name} masih memiliki field terlarang '${forbidden}'`
      );
    }

    assert.ok(
      Array.isArray(skill.proofs) && skill.proofs.length >= 1,
      `Skill ${skill.name} wajib memiliki minimal 1 bukti (proofs)`
    );

    let hasVerifiableLinkOrProject = false;
    for (const proof of skill.proofs) {
      assert.ok(
        typeof proof.label === "string" && proof.label.trim().length > 0,
        `Label bukti pada ${skill.name} tidak boleh kosong`
      );

      if (proof.projectId !== undefined) {
        assert.ok(
          projectIds.has(proof.projectId),
          `proof.projectId '${proof.projectId}' pada skill '${skill.name}' tidak ditemukan di projectsData`
        );
        hasVerifiableLinkOrProject = true;
      }

      if (proof.href !== undefined) {
        assertValidPublicUrl(proof.href, `proof.href pada skill '${skill.name}'`);
        hasVerifiableLinkOrProject = true;
      }
    }

    if (skill.tier === "Utama" || skill.tier === "Aktif") {
      assert.equal(
        hasVerifiableLinkOrProject,
        true,
        `Skill tier ${skill.tier} ('${skill.name}') wajib menautkan minimal 1 projectId atau href`
      );
    }
  });

  assert.ok(Array.isArray(capabilityRadarData) && capabilityRadarData.length === 6);
  for (const axisItem of capabilityRadarData) {
    assert.equal(axisItem.fullMark, 4, `Sumbu ${axisItem.axis} wajib memakai skala maksimum 4`);
    assert.ok(
      Number.isInteger(axisItem.value) && axisItem.value >= 1 && axisItem.value <= 4,
      `Nilai sumbu ${axisItem.axis} harus bilangan bulat 1..4, bukan persentase`
    );
    assert.ok(axisItem.tierLabel.trim().length > 0, `tierLabel kosong pada ${axisItem.axis}`);
    assert.ok(axisItem.basis.trim().length > 10, `basis bukti terlalu pendek pada ${axisItem.axis}`);
  }
});

test("lampiran visual proyek menyertakan gambar lokal, keterangan dan sumber publik", async () => {
  const { projectsData } = await importTsDataModule("src/data/projects.ts");
  assert.ok(projectsData.find((p) => p.id === "tapclinic")?.caseStudy.figures?.length >= 2,
    "Alur TapClinic harus bisa dilihat tanpa keluar dari portofolio");
  for (const project of projectsData) {
    for (const figure of project.caseStudy.figures ?? []) {
      assert.match(figure.src, /^\/evidence\/[\w-]+\.png$/);
      const png = fs.readFileSync(path.join(ROOT_DIR, "public", figure.src));
      assert.equal(png.toString("hex", 0, 8), "89504e470d0a1a0a");
      assert.ok(figure.alt.trim() && figure.caption.trim());
      assertValidPublicUrl(figure.source, `${project.id}.figure.source`);
    }
  }
});

test("sertifikat terbit punya foto lokal, terpisah dari studi Coursera", async () => {
  const { certificates, ongoingStudy } = await importTsDataModule("src/data/certifications.ts");
  assert.equal(ongoingStudy.provider, "Coursera");
  assert.equal(ongoingStudy.count, 3);
  assert.ok(certificates.length >= 5);
  assert.equal(new Set(certificates.map((item) => item.photo)).size, certificates.length);
  for (const item of certificates) {
    assert.ok(item.title.trim() && item.issuer.trim());
    assert.notEqual(item.issuer, ongoingStudy.provider);
    assert.ok(!("credentialUrl" in item));
    assert.match(item.photo, /^\/certificates\/[a-z0-9-]+\.jpg$/);
    const photo = fs.readFileSync(path.join(ROOT_DIR, "public", item.photo));
    assert.equal(photo.toString("hex", 0, 3), "ffd8ff");
  }
});

test("src/data/projects.ts dan qa-report.ts konsisten, tautan jujur, serta marker TODO(isi) terjaga", async () => {
  const projectsRaw = fs.readFileSync(path.join(ROOT_DIR, "src/data/projects.ts"), "utf8");
  const projectsMod = await importTsDataModule("src/data/projects.ts");
  const qaMod = await importTsDataModule("src/data/qa-report.ts");

  const { projectsData } = projectsMod;
  const { testCasesData, qaMetrics } = qaMod;

  const rawIdMatches = projectsRaw.match(/^\s*id:\s*"[^"]+"/gm) || [];
  assert.equal(
    projectsData.length,
    rawIdMatches.length,
    "Panjang projectsData harus sama dengan jumlah deklarasi id (tidak boleh ada elemen kosong)"
  );

  const seenIds = new Set();
  for (const project of projectsData) {
    assert.ok(project && typeof project === "object", "Entri proyek harus berupa objek");
    assert.equal(seenIds.has(project.id), false, `Duplikasi id proyek: ${project.id}`);
    seenIds.add(project.id);

    assert.ok(project.title.trim().length > 0, `Judul kosong pada ${project.id}`);
    assert.ok(project.tagline.trim().length > 0, `Tagline kosong pada ${project.id}`);
    assert.ok(Array.isArray(project.stack) && project.stack.length >= 1);
    assert.ok(project.caseStudy.problem.trim().length > 0);
    assert.ok(project.caseStudy.solution.trim().length > 0);
    assert.ok(project.caseStudy.myContribution.length >= 1);
    assert.ok(project.caseStudy.results.length >= 1);
    assert.ok(project.caseStudy.lessons.trim().length > 0);

    const candidateLinks = [
      ["repoUrl", project.repoUrl],
      ["links.github", project.caseStudy.links.github],
      ["links.demo", project.caseStudy.links.demo],
      ["links.docs", project.caseStudy.links.docs],
      ["testFile", project.caseStudy.testFile],
    ];

    for (const [field, urlVal] of candidateLinks) {
      if (urlVal !== undefined) {
        assertValidPublicUrl(urlVal, `${project.id}.${field}`);
        const normalized = urlVal.replace(/\/+$/, "");
        assert.notEqual(
          normalized,
          "https://github.com/sqiftree",
          `${project.id}.${field} tidak boleh mengarah ke halaman profil umum sebagai pengganti repo`
        );
      }
    }
  }

  // Pastikan marker komentar TODO(isi) tetap utuh pada klaim yang belum bersumber primer
  const todoCommentMatches = projectsRaw.match(/\/\/\s*TODO\(isi\):\s*\S+/g) || [];
  assert.equal(
    todoCommentMatches.length,
    4,
    `src/data/projects.ts harus mempertahankan 4 komentar TODO(isi) yang jujur (ditemukan: ${todoCommentMatches.length})`
  );

  // Pastikan tidak ada marker TODO/placeholder bocor ke string yang dirender ke pengguna
  const serializedPublicData = JSON.stringify({
    projectsData,
    testCasesData,
    qaMetrics,
  });
  const brokenPlaceholderPatterns = [
    /TODO\(isi\)/i,
    /\bFIXME\b/i,
    /\bLorem ipsum\b/i,
    /\bTBD\b/,
    /\{\{[^}]+\}\}/,
    /\[INSERT/i,
  ];
  for (const pattern of brokenPlaceholderPatterns) {
    assert.equal(
      pattern.test(serializedPublicData),
      false,
      `Data publik yang dirender ke UI tidak boleh mengandung placeholder mentah (${pattern})`
    );
  }

  // Pastikan tidak ada penanda TODO() kosong atau rusak di seluruh src/data/
  for (const dataFile of walkFiles(path.join(ROOT_DIR, "src", "data"), [".ts"])) {
    const raw = fs.readFileSync(dataFile, "utf8");
    const bareTodos = raw.match(/TODO(?!\(isi\):\s*\S)/g) || [];
    assert.deepEqual(
      bareTodos,
      [],
      `Ditemukan placeholder TODO rusak/tanpa format TODO(isi): di ${path.relative(ROOT_DIR, dataFile)}`
    );
  }

  assert.equal(qaMetrics.checksCount, testCasesData.length);
  for (const tc of testCasesData) {
    assert.ok(tc.status === "TERVERIFIKASI" || tc.status === "AKTIF");
  }
});
