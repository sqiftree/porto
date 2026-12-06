"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  X,
  Github,
  Linkedin,
  Instagram,
  Mail,
  Copy,
  Check,
  Plane,
  Cpu,
  Send,
  Search,
  Award,
  ArrowUpRight,
} from "lucide-react";
import { Project, projectsData } from "@/data/projects";
import { capabilityRadarData, topSkillsData } from "@/data/skills";
import { experienceData } from "@/data/experience";
import { qaMetrics, testCasesData } from "@/data/qa-report";
import { PanelType } from "@/data/world";

interface CodexModalProps {
  panelType: Exclude<PanelType, "labyrinth"> | null;
  projectModalOpen?: boolean;
  onClose: () => void;
  onOpenProject: (project: Project) => void;
}

/**
 * Interactive Simulated MAVLink GCS HUD for the Clockwork Observatory chamber.
 */
function MavlinkSimulatorWidget() {
  const [autoFlight, setAutoFlight] = useState(true);
  const [pitch, setPitch] = useState(4);
  const [roll, setRoll] = useState(-10);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!autoFlight) return;
    const id = setInterval(() => {
      setTick((t) => t + 1);
    }, 90);
    return () => clearInterval(id);
  }, [autoFlight]);

  const livePitch = autoFlight ? Math.sin(tick * 0.14) * 9 : pitch;
  const liveRoll = autoFlight ? Math.cos(tick * 0.1) * 16 : roll;
  const liveAlt = autoFlight ? (122 + Math.sin(tick * 0.08) * 6).toFixed(1) : "124.0";
  const liveSpeed = autoFlight ? (19.2 + Math.cos(tick * 0.12) * 1.1).toFixed(1) : "19.5";
  const heading = autoFlight ? Math.round((275 + Math.sin(tick * 0.05) * 14 + 360) % 360) : 275;

  return (
    <div className="rounded border border-gold/40 bg-obsidian p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-verdigris animate-pulse" />
          <span className="font-mono text-xs text-gold-light uppercase tracking-wider">
            NARASH BUV · LIVE MAVLINK HUD SIMULATOR
          </span>
        </div>
        <button
          type="button"
          onClick={() => setAutoFlight((v) => !v)}
          className="px-2.5 py-1 rounded border border-border text-[11px] font-mono text-parchment hover:border-gold"
        >
          {autoFlight ? "Mode: Auto Flight" : "Mode: Manual Slider"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Artificial Horizon SVG */}
        <div className="sm:col-span-5 flex justify-center">
          <svg
            viewBox="0 0 180 180"
            className="w-44 h-44 rounded-full border-2 border-gold/60 bg-[#0A1E2E] overflow-hidden shadow-inner"
          >
            <g transform={`translate(90, 90) rotate(${liveRoll}) translate(0, ${livePitch * 2.2})`}>
              <rect x="-160" y="-160" width="320" height="160" fill="#0F4668" />
              <rect x="-160" y="0" width="320" height="160" fill="#3B291C" />
              <line x1="-160" y1="0" x2="160" y2="0" stroke="#E6C983" strokeWidth="2" />
              {[-30, -15, 15, 30].map((py) => (
                <line
                  key={py}
                  x1="-22"
                  y1={py}
                  x2="22"
                  y2={py}
                  stroke="#9AB4CC"
                  strokeWidth="1.2"
                />
              ))}
            </g>
            {/* Fixed aircraft reticle */}
            <path d="M55 90 H78 L90 98 L102 90 H125" fill="none" stroke="#E6C983" strokeWidth="2.5" />
          </svg>
        </div>

        {/* Telemetry Readouts */}
        <div className="sm:col-span-7 space-y-2.5">
          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            <div className="p-2.5 rounded bg-crypt border border-border">
              <span className="text-[10px] text-muted block">ALTITUDE (MSL)</span>
              <span className="text-base font-bold text-frost">{liveAlt} m</span>
            </div>
            <div className="p-2.5 rounded bg-crypt border border-border">
              <span className="text-[10px] text-muted block">AIRSPEED</span>
              <span className="text-base font-bold text-gold-light">{liveSpeed} m/s</span>
            </div>
            <div className="p-2.5 rounded bg-crypt border border-border">
              <span className="text-[10px] text-muted block">HEADING</span>
              <span className="text-base font-bold text-parchment">{heading}° W</span>
            </div>
            <div className="p-2.5 rounded-[2px] bg-crypt border border-border">
              <span className="text-[10px] text-muted block">LINK / BATTERY</span>
              <span className="text-base font-bold text-verdigris">50Hz · 22.8V</span>
            </div>
          </div>

          {!autoFlight && (
            <div className="space-y-1.5 text-[11px] font-mono text-muted">
              <label className="flex items-center justify-between gap-3">
                <span>Pitch ({pitch}°)</span>
                <input
                  type="range"
                  min={-25}
                  max={25}
                  value={pitch}
                  onChange={(e) => setPitch(Number(e.target.value))}
                  className="w-36 accent-[#C8A252]"
                />
              </label>
              <label className="flex items-center justify-between gap-3">
                <span>Roll ({roll}°)</span>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  value={roll}
                  onChange={(e) => setRoll(Number(e.target.value))}
                  className="w-36 accent-[#C8A252]"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CapabilityRadarSVG() {
  const cx = 140;
  const cy = 140;
  const rMax = 92;
  const n = capabilityRadarData.length;

  const scaleMax = capabilityRadarData[0]?.fullMark ?? 4;

  const getPt = (idx: number, val: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const rad = (val / scaleMax) * rMax;
    return [cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad];
  };

  const polyPoints = capabilityRadarData
    .map((d, i) => getPt(i, d.value).join(","))
    .join(" ");

  return (
    <svg viewBox="0 0 280 280" className="w-full max-w-[260px] mx-auto">
      {[1, 2, 3, 4].map((ring) => (
        <polygon
          key={ring}
          points={capabilityRadarData.map((_, i) => getPt(i, ring).join(",")).join(" ")}
          fill="none"
          stroke="rgba(142, 149, 165, 0.25)"
          strokeWidth="1"
        />
      ))}
      {capabilityRadarData.map((d, i) => {
        const [lx, ly] = getPt(i, scaleMax + 0.8);
        const [ax, ay] = getPt(i, scaleMax);
        return (
          <g key={d.axis}>
            <line x1={cx} y1={cy} x2={ax} y2={ay} stroke="rgba(142,149,165,0.25)" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#E6C983"
              fontSize="8.5"
              fontFamily="monospace"
            >
              {d.axis}
            </text>
          </g>
        );
      })}
      <polygon
        points={polyPoints}
        fill="rgba(200, 162, 82, 0.26)"
        stroke="#C8A252"
        strokeWidth="2"
      />
    </svg>
  );
}

const WEB_CATEGORIES: string[] = ["Frontend & Web", "Client & Public Sector"];

export function CodexModal({
  panelType,
  projectModalOpen = false,
  onClose,
  onOpenProject,
}: CodexModalProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [expTab, setExpTab] = useState<"chronicles" | "qa">("chronicles");
  const [copied, setCopied] = useState(false);
  const [ravenSubject, setRavenSubject] = useState("");
  const [ravenBody, setRavenBody] = useState("");

  useEffect(() => {
    if (!panelType || projectModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelType, projectModalOpen, onClose]);

  const filteredProjects = useMemo(() => {
    return projectsData.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.scopeTag.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q));
      if (!matchSearch) return false;
      if (category === "all") return true;
      if (category === "uav") return p.category === "Robotics & UAV";
      if (category === "web") return WEB_CATEGORIES.includes(p.category);
      if (category === "tooling") return p.category === "Personal & Tooling";
      return true;
    });
  }, [search, category]);

  if (!panelType) return null;

  const titles: Record<Exclude<PanelType, "labyrinth">, { kicker: string; title: string }> = {
    about: {
      kicker: "MAIN HALL · ARCHIVE OF IDENTITY",
      title: "YASHIF VICTORIAWAN (@SQIFTREE)",
    },
    uav: {
      kicker: "CLOCKWORK OBSERVATORY · AEROSPACE TELEMETRY",
      title: "NARASH BUV - GROUND CONTROL STATION",
    },
    projects: {
      kicker: "ARTISAN ATELIER · VERIFIED SOFTWARE",
      title: "KARYA & REKAYASA PERANGKAT LUNAK",
    },
    skills: {
      kicker: "GRAND LIBRARY · ENGINEERING ARSENAL",
      title: "KEAHLIAN TEKNIS & CAPABILITY RADAR",
    },
    experience: {
      kicker: "HALL OF CHRONICLES · TRACK RECORD & QA",
      title: "PENGALAMAN & AUDIT KUALITAS",
    },
    contact: {
      kicker: "MERCHANT'S STUDY · DIRECT DISPATCH",
      title: "HUBUNGI YASHIF VICTORIAWAN",
    },
  };

  const currentMeta = titles[panelType];

  const copyEmail = () => {
    navigator.clipboard.writeText("yashif.vkt@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const sendRavenHref = `mailto:yashif.vkt@gmail.com?subject=${encodeURIComponent(
    ravenSubject || "Kolaborasi / Magang - Portfolio Castle Sqiftree"
  )}&body=${encodeURIComponent(ravenBody)}`;

  return (
    <div
      className={projectModalOpen ? "hidden" : "castle-modal-backdrop z-[65]"}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="gothic-panel castle-corner-frame castle-modal-shell max-w-4xl shadow-2xl text-parchment"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-start justify-between gap-4 px-5 py-3.5 sm:px-6 sm:py-4 border-b border-border bg-obsidian/70">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-gold block">
              {currentMeta.kicker}
            </span>
            <h2 className="font-display text-lg sm:text-2xl tracking-wider text-parchment mt-0.5 leading-snug">
              {currentMeta.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="flex-shrink-0 btn-castle-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
            aria-label="Tutup panel"
          >
            <span className="hidden sm:inline text-[10px] font-mono tracking-widest opacity-80">ESC</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* ─── ABOUT ────────────────────────────────────────────────────── */}
          {panelType === "about" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5 space-y-3">
                <div className="rounded-[2px] overflow-hidden border border-gold/40 shadow-lg">
                  <Image
                    src="/castle-village-hero.png"
                    alt="Castle Sqiftree Winter Landscape"
                    width={640}
                    height={360}
                    className="w-full h-52 object-cover"
                  />
                </div>
                <div className="rounded-[2px] border border-border bg-obsidian/60 p-3.5 font-mono text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-muted">Basis</span>
                    <span className="text-parchment">Surakarta, Indonesia</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Studi</span>
                    <span className="text-parchment">S1 Informatika UNS &apos;24</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Riset Tim</span>
                    <span className="text-gold-light">Bengawan UV Team UNS</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Status</span>
                    <span className="text-gold-light">Open for Internship</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4 text-sm leading-relaxed text-mid">
                <p>
                  Saya <strong className="text-parchment">Yashif Victoriawan</strong> (
                  <code className="text-gold">@sqiftree</code>), mahasiswa S1 Informatika
                  Universitas Sebelas Maret (UNS) angkatan 2024 serta anggota Divisi Aero GCS
                  Programming di <strong className="text-parchment">Bengawan UV Team UNS</strong>{" "}
                  pada sub-tim wahana <strong className="text-parchment">Narash BUV</strong>.
                </p>
                <p>
                  Fokus rekayasa saya berada pada pengembangan antarmuka web modern yang presisi
                  menggunakan <strong className="text-parchment">Next.js, React, TypeScript</strong>
                  , dan <strong className="text-parchment">Tailwind CSS</strong>, serta visualisasi
                  paket telemetri MAVLink real-time dan audit Quality Assurance (QA) agar sistem
                  tahan uji di kondisi lapangan.
                </p>

                <blockquote className="border-l-2 border-gold pl-4 italic font-serif text-lg text-parchment">
                  &ldquo;Antarmuka terbaik bekerja dengan tenang, menghadirkan kejelasan di tengah
                  kompleksitas data telemetri maupun transaksi bisnis.&rdquo;
                </blockquote>

                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    "Next.js App Router",
                    "TypeScript Strict",
                    "MAVLink Telemetry",
                    "Leaflet Map HUD",
                    "Zod Validation",
                    "QA Audit",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded border border-gold/40 bg-obsidian/70 text-[11px] font-mono text-gold-light"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── UAV OBSERVATORY ──────────────────────────────────────────── */}
          {panelType === "uav" && (
            <div className="space-y-5">
              <MavlinkSimulatorWidget />

              {(() => {
                const uavProj = projectsData.find((p) => p.id === "narash-buv");
                if (!uavProj) return null;
                return (
                  <div className="rounded border border-border bg-obsidian/50 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-mono text-gold uppercase">
                          {uavProj.role} · {uavProj.year}
                        </span>
                        <h3 className="font-serif text-xl text-parchment">{uavProj.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenProject(uavProj)}
                        className="px-3 py-1.5 rounded bg-gold text-obsidian font-mono text-xs font-bold flex items-center gap-1.5"
                      >
                        <span>Buka Case Study Lengkap</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-sm text-mid">{uavProj.caseStudy.solution}</p>
                    <ul className="space-y-1.5 text-xs text-parchment">
                      {uavProj.caseStudy.myContribution.map((c, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Plane className="h-3.5 w-3.5 text-gold mt-0.5 flex-shrink-0" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ─── PROJECTS ─────────────────────────────────────────────────── */}
          {panelType === "projects" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari proyek atau teknologi..."
                    className="w-full pl-9 pr-3 py-2 rounded bg-obsidian border border-border text-sm text-parchment focus:border-gold outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ["all", "SEMUA"],
                    ["uav", "UAV & GCS"],
                    ["web", "KLIEN & WEB"],
                    ["tooling", "TOOLING & AGENT"],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setCategory(k)}
                      className={`px-3 py-1.5 rounded text-xs font-mono border transition-colors ${
                        category === k
                          ? "bg-gold text-obsidian border-gold font-bold"
                          : "border-border text-muted hover:text-parchment"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="rounded border border-border bg-obsidian/55 p-6 text-center text-xs font-mono text-muted">
                  Tidak ada proyek yang cocok dengan pencarian tersebut.
                </div>
              ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProjects.map((project, idx) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="text-left rounded border border-border bg-obsidian/60 p-4 hover:border-gold transition-all group flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-gold/40 text-gold">
                          ARTIFACT 0{idx + 1} · {project.category}
                        </span>
                        <span className="text-[11px] font-mono text-muted">{project.year}</span>
                      </div>
                      <h3 className="font-serif text-xl text-parchment group-hover:text-gold transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-xs text-mid mt-1.5 leading-relaxed">{project.tagline}</p>
                    </div>

                    <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-muted truncate">
                        {project.stack.slice(0, 3).join(" · ")}
                      </span>
                      <span className="text-xs font-mono text-gold flex items-center gap-1 flex-shrink-0">
                        Inspect <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              )}
            </div>
          )}

          {/* ─── SKILLS ───────────────────────────────────────────────────── */}
          {panelType === "skills" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5 rounded border border-border bg-obsidian/60 p-4 text-center">
                <div className="flex items-center justify-center gap-2 text-xs font-mono text-gold uppercase tracking-wider mb-2">
                  <Cpu className="h-4 w-4" />
                  <span>Capability Radar</span>
                </div>
                <CapabilityRadarSVG />
                <p className="text-[11px] text-muted mt-2">
                  Skala 1 sampai 4 mengukur keluasan bukti artefak nyata, bukan persentase
                  penguasaan. Setiap sumbu merujuk proyek yang bisa diperiksa di repositori.
                </p>
              </div>

              <div className="md:col-span-7 space-y-3">
                {topSkillsData.map((skill) => (
                  <div
                    key={skill.name}
                    className="rounded border border-border bg-obsidian/55 p-3 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-semibold text-parchment">
                        #{skill.rank} {skill.name}
                      </span>
                      <span className="text-gold">{skill.tier} · {skill.context}</span>
                    </div>
                    <p className="text-[11px] text-gold-light font-mono">{skill.evidenceSummary}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {skill.proofs.map((proof) => {
                        const linkedProject = proof.projectId
                          ? projectsData.find((p) => p.id === proof.projectId)
                          : undefined;
                        const className =
                          "inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded border border-border bg-crypt text-muted";
                        if (linkedProject) {
                          return (
                            <button
                              key={proof.label}
                              type="button"
                              onClick={() => onOpenProject(linkedProject)}
                              className={`${className} hover:border-gold hover:text-parchment transition-colors`}
                            >
                              {proof.label}
                              <ArrowUpRight className="h-2.5 w-2.5" />
                            </button>
                          );
                        }
                        if (proof.href) {
                          return (
                            <a
                              key={proof.label}
                              href={proof.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`${className} hover:border-gold hover:text-parchment transition-colors`}
                            >
                              {proof.label}
                              <ArrowUpRight className="h-2.5 w-2.5" />
                            </a>
                          );
                        }
                        return (
                          <span key={proof.label} className={className}>
                            {proof.label}
                          </span>
                        );
                      })}
                    </div>
                    <p className="text-[11px] text-muted">{skill.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── EXPERIENCE & QA ──────────────────────────────────────────── */}
          {panelType === "experience" && (
            <div className="space-y-4">
              <div className="flex gap-2 border-b border-border pb-3">
                <button
                  type="button"
                  onClick={() => setExpTab("chronicles")}
                  className={`px-3.5 py-1.5 rounded text-xs font-mono uppercase tracking-wider border ${
                    expTab === "chronicles"
                      ? "bg-gold text-obsidian border-gold font-bold"
                      : "border-border text-muted hover:text-parchment"
                  }`}
                >
                  Riwayat &amp; Prestasi
                </button>
                <button
                  type="button"
                  onClick={() => setExpTab("qa")}
                  className={`px-3.5 py-1.5 rounded text-xs font-mono uppercase tracking-wider border ${
                    expTab === "qa"
                      ? "bg-gold text-obsidian border-gold font-bold"
                      : "border-border text-muted hover:text-parchment"
                  }`}
                >
                  Standar Mutu &amp; QA
                </button>
              </div>

              {expTab === "chronicles" ? (
                <div className="space-y-4">
                  <div className="rounded border border-gold/40 bg-gold/10 p-3.5 flex items-center gap-3">
                    <Award className="h-6 w-6 text-gold flex-shrink-0" />
                    <div className="text-xs">
                      <strong className="text-gold-light block">
                        Kontes Robot Terbang Indonesia (KRTI) 2026 · Divisi Racing Plane
                      </strong>
                      <span className="text-mid">
                        Keterlibatan tim Bengawan UV Team UNS pada wahana Narash BUV (Divisi Aero
                        GCS Programming).
                      </span>
                    </div>
                  </div>

                  {experienceData.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded border border-border bg-obsidian/55 p-4 space-y-2"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-mono text-gold uppercase tracking-wider">
                            {exp.period} · {exp.location}
                          </span>
                          <h3 className="font-serif text-lg text-parchment">{exp.role}</h3>
                          <span className="text-xs font-semibold text-frost">{exp.organization}</span>
                        </div>
                      </div>
                      <ul className="list-disc list-inside space-y-1 text-xs text-mid">
                        {exp.achievements.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {exp.skillsUsed.map((sk) => (
                          <span
                            key={sk}
                            className="text-[10px] font-mono px-2 py-0.5 rounded bg-crypt border border-border text-muted"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono">
                    <div className="rounded-[2px] border border-border bg-obsidian p-3">
                      <span className="text-[10px] text-muted block">GATE BUILD</span>
                      <span className="text-sm font-bold text-gold-light mt-1 block">
                        {qaMetrics.buildGate}
                      </span>
                    </div>
                    <div className="rounded border border-border bg-obsidian p-3">
                      <span className="text-[10px] text-muted block">CAKUPAN</span>
                      <span className="text-sm font-bold text-gold mt-1 block">
                        {qaMetrics.projectCoverage}
                      </span>
                    </div>
                    <div className="rounded border border-border bg-obsidian p-3">
                      <span className="text-[10px] text-muted block">PEMERIKSAAN</span>
                      <span className="text-lg font-bold text-parchment">
                        {qaMetrics.checksCount}
                      </span>
                    </div>
                    <div className="rounded border border-border bg-obsidian p-3">
                      <span className="text-[10px] text-muted block">A11Y</span>
                      <span className="text-xs font-bold text-frost mt-1 block">
                        {qaMetrics.a11yFocus}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {testCasesData.map((tc) => (
                      <div
                        key={tc.id}
                        className="rounded border border-border bg-obsidian/55 p-3 flex items-start justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs font-mono">
                            <span className="text-gold font-bold">{tc.id}</span>
                            <span className="text-parchment font-semibold">{tc.name}</span>
                          </div>
                          <p className="text-[11px] text-muted mt-1">{tc.expectedResult}</p>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-[2px] bg-crypt text-muted border border-border flex-shrink-0">
                          {tc.tool}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─── CONTACT ──────────────────────────────────────────────────── */}
          {panelType === "contact" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-5 space-y-4">
                <p className="text-sm text-mid leading-relaxed">
                  Terbuka untuk peluang <strong className="text-parchment">Magang Frontend / QA /
                  UAV Telemetry</strong> serta kolaborasi proyek perangkat lunak web dan robotika.
                </p>

                <button
                  type="button"
                  onClick={copyEmail}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded border border-gold/60 bg-obsidian hover:bg-gold hover:text-obsidian transition-colors font-mono text-xs font-bold"
                >
                  <span className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    yashif.vkt@gmail.com
                  </span>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>

                <div className="space-y-2">
                  {[
                    {
                      label: "GitHub",
                      href: "https://github.com/sqiftree",
                      icon: Github,
                    },
                    {
                      label: "LinkedIn",
                      href: "https://www.linkedin.com/in/yashif-victoriawan/",
                      icon: Linkedin,
                    },
                    {
                      label: "Instagram",
                      href: "https://instagram.com/yashifvictoriawan",
                      icon: Instagram,
                    },
                  ].map((link) => {
                    const Icon = link.icon;
                    return (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-3.5 py-2.5 rounded border border-border bg-obsidian/60 hover:border-gold text-xs font-mono text-parchment transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-gold" />
                          {link.label}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted" />
                      </a>
                    );
                  })}
                </div>
              </div>

              <div className="md:col-span-7 rounded border border-border bg-obsidian/60 p-4 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-gold">
                  KIRIM PESAN LANGSUNG
                </div>
                <input
                  type="text"
                  value={ravenSubject}
                  onChange={(e) => setRavenSubject(e.target.value)}
                  placeholder="Subjek pesan (misal: Tawaran Magang Frontend)"
                  className="w-full px-3 py-2 rounded bg-crypt border border-border text-sm text-parchment focus:border-gold outline-none"
                />
                <textarea
                  rows={5}
                  value={ravenBody}
                  onChange={(e) => setRavenBody(e.target.value)}
                  placeholder="Tulis pesan Anda untuk Yashif Victoriawan..."
                  className="w-full px-3 py-2 rounded bg-crypt border border-border text-sm text-parchment focus:border-gold outline-none resize-none"
                />
                <a
                  href={sendRavenHref}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-gold text-obsidian font-mono text-xs font-bold uppercase tracking-wider hover:bg-gold-light transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                  Kirim via Email Client
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
