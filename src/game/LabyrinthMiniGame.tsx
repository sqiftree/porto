"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Trophy, X } from "lucide-react";
import { CastleAudio } from "./audio";

interface LabyrinthMiniGameProps {
  open: boolean;
  alreadySolved: boolean;
  onClose: () => void;
  onSolved: () => void;
}

interface WallRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface HoleCircle {
  x: number;
  y: number;
  r: number;
}

interface RuneGem {
  x: number;
  y: number;
  collected: boolean;
}

const BOARD_W = 440;
const BOARD_H = 340;

const WALLS: WallRect[] = [
  { x: 0, y: 0, w: BOARD_W, h: 14 },
  { x: 0, y: BOARD_H - 14, w: BOARD_W, h: 14 },
  { x: 0, y: 0, w: 14, h: BOARD_H },
  { x: BOARD_W - 14, y: 0, w: 14, h: BOARD_H },
  // Interior clockwork castle maze
  { x: 85, y: 14, w: 14, h: 210 },
  { x: 175, y: 110, w: 14, h: 216 },
  { x: 265, y: 14, w: 14, h: 210 },
  { x: 350, y: 120, w: 14, h: 145 },
];

const HOLES: HoleCircle[] = [
  { x: 52, y: 165, r: 12 },
  { x: 138, y: 55, r: 12 },
  { x: 222, y: 275, r: 13 },
  { x: 315, y: 70, r: 12 },
  { x: 396, y: 245, r: 12 },
];

const GOAL = { x: 398, y: 54, r: 16 };

export function LabyrinthMiniGame({
  open,
  alreadySolved,
  onClose,
  onSolved,
}: LabyrinthMiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"playing" | "fell" | "won">("playing");
  const statusRef = useRef<"playing" | "fell" | "won">("playing");
  const [runesCount, setRunesCount] = useState(0);
  const tiltRef = useRef({ ax: 0, ay: 0 });
  statusRef.current = status;

  const stateRef = useRef({
    bx: 48,
    by: 48,
    vx: 0,
    vy: 0,
    runesCollected: 0,
    runes: [
      { x: 48, y: 292, collected: false },
      { x: 220, y: 54, collected: false },
      { x: 312, y: 292, collected: false },
    ] as RuneGem[],
    wonTriggered: false,
  });

  const resetBoard = () => {
    stateRef.current = {
      bx: 48,
      by: 48,
      vx: 0,
      vy: 0,
      runesCollected: 0,
      runes: [
        { x: 48, y: 292, collected: false },
        { x: 220, y: 54, collected: false },
        { x: 312, y: 292, collected: false },
      ],
      wonTriggered: false,
    };
    tiltRef.current = { ax: 0, ay: 0 };
    setRunesCount(0);
    statusRef.current = "playing";
    setStatus("playing");
    CastleAudio.playPuzzleStart();
  };

  const openedRef = useRef(false);
  useEffect(() => {
    if (open && !openedRef.current) {
      resetBoard();
    }
    openedRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const keys: Record<string, boolean> = {};

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      keys[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    const onBlur = () => {
      for (const k of Object.keys(keys)) keys[k] = false;
      tiltRef.current = { ax: 0, ay: 0 };
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;

      const s = stateRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");

      if (statusRef.current === "playing") {
        const kx =
          (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
        const ky =
          (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);

        const ax = (kx + tiltRef.current.ax) * 320;
        const ay = (ky + tiltRef.current.ay) * 320;

        s.vx = (s.vx + ax * dt) * 0.96;
        s.vy = (s.vy + ay * dt) * 0.96;

        s.bx += s.vx * dt;
        s.by += s.vy * dt;

        // Ball-Wall AABB collisions with normal reflection
        const r = 10;
        for (const w of WALLS) {
          const closestX = Math.max(w.x, Math.min(s.bx, w.x + w.w));
          const closestY = Math.max(w.y, Math.min(s.by, w.y + w.h));
          const dx = s.bx - closestX;
          const dy = s.by - closestY;
          const dist = Math.hypot(dx, dy);
          if (dist < r) {
            const nx = dist > 0.0001 ? dx / dist : 0;
            const ny = dist > 0.0001 ? dy / dist : -1;
            const overlap = r - dist;
            s.bx += nx * overlap;
            s.by += ny * overlap;
            const vn = s.vx * nx + s.vy * ny;
            if (vn < 0) {
              s.vx -= 1.35 * vn * nx;
              s.vy -= 1.35 * vn * ny;
            }
          }
        }

        // Collect Runes (only update React state when count changes)
        let count = 0;
        for (const rg of s.runes) {
          if (!rg.collected && Math.hypot(s.bx - rg.x, s.by - rg.y) < 18) {
            rg.collected = true;
          }
          if (rg.collected) count++;
        }
        if (count !== s.runesCollected) {
          s.runesCollected = count;
          setRunesCount(count);
          CastleAudio.playPuzzleRune();
        }

        // Abyss holes
        for (const h of HOLES) {
          if (Math.hypot(s.bx - h.x, s.by - h.y) < h.r) {
            statusRef.current = "fell";
            setStatus("fell");
            CastleAudio.playPuzzleFail();
            break;
          }
        }

        // Goal Crest
        if (Math.hypot(s.bx - GOAL.x, s.by - GOAL.y) < GOAL.r) {
          if (!s.wonTriggered) {
            s.wonTriggered = true;
            statusRef.current = "won";
            setStatus("won");
            CastleAudio.playQuestComplete();
            onSolved();
          }
        }
      }

      // Render Board
      if (ctx) {
        ctx.fillStyle = "#11151E";
        ctx.fillRect(0, 0, BOARD_W, BOARD_H);

        // Subtle gothic tiles
        ctx.strokeStyle = "rgba(200, 162, 82, 0.08)";
        ctx.lineWidth = 1;
        for (let x = 20; x < BOARD_W; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, BOARD_H);
          ctx.stroke();
        }
        for (let y = 20; y < BOARD_H; y += 28) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(BOARD_W, y);
          ctx.stroke();
        }

        // Abyss Holes
        for (const h of HOLES) {
          ctx.fillStyle = "#040508";
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#8C1D24";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Goal Crimson Castle Seal
        ctx.fillStyle = "rgba(184, 41, 51, 0.25)";
        ctx.beginPath();
        ctx.arc(GOAL.x, GOAL.y, GOAL.r + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#C8A252";
        ctx.beginPath();
        ctx.arc(GOAL.x, GOAL.y, GOAL.r - 4, 0, Math.PI * 2);
        ctx.fill();

        // Gold Runes
        for (const rg of s.runes) {
          if (rg.collected) continue;
          ctx.fillStyle = "#E6C983";
          ctx.beginPath();
          ctx.moveTo(rg.x, rg.y - 8);
          ctx.lineTo(rg.x + 7, rg.y);
          ctx.lineTo(rg.x, rg.y + 8);
          ctx.lineTo(rg.x - 7, rg.y);
          ctx.closePath();
          ctx.fill();
        }

        // Stone Walls
        ctx.fillStyle = "#2A3140";
        ctx.strokeStyle = "#C8A25255";
        ctx.lineWidth = 1;
        for (const w of WALLS) {
          ctx.fillRect(w.x, w.y, w.w, w.h);
          ctx.strokeRect(w.x, w.y, w.w, w.h);
        }

        // Silver Clockwork Ball
        const grad = ctx.createRadialGradient(s.bx - 3, s.by - 3, 2, s.bx, s.by, 11);
        grad.addColorStop(0, "#FFFFFF");
        grad.addColorStop(0.55, "#B8C7DC");
        grad.addColorStop(1, "#4E5B70");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.bx, s.by, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [open, onClose, onSolved]);

  if (!open) return null;

  return (
    <div
      className="castle-modal-backdrop z-[75]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="gothic-panel castle-corner-frame castle-modal-shell max-w-lg shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-shrink-0 flex items-center justify-between gap-4 px-5 py-3.5 border-b border-border bg-obsidian/70">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold block">
              CLOCKWORK MINI-GAME
            </span>
            <h2 className="font-display text-base sm:text-lg tracking-wider text-parchment truncate">
              THE ARCHITECT&apos;S LABYRINTH
            </h2>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="flex-shrink-0 btn-castle-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
            aria-label="Tutup labirin"
          >
            <span className="hidden sm:inline text-[10px] font-mono tracking-widest opacity-80">ESC</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 flex flex-col items-center gap-3.5">
          <div className="w-full flex items-center justify-between text-xs font-mono text-muted">
            <span>Gunakan WASD / Panah atau tombol arah di bawah</span>
            <span className="text-gold">Runes: {runesCount}/3</span>
          </div>

          <div className="relative rounded overflow-hidden border-2 border-gold/50 shadow-inner">
            <canvas ref={canvasRef} width={BOARD_W} height={BOARD_H} className="block max-w-full max-h-[46vh] h-auto w-auto" />

            {status === "fell" && (
              <div className="absolute inset-0 bg-obsidian/85 flex flex-col items-center justify-center gap-3 p-4 text-center">
                <span className="font-display text-2xl text-crimson-bright tracking-widest">
                  BOLA JATUH KE ABYSS
                </span>
                <button
                  onClick={resetBoard}
                  type="button"
                  className="flex items-center gap-2 px-4 py-2 rounded bg-gold text-obsidian font-mono text-xs font-bold uppercase tracking-wider"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Coba Lagi
                </button>
              </div>
            )}

            {status === "won" && (
              <div className="absolute inset-0 bg-obsidian/90 flex flex-col items-center justify-center gap-3 p-4 text-center">
                <Trophy className="h-10 w-10 text-gold animate-bounce" />
                <span className="font-display text-2xl text-gold tracking-widest">
                  LABYRINTH SELESAI!
                </span>
                <p className="text-xs text-parchment max-w-xs">
                  {alreadySolved
                    ? "Segel Arsitek telah terbuka sebelumnya."
                    : "+500 Lei ditambahkan ke inventori penjelajah!"}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={resetBoard}
                    type="button"
                    className="px-3 py-1.5 rounded border border-border text-xs font-mono text-parchment hover:border-gold"
                  >
                    Main Lagi
                  </button>
                  <button
                    onClick={onClose}
                    type="button"
                    className="px-4 py-1.5 rounded bg-gold text-obsidian font-mono text-xs font-bold"
                  >
                    Kembali ke Kastil
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* On-screen Tilt Buttons (great for mobile & quick mouse control) */}
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-1.5">
              {(
                [
                  ["◀", -1, 0],
                  ["▲", 0, -1],
                  ["▼", 0, 1],
                  ["▶", 1, 0],
                ] as [string, number, number][]
              ).map(([label, ax, ay]) => (
                <button
                  key={label}
                  type="button"
                  onMouseDown={() => {
                    tiltRef.current = { ax, ay };
                  }}
                  onMouseUp={() => {
                    tiltRef.current = { ax: 0, ay: 0 };
                  }}
                  onMouseLeave={() => {
                    tiltRef.current = { ax: 0, ay: 0 };
                  }}
                  onTouchStart={() => {
                    tiltRef.current = { ax, ay };
                  }}
                  onTouchEnd={() => {
                    tiltRef.current = { ax: 0, ay: 0 };
                  }}
                  onTouchCancel={() => {
                    tiltRef.current = { ax: 0, ay: 0 };
                  }}
                  className="h-9 w-9 rounded border border-border bg-crypt text-parchment hover:border-gold font-bold text-xs"
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={resetBoard}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-xs font-mono text-muted hover:text-gold hover:border-gold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
