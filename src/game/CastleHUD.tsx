"use client";

import { useRef, useState } from "react";
import {
  Compass,
  Eye,
  Flame,
  FlameKindling,
  Map as MapIcon,
  ScrollText,
  Volume2,
  VolumeX,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Circle,
  ChevronRight,
  Coins,
  Navigation,
  Trophy,
} from "lucide-react";
import { BLUE_MEDALLIONS, CHAMBERS, ChamberDef } from "@/data/world";
import type { CameraMode, TouchInputState } from "./ExplorerController";

interface CastleHUDProps {
  currentWing: string;
  nearChamber: ChamberDef | null;
  discoveredChambers: string[];
  brokenMedallions: string[];
  labyrinthSolved: boolean;
  leiCount: number;
  stamina: number;
  cameraMode: CameraMode;
  lanternOn: boolean;
  audioOn: boolean;
  journalOpen: boolean;
  autoWalkTargetId: string | null;
  toastMessage: string | null;
  isTouchDevice: boolean;
  hidden?: boolean;
  onWalkToChamber: (chamberId: string) => void;
  onCancelAutoWalk: () => void;
  onInteract: (chamber: ChamberDef) => void;
  onCycleCamera: () => void;
  onToggleLantern: () => void;
  onToggleJournal: () => void;
  onToggleAudio: () => void;
  onOpenMap: () => void;
  onOpenQuestBoard: () => void;
  onSwitchToClassic: () => void;
  onTouchUpdate: (patch: Partial<TouchInputState>) => void;
}

function VirtualAnalogStick({
  onChange,
}: {
  onChange: (patch: Partial<TouchInputState>) => void;
}) {
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false, sprint: false });

  const maxRadius = 38;
  const deadzone = 0.14;

  const updateFromClientPoint = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawDx = clientX - cx;
    const rawDy = clientY - cy;
    const dist = Math.hypot(rawDx, rawDy);
    const clampedDist = Math.min(maxRadius, dist);
    const ratio = dist > 0 ? clampedDist / dist : 0;
    const x = rawDx * ratio;
    const y = rawDy * ratio;
    const mag = Math.min(1, clampedDist / maxRadius);

    if (mag < deadzone) {
      setKnob({ x, y, active: true, sprint: false });
      onChange({ forward: 0, right: 0, sprint: false });
      return;
    }

    const scaled = (mag - deadzone) / (1 - deadzone);
    const nx = dist > 0 ? (rawDx / dist) * scaled : 0;
    const ny = dist > 0 ? (rawDy / dist) * scaled : 0;
    const sprint = mag >= 0.9;
    setKnob({ x, y, active: true, sprint });
    onChange({ right: nx, forward: -ny, sprint });
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0, active: false, sprint: false });
    onChange({ forward: 0, right: 0, sprint: false });
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        ref={baseRef}
        role="application"
        aria-label="Analog gerak penjelajah"
        onPointerDown={(e) => {
          e.stopPropagation();
          if (pointerIdRef.current !== null) return;
          pointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientPoint(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          e.stopPropagation();
          updateFromClientPoint(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          e.stopPropagation();
          resetStick();
        }}
        onPointerCancel={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          resetStick();
        }}
        onLostPointerCapture={() => {
          if (pointerIdRef.current !== null) {
            resetStick();
          }
        }}
        className={`relative h-28 w-28 rounded-full touch-none select-none flex items-center justify-center bg-obsidian/70 backdrop-blur-md border transition-colors shadow-2xl ${
          knob.sprint
            ? "border-gold-light shadow-[0_0_22px_rgba(223,192,124,0.35)]"
            : knob.active
              ? "border-gold/75"
              : "border-gold/35"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-2.5 rounded-full border border-gold/20"
          aria-hidden="true"
        />
        <span className="pointer-events-none absolute top-2 h-1.5 w-px bg-gold/45" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-2 h-1.5 w-px bg-gold/45" aria-hidden="true" />
        <span className="pointer-events-none absolute left-2 w-1.5 h-px bg-gold/45" aria-hidden="true" />
        <span className="pointer-events-none absolute right-2 w-1.5 h-px bg-gold/45" aria-hidden="true" />

        <div
          className={`pointer-events-none h-11 w-11 rounded-full border flex items-center justify-center transition-transform duration-75 ${
            knob.sprint
              ? "bg-gold/90 border-gold-light text-obsidian shadow-[0_0_16px_rgba(223,192,124,0.5)]"
              : knob.active
                ? "bg-crypt/95 border-gold text-gold-light"
                : "bg-crypt/85 border-gold/55 text-gold"
          }`}
          style={{
            transform: `translate3d(${knob.x.toFixed(1)}px, ${knob.y.toFixed(1)}px, 0)`,
          }}
        >
          <span className="h-2.5 w-2.5 rotate-45 border border-current" />
        </div>
      </div>
      <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">
        {knob.sprint ? "SPRINT" : "MOVE"}
      </span>
    </div>
  );
}

export function CastleHUD({
  currentWing,
  nearChamber,
  discoveredChambers,
  brokenMedallions,
  labyrinthSolved,
  leiCount,
  stamina,
  cameraMode,
  lanternOn,
  audioOn,
  journalOpen,
  autoWalkTargetId,
  toastMessage,
  isTouchDevice,
  hidden = false,
  onWalkToChamber,
  onCancelAutoWalk,
  onInteract,
  onCycleCamera,
  onToggleLantern,
  onToggleJournal,
  onToggleAudio,
  onOpenMap,
  onOpenQuestBoard,
  onSwitchToClassic,
  onTouchUpdate,
}: CastleHUDProps) {
  const coreChambers = CHAMBERS.filter((c) => c.isPortfolioChamber);
  const discoveredCount = coreChambers.filter((c) => discoveredChambers.includes(c.id)).length;

  const cameraFullLabel = cameraMode === "ots" ? "OTS [V]" : "FPS [V]";

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[45] select-none text-parchment flex flex-col justify-between p-3 sm:p-4 lg:p-5 gap-2 overflow-hidden transition-opacity duration-150 ${
        hidden ? "opacity-0 invisible" : "opacity-100 visible"
      }`}
      aria-hidden={hidden}
    >
      {/* Subtle cinematic vignette */}
      <div className="castle-vignette fixed inset-0" />

      {/* Center Reticle */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-60">
        <div className="relative h-4 w-4">
          <div className="absolute left-1/2 top-0 h-1 w-[1.5px] -translate-x-1/2 bg-parchment/70" />
          <div className="absolute left-1/2 bottom-0 h-1 w-[1.5px] -translate-x-1/2 bg-parchment/70" />
          <div className="absolute left-0 top-1/2 h-[1.5px] w-1 -translate-y-1/2 bg-parchment/70" />
          <div className="absolute right-0 top-1/2 h-[1.5px] w-1 -translate-y-1/2 bg-parchment/70" />
          <div className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold" />
        </div>
      </div>

      {/* ─── BAND 1: TOP BAR (WING STATUS + COMPACT CONTROLS) ─────────────── */}
      <div className="relative z-10 flex-shrink-0 flex items-start justify-between gap-2">
        {/* TOP LEFT: WING NAME & COLLECTIBLES */}
        <div className="pointer-events-auto min-w-0 shrink">
          <div className="gothic-panel castle-corner-frame px-3 py-1.5 sm:px-3.5 sm:py-2 backdrop-blur-md">
            <div className="flex items-center gap-2 min-w-0">
              <Compass className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gold flex-shrink-0" />
              <span
                key={currentWing}
                className="castle-wing-name font-display text-xs sm:text-sm lg:text-base tracking-[0.14em] text-parchment truncate"
              >
                {currentWing}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] lg:text-[11px] font-mono text-muted">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <ScrollText className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-gold flex-shrink-0" />
                <span className="hidden xl:inline">CHAMBERS:</span>
                <strong className="text-gold-light">{discoveredCount}/6</strong>
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap">
                <Sparkles className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-frost flex-shrink-0" />
                <span className="hidden xl:inline">MEDALLIONS:</span>
                <strong className="text-frost">
                  {brokenMedallions.length}/{BLUE_MEDALLIONS.length}
                </strong>
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap">
                <Coins className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-gold flex-shrink-0" />
                <strong className="text-gold-light">{leiCount} Lei</strong>
              </span>
            </div>
          </div>
        </div>

        {/* TOP RIGHT: PROGRESSIVE RESPONSIVE TOOLBAR */}
        <div className="pointer-events-auto flex items-center justify-end gap-1 sm:gap-1.5 flex-shrink-0">
          <button
            onClick={onCycleCamera}
            type="button"
            className="btn-castle-secondary h-8 lg:h-9 px-2 lg:px-3 text-[11px] backdrop-blur-md"
            title="Ganti Perspektif Kamera [V]"
          >
            <Eye className="h-3.5 w-3.5 text-gold flex-shrink-0" />
            <span className="hidden md:inline xl:hidden">[V]</span>
            <span className="hidden xl:inline">{cameraFullLabel}</span>
          </button>

          <button
            onClick={onToggleLantern}
            type="button"
            className={`btn-castle-secondary h-8 lg:h-9 px-2 lg:px-3 text-[11px] backdrop-blur-md ${
              lanternOn ? "border-gold/55 text-gold-light" : "text-muted"
            }`}
            title="Nyalakan/Matikan Lentera [L]"
          >
            {lanternOn ? (
              <Flame className="h-3.5 w-3.5 text-gold animate-lantern flex-shrink-0" />
            ) : (
              <FlameKindling className="h-3.5 w-3.5 text-muted flex-shrink-0" />
            )}
            <span className="hidden md:inline xl:hidden">[L]</span>
            <span className="hidden xl:inline">{lanternOn ? "LANTERN [L]" : "DARK [L]"}</span>
          </button>

          <button
            onClick={onOpenMap}
            type="button"
            className="btn-castle-secondary h-8 lg:h-9 px-2 lg:px-3 text-[11px] backdrop-blur-md"
            title="Buka Peta Kastil [M]"
          >
            <MapIcon className="h-3.5 w-3.5 text-gold flex-shrink-0" />
            <span className="hidden md:inline xl:hidden">[M]</span>
            <span className="hidden xl:inline">MAP [M]</span>
          </button>

          <button
            onClick={onOpenQuestBoard}
            type="button"
            className="btn-castle-secondary h-8 lg:h-9 px-2 lg:px-3 text-[11px] backdrop-blur-md"
            title="Buka Papan Quest Portfolio [Q]"
          >
            <Trophy className="h-3.5 w-3.5 text-gold flex-shrink-0" />
            <span className="hidden md:inline xl:hidden">[Q]</span>
            <span className="hidden xl:inline">QUEST [Q]</span>
          </button>

          <button
            onClick={onToggleJournal}
            type="button"
            aria-expanded={journalOpen}
            className={`btn-castle-secondary h-8 lg:h-9 px-2 lg:px-3 text-[11px] backdrop-blur-md ${
              journalOpen ? "border-gold/55 text-gold-light" : ""
            }`}
            title="Buka/Tutup Expedition Log [J]"
          >
            <ScrollText className="h-3.5 w-3.5 text-gold flex-shrink-0" />
            <span className="hidden md:inline xl:hidden">[J]</span>
            <span className="hidden xl:inline">LOG [J]</span>
          </button>

          <button
            onClick={onToggleAudio}
            type="button"
            aria-label={audioOn ? "Matikan audio kastil" : "Nyalakan audio kastil"}
            className="btn-castle-secondary h-8 lg:h-9 px-2 lg:px-2.5 text-[11px] backdrop-blur-md"
            title="Toggle Gothic Audio"
          >
            {audioOn ? (
              <Volume2 className="h-3.5 w-3.5 text-gold" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-muted" />
            )}
          </button>

          <button
            onClick={onSwitchToClassic}
            type="button"
            title="Buka tampilan ringkas 1 halaman untuk perekrut (?mode=classic)"
            className="btn-castle-portal h-8 lg:h-9 px-2.5 lg:px-3 text-[10px] lg:text-[11px] whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5 text-gold-light flex-shrink-0" />
            <span className="sm:hidden">PEREKRUT</span>
            <span className="hidden sm:inline">MODE PEREKRUT</span>
          </button>
        </div>
      </div>

      {/* ─── BAND 2: MIDDLE PLAYFIELD ZONE (SAFE BETWEEN TOP & BOTTOM) ─── */}
      <div className="relative z-10 flex-1 min-h-0 flex items-start justify-between gap-3 py-0.5">
        {/* LEFT COLUMN: AUTO-WALK STATUS */}
        <div className="min-w-0">
          {autoWalkTargetId && (
            <div className="pointer-events-auto gothic-panel flex flex-wrap items-center gap-2 max-w-[min(22rem,calc(100vw-2rem))] px-3 py-1.5 text-xs font-mono text-gold-light">
              <Navigation className="h-3.5 w-3.5 animate-pulse text-gold flex-shrink-0" />
              <span className="truncate">
                Menuju{" "}
                {CHAMBERS.find((c) => c.id === autoWalkTargetId)?.shortName || autoWalkTargetId}...
              </span>
              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  onClick={() => onWalkToChamber(autoWalkTargetId)}
                  type="button"
                  className="rounded-[2px] border border-gold/60 bg-gold/15 px-1.5 py-0.5 text-[10px] text-gold-light hover:bg-gold hover:text-obsidian transition-colors"
                >
                  BUKA LANGSUNG
                </button>
                <button
                  onClick={onCancelAutoWalk}
                  type="button"
                  className="rounded-[2px] border border-border px-1.5 py-0.5 text-[10px] text-muted hover:border-gold hover:text-parchment transition-colors"
                >
                  BATAL
                </button>
              </div>
            </div>
          )}
        </div>

        {/* DISCOVERY / REWARD HERALDIC PLAQUE */}
        {toastMessage && (
          <div className="pointer-events-none absolute left-1/2 top-1 -translate-x-1/2 z-20 w-max max-w-[calc(100vw-2rem)]">
            <div className="gothic-panel castle-corner-frame px-5 py-2 sm:px-6 sm:py-2.5 border-gold/65 shadow-2xl text-center">
              <span className="block font-display text-xs sm:text-sm tracking-[0.18em] text-gold-light uppercase truncate">
                --- {toastMessage} ---
              </span>
            </div>
          </div>
        )}

        {/* RIGHT DOCK: EXPEDITION LOG (BOUNDED BY FLEX-1 SAFE ZONE) */}
        {journalOpen && (
          <aside className="pointer-events-auto ml-auto flex flex-col w-[min(17.5rem,calc(100vw-1.5rem))] xl:w-80 max-h-full overflow-hidden gothic-panel castle-corner-frame p-3.5 sm:p-4 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-border pb-2 mb-2 flex-shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold block">
                  EXPEDITION LOG
                </span>
                <h3 className="font-display text-sm tracking-wider text-parchment">
                  CHAMBER DIRECTORY
                </h3>
              </div>
              <button
                onClick={onToggleJournal}
                type="button"
                className="text-[10px] font-mono text-muted hover:text-gold"
              >
                HIDE [J]
              </button>
            </div>

            <p className="text-[11px] text-muted mb-2 leading-relaxed flex-shrink-0">
              Pilih ruang untuk berjalan otomatis ke lokasinya, atau klik Medallion biru untuk
              menghancurkannya.
            </p>

            <div className="flex-1 min-h-0 space-y-1.5 overflow-y-auto pr-1">
              {CHAMBERS.map((c) => {
                const done =
                  c.id === "labyrinth" ? labyrinthSolved : discoveredChambers.includes(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => onWalkToChamber(c.id)}
                    type="button"
                    className="w-full flex items-center justify-between gap-2 rounded-[2px] border border-border/70 bg-obsidian/65 px-2.5 py-1.5 text-left hover:border-gold/60 transition-colors group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-gold" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 flex-shrink-0 text-gold/70" />
                      )}
                      <div className="truncate">
                        <div className="text-xs font-sans font-medium text-parchment group-hover:text-gold truncate">
                          {c.shortName}
                        </div>
                        <div className="text-[10px] font-mono text-muted truncate">{c.wing}</div>
                      </div>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-muted group-hover:text-gold flex-shrink-0" />
                  </button>
                );
              })}
            </div>

            <div className="mt-2 pt-2 border-t border-border/70 flex items-center justify-between text-[11px] font-mono flex-shrink-0">
              <span className="text-frost">Blue Medallions</span>
              <span className="text-parchment">
                {brokenMedallions.length} / {BLUE_MEDALLIONS.length}
              </span>
            </div>
          </aside>
        )}
      </div>

      {/* ─── BAND 3: BOTTOM BAR (INTERACT PROMPT + STAMINA + LEGEND) ────── */}
      <div className="relative z-10 flex-shrink-0 flex flex-col gap-2">
        {/* Diegetic Interact Prompt (Hidden on mobile touch where dedicated OPEN [E] exists) */}
        {nearChamber && (
          <div
            className={`self-center pointer-events-auto max-w-full ${
              isTouchDevice ? "hidden md:block" : ""
            }`}
          >
            <button
              onClick={() => onInteract(nearChamber)}
              type="button"
              className="gothic-panel castle-corner-frame max-w-[min(28rem,calc(100vw-2rem))] flex items-center gap-3 px-4 py-2 sm:px-5 sm:py-2.5 shadow-2xl hover:border-gold transition-transform active:scale-95"
            >
              <span className="flex-shrink-0 rounded-[2px] bg-gold px-2 py-0.5 font-mono text-xs font-bold text-obsidian">
                E
              </span>
              <div className="min-w-0 text-left">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold truncate">
                  {nearChamber.crestName}
                </div>
                <div className="font-display text-xs sm:text-sm tracking-wider text-parchment truncate">
                  {nearChamber.title}
                </div>
              </div>
            </button>
          </div>
        )}

        {/* Desktop Stamina & Controls Row */}
        <div className="hidden md:flex items-end justify-between gap-4">
          <div className="w-36 lg:w-44 flex-shrink-0">
            <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-muted mb-1">
              <span>STAMINA</span>
              <span className="text-gold">{Math.round(stamina * 100)}%</span>
            </div>
            <div className="h-1.5 w-full rounded-[2px] bg-stone overflow-hidden border border-border">
              <div
                className="h-full bg-gradient-to-r from-crimson-bright to-gold transition-all duration-75"
                style={{ width: `${Math.round(stamina * 100)}%` }}
              />
            </div>
          </div>

          <div className="min-w-0 text-right text-[10px] font-mono tracking-wider text-muted/90 truncate">
            WASD gerak · SHIFT lari · Drag putar kamera · [E] buka · [Q] quest · [M] peta · [J] log
          </div>
        </div>

        {/* Mobile Touch Controls (Virtual Analog Stick + Actions) */}
        {isTouchDevice && (
          <div className="pointer-events-auto flex items-end justify-between md:hidden">
            <VirtualAnalogStick onChange={onTouchUpdate} />

            <div className="flex gap-2 pb-1">
              <button
                type="button"
                onClick={onOpenMap}
                className="h-11 w-11 rounded-[2px] gothic-panel text-[11px] font-mono text-gold"
              >
                MAP
              </button>
              <button
                type="button"
                onClick={onOpenQuestBoard}
                className="h-11 w-11 rounded-[2px] gothic-panel text-[11px] font-mono text-gold"
              >
                QUEST
              </button>
              {nearChamber && (
                <button
                  type="button"
                  onClick={() => onInteract(nearChamber)}
                  className="h-11 px-4 rounded-[2px] bg-gold text-obsidian font-mono font-bold text-xs shadow-lg"
                >
                  OPEN [E]
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
