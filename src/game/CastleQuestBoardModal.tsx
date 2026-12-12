"use client";

import { useEffect } from "react";
import { Trophy, X } from "lucide-react";
import { PortfolioQuestBoard } from "@/components/PortfolioQuestBoard";

interface CastleQuestBoardModalProps {
  open: boolean;
  onClose: () => void;
}

export function CastleQuestBoardModal({ open, onClose }: CastleQuestBoardModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "q" || e.key === "Q") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="castle-modal-backdrop z-[70]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Papan Quest Portfolio"
    >
      <div
        className="gothic-panel castle-corner-frame castle-modal-shell max-w-5xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-shrink-0 flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6 sm:py-4 border-b border-border bg-obsidian/70">
          <div className="flex items-center gap-3 min-w-0">
            <Trophy className="h-5 w-5 text-gold flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-gold block">
                PORTFOLIO QUEST LOG
              </span>
              <h2 className="font-display text-lg sm:text-xl tracking-wider text-parchment truncate">
                PAPAN QUEST PORTFOLIO
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="flex-shrink-0 btn-castle-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
            aria-label="Tutup papan quest"
          >
            <span className="hidden sm:inline text-[10px] font-mono tracking-widest opacity-80">ESC</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="[&>section]:border-t-0 [&>section]:py-8 sm:[&>section]:py-10">
            <PortfolioQuestBoard />
          </div>
        </div>
      </div>
    </div>
  );
}
