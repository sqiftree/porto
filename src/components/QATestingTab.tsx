"use client";

import { useState, useEffect } from "react";
import { testCasesData, qaMetrics } from "@/data/qa-report";
import { ShieldCheck, CheckCircle2, Layers, Eye, Monitor, Cpu, Filter } from "lucide-react";

export function QATestingTab() {
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [clientInfo, setClientInfo] = useState({
    viewport: "Mengukur...",
    prefersReducedMotion: false,
  });

  useEffect(() => {
    const updateClientInfo = () => {
      setClientInfo({
        viewport: `${window.innerWidth} x ${window.innerHeight} px`,
        prefersReducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    };
    updateClientInfo();
    window.addEventListener("resize", updateClientInfo);
    return () => window.removeEventListener("resize", updateClientInfo);
  }, []);

  const categories = [
    "All",
    "Build & Container",
    "Form & Schema Validation",
    "Usability & Interaction",
    "Runtime & Process",
    "Accessibility & Viewport",
  ];

  const filteredTests = testCasesData.filter((tc) =>
    selectedFilter === "All" ? true : tc.category === selectedFilter
  );

  return (
    <div className="space-y-6">
      <div className="gothic-panel p-5 rounded space-y-2">
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-4 h-4 text-gold" />
          <span className="text-xs font-mono font-medium uppercase tracking-widest text-gold">
            Praktik Verifikasi &middot; Catatan Mutu
          </span>
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl text-parchment">
          Pemeriksaan Fungsional &amp; Build Kontainer
        </h2>
        <p className="text-xs sm:text-sm text-mid leading-relaxed font-sans">
          Daftar pemeriksaan nyata pada empat proyek inti dan repositori portofolio ini, mulai dari
          kompilasi produksi di Docker, validasi form Zod, pengujian skrip evaluasi SUS, hingga
          ketahanan proses systemd di WSL2.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="gothic-panel p-3.5 rounded">
          <div className="flex items-center justify-between text-muted text-[11px] font-mono uppercase">
            <span>Build Gate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-lg font-mono font-bold text-parchment block mt-1">
            {qaMetrics.buildGate}
          </span>
          <span className="text-[10px] text-muted block font-mono">Next.js 14 + TypeScript 5.7</span>
        </div>

        <div className="gothic-panel p-3.5 rounded">
          <div className="flex items-center justify-between text-muted text-[11px] font-mono uppercase">
            <span>Cakupan</span>
            <Layers className="w-4 h-4 text-gold" />
          </div>
          <span className="text-lg font-mono font-bold text-parchment block mt-1">
            {qaMetrics.projectCoverage}
          </span>
          <span className="text-[10px] text-muted block font-mono">
            {qaMetrics.checksCount} butir pemeriksaan
          </span>
        </div>

        <div className="gothic-panel p-3.5 rounded">
          <div className="flex items-center justify-between text-muted text-[11px] font-mono uppercase">
            <span>Interaksi</span>
            <Eye className="w-4 h-4 text-frost" />
          </div>
          <span className="text-sm font-mono font-bold text-parchment block mt-1">
            {qaMetrics.a11yFocus}
          </span>
          <span className="text-[10px] text-muted block font-mono">
            Reduced motion: {clientInfo.prefersReducedMotion ? "Aktif" : "Standar"}
          </span>
        </div>

        <div className="gothic-panel p-3.5 rounded">
          <div className="flex items-center justify-between text-muted text-[11px] font-mono uppercase">
            <span>Viewport Aktif</span>
            <Monitor className="w-4 h-4 text-gold" />
          </div>
          <span className="text-sm font-mono font-bold text-parchment tabular-nums truncate block mt-1">
            {clientInfo.viewport}
          </span>
          <span className="text-[10px] text-muted block font-mono">Mode gelap gotik</span>
        </div>
      </div>

      <div className="gothic-panel p-4 sm:p-5 rounded space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
          <div>
            <h3 className="text-sm font-mono font-semibold uppercase tracking-wider text-parchment">
              Daftar Pemeriksaan Terverifikasi
            </h3>
            <span className="text-[11px] font-mono text-muted">
              Menampilkan {filteredTests.length} butir pemeriksaan
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            <Filter className="w-3.5 h-3.5 text-muted flex-shrink-0 mr-1 hidden sm:inline" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedFilter(cat)}
                type="button"
                className={`text-[10px] font-mono px-2.5 py-1 rounded border transition-colors whitespace-nowrap ${
                  selectedFilter === cat
                    ? "bg-gold text-obsidian border-gold font-bold"
                    : "bg-obsidian border-border text-muted hover:text-parchment"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredTests.map((tc) => (
            <div
              key={tc.id}
              className="p-3.5 rounded bg-obsidian/70 border border-border hover:border-gold/50 transition-colors space-y-2"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-crypt border border-border text-gold font-bold">
                    {tc.id}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-parchment">{tc.name}</span>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-crypt border border-border text-muted">
                    {tc.tool}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    {tc.status}
                  </span>
                </div>
              </div>

              <div className="text-xs text-mid bg-crypt/60 p-2.5 rounded border border-border/50 font-sans leading-relaxed">
                <strong className="text-parchment">Bukti &amp; Kriteria:</strong>{" "}
                {tc.expectedResult}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="gothic-panel p-4 sm:p-5 rounded space-y-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-gold" />
          <h3 className="text-sm font-mono font-semibold uppercase tracking-wider text-parchment">
            Lingkungan Build Docker &amp; WSL2
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-mid leading-relaxed">
          Seluruh kompilasi dan pemeriksaan tipe dijalankan di dalam kontainer multi-stage Docker di
          WSL2 tanpa memasang paket Node di mesin host.
        </p>
      </div>
    </div>
  );
}
