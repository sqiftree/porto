"use client";

import { useState } from "react";
import type { Project } from "@/data/projects";
import { orbitNodes } from "@/data/orbitarium";
import { OrbitariumScene, OrbitariumPanel } from "@/components/Orbitarium";
import { ProjectModal } from "@/components/ProjectModal";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Ruang Orbitarium: rute terisolasi dari kastel utama.
 * Tiap proyek menjadi planet yang mengitari bintang. Tidak ada save state,
 * tidak ada chamber, murni baca data katalog projectsData.
 */

export default function OrbitariumPage() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [panelProject, setPanelProject] = useState<Project | null>(null);

  return (
    <main className="min-h-screen bg-obsidian text-parchment">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-gold">
              Orbitarium
            </h1>
            <p className="text-sm text-parchment/70 mt-1">
              Peta lintasan karya: {orbitNodes.length} proyek sebagai planet di
              sekitar satu bintang. Klik planet untuk membuka detail.
            </p>
          </div>
          <Link
            href="/"
            className="btn-castle-ghost flex items-center gap-2 shrink-0"
            title="Kembali ke kastel"
          >
            <ArrowLeft className="h-4 w-4 text-gold" />
            <span className="hidden sm:inline">Kembali</span>
          </Link>
        </div>

        <div className="relative gothic-panel castle-corner-frame overflow-hidden">
          <OrbitariumScene
            onSelectProject={(project) => {
              setSelectedProject(project);
              setPanelProject(project);
            }}
          />
          <OrbitariumPanel
            project={panelProject}
            onClose={() => setPanelProject(null)}
          />
          <div className="absolute top-3 left-4 z-10 text-[11px] font-mono text-parchment/60 pointer-events-none">
            Drag: putar kamera · Scroll: zoom · Klik planet: detail
          </div>
        </div>

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </main>
  );
}
