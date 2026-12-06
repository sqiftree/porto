"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { BookOpen } from "lucide-react";
import { Project } from "@/data/projects";
import { ProjectModal } from "@/components/ProjectModal";
import { ClassicPortfolioView } from "@/components/ClassicPortfolioView";

const MODE_EVENT = "sqiftree:set-mode";

const CastleGameRoot = dynamic(() => import("@/game/CastleGameRoot"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-obsidian text-parchment flex flex-col items-center justify-center gap-5 px-6 text-center">
      <div className="font-display text-3xl sm:text-5xl tracking-[0.2em] text-gold animate-pulse">
        CASTLE SQIFTREE
      </div>
      <div className="text-xs font-mono uppercase tracking-[0.22em] text-muted">
        Menyiapkan Ruang 3D &amp; Pencahayaan Kastel...
      </div>
      <button
        type="button"
        onClick={() => {
          window.dispatchEvent(new CustomEvent(MODE_EVENT, { detail: "classic" }));
        }}
        className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded border border-gold/50 bg-crypt text-xs font-mono uppercase tracking-wider text-gold-light hover:bg-gold hover:text-obsidian transition-colors"
      >
        <BookOpen className="h-3.5 w-3.5" />
        <span>Langsung ke Mode Baca Perekrut</span>
      </button>
    </div>
  ),
});

export default function Home() {
  const [viewMode, setViewMode] = useState<"castle" | "classic">("castle");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const applyMode = useCallback((nextMode: "castle" | "classic", syncHistory = true) => {
    setViewMode(nextMode);
    if (typeof window !== "undefined" && syncHistory) {
      const url = new URL(window.location.href);
      if (nextMode === "classic") {
        url.searchParams.set("mode", "classic");
      } else {
        url.searchParams.delete("mode");
      }
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setViewMode(params.get("mode") === "classic" ? "classic" : "castle");
    };

    const handleCustomMode = (event: Event) => {
      const detail = (event as CustomEvent<"castle" | "classic">).detail;
      if (detail === "classic" || detail === "castle") {
        applyMode(detail, true);
      }
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    window.addEventListener(MODE_EVENT, handleCustomMode);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.removeEventListener(MODE_EVENT, handleCustomMode);
    };
  }, [applyMode]);

  return (
    <>
      {viewMode === "castle" ? (
        <CastleGameRoot
          projectModalOpen={selectedProject !== null}
          onOpenProject={(p) => setSelectedProject(p)}
          onSwitchToClassic={() => applyMode("classic")}
        />
      ) : (
        <ClassicPortfolioView
          onEnterCastle={() => applyMode("castle")}
          onOpenProject={(p) => setSelectedProject(p)}
        />
      )}

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
}
