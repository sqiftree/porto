"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { BookOpen, Play, RotateCcw, Shield, Sparkles } from "lucide-react";
import {
  BLUE_MEDALLIONS,
  CHAMBERS,
  ChamberDef,
  EXPLORER_LOADOUTS,
  ExplorerLoadout,
  MedallionDef,
  PanelType,
} from "@/data/world";
import { Project } from "@/data/projects";
import { Atmosphere } from "./Atmosphere";
import { CastleArchitecture } from "./CastleArchitecture";
import { CameraMode, ExplorerController, TouchInputState } from "./ExplorerController";
import { CastleCinematic } from "./CastleCinematic";
import { CastleHUD } from "./CastleHUD";
import { CastleMapModal } from "./CastleMapModal";
import { LabyrinthMiniGame } from "./LabyrinthMiniGame";
import { CodexModal } from "@/components/CodexModal";
import { CastleAudio } from "./audio";

interface CastleGameRootProps {
  onSwitchToClassic: () => void;
  onOpenProject: (project: Project) => void;
  projectModalOpen: boolean;
}

interface SaveData {
  loadoutId: ExplorerLoadout["id"];
  discoveredChambers: string[];
  brokenMedallions: string[];
  labyrinthSolved: boolean;
  leiCount: number;
}

const SAVE_KEY = "castle-sqiftree-save-v1";

function readSave(): SaveData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      loadoutId: ["winter", "crimson", "obsidian"].includes(parsed.loadoutId)
        ? parsed.loadoutId
        : "winter",
      discoveredChambers: Array.isArray(parsed.discoveredChambers)
        ? parsed.discoveredChambers
        : [],
      brokenMedallions: Array.isArray(parsed.brokenMedallions) ? parsed.brokenMedallions : [],
      labyrinthSolved: Boolean(parsed.labyrinthSolved),
      leiCount: typeof parsed.leiCount === "number" ? parsed.leiCount : 0,
    };
  } catch {
    return null;
  }
}

export default function CastleGameRoot({
  onSwitchToClassic,
  onOpenProject,
  projectModalOpen,
}: CastleGameRootProps) {
  const [phase, setPhase] = useState<"title" | "cinematic" | "play">("title");
  const [loadoutId, setLoadoutId] = useState<ExplorerLoadout["id"]>("winter");
  const [discoveredChambers, setDiscoveredChambers] = useState<string[]>([]);
  const [brokenMedallions, setBrokenMedallions] = useState<string[]>([]);
  const [labyrinthSolved, setLabyrinthSolved] = useState(false);
  const [leiCount, setLeiCount] = useState(0);
  const [hasSavedProgress, setHasSavedProgress] = useState(false);

  // Gameplay / UI state
  const [cameraMode, setCameraMode] = useState<CameraMode>("ots");
  const [lanternOn, setLanternOn] = useState(true);
  const [audioOn, setAudioOn] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [labyrinthOpen, setLabyrinthOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<Exclude<PanelType, "labyrinth"> | null>(null);
  const [autoWalkTargetId, setAutoWalkTargetId] = useState<string | null>(null);
  const [clickTarget, setClickTarget] = useState<[number, number] | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [quality] = useState<"high" | "medium">("high");

  const [hudState, setHudState] = useState<{
    wing: string;
    nearChamber: ChamberDef | null;
    stamina: number;
    x: number;
    z: number;
    yaw: number;
  }>({
    wing: "CARPATHIAN RIDGE",
    nearChamber: null,
    stamina: 1,
    x: 0,
    z: 10.5,
    yaw: 0,
  });

  // Mutable 3D refs (zero React re-render per frame)
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 10.5));
  const playerYawRef = useRef(0);
  const touchInputRef = useRef<TouchInputState>({ forward: 0, right: 0, sprint: false });
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadout = useMemo(
    () => EXPLORER_LOADOUTS.find((l) => l.id === loadoutId) || EXPLORER_LOADOUTS[0],
    [loadoutId]
  );

  // Check WebGL capability & load saved progress
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const hasGL = !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    if (!hasGL) {
      onSwitchToClassic();
      return;
    }

    setIsTouchDevice(window.matchMedia("(pointer: coarse)").matches);
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const saved = readSave();
    if (saved) {
      setLoadoutId(saved.loadoutId);
      setDiscoveredChambers(saved.discoveredChambers);
      setBrokenMedallions(saved.brokenMedallions);
      setLabyrinthSolved(saved.labyrinthSolved);
      setLeiCount(saved.leiCount);
      if (
        saved.discoveredChambers.length > 0 ||
        saved.brokenMedallions.length > 0 ||
        saved.labyrinthSolved
      ) {
        setHasSavedProgress(true);
      }
    }
  }, [onSwitchToClassic]);

  // Persist progress
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const payload: SaveData = {
        loadoutId,
        discoveredChambers,
        brokenMedallions,
        labyrinthSolved,
        leiCount,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [loadoutId, discoveredChambers, brokenMedallions, labyrinthSolved, leiCount]);

  // Cleanup audio when leaving 3D mode
  useEffect(() => {
    return () => {
      CastleAudio.setEnabled(false);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  }, []);

  // Global keyboard shortcuts for Map [M] and Escape
  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if ((e.key === "m" || e.key === "M") && !activePanel && !labyrinthOpen && !projectModalOpen) {
        setMapOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, activePanel, labyrinthOpen, projectModalOpen]);

  const anyModalOpen = mapOpen || labyrinthOpen || activePanel !== null || projectModalOpen;

  const handleOpenChamber = useCallback(
    (chamber: ChamberDef) => {
      if (chamber.panelType === "labyrinth") {
        setLabyrinthOpen(true);
        CastleAudio.playParchment();
        return;
      }

      setActivePanel(chamber.panelType);
      CastleAudio.playParchment();

      setDiscoveredChambers((prev) => {
        if (prev.includes(chamber.id)) return prev;
        const next = [...prev, chamber.id];
        const coreDone = CHAMBERS.filter(
          (c) => c.isPortfolioChamber && next.includes(c.id)
        ).length;
        setLeiCount((l) => l + 100);
        if (coreDone === 6) {
          CastleAudio.playQuestComplete();
          showToast("SELURUH 6 RUANG KASTIL TERBUKA! (+100 LEI)");
        } else {
          showToast(`RUANG TERBUKA: ${chamber.shortName.toUpperCase()} (+100 LEI)`);
        }
        return next;
      });
    },
    [showToast]
  );

  const handleShatterMedallion = useCallback(
    (m: MedallionDef) => {
      setBrokenMedallions((prev) => {
        if (prev.includes(m.id)) return prev;
        const next = [...prev, m.id];
        setLeiCount((l) => l + m.rewardLei);
        CastleAudio.playMedallionShatter();
        if (next.length === BLUE_MEDALLIONS.length) {
          showToast("SEMUA 5 BLUE MEDALLIONS HANCUR! (+150 LEI)");
        } else {
          showToast(`BLUE MEDALLION HANCUR (${next.length}/5) +${m.rewardLei} LEI`);
        }
        return next;
      });
    },
    [showToast]
  );

  const handleLabyrinthSolved = useCallback(() => {
    setLabyrinthSolved((prev) => {
      if (!prev) {
        setLeiCount((l) => l + 500);
        showToast("CLOCKWORK LABYRINTH SELESAI! +500 LEI");
      }
      return true;
    });
  }, [showToast]);

  const handleToggleAudio = useCallback(() => {
    setAudioOn((prev) => {
      const next = !prev;
      CastleAudio.setEnabled(next);
      return next;
    });
  }, []);

  const handleStartAdventure = (skipCinematic = false) => {
    setAudioOn(true);
    CastleAudio.setEnabled(true);
    if (skipCinematic || reducedMotion) {
      playerPosRef.current.set(0, 0, 10.5);
      playerYawRef.current = 0;
      setPhase("play");
    } else {
      setPhase("cinematic");
    }
  };

  return (
    <div className="fixed inset-0 z-[40] bg-obsidian text-parchment overflow-hidden select-none">
      {/* ─── LIVE 3D CASTLE CANVAS (Active across Title, Cinematic & Play) ───── */}
      <Canvas
        shadows={quality === "high"}
        camera={{ fov: 56, near: 0.1, far: 110, position: [0, 2.4, 21.5] }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <Atmosphere quality={quality} reducedMotion={reducedMotion} />

        <CastleArchitecture
          playerPosRef={playerPosRef}
          discoveredChambers={discoveredChambers}
          brokenMedallions={brokenMedallions}
          labyrinthSolved={labyrinthSolved}
          cinematicActive={phase === "cinematic"}
          clickTarget={clickTarget}
          onFloorClick={(x, z) => {
            if (phase !== "play" || anyModalOpen) return;
            setAutoWalkTargetId(null);
            setClickTarget([x, z]);
          }}
          onSelectChamber={(chamber) => {
            if (phase !== "play" || anyModalOpen) return;
            const d = Math.hypot(
              playerPosRef.current.x - chamber.position[0],
              playerPosRef.current.z - chamber.position[2]
            );
            if (d < 3.0) {
              handleOpenChamber(chamber);
            } else {
              setClickTarget(null);
              setAutoWalkTargetId(chamber.id);
            }
          }}
          onShatterMedallion={(m) => {
            if (phase !== "play" || anyModalOpen) return;
            handleShatterMedallion(m);
          }}
        />

        {phase !== "play" && (
          <CastleCinematic
            mode={phase === "title" ? "title" : "cinematic"}
            onComplete={() => {
              playerPosRef.current.set(0, 0, 10.5);
              playerYawRef.current = 0;
              setPhase("play");
            }}
          />
        )}

        <ExplorerController
          active={phase === "play"}
          paused={anyModalOpen}
          cameraMode={cameraMode}
          lanternOn={lanternOn}
          loadout={loadout}
          playerPosRef={playerPosRef}
          playerYawRef={playerYawRef}
          autoWalkTargetId={autoWalkTargetId}
          clickTarget={clickTarget}
          touchInputRef={touchInputRef}
          onClearAutoWalk={() => {
            setAutoWalkTargetId(null);
            setClickTarget(null);
          }}
          onArriveChamber={(ch) => {
            handleOpenChamber(ch);
          }}
          onHudSync={(info) => setHudState(info)}
          onInteract={handleOpenChamber}
          onToggleLantern={() => {
            setLanternOn((v) => !v);
            CastleAudio.playLanternClick();
          }}
          onCycleCamera={() => {
            setCameraMode((m) => (m === "ots" ? "fps" : m === "fps" ? "tactical" : "ots"));
          }}
        />
      </Canvas>

      {/* ─── PHASE: TITLE SCREEN OVERLAY ────────────────────────────────── */}
      {phase === "title" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-obsidian/55 via-obsidian/35 to-obsidian/90">
          <div className="min-h-full flex flex-col items-center justify-center p-6">
          <div className="max-w-2xl w-full text-center space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-gold/50 bg-obsidian/75 text-[11px] font-mono uppercase tracking-[0.25em] text-gold-light">
              <Shield className="h-3.5 w-3.5 text-gold" />
              <span>YASHIF VICTORIAWAN · @SQIFTREE</span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl tracking-[0.12em] text-parchment drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)]">
              CASTLE <span className="text-gold">SQIFTREE</span>
            </h1>

            <p className="font-serif italic text-base sm:text-xl text-parchment/90 max-w-xl mx-auto">
              Benteng Rekayasa Frontend, Telemetri UAV Narash BUV, dan Artefak Perangkat Lunak:
              jelajahi setiap sayap kastil secara interaktif.
            </p>

            {/* Explorer Loadout Selector */}
            <div className="gothic-panel rounded p-4 max-w-xl mx-auto">
              <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-gold mb-2.5">
                PILIH MANTEL &amp; LENTERA PENJELAJAH
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {EXPLORER_LOADOUTS.map((item) => {
                  const selected = item.id === loadoutId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLoadoutId(item.id)}
                      className={`p-2.5 rounded border text-left transition-all ${
                        selected
                          ? "border-gold bg-gold/15"
                          : "border-border bg-obsidian/65 hover:border-gold/50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full border border-parchment/50"
                          style={{ backgroundColor: item.lanternColor }}
                        />
                        <span className="text-xs font-display tracking-wider text-parchment">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted block mt-1">{item.subtitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleStartAdventure(false)}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded bg-gradient-to-r from-crimson to-crimson-bright border border-gold/60 text-parchment font-display text-sm tracking-[0.22em] uppercase shadow-[0_0_30px_rgba(140,29,36,0.55)] hover:brightness-110 transition-all"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>ENTER THE CASTLE</span>
              </button>

              {hasSavedProgress && (
                <button
                  type="button"
                  onClick={() => handleStartAdventure(true)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded border border-gold/60 bg-obsidian/80 text-gold-light font-mono text-xs uppercase tracking-wider hover:bg-gold hover:text-obsidian transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Continue ({discoveredChambers.length}/6)</span>
                </button>
              )}

              <button
                type="button"
                onClick={onSwitchToClassic}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded border border-border bg-obsidian/80 text-parchment font-mono text-xs uppercase tracking-wider hover:border-gold transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5 text-gold" />
                <span>OPEN CLASSIC CODEX</span>
              </button>
            </div>

            <div className="flex flex-wrap justify-center gap-4 text-[11px] font-mono text-muted pt-1">
              <span>• 6 Portfolio Chambers</span>
              <span>• 5 Hidden Blue Medallions</span>
              <span>• Clockwork Labyrinth Mini-Game</span>
              <span>• Live MAVLink HUD</span>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* ─── PHASE: CINEMATIC OVERLAY ───────────────────────────────────── */}
      {phase === "cinematic" && (
        <div className="fixed inset-0 z-50 pointer-events-none flex flex-col items-center justify-between py-10 px-6">
          <div className="castle-vignette fixed inset-0" />
          <div className="relative text-center">
            <span className="text-[11px] font-mono uppercase tracking-[0.28em] text-gold block">
              CARPATHIAN WINTER · MOONLIGHT APPROACH
            </span>
            <h2 className="font-display text-2xl sm:text-4xl tracking-[0.2em] text-parchment mt-1">
              CASTLE SQIFTREE
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playerPosRef.current.set(0, 0, 10.5);
              playerYawRef.current = 0;
              setPhase("play");
            }}
            className="pointer-events-auto relative px-5 py-2 rounded border border-gold/50 bg-obsidian/85 text-gold-light font-mono text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-obsidian transition-colors flex items-center gap-2"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>SKIP CINEMATIC</span>
          </button>
        </div>
      )}

      {/* ─── PHASE: PLAY HUD & MODALS ───────────────────────────────────── */}
      {phase === "play" && (
        <>
          <CastleHUD
            currentWing={hudState.wing}
            nearChamber={hudState.nearChamber}
            discoveredChambers={discoveredChambers}
            brokenMedallions={brokenMedallions}
            labyrinthSolved={labyrinthSolved}
            leiCount={leiCount}
            stamina={hudState.stamina}
            cameraMode={cameraMode}
            lanternOn={lanternOn}
            audioOn={audioOn}
            autoWalkTargetId={autoWalkTargetId}
            toastMessage={toastMessage}
            isTouchDevice={isTouchDevice}
            onWalkToChamber={(id) => {
              setClickTarget(null);
              const ch = CHAMBERS.find((c) => c.id === id);
              if (ch && autoWalkTargetId === id) {
                playerPosRef.current.set(ch.waypoint[0], 0, ch.waypoint[1]);
                setAutoWalkTargetId(null);
                handleOpenChamber(ch);
                return;
              }
              setAutoWalkTargetId(id);
            }}
            onCancelAutoWalk={() => setAutoWalkTargetId(null)}
            onInteract={handleOpenChamber}
            onCycleCamera={() =>
              setCameraMode((m) => (m === "ots" ? "fps" : m === "fps" ? "tactical" : "ots"))
            }
            onToggleLantern={() => {
              setLanternOn((v) => !v);
              CastleAudio.playLanternClick();
            }}
            onToggleAudio={handleToggleAudio}
            onOpenMap={() => setMapOpen(true)}
            onSwitchToClassic={onSwitchToClassic}
            onTouchUpdate={(patch) => {
              touchInputRef.current = { ...touchInputRef.current, ...patch };
            }}
          />

          <CastleMapModal
            open={mapOpen}
            playerX={hudState.x}
            playerZ={hudState.z}
            discoveredChambers={discoveredChambers}
            brokenMedallions={brokenMedallions}
            labyrinthSolved={labyrinthSolved}
            onClose={() => setMapOpen(false)}
            onSelectChamber={(id) => {
              setClickTarget(null);
              setAutoWalkTargetId(id);
            }}
          />

          <LabyrinthMiniGame
            open={labyrinthOpen}
            alreadySolved={labyrinthSolved}
            onClose={() => setLabyrinthOpen(false)}
            onSolved={handleLabyrinthSolved}
          />

          <CodexModal
            panelType={activePanel}
            projectModalOpen={projectModalOpen}
            onClose={() => setActivePanel(null)}
            onOpenProject={(p) => onOpenProject(p)}
          />
        </>
      )}
    </div>
  );
}
