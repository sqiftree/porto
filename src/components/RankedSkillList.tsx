"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, ExternalLink, Layers } from "lucide-react";
import {
  RankedSkill,
  SkillTier,
  skillCategories,
  topSkillsData,
} from "@/data/skills";
import { Project, projectsData } from "@/data/projects";

interface RankedSkillListProps {
  limit?: number;
  showFilters?: boolean;
  compact?: boolean;
  onSelectProject?: (project: Project) => void;
}

const CATEGORY_LABELS: Record<(typeof skillCategories)[number], string> = {
  All: "Semua",
  "Frontend & Web": "Frontend & Web",
  "Systems & UAV": "UAV & Telemetri",
  "QA & Testing": "Validasi & QA",
  "Languages & Tools": "Bahasa & Tooling",
};

function getTierBadgeClass(tier: SkillTier): string {
  if (tier === "Utama") {
    return "bg-gold/15 border-gold/50 text-gold-light";
  }
  if (tier === "Aktif") {
    return "bg-frost/15 border-frost/45 text-frost";
  }
  return "bg-crypt border-border text-muted";
}

export function RankedSkillList({
  limit,
  showFilters = true,
  compact = false,
  onSelectProject,
}: RankedSkillListProps) {
  const [activeCategory, setActiveCategory] =
    useState<(typeof skillCategories)[number]>("All");

  const projectMap = useMemo(() => {
    const map = new Map<string, Project>();
    for (const proj of projectsData) {
      map.set(proj.id, proj);
    }
    return map;
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: topSkillsData.length };
    for (const cat of skillCategories) {
      if (cat !== "All") {
        counts[cat] = topSkillsData.filter((s) => s.category === cat).length;
      }
    }
    return counts;
  }, []);

  const filteredSkills: RankedSkill[] = useMemo(() => {
    return topSkillsData
      .filter((skill) =>
        activeCategory === "All" ? true : skill.category === activeCategory
      )
      .slice(0, limit || topSkillsData.length);
  }, [activeCategory, limit]);

  return (
    <div className="gothic-panel rounded p-5 sm:p-6 space-y-5">
      {/* Header & Filter Bar */}
      <div className="flex flex-col gap-4 pb-4 border-b border-border/70">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-gold">
              <Layers className="w-3.5 h-3.5" />
              <span>Matriks Bukti Keahlian</span>
            </div>
            <h3 className="font-serif text-xl sm:text-2xl text-parchment">
              Kompetensi Berdasarkan Artefak Nyata
            </h3>
            <p className="text-xs text-muted leading-relaxed max-w-2xl">
              Tanpa bar persentase buatan. Setiap keahlian dipetakan langsung ke tingkat
              pemakaian dan bukti proyek yang bisa diperiksa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
            <span className="px-2 py-0.5 rounded border border-gold/50 bg-gold/15 text-gold-light">
              Utama: Dipakai berulang
            </span>
            <span className="px-2 py-0.5 rounded border border-frost/45 bg-frost/15 text-frost">
              Aktif: Teruji di proyek/tim
            </span>
            <span className="px-2 py-0.5 rounded border border-border bg-crypt text-muted">
              Fondasi: Akademik/eksplorasi
            </span>
          </div>
        </div>

        {showFilters && (
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter kategori keahlian"
          >
            {skillCategories.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  type="button"
                  aria-pressed={isSelected}
                  className={`px-3 py-1.5 rounded text-xs font-mono border transition-colors ${
                    isSelected
                      ? "bg-gold text-obsidian border-gold font-bold"
                      : "bg-obsidian/70 border-border text-muted hover:border-gold/60 hover:text-parchment"
                  }`}
                >
                  {CATEGORY_LABELS[cat]} ({categoryCounts[cat] ?? 0})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Evidence Cards */}
      <div className={compact ? "space-y-2.5" : "grid grid-cols-1 md:grid-cols-2 gap-3.5"}>
        {filteredSkills.map((skill) => {
          const formattedRank = String(skill.rank).padStart(2, "0");
          return (
            <article
              key={skill.name}
              className="rounded border border-border/80 bg-obsidian/70 hover:border-gold/50 transition-colors p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-crypt border border-border text-gold tabular-nums">
                      {formattedRank}
                    </span>
                    <div className="min-w-0">
                      <h4 className="font-serif text-lg text-parchment leading-snug">
                        {skill.name}
                      </h4>
                      <span className="text-[11px] font-mono text-muted block">
                        {skill.context}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded border text-[10px] font-mono uppercase tracking-wider flex-shrink-0 ${getTierBadgeClass(
                      skill.tier
                    )}`}
                  >
                    {skill.tier}
                  </span>
                </div>

                <p className="text-xs text-mid leading-relaxed">{skill.description}</p>
              </div>

              <div className="pt-2.5 border-t border-border/60 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-muted">Bukti:</span>
                  <span className="text-gold-light font-medium text-right">
                    {skill.evidenceSummary}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {skill.proofs.map((proof) => {
                    const linkedProject = proof.projectId
                      ? projectMap.get(proof.projectId)
                      : undefined;

                    if (linkedProject && onSelectProject) {
                      return (
                        <button
                          key={proof.label}
                          type="button"
                          onClick={() => onSelectProject(linkedProject)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-crypt border border-gold/35 text-parchment hover:border-gold hover:text-gold transition-colors"
                          title={`Buka studi kasus ${linkedProject.title}`}
                        >
                          <span>{proof.label}</span>
                          <ArrowUpRight className="w-3 h-3 text-gold" />
                        </button>
                      );
                    }

                    if (proof.href) {
                      return (
                        <a
                          key={proof.label}
                          href={proof.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-crypt border border-border text-parchment hover:border-gold hover:text-gold transition-colors"
                        >
                          <span>{proof.label}</span>
                          <ExternalLink className="w-3 h-3 text-gold" />
                        </a>
                      );
                    }

                    return (
                      <span
                        key={proof.label}
                        className="inline-flex items-center px-2 py-1 rounded text-[11px] font-mono bg-crypt/70 border border-border/70 text-muted"
                      >
                        {proof.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
