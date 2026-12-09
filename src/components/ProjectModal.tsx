"use client";

import { useEffect } from "react";
import { Project } from "@/data/projects";
import { ProjectFigures } from "@/components/ProjectFigures";
import {
  X,
  ExternalLink,
  Github,
  BookOpen,
  CheckCircle,
  ArrowRight,
  Lightbulb,
  Target,
  FileText,
} from "lucide-react";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (project) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [project, onClose]);

  if (!project) return null;

  const { caseStudy } = project;
  const repoHref = caseStudy.links.github || project.repoUrl;

  return (
    <div
      className="castle-modal-backdrop z-[80]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="gothic-panel castle-corner-frame castle-modal-shell max-w-3xl shadow-2xl text-left text-parchment"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Ribbon */}
        <div className="flex-shrink-0 px-5 py-3.5 sm:px-6 sm:py-4 border-b border-border bg-obsidian/70 flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-crypt border border-border text-muted">
                {project.category}
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-gold/15 border border-gold/40 text-gold font-semibold">
                {project.scopeTag}
              </span>
              <span className="text-[11px] font-mono text-muted">{project.year}</span>
            </div>
            <h2 id="modal-title" className="font-serif text-xl sm:text-2xl text-parchment leading-snug">
              {project.title}
            </h2>
            <p className="text-xs sm:text-sm text-mid font-sans">{project.tagline}</p>
          </div>

          <button
            onClick={onClose}
            type="button"
            className="flex-shrink-0 btn-castle-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
            aria-label="Tutup detail modal"
          >
            <span className="hidden sm:inline text-[10px] font-mono tracking-widest opacity-80">ESC</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body / Case Study Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded bg-obsidian/65 border border-border text-xs font-mono">
            <div>
              <span className="text-muted block text-[10px] uppercase tracking-wider">Peran</span>
              <span className="font-semibold text-parchment">{project.role}</span>
            </div>
            <div>
              <span className="text-muted block text-[10px] uppercase tracking-wider">
                Periode
              </span>
              <span className="font-semibold text-parchment">{project.year}</span>
            </div>
            <div>
              <span className="text-muted block text-[10px] uppercase tracking-wider">Konteks</span>
              <span className="font-semibold text-gold">{project.scopeTag}</span>
            </div>
          </div>

          {!!caseStudy.figures?.length && (
            <section className="space-y-3">
              <h3 className="font-serif text-xl">Layar prototipe <span className="text-sm text-mid">(data demo)</span></h3>
              <ProjectFigures figures={caseStudy.figures} />
            </section>
          )}

          {caseStudy.paperTitle && (
            <div className="p-3.5 rounded bg-gold/10 border border-gold/35 space-y-1">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-gold font-semibold">
                <FileText className="w-3.5 h-3.5" />
                <span>Rujukan Naskah Studi</span>
              </div>
              <p className="text-xs sm:text-sm font-serif text-parchment leading-relaxed">
                &ldquo;{caseStudy.paperTitle}&rdquo;
              </p>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold font-semibold">
              <Target className="w-3.5 h-3.5 text-gold" />
              <span>01 / Masalah &amp; Kebutuhan Sistem</span>
            </div>
            <p className="text-xs sm:text-sm text-parchment leading-relaxed bg-obsidian/50 p-3.5 rounded border border-border/70 font-sans">
              {caseStudy.problem}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold font-semibold">
              <Lightbulb className="w-3.5 h-3.5 text-gold" />
              <span>02 / Arsitektur &amp; Pendekatan Teknis</span>
            </div>
            <p className="text-xs sm:text-sm text-parchment leading-relaxed bg-obsidian/50 p-3.5 rounded border border-border/70 font-sans">
              {caseStudy.solution}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted font-semibold">
              <CheckCircle className="w-3.5 h-3.5 text-gold" />
              <span>03 / Kontribusi Nyata</span>
            </div>
            <ul className="space-y-2">
              {caseStudy.myContribution.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-parchment bg-obsidian/45 p-2.5 rounded border border-border/60 font-sans leading-relaxed"
                >
                  <ArrowRight className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gold font-semibold">
              <CheckCircle className="w-3.5 h-3.5 text-gold" />
              <span>04 / Dampak &amp; Implementasi</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {caseStudy.results.map((res, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded bg-gold/10 border border-gold/25 text-xs text-parchment flex items-start gap-2 font-sans"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold mt-1.5 flex-shrink-0" />
                  <span>{res}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted font-semibold">
              <BookOpen className="w-3.5 h-3.5 text-gold" />
              <span>05 / Catatan Rekayasa</span>
            </div>
            <p className="text-xs sm:text-sm text-mid italic bg-obsidian/40 p-3.5 rounded border border-border font-sans leading-relaxed">
              &ldquo;{caseStudy.lessons}&rdquo;
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-border">
            <span className="text-[11px] font-mono uppercase text-muted block">
              Tech Stack &amp; Libraries:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-mono px-2.5 py-1 rounded bg-obsidian border border-border text-parchment"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer Links */}
        <div className="flex-shrink-0 px-5 py-3.5 sm:px-6 border-t border-border bg-obsidian/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {caseStudy.links.demo && (
              <a
                href={caseStudy.links.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-castle-primary px-3.5 py-1.5 text-xs"
              >
                <span>Coba Demo Langsung</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {caseStudy.links.docs && (
              <a
                href={caseStudy.links.docs}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-castle-secondary px-3.5 py-1.5 text-xs border-gold/50 text-gold-light"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Baca Naskah Studi</span>
              </a>
            )}
            {repoHref && (
              <a
                href={repoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-castle-secondary px-3.5 py-1.5 text-xs"
              >
                <Github className="w-3.5 h-3.5 text-gold" />
                <span>Repositori GitHub</span>
              </a>
            )}
            {!caseStudy.links.demo && !caseStudy.links.docs && !repoHref && (
              <span className="text-[11px] font-mono text-muted">
                Repositori internal tim &amp; klien privat
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            type="button"
            className="px-4 py-1.5 rounded text-xs font-mono border border-border hover:border-gold text-muted hover:text-parchment transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
