"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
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
    return "border-gold/45 bg-gold/10 text-gold-light";
  }
  if (tier === "Aktif") {
    return "border-frost/40 bg-frost/10 text-frost";
  }
  return "border-border bg-obsidian/70 text-muted";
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

  const filteredSkills: RankedSkill[] = useMemo(() => {
    return topSkillsData
      .filter((skill) =>
        activeCategory === "All" ? true : skill.category === activeCategory
      )
      .slice(0, limit || topSkillsData.length);
  }, [activeCategory, limit]);

  return (
    <div className="space-y-6">
      {/* Minimalist Architectural Filter Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gold/20">
        {showFilters ? (
          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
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
                  className={`pb-2.5 border-b-2 text-xs font-mono uppercase tracking-[0.14em] transition-colors ${
                    isSelected
                      ? "border-gold text-gold-light font-semibold"
                      : "border-transparent text-muted hover:text-parchment"
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>
        ) : (
          <span className="pb-2.5 text-xs font-mono uppercase tracking-[0.18em] text-gold">
            Kompetensi &amp; Artefak
          </span>
        )}

        <div className="pb-2.5 flex items-center gap-3 text-[11px] font-mono text-muted">
          <span className="inline-flex items-center gap-1.5 text-gold-light">
            <span className="text-[8px]">&#9670;</span> Utama
          </span>
          <span className="inline-flex items-center gap-1.5 text-frost">
            <span className="text-[8px]">&#9671;</span> Aktif
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1 w-1 rounded-full bg-muted" /> Fondasi
          </span>
        </div>
      </div>

      {/* Evidence Plates */}
      <div className={compact ? "space-y-3" : "grid grid-cols-1 md:grid-cols-2 gap-4"}>
        {filteredSkills.map((skill, idx) => {
          const formattedRank = String(skill.rank).padStart(2, "0");
          return (
            <article
              key={`${activeCategory}-${skill.name}`}
              style={{ animationDelay: `${idx * 45}ms` }}
              className="editorial-card-enter medieval-plate p-5 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-display text-sm text-gold/75 tabular-nums flex-shrink-0">
                      {formattedRank}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl text-parchment leading-snug">
                        {skill.name}
                      </h3>
                      <span className="text-[11px] font-mono text-muted block mt-0.5">
                        {skill.context}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 border text-[10px] font-mono uppercase tracking-wider flex-shrink-0 ${getTierBadgeClass(
                      skill.tier
                    )}`}
                  >
                    {skill.tier}
                  </span>
                </div>

                <p className="text-xs text-mid leading-relaxed">{skill.description}</p>
              </div>

              <div className="pt-3 border-t border-gold/15 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-muted uppercase tracking-wider text-[10px]">Bukti</span>
                  <span className="text-gold-light text-right">{skill.evidenceSummary}</span>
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
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono bg-obsidian/80 border border-gold/30 text-parchment hover:border-gold hover:text-gold-light transition-colors"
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
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono bg-obsidian/80 border border-border text-parchment hover:border-gold hover:text-gold-light transition-colors"
                        >
                          <span>{proof.label}</span>
                          <ExternalLink className="w-3 h-3 text-gold" />
                        </a>
                      );
                    }

                    return (
                      <span
                        key={proof.label}
                        className="inline-flex items-center px-2.5 py-1 text-[11px] font-mono bg-obsidian/50 border border-border/60 text-muted"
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
