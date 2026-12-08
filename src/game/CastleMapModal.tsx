"use client";

import { useEffect } from "react";
import { X, Compass, Navigation, CheckCircle2, Sparkles } from "lucide-react";
import { BLUE_MEDALLIONS, CHAMBERS } from "@/data/world";

interface CastleMapModalProps {
  open: boolean;
  playerX: number;
  playerZ: number;
  discoveredChambers: string[];
  brokenMedallions: string[];
  labyrinthSolved: boolean;
  onClose: () => void;
  onSelectChamber: (chamberId: string) => void;
}

/**
 * Architectural Blueprint Map of Castle Sqiftree.
 * World X: -14..+14 -> SVG X: 40..460
 * World Z: -16..+22 -> SVG Y: 30..430
 */
function toSvg(x: number, z: number): [number, number] {
  const sx = ((x + 14) / 28) * 420 + 40;
  const sy = ((z + 16) / 38) * 400 + 30;
  return [sx, sy];
}

export function CastleMapModal({
  open,
  playerX,
  playerZ,
  discoveredChambers,
  brokenMedallions,
  labyrinthSolved,
  onClose,
  onSelectChamber,
}: CastleMapModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "m" || e.key === "M") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const [px, py] = toSvg(playerX, playerZ);

  return (
    <div
      className="castle-modal-backdrop z-[70]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="gothic-panel castle-corner-frame castle-modal-shell max-w-4xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6 sm:py-4 border-b border-border bg-obsidian/70">
          <div className="flex items-center gap-3 min-w-0">
            <Compass className="h-5 w-5 text-gold flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-gold block">
                ARCHITECTURAL BLUEPRINT
              </span>
              <h2 className="font-display text-lg sm:text-xl tracking-wider text-parchment truncate">
                MAP OF CASTLE SQIFTREE
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="flex-shrink-0 btn-castle-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
            aria-label="Tutup peta"
          >
            <span className="hidden sm:inline text-[10px] font-mono tracking-widest opacity-80">ESC</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-4 p-4 sm:p-5">
          {/* Interactive SVG Blueprint */}
          <div className="md:col-span-7 bg-obsidian border border-border rounded p-3 flex items-center justify-center">
            <svg viewBox="0 0 500 460" className="w-full max-h-[min(360px,50vh)]">
              {/* Grid lines */}
              <defs>
                <pattern id="mapGrid" width="25" height="25" patternUnits="userSpaceOnUse">
                  <path
                    d="M 25 0 L 0 0 0 25"
                    fill="none"
                    stroke="rgba(154,180,204,0.08)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="500" height="460" fill="url(#mapGrid)" />

              {/* Main Castle Wing Outlines */}
              {/* West Wing: x=-14..-6, z=-16..0 */}
              <rect x="40" y="30" width="120" height="84" fill="#141B28" stroke="#C8A252" strokeWidth="1.5" />
              <rect x="40" y="114" width="120" height="84" fill="#141B28" stroke="#C8A252" strokeWidth="1.5" />
              {/* Main Hall: x=-6..+6, z=-16..0 */}
              <rect x="160" y="30" width="180" height="168" fill="#1B1620" stroke="#C8A252" strokeWidth="2" />
              {/* East Wing: x=+6..+14, z=-16..0 */}
              <rect x="340" y="30" width="120" height="84" fill="#141B28" stroke="#C8A252" strokeWidth="1.5" />
              <rect x="340" y="114" width="120" height="84" fill="#141B28" stroke="#C8A252" strokeWidth="1.5" />

              {/* Courtyard: x=-11..+11, z=0..15 */}
              <rect
                x="85"
                y="198"
                width="330"
                height="158"
                fill="#0E141F"
                stroke="#4A5568"
                strokeDasharray="4 3"
                strokeWidth="1.5"
              />
              {/* Approach Road */}
              <rect x="218" y="356" width="64" height="74" fill="#171D28" stroke="#4A5568" strokeWidth="1" />

              {/* Wing Labels */}
              <text x="100" y="52" textAnchor="middle" fill="#9AB4CC" fontSize="9" fontFamily="monospace">
                OBSERVATORY (UAV)
              </text>
              <text x="100" y="136" textAnchor="middle" fill="#9AB4CC" fontSize="9" fontFamily="monospace">
                GRAND LIBRARY
              </text>
              <text x="250" y="52" textAnchor="middle" fill="#E6C983" fontSize="10" fontFamily="monospace">
                GRAND MAIN HALL
              </text>
              <text x="400" y="52" textAnchor="middle" fill="#9AB4CC" fontSize="9" fontFamily="monospace">
                ARTISAN ATELIER
              </text>
              <text x="400" y="136" textAnchor="middle" fill="#9AB4CC" fontSize="9" fontFamily="monospace">
                CHRONICLES & STUDY
              </text>
              <text x="250" y="280" textAnchor="middle" fill="#8E95A5" fontSize="10" fontFamily="monospace">
                SNOWY COURTYARD
              </text>

              {/* Chamber Markers */}
              {CHAMBERS.map((ch) => {
                const [cx, cy] = toSvg(ch.position[0], ch.position[2]);
                const done =
                  ch.id === "labyrinth" ? labyrinthSolved : discoveredChambers.includes(ch.id);
                return (
                  <g
                    key={ch.id}
                    className="cursor-pointer"
                    onClick={() => {
                      onSelectChamber(ch.id);
                      onClose();
                    }}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r="9"
                      fill={done ? "#1B4332" : "#2D2114"}
                      stroke={done ? "#5EC987" : "#C8A252"}
                      strokeWidth="2"
                    />
                    <text
                      x={cx}
                      y={cy + 3}
                      textAnchor="middle"
                      fill="#E8E0D0"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {done ? "✓" : "◆"}
                    </text>
                  </g>
                );
              })}

              {/* Blue Medallions (Unbroken only) */}
              {BLUE_MEDALLIONS.map((m) => {
                if (brokenMedallions.includes(m.id)) return null;
                const [mx, my] = toSvg(m.position[0], m.position[2]);
                return (
                  <circle
                    key={m.id}
                    cx={mx}
                    cy={my}
                    r="5"
                    fill="#38BDF8"
                    stroke="#090B10"
                    strokeWidth="1.5"
                  />
                );
              })}

              {/* Player Live Marker */}
              <g transform={`translate(${px}, ${py})`}>
                <circle r="10" fill="rgba(184, 41, 51, 0.35)" />
                <circle r="5.5" fill="#B82933" stroke="#E8E0D0" strokeWidth="2" />
              </g>
            </svg>
          </div>

          {/* Right Column: Fast Travel List + Medallion Hints */}
          <div className="md:col-span-5 flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-display text-sm tracking-wider text-gold mb-2">
                KLIK RUANG UNTUK AUTO-WALK
              </h3>
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {CHAMBERS.map((ch) => {
                  const done =
                    ch.id === "labyrinth" ? labyrinthSolved : discoveredChambers.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        onSelectChamber(ch.id);
                        onClose();
                      }}
                      type="button"
                      className="w-full flex items-center justify-between gap-2 rounded border border-border bg-crypt px-3 py-2 text-left hover:border-gold transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {done && <CheckCircle2 className="h-3.5 w-3.5 text-verdigris" />}
                          <span className="text-xs font-semibold text-parchment truncate">
                            {ch.shortName}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-muted block truncate">
                          {ch.subtitle}
                        </span>
                      </div>
                      <Navigation className="h-3.5 w-3.5 text-gold flex-shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-border pt-3">
              <div className="flex items-center gap-1.5 text-xs font-mono text-frost mb-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>BLUE MEDALLION RADAR ({brokenMedallions.length}/5)</span>
              </div>
              <div className="space-y-1 max-h-28 overflow-y-auto text-[11px] text-muted">
                {BLUE_MEDALLIONS.map((m) => {
                  const broken = brokenMedallions.includes(m.id);
                  return (
                    <div key={m.id} className={broken ? "line-through opacity-50" : ""}>
                      • <strong className="text-parchment">{m.locationName}:</strong> {m.hint}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
