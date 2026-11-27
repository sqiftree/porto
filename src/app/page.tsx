"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Project } from "@/data/projects";
import { ProjectModal } from "@/components/ProjectModal";
import { ClassicPortfolioView } from "@/components/ClassicPortfolioView";

const CastleGameRoot = dynamic(() => import("@/game/CastleGameRoot"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 bg-obsidian text-parchment flex flex-col items-center justify-center gap-4">
      <div className="font-display text-3xl sm:text-5xl tracking-[0.2em] text-gold animate-pulse">
        CASTLE SQIFTREE
      </div>
      <div className="text-xs font-mono uppercase tracking-[0.24em] text-muted">
        Membangun Benteng 3D &amp; Pencahayaan Bulan...
      </div>
    </div>
  ),
});

export default function Home() {
  const [viewMode, setViewMode] = useState<"castle" | "classic">("castle");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "classic") {
      setViewMode("classic");
    }
  }, []);

  return (
    <>
      {viewMode === "castle" ? (
        <CastleGameRoot
          projectModalOpen={selectedProject !== null}
          onOpenProject={(p) => setSelectedProject(p)}
          onSwitchToClassic={() => setViewMode("classic")}
        />
      ) : (
        <ClassicPortfolioView
          onEnterCastle={() => setViewMode("castle")}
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
