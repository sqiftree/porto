"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import Image from "next/image";
import * as THREE from "three";
import { BookOpen, Play, RotateCcw, Shield, SkipForward } from "lucide-react";
import {
  BLUE_MEDALLIONS,
  CHAMBERS,
  ChamberDef,
  EXPLORER_LOADOUTS,
  ExplorerLoadout,
  restoreExplorerId,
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
import { CastleQuestBoardModal } from "./CastleQuestBoardModal";
import { LabyrinthMiniGame } from "./LabyrinthMiniGame";
import { CodexModal } from "@/components/CodexModal";
import { CastleAudio, readAudioMuted, writeAudioMuted } from "./audio";

function FirstFrame({ onReady }: { onReady: () => void }) {
  const frame = useRef<number | null>(null);
  useFrame(() => {
    if (frame.current === null) frame.current = requestAnimationFrame(onReady);
  });
  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);
  return null;
}

interface CastleGameRootProps {
  onCanvasReady?: () => void;
  onReady?: () => void;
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
      loadoutId: restoreExplorerId(parsed.loadoutId),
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
  onCanvasReady,
  onReady,
  onSwitchToClassic,
  onOpenProject,
  projectModalOpen,
}: CastleGameRootProps) {
  const [phase, setPhase] = useState<"title" | "cinematic" | "play">("title");
  const [loadoutId, setLoadoutId] = useState<ExplorerLoadout["id"]>("rani");
  const [saveLoaded, setSaveLoaded] = useState(false);
  const [discoveredChambers, setDiscoveredChambers] = useState<string[]>([]);
  const [brokenMedallions, setBrokenMedallions] = useState<string[]>([]);
  const [labyrinthSolved, setLabyrinthSolved] = useState(false);
  const [leiCount, setLeiCount] = useState(0);
  const [hasSavedProgress, setHasSavedProgress] = useState(false);

  // Gameplay / UI state
  const [cameraMode, setCameraMode] = useState<CameraMode>("ots");
  const [lanternOn, setLanternOn] = useState(true);
  const [audioOn, setAudioOn] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [questBoardOpen, setQuestBoardOpen] = useState(false);
  const [labyrinthOpen, setLabyrinthOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<Exclude<PanelType, "labyrinth"> | null>(null);
  const [autoWalkTargetId, setAutoWalkTargetId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [quality] = useState<"high" | "medium">("high");
  const audioUserMutedRef = useRef(false);

  // Preferensi mute dari kunjungan sebelumnya, dibaca sekali saat mount.
  useEffect(() => {
    audioUserMutedRef.current = readAudioMuted();
  }, []);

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

    const coarseQuery = window.matchMedia("(pointer: coarse)");
    const syncTouch = () => {
      setIsTouchDevice(coarseQuery.matches || navigator.maxTouchPoints > 0);
    };
    syncTouch();
    coarseQuery.addEventListener("change", syncTouch);
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (window.innerWidth >= 1200 && window.innerHeight >= 660) {
      setJournalOpen(true);
    }

    const saved = readSave();
    setSaveLoaded(true);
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
    return () => {
      coarseQuery.removeEventListener("change", syncTouch);
    };
  }, [onSwitchToClassic]);

  // Persist progress
  useEffect(() => {
    if (!saveLoaded) return;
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
  }, [saveLoaded, loadoutId, discoveredChambers, brokenMedallions, labyrinthSolved, leiCount]);

  // Cleanup audio & pending timers when leaving 3D mode
  useEffect(() => {
    return () => {
      CastleAudio.setEnabled(false);
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  }, []);

  const anyModalOpen = mapOpen || labyrinthOpen || activePanel !== null || projectModalOpen || questBoardOpen;

  const handleOpenChamber = useCallback(
    (chamber: ChamberDef) => {
      // Orient explorer toward the chamber artifact before opening dossier
      const dx = chamber.lookAt[0] - playerPosRef.current.x;
      const dz = chamber.lookAt[2] - playerPosRef.current.z;
      if (Math.hypot(dx, dz) > 0.1) {
        playerYawRef.current = Math.atan2(-dx, -dz);
      }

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
          showToast("SELURUH 6 RUANG KASTIL TERBUKA (+100 LEI)");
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
          showToast("SEMUA 5 BLUE MEDALLIONS HANCUR (+150 LEI)");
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
        showToast("CLOCKWORK LABYRINTH SELESAI +500 LEI");
      }
      return true;
    });
  }, [showToast]);

  // Gestur masuk pertama membuka AudioContext. Tanpa ini browser menahan
  // suara sampai pemain menyentuh kontrol lain, sehingga tema area baru
  // terdengar saat sudah berjalan ke koridor. Preferensi mute tetap dihormati.
  const unlockAudioFromGesture = useCallback(() => {
    if (audioUserMutedRef.current) return;
    CastleAudio.unlock();
    setAudioOn(CastleAudio.isEnabled());
  }, []);

  const handleToggleAudio = useCallback(() => {
    setAudioOn((prev) => {
      const next = !prev;
      audioUserMutedRef.current = !next;
      writeAudioMuted(!next);
      if (next) {
        CastleAudio.unlock();
      } else {
        CastleAudio.setEnabled(false);
      }
      return next;
    });
  }, []);

  const handleStartAdventure = useCallback(
    (skipCinematic = false) => {
      unlockAudioFromGesture();
      if (skipCinematic || reducedMotion) {
        playerPosRef.current.set(0, 0, 10.5);
        playerYawRef.current = 0;
        setPhase("play");
      } else {
        setPhase("cinematic");
      }
    },
    [reducedMotion, unlockAudioFromGesture]
  );

  // Global keyboard shortcuts across Title, Cinematic, and Play phases
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.getElementById("castle-arrival")) return;
      if (
        document.activeElement &&
        ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
      ) {
        return;
      }

      if (phase === "title" && e.key === "Enter") {
        if (e.target instanceof Element && e.target.closest("button, a, input")) return;
        e.preventDefault();
        handleStartAdventure(hasSavedProgress);
        return;
      }

      if (phase === "cinematic" && (e.key === "Escape" || e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        unlockAudioFromGesture();
        playerPosRef.current.set(0, 0, 10.5);
        playerYawRef.current = 0;
        setPhase("play");
        return;
      }

      if (phase === "play" && !activePanel && !labyrinthOpen && !projectModalOpen) {
        if (e.key === "m" || e.key === "M") {
          setMapOpen((v) => !v);
        } else if (e.key === "q" || e.key === "Q") {
          setQuestBoardOpen((v) => !v);
        } else if ((e.key === "j" || e.key === "J") && !mapOpen && !questBoardOpen) {
          setJournalOpen((v) => !v);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, hasSavedProgress, activePanel, labyrinthOpen, projectModalOpen, mapOpen, questBoardOpen, handleStartAdventure, unlockAudioFromGesture]);

  return (
    <div className="fixed inset-0 z-[40] bg-obsidian text-parchment overflow-hidden select-none">
      {/* ─── LIVE 3D CASTLE CANVAS (Active across Title, Cinematic & Play) ───── */}
      <Canvas
        onCreated={onCanvasReady}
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
          onSelectChamber={(chamber) => {
            if (phase !== "play" || anyModalOpen) return;
            const d = Math.hypot(
              playerPosRef.current.x - chamber.position[0],
              playerPosRef.current.z - chamber.position[2]
            );
            if (d < 3.0) {
              handleOpenChamber(chamber);
            } else {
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
          touchInputRef={touchInputRef}
          onClearAutoWalk={() => {
            setAutoWalkTargetId(null);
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
            setCameraMode((m) => (m === "ots" ? "fps" : "ots"));
          }}
        />
        {onReady && <FirstFrame onReady={onReady} />}
      </Canvas>

      {/* ─── PHASE: TITLE SCREEN OVERLAY (Asymmetric RE8-Inspired Menu) ─── */}
      {phase === "title" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-r from-obsidian/92 via-obsidian/62 to-obsidian/20">
          <div className="min-h-full max-w-6xl mx-auto flex flex-col justify-center px-6 sm:px-10 py-6 sm:py-8">
            <div className="max-w-xl w-full text-left space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2.5 border-l-2 border-gold pl-3 text-[11px] font-mono uppercase tracking-[0.26em] text-gold-light">
                <Shield className="h-3.5 w-3.5 text-gold" />
                <span>YASHIF VICTORIAWAN · INTERACTIVE PORTFOLIO</span>
              </div>

              <div>
                <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-[0.1em] leading-[0.98] text-parchment drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)]">
                  CASTLE <br />
                  <span className="text-gold">SQIFTREE</span>
                </h1>
                <p className="font-serif italic text-lg sm:text-xl text-parchment/90 mt-3 leading-relaxed">
                  Jelajahi ruang proyek, simulasi instrumen penerbangan, dan studi kasus rekayasa
                  perangkat lunak secara langsung.
                </p>
              </div>

              <div className="gothic-divider max-w-md" />

              {/* Explorer Loadout Selector */}
              <div role="group" aria-labelledby="explorer-heading" className="gothic-panel castle-corner-frame p-4">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-gold mb-2.5">
                  <span id="explorer-heading">Pilih penjelajah</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EXPLORER_LOADOUTS.map((item) => {
                    const selected = item.id === loadoutId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setLoadoutId(item.id)}
                        aria-pressed={selected}
                        className={`flex items-center gap-3 p-2.5 rounded-[2px] border text-left transition-colors focus-visible:outline-gold ${
                          selected
                            ? "border-gold bg-gold/12"
                            : "border-border bg-obsidian/70 hover:border-gold/50"
                        }`}
                      >
                        <Image src={`/explorers/${item.id}.webp`} alt="" width={42} height={96} loading="eager" unoptimized className="h-20 w-9 shrink-0 object-contain" />
                        <span>
                          <span className="block text-sm font-display tracking-wide text-parchment">
                            {item.name}
                          </span>
                          <span className="text-xs text-parchment/75 block mt-1 leading-snug">{item.subtitle}</span>
                          {selected && <span className="block mt-1 text-[10px] font-mono uppercase tracking-wider text-gold-light">Terpilih</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3-Tier Action CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleStartAdventure(false)}
                  className="btn-castle-portal px-7 py-3.5 text-xs sm:text-sm"
                >
                  <Play className="h-4 w-4 fill-current text-gold-light" />
                  <span>ENTER THE CASTLE</span>
                </button>

                {hasSavedProgress && (
                  <button
                    type="button"
                    onClick={() => handleStartAdventure(true)}
                    className="btn-castle-primary px-5 py-3.5 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>CONTINUE EXPEDITION</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onSwitchToClassic}
                  className="btn-castle-secondary px-5 py-3.5 text-xs"
                >
                  <BookOpen className="h-3.5 w-3.5 text-gold" />
                  <span>MODE PEREKRUT</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-muted pt-1">
                <span>6 Chambers</span>
                <span>·</span>
                <span>5 Secret Medallions</span>
                <span>·</span>
                <span>Physics Labyrinth</span>
                <span>·</span>
                <span>Press [ENTER] to Start</span>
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
            className="pointer-events-auto relative btn-castle-secondary px-5 py-2 text-xs"
          >
            <SkipForward className="h-3.5 w-3.5 text-gold" />
            <span>SKIP CINEMATIC [ESC]</span>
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
            journalOpen={journalOpen}
            autoWalkTargetId={autoWalkTargetId}
            toastMessage={toastMessage}
            isTouchDevice={isTouchDevice}
            hidden={anyModalOpen}
            onWalkToChamber={(id) => {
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
              setCameraMode((m) => (m === "ots" ? "fps" : "ots"))
            }
            onToggleLantern={() => {
              setLanternOn((v) => !v);
              CastleAudio.playLanternClick();
            }}
            onToggleJournal={() => setJournalOpen((v) => !v)}
            onToggleAudio={handleToggleAudio}
            onOpenMap={() => setMapOpen(true)}
            onOpenQuestBoard={() => setQuestBoardOpen(true)}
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
              setAutoWalkTargetId(id);
            }}
          />

          <CastleQuestBoardModal
            open={questBoardOpen}
            onClose={() => setQuestBoardOpen(false)}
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