"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { arrivalOpen } from "@/lib/pembuka";
import { CastleArrival } from "@/components/CastleArrival";
import { Project } from "@/data/projects";
import { ProjectModal } from "@/components/ProjectModal";
import { ClassicPortfolioView } from "@/components/ClassicPortfolioView";

const MODE_EVENT = "sqiftree:set-mode";

const ARRIVAL_EXIT_MS = 620;

// Intro pembuka hanya bermain penuh sekali per sesi tab. Saat kembali dari
// mode baca, layar muat tampil ringkas supaya tidak ada intro ganda.
let arrivalSeen = false;

const CastleGameRoot = dynamic(() => import("@/game/CastleGameRoot"), {
  ssr: false,
});

function CastleEntry({ onClassic, ...props }: {
  onClassic: () => void;
  projectModalOpen: boolean;
  onOpenProject: (project: Project) => void;
}) {
  const [canvasReady, setCanvasReady] = useState(false);
  const markCanvas = useCallback(() => setCanvasReady(true), []);
  const [frameReady, setFrameReady] = useState(false);
  const [activated, setActivated] = useState(false);
  const [showArrival, setShowArrival] = useState(true);
  const [compact] = useState(() => arrivalSeen);
  const reveal = useCallback(() => setFrameReady(true), []);
  const activate = useCallback(() => setActivated(true), []);
  const ready = arrivalOpen(frameReady, activated, compact);

  useEffect(() => {
    if (!ready) return;
    arrivalSeen = true;
    const id = window.setTimeout(() => setShowArrival(false), ARRIVAL_EXIT_MS);
    return () => window.clearTimeout(id);
  }, [ready]);

  return (
    <>
      {showArrival && (
        <CastleArrival
          onClassic={onClassic}
          onActivate={activate}
          canvasReady={canvasReady}
          frameReady={frameReady}
          leaving={ready}
          compact={compact}
        />
      )}

      <div style={{ visibility: ready ? "visible" : "hidden" }}>
        <CastleGameRoot {...props} onSwitchToClassic={onClassic} onCanvasReady={markCanvas} onReady={reveal} />
      </div>
    </>
  );
}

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

  const openClassic = useCallback(() => applyMode("classic"), [applyMode]);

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
        <CastleEntry
          projectModalOpen={selectedProject !== null}
          onOpenProject={(p) => setSelectedProject(p)}
          onClassic={openClassic}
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