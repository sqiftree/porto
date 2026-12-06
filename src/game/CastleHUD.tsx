"use client";

import { useState } from "react";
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
  autoWalkTargetId: string | null;
  toastMessage: string | null;
  isTouchDevice: boolean;
  onWalkToChamber: (chamberId: string) => void;
  onCancelAutoWalk: () => void;
  onInteract: (chamber: ChamberDef) => void;
  onCycleCamera: () => void;
  onToggleLantern: () => void;
  onToggleAudio: () => void;
  onOpenMap: () => void;
  onSwitchToClassic: () => void;
  onTouchUpdate: (patch: Partial<TouchInputState>) => void;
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
  autoWalkTargetId,
  toastMessage,
  isTouchDevice,
  onWalkToChamber,
  onCancelAutoWalk,
  onInteract,
  onCycleCamera,
  onToggleLantern,
  onToggleAudio,
  onOpenMap,
  onSwitchToClassic,
  onTouchUpdate,
}: CastleHUDProps) {
  const [journalOpen, setJournalOpen] = useState(true);

  const coreChambers = CHAMBERS.filter((c) => c.isPortfolioChamber);
  const discoveredCount = coreChambers.filter((c) => discoveredChambers.includes(c.id)).length;

  const cameraLabel =
    cameraMode === "ots" ? "OTS VIEW" : cameraMode === "fps" ? "FIRST PERSON" : "CASTLE CAM";

  return (
    <div className="pointer-events-none fixed inset-0 z-[45] select-none text-parchment">
      {/* Subtle cinematic vignette */}
      <div className="castle-vignette fixed inset-0" />

      {/* Center Reticle */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-65">
        <div className="relative h-4 w-4">
          <div className="absolute left-1/2 top-0 h-1 w-[1.5px] -translate-x-1/2 bg-parchment/70" />
          <div className="absolute left-1/2 bottom-0 h-1 w-[1.5px] -translate-x-1/2 bg-parchment/70" />
          <div className="absolute left-0 top-1/2 h-[1.5px] w-1 -translate-y-1/2 bg-parchment/70" />
          <div className="absolute right-0 top-1/2 h-[1.5px] w-1 -translate-y-1/2 bg-parchment/70" />
          <div className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold" />
        </div>
      </div>

      {/* ─── TOP LEFT: WING NAME & COLLECTIBLES ─────────────────────────── */}
      <div className="pointer-events-auto absolute left-4 top-4 sm:left-6 sm:top-5 flex flex-col gap-2">
        <div className="gothic-panel rounded px-4 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-gold" />
            <span className="font-display text-base sm:text-xl tracking-[0.14em] text-parchment">
              {currentWing}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] font-mono text-muted">
            <span className="flex items-center gap-1">
              <ScrollText className="h-3.5 w-3.5 text-gold" />
              CHAMBERS: <strong className="text-gold-light">{discoveredCount}/6</strong>
            </span>
            <span className="flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-frost" />
              MEDALLIONS:{" "}
              <strong className="text-frost">
                {brokenMedallions.length}/{BLUE_MEDALLIONS.length}
              </strong>
            </span>
            <span className="flex items-center gap-1">
              <Coins className="h-3.5 w-3.5 text-gold" />
              <strong className="text-gold-light">{leiCount} Lei</strong>
            </span>
          </div>
        </div>

        {/* Auto-Walk Active Banner */}
        {autoWalkTargetId && (
          <div className="gothic-panel flex items-center gap-2 rounded px-3 py-1.5 text-xs font-mono text-gold-light">
            <Navigation className="h-3.5 w-3.5 animate-pulse text-gold" />
            <span>
              Menuju{" "}
              {CHAMBERS.find((c) => c.id === autoWalkTargetId)?.shortName || autoWalkTargetId}...
            </span>
            <button
              onClick={onCancelAutoWalk}
              type="button"
              className="ml-1 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted hover:border-gold hover:text-parchment"
            >
              BATAL
            </button>
          </div>
        )}
      </div>

      {/* ─── TOP RIGHT: CONTROLS & CLASSIC SWITCH ───────────────────────── */}
      <div className="pointer-events-auto absolute right-4 top-4 sm:right-6 sm:top-5 flex flex-wrap items-center justify-end gap-2">
        <button
          onClick={onCycleCamera}
          type="button"
          className="gothic-panel flex items-center gap-1.5 rounded px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider text-parchment hover:border-gold transition-colors"
          title="Ganti Perspektif Kamera [V]"
        >
          <Eye className="h-3.5 w-3.5 text-gold" />
          <span className="hidden sm:inline">{cameraLabel}</span>
        </button>

        <button
          onClick={onToggleLantern}
          type="button"
          className={`gothic-panel flex items-center gap-1.5 rounded px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider transition-colors ${
            lanternOn ? "text-gold-light border-gold/60" : "text-muted"
          }`}
          title="Nyalakan/Matikan Lentera [L]"
        >
          {lanternOn ? (
            <Flame className="h-3.5 w-3.5 text-gold animate-lantern" />
          ) : (
            <FlameKindling className="h-3.5 w-3.5 text-muted" />
          )}
          <span className="hidden md:inline">{lanternOn ? "LANTERN" : "DARK"}</span>
        </button>

        <button
          onClick={onOpenMap}
          type="button"
          className="gothic-panel flex items-center gap-1.5 rounded px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider text-parchment hover:border-gold transition-colors"
          title="Buka Peta Kastil [M]"
        >
          <MapIcon className="h-3.5 w-3.5 text-gold" />
          <span className="hidden sm:inline">MAP [M]</span>
        </button>

        <button
          onClick={() => setJournalOpen((v) => !v)}
          type="button"
          className="gothic-panel flex items-center gap-1.5 rounded px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider text-parchment hover:border-gold transition-colors"
          title="Field Journal"
        >
          <ScrollText className="h-3.5 w-3.5 text-gold" />
          <span className="hidden md:inline">JOURNAL</span>
        </button>

        <button
          onClick={onToggleAudio}
          type="button"
          className="gothic-panel flex items-center gap-1.5 rounded px-2.5 py-1.5 text-[11px] font-mono text-parchment hover:border-gold transition-colors"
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
          className="flex items-center gap-1.5 rounded border border-gold/60 bg-crimson/90 px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider text-parchment hover:bg-crimson-bright transition-colors shadow-lg"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>MODE PEREKRUT</span>
        </button>
      </div>

      {/* ─── TOP CENTER: QUICK TELEPORT / AUTO-WALK BAR (Desktop) ────────── */}
      <div className="pointer-events-auto hidden xl:flex absolute left-1/2 top-5 -translate-x-1/2 items-center gap-1.5 gothic-panel rounded px-2.5 py-1.5 backdrop-blur-md">
        {CHAMBERS.map((ch) => {
          const isDone =
            ch.id === "labyrinth" ? labyrinthSolved : discoveredChambers.includes(ch.id);
          const isTarget = autoWalkTargetId === ch.id;
          return (
            <button
              key={ch.id}
              onClick={() => onWalkToChamber(ch.id)}
              type="button"
              className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition-all flex items-center gap-1 ${
                isTarget
                  ? "bg-gold text-obsidian font-bold"
                  : isDone
                  ? "text-emerald-300/90 hover:bg-stone/70"
                  : "text-parchment/85 hover:bg-stone/70 hover:text-gold"
              }`}
              title={`Auto-walk ke ${ch.title}`}
            >
              <span>{ch.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* ─── RIGHT SIDE: COLLAPSIBLE FIELD JOURNAL ──────────────────────── */}
      {journalOpen && (
        <aside className="pointer-events-auto hidden lg:flex flex-col w-72 absolute right-6 top-20 gothic-panel rounded p-4 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-border pb-2 mb-2.5">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold block">
                EXPEDITION LOG
              </span>
              <h3 className="font-display text-sm tracking-wider text-parchment">
                CASTLE CODEX QUEST
              </h3>
            </div>
            <button
              onClick={() => setJournalOpen(false)}
              type="button"
              className="text-[10px] font-mono text-muted hover:text-gold"
            >
              HIDE
            </button>
          </div>

          <p className="text-[11px] text-muted mb-3 leading-relaxed">
            Klik ruang di bawah untuk otomatis berjalan ke lokasinya, atau klik Medallion biru yang
            tergantung untuk menghancurkannya.
          </p>

          <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
            {CHAMBERS.map((c) => {
              const done =
                c.id === "labyrinth" ? labyrinthSolved : discoveredChambers.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => onWalkToChamber(c.id)}
                  type="button"
                  className="w-full flex items-center justify-between gap-2 rounded border border-border/60 bg-obsidian/55 px-2.5 py-1.5 text-left hover:border-gold/60 transition-colors group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />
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

          <div className="mt-3 pt-2.5 border-t border-border/70 flex items-center justify-between text-[11px] font-mono">
            <span className="text-frost">Blue Medallions</span>
            <span className="text-parchment">
              {brokenMedallions.length} / {BLUE_MEDALLIONS.length}
            </span>
          </div>
        </aside>
      )}

      {/* ─── BOTTOM CENTER: DIEGETIC INTERACT PROMPT ────────────────────── */}
      {nearChamber && (
        <div className="pointer-events-auto absolute bottom-20 left-1/2 -translate-x-1/2">
          <button
            onClick={() => onInteract(nearChamber)}
            type="button"
            className="gothic-panel flex items-center gap-3 rounded px-5 py-3 shadow-2xl hover:border-gold transition-transform active:scale-95"
          >
            <span className="rounded bg-gold px-2 py-0.5 font-mono text-xs font-bold text-obsidian">
              E
            </span>
            <div className="text-left">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold">
                {nearChamber.crestName}
              </div>
              <div className="font-display text-sm tracking-wider text-parchment">
                {nearChamber.title}
              </div>
            </div>
          </button>
        </div>
      )}

      {/* ─── BOTTOM LEFT: CONTROLS LEGEND & STAMINA ──────────────────────── */}
      <div className="hidden md:flex flex-col gap-2 absolute left-6 bottom-5">
        <div className="w-40">
          <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-muted mb-1">
            <span>STAMINA</span>
            <span className="text-gold">{Math.round(stamina * 100)}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-stone overflow-hidden border border-border">
            <div
              className="h-full bg-gradient-to-r from-crimson-bright to-gold transition-all duration-75"
              style={{ width: `${Math.round(stamina * 100)}%` }}
            />
          </div>
        </div>
        <div className="text-[10px] font-mono tracking-wider text-muted/90">
          WASD gerak · SHIFT lari · Drag mouse putar kamera · Klik lantai jalan · [E] buka · [L] lentera · [M] peta
        </div>
      </div>

      {/* ─── DISCOVERY / REWARD TOAST BANNER ────────────────────────────── */}
      {toastMessage && (
        <div className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 z-50">
          <div className="gothic-panel rounded px-6 py-2.5 border-gold/70 shadow-2xl text-center">
            <span className="font-display text-sm sm:text-base tracking-[0.18em] text-gold-light uppercase">
              ✦ {toastMessage} ✦
            </span>
          </div>
        </div>
      )}

      {/* ─── MOBILE TOUCH CONTROLS ──────────────────────────────────────── */}
      {isTouchDevice && (
        <div className="pointer-events-auto absolute inset-x-4 bottom-4 flex items-end justify-between md:hidden">
          <div className="grid grid-cols-3 gap-1.5 w-32">
            <div />
            <button
              type="button"
              onTouchStart={() => onTouchUpdate({ forward: 1 })}
              onTouchEnd={() => onTouchUpdate({ forward: 0 })}
              className="h-10 w-10 rounded gothic-panel text-parchment font-bold"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onTouchStart={() => onTouchUpdate({ right: -1 })}
              onTouchEnd={() => onTouchUpdate({ right: 0 })}
              className="h-10 w-10 rounded gothic-panel text-parchment font-bold"
            >
              ◀
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchUpdate({ forward: -1 })}
              onTouchEnd={() => onTouchUpdate({ forward: 0 })}
              className="h-10 w-10 rounded gothic-panel text-parchment font-bold"
            >
              ▼
            </button>
            <button
              type="button"
              onTouchStart={() => onTouchUpdate({ right: 1 })}
              onTouchEnd={() => onTouchUpdate({ right: 0 })}
              className="h-10 w-10 rounded gothic-panel text-parchment font-bold"
            >
              ▶
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onOpenMap}
              className="h-12 w-12 rounded-full gothic-panel text-[11px] font-mono text-gold"
            >
              MAP
            </button>
            {nearChamber && (
              <button
                type="button"
                onClick={() => onInteract(nearChamber)}
                className="h-12 px-4 rounded-full bg-gold text-obsidian font-mono font-bold text-xs shadow-lg"
              >
                OPEN [E]
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
