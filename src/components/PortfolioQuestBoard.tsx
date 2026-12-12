"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ChevronDown, CircleDot, ScrollText } from "lucide-react";
import {
  getQuestStatusLabel,
  portfolioQuests,
  type PortfolioQuest,
  type QuestStatus,
} from "@/data/portfolioQuests";

const STATUS_ORDER: QuestStatus[] = ["in-progress", "available", "complete"];

const statusStyles: Record<QuestStatus, string> = {
  available: "border-parchment/20 bg-crypt/60 text-muted",
  "in-progress": "border-gold/45 bg-gold/10 text-gold-light",
  complete: "border-emerald-300/30 bg-emerald-300/10 text-emerald-200",
};

function QuestCard({ quest }: { quest: PortfolioQuest }) {
  const [open, setOpen] = useState(false);
  const isComplete = quest.status === "complete";

  return (
    <article className="rounded-sm border border-gold/15 bg-obsidian/55 p-4 sm:p-5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-start gap-3 text-left"
      >
        {isComplete ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
        ) : (
          <CircleDot className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
        )}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-display text-lg text-parchment">{quest.title}</span>
            <span className={`rounded-full border px-2 py-0.5 text-[9px] font-mono uppercase tracking-[0.16em] ${statusStyles[quest.status]}`}>
              {getQuestStatusLabel(quest.status)}
            </span>
          </span>
          <span className="mt-1 block text-xs leading-5 text-muted">{quest.problem}</span>
        </span>
        <ChevronDown
          className={`mt-1 h-4 w-4 shrink-0 text-gold/70 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="ml-8 mt-4 grid gap-4 border-t border-gold/10 pt-4 text-sm text-parchment/85 sm:grid-cols-2">
          <div>
            <h4 className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold">Kontribusi</h4>
            <ul className="mt-2 space-y-1.5 leading-5">
              {quest.contribution.map((item) => <li key={item}>• {item}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold">Bukti</h4>
            <ul className="mt-2 space-y-1.5 leading-5 text-parchment/70">
              {quest.evidence.map((item) => <li key={item}>• {item}</li>)}
            </ul>
          </div>
          <p className="sm:col-span-2 border-l border-gold/35 pl-3 leading-6 text-parchment/75">{quest.outcome}</p>
        </div>
      )}
    </article>
  );
}

export function PortfolioQuestBoard() {
  const [statusFilter, setStatusFilter] = useState<QuestStatus | "all">("all");
  const visibleQuests = useMemo(
    () => STATUS_ORDER.map((status) => portfolioQuests.filter((quest) => quest.status === status)).flat()
      .filter((quest) => statusFilter === "all" || quest.status === statusFilter),
    [statusFilter]
  );

  return (
    <section id="quest-board" aria-labelledby="quest-board-title" className="border-t border-gold/15 py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.22em] text-gold">
              <ScrollText className="h-4 w-4" aria-hidden="true" /> Papan Quest Portfolio
            </div>
            <h2 id="quest-board-title" className="mt-3 max-w-2xl font-display text-3xl text-parchment sm:text-4xl">
              Masalah, kontribusi, bukti, dan hasil.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
              Ringkasan singkat untuk membaca proyek seperti quest, dengan klaim yang tetap terikat pada bukti di portfolio.
            </p>
          </div>
          <label className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.14em] text-muted">
            Filter
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as QuestStatus | "all")}
              className="rounded border border-gold/25 bg-crypt px-3 py-2 text-xs normal-case tracking-normal text-parchment outline-none focus:border-gold"
            >
              <option value="all">Semua quest</option>
              {STATUS_ORDER.map((status) => <option key={status} value={status}>{getQuestStatusLabel(status)}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-8 grid gap-3">
          {visibleQuests.map((quest) => <QuestCard key={quest.id} quest={quest} />)}
        </div>
      </div>
    </section>
  );
}
