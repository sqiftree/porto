"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Gamepad2,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Menu,
  Plane,
  Search,
  Shield,
  ShieldCheck,
  X,
} from "lucide-react";
import { Project, projectsData } from "@/data/projects";
import { capabilityRadarData, topSkillsData } from "@/data/skills";
import { experienceData } from "@/data/experience";
import { qaMetrics, testCasesData } from "@/data/qa-report";

interface ClassicPortfolioViewProps {
  onEnterCastle: () => void;
  onOpenProject: (project: Project) => void;
}

const SNOW_SPECS = Array.from({ length: 28 }).map((_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  size: `${2 + (i % 3)}px`,
  dur: `${10 + (i % 7) * 2}s`,
  delay: `${-(i % 9) * 1.4}s`,
  drift: `${((i % 5) - 2) * 18}px`,
  opacity: 0.25 + (i % 4) * 0.14,
}));

const WEB_CATEGORIES: string[] = ["Frontend & Web", "Client & Public Sector", "Personal & Tooling"];

export function ClassicPortfolioView({
  onEnterCastle,
  onOpenProject,
}: ClassicPortfolioViewProps) {
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [openSkillGroup, setOpenSkillGroup] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      setShowTop(window.scrollY > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return projectsData.filter((p) => {
      const matchSearch =
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q));
      if (!matchSearch) return false;
      if (selectedCategory === "all") return true;
      if (selectedCategory === "uav") return p.category === "Robotics & UAV";
      if (selectedCategory === "web") return WEB_CATEGORIES.includes(p.category);
      if (selectedCategory === "mobile") return p.category === "Mobile & Apps";
      return true;
    });
  }, [searchQuery, selectedCategory]);

  const groupedSkills = useMemo(
    () => [
      {
        title: "FRONTEND & WEB SYSTEMS",
        subtitle: "Next.js · React · TypeScript · Tailwind CSS · Zod",
        desc: "Arsitektur komponen modular berbasis React dan Next.js App Router, validasi formulir ketat dengan Zod, dan antarmuka responsif bebas distraksi.",
        skills: topSkillsData.filter((s) => s.category === "Frontend & Web"),
      },
      {
        title: "UAV TELEMETRY & GCS PROTOCOLS",
        subtitle: "MAVLink · Ground Control Station · Leaflet HUD",
        desc: "Parsing paket data telemetri protokol MAVLink, visualisasi artificial horizon & heading, serta pelacakan GPS real-time wahana Narash BUV.",
        skills: topSkillsData.filter((s) => s.category === "Systems & UAV"),
      },
      {
        title: "LANGUAGES, TOOLS & WORKFLOW",
        subtitle: "C/C++ · Python · Android Kotlin · Linux WSL · Docker · Git",
        desc: "Algoritma & struktur data C/C++, pengembangan Android Kotlin (HaloMBG), skrip Python, dan workflow container Docker di Linux WSL.",
        skills: topSkillsData.filter((s) => s.category === "Languages & Tools"),
      },
      {
        title: "QUALITY ASSURANCE & TESTING",
        subtitle: "Manual UI Audit · Form Validation · WCAG 2.1 AA",
        desc: "Pengujian fungsional formulir transaksi, audit batas input pengguna, pengujian lintas viewport, dan verifikasi bebas regresi.",
        skills: topSkillsData.filter((s) => s.category === "QA & Testing"),
      },
    ],
    []
  );

  const copyEmail = () => {
    navigator.clipboard.writeText("yashif.vkt@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div className="min-h-screen bg-obsidian text-parchment relative">
      {/* ─── NAVBAR ──────────────────────────────────────────────────────── */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all border-b ${
          scrolled
            ? "bg-obsidian/95 border-gold/30 backdrop-blur-md shadow-2xl"
            : "bg-obsidian/65 border-border/50 backdrop-blur-sm"
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex items-center justify-between gap-4">
          <a href="#hero" className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-gold" />
            <span className="font-display text-xl tracking-[0.16em] text-parchment">
              SQIFTREE
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-xs font-mono uppercase tracking-[0.14em] text-mid">
            <a href="#about" className="hover:text-gold transition-colors">
              About
            </a>
            <a href="#projects" className="hover:text-gold transition-colors">
              Artifacts
            </a>
            <a href="#skills" className="hover:text-gold transition-colors">
              Arsenal
            </a>
            <a href="#experience" className="hover:text-gold transition-colors">
              Chronicles
            </a>
            <a href="#contact" className="hover:text-gold transition-colors">
              Contact
            </a>
            <button
              type="button"
              onClick={onEnterCastle}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-gradient-to-r from-crimson to-crimson-bright border border-gold/60 text-parchment font-display text-xs tracking-[0.16em] hover:brightness-110 transition-all shadow-lg"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>ENTER 3D CASTLE</span>
            </button>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={onEnterCastle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-crimson border border-gold/60 text-[11px] font-mono text-parchment"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>3D CASTLE</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              className="p-2 rounded border border-border text-parchment"
              aria-label="Toggle Menu"
            >
              {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-border bg-obsidian/95 px-5 py-4 flex flex-col gap-3 text-xs font-mono uppercase tracking-wider">
            {[
              ["#about", "About"],
              ["#projects", "Artifacts"],
              ["#skills", "Arsenal"],
              ["#experience", "Chronicles"],
              ["#contact", "Contact"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenu(false)}
                className="py-1.5 border-b border-border/50 text-mid hover:text-gold"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* ─── FULL-BLEED RE8 CASTLE HERO ──────────────────────────────────── */}
      <section
        id="hero"
        className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ backgroundImage: "url('/castle-village-hero.png')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/45"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/55"
          aria-hidden="true"
        />

        {/* Falling snow particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          {SNOW_SPECS.map((s) => (
            <span
              key={s.id}
              className="snow-flake"
              style={
                {
                  left: s.left,
                  width: s.size,
                  height: s.size,
                  "--snow-dur": s.dur,
                  "--snow-delay": s.delay,
                  "--snow-drift": s.drift,
                  "--snow-opacity": s.opacity,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-5 w-full">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-gold/50 bg-obsidian/75 text-[11px] font-mono uppercase tracking-[0.22em] text-gold-light">
              <span>SURAKARTA · S1 INFORMATIKA UNS &apos;24 · BENGAWAN UV</span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl tracking-[0.06em] leading-[0.95] text-parchment">
              YASHIF <br />
              <span className="text-gold">VICTORIAWAN</span>
            </h1>

            <p className="font-serif italic text-lg sm:text-xl text-parchment/90 leading-relaxed">
              Frontend Engineer &amp; Programmer Divisi Ground Control Station (GCS) di Bengawan UV
              Team UNS. Merancang antarmuka web presisi dengan Next.js dan sistem telemetri wahana
              tanpa awak Narash BUV.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onEnterCastle}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded bg-gradient-to-r from-crimson to-crimson-bright border border-gold/60 text-parchment font-display text-sm tracking-[0.18em] uppercase shadow-[0_0_28px_rgba(140,29,36,0.5)] hover:brightness-110 transition-all"
              >
                <Gamepad2 className="h-4 w-4" />
                <span>ENTER 3D CASTLE</span>
              </button>

              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded border border-gold/50 bg-obsidian/70 text-gold-light font-mono text-xs uppercase tracking-[0.18em] hover:bg-gold hover:text-obsidian transition-colors"
              >
                <span>LIHAT ARTIFACTS</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ─── ABOUT & TELEMETRY SPOTLIGHT ─────────────────────────────────── */}
      <section id="about" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
          CHAMBER I · ARCHIVE OF IDENTITY
        </span>
        <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment mb-10">
          PROFIL &amp; ORIENTASI REKAYASA
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4 text-mid leading-relaxed">
            <p>
              Saya <strong className="text-parchment">Yashif Victoriawan</strong> (
              <code className="text-gold">@sqiftree</code>), mahasiswa aktif S1 Informatika
              Universitas Sebelas Maret (UNS) angkatan 2024 di Surakarta.
            </p>
            <p>
              Fokus teknis saya mencakup rekayasa antarmuka web modern dengan{" "}
              <strong className="text-parchment">Next.js, TypeScript, dan Tailwind CSS</strong>,
              validasi skema formulir menggunakan <strong className="text-parchment">Zod</strong>,
              serta pengembangan dashboard Ground Control Station (GCS) berbasis protokol{" "}
              <strong className="text-parchment">MAVLink</strong> bersama tim{" "}
              <strong className="text-parchment">Narash BUV di Bengawan UV Team UNS</strong>.
            </p>
            <blockquote className="border-l-2 border-gold pl-4 py-1 font-serif italic text-xl text-parchment">
              &ldquo;Antarmuka terbaik adalah yang bekerja tanpa membuat pengguna berpikir keras —
              baik di kokpit operator darat UAV maupun pembukuan harian.&rdquo;
            </blockquote>

            <div className="flex flex-wrap gap-2 pt-2">
              {[
                "Surakarta, Indonesia",
                "Informatika UNS '24",
                "Bengawan UV Team",
                "KRTI Juara 1 Racing Plane",
                "Frontend & UAV GCS",
              ].map((pill) => (
                <span
                  key={pill}
                  className="px-3 py-1 rounded border border-gold/40 bg-crypt text-xs font-mono text-gold-light"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 gothic-panel rounded p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-gold uppercase tracking-wider">
              <Plane className="h-4 w-4" />
              <span>TRAIL CHECKPOINTS</span>
            </div>
            <div className="space-y-4 border-l border-gold/40 pl-4">
              {[
                ["AKADEMIK", "S1 Informatika UNS", "2024 – Sekarang"],
                ["RISET WAHANA", "Bengawan UV — Narash BUV GCS", "2024 – Sekarang"],
                ["SOLUSI WEB & KLIEN", "Bingilo Ledger & Desa Jetis", "2024"],
                ["TARGET BERIKUTNYA", "Frontend / QA / UAV Internship", "2025 / 2026"],
              ].map(([kicker, title, period]) => (
                <div key={title} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold ring-4 ring-obsidian" />
                  <span className="text-[10px] font-mono text-gold block tracking-widest">
                    {kicker} · {period}
                  </span>
                  <span className="font-serif text-lg text-parchment">{title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── PROJECTS / ARTIFACTS ────────────────────────────────────────── */}
      <section id="projects" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
          CHAMBER II · ARTISAN ATELIER
        </span>
        <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment mb-8">
          ARTIFACTS &amp; PROYEK NYATA
        </h2>

        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="relative flex-1 min-w-[240px] max-w-sm">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari proyek atau teknologi..."
              className="w-full pl-9 pr-3 py-2.5 rounded bg-crypt border border-border text-sm text-parchment focus:border-gold outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              ["all", "SEMUA"],
              ["uav", "UAV & TELEMETRI"],
              ["web", "WEB APP"],
              ["mobile", "MOBILE"],
            ].map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setSelectedCategory(val)}
                className={`px-4 py-2 rounded text-xs font-mono border transition-colors ${
                  selectedCategory === val
                    ? "bg-gold text-obsidian border-gold font-bold"
                    : "border-border text-muted hover:border-gold hover:text-parchment"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onOpenProject(project)}
              className="gothic-panel rounded p-5 text-left hover:border-gold transition-all group flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-gold/40 text-gold uppercase">
                    ARTIFACT 0{idx + 1}
                  </span>
                  <span className="text-[11px] font-mono text-muted">{project.year}</span>
                </div>
                <h3 className="font-serif text-2xl text-parchment group-hover:text-gold transition-colors">
                  {project.title}
                </h3>
                <p className="text-[11px] font-mono text-frost uppercase mt-1">{project.role}</p>
                <p className="text-sm text-mid mt-3 leading-relaxed">{project.tagline}</p>
              </div>

              <div className="pt-3 border-t border-border/60 space-y-2">
                <div className="text-[11px] font-mono text-muted">
                  {project.stack.slice(0, 4).join(" · ")}
                </div>
                <div className="text-xs font-mono text-gold flex items-center gap-1">
                  <span>Buka Case Study</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ─── SKILLS & CAPABILITY RADAR ───────────────────────────────────── */}
      <section id="skills" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
          CHAMBER III · GRAND LIBRARY
        </span>
        <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment mb-8">
          ARSENAL TEKNIS
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-3">
            {groupedSkills.map((group, idx) => {
              const isOpen = openSkillGroup === idx;
              return (
                <div key={group.title} className="gothic-panel rounded overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenSkillGroup(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-stone/30 transition-colors"
                  >
                    <div>
                      <div className="font-display text-base tracking-wider text-parchment">
                        {group.title}
                      </div>
                      <div className="text-xs font-mono text-muted mt-0.5">{group.subtitle}</div>
                    </div>
                    <span className="text-gold font-mono text-sm">{isOpen ? "▲" : "▼"}</span>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-2 border-t border-border/60 space-y-4">
                      <p className="text-sm text-mid">{group.desc}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {group.skills.map((sk) => (
                          <div
                            key={sk.name}
                            className="p-3 rounded bg-obsidian/70 border border-border"
                          >
                            <div className="flex justify-between text-xs font-mono mb-1">
                              <span className="text-parchment font-semibold">{sk.name}</span>
                              <span className="text-gold">{sk.percentage}%</span>
                            </div>
                            <div className="text-[11px] text-muted">{sk.description}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 gothic-panel rounded p-5 space-y-3">
            <h3 className="font-display text-sm tracking-widest text-gold uppercase">
              CAPABILITY BREAKDOWN
            </h3>
            <div className="space-y-2.5">
              {capabilityRadarData.map((item) => (
                <div key={item.axis} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-parchment">{item.axis}</span>
                    <span className="text-gold">
                      {item.value}/{item.fullMark}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded bg-obsidian overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-crimson-bright to-gold"
                      style={{ width: `${(item.value / item.fullMark) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── EXPERIENCE & QA AUDIT ───────────────────────────────────────── */}
      <section id="experience" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
          CHAMBER IV · HALL OF CHRONICLES
        </span>
        <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment mb-8">
          CHRONICLES &amp; QA VERIFICATION
        </h2>

        <div className="gothic-panel rounded p-4 mb-8 flex items-center gap-3 border-gold/50">
          <Award className="h-7 w-7 text-gold flex-shrink-0" />
          <div className="text-sm">
            <strong className="text-gold-light block">
              Juara 1 Divisi Racing Plane — Kontes Robot Terbang Indonesia (KRTI) Nasional
            </strong>
            <span className="text-mid text-xs">
              Prestasi tim Bengawan UV Team UNS (Divisi GCS &amp; Telemetri Narash BUV).
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            {experienceData.map((exp) => (
              <div key={exp.id} className="gothic-panel rounded p-5 space-y-2.5">
                <span className="text-[11px] font-mono text-gold uppercase">
                  {exp.period} · {exp.location}
                </span>
                <h3 className="font-serif text-xl text-parchment">{exp.role}</h3>
                <div className="text-xs font-mono text-frost">{exp.organization}</div>
                <ul className="list-disc list-inside space-y-1 text-xs text-mid pt-1">
                  {exp.achievements.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 gothic-panel rounded p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <span className="text-[10px] font-mono text-gold uppercase tracking-wider block">
                  QUALITY ASSURANCE AUDIT
                </span>
                <h3 className="font-display text-lg text-parchment">VERIFICATION LOG</h3>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {qaMetrics.overallTestPassRate} PASS
              </span>
            </div>

            <div className="space-y-2.5">
              {testCasesData.slice(0, 4).map((tc) => (
                <div key={tc.id} className="p-3 rounded bg-obsidian/70 border border-border">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-gold font-bold">{tc.id}</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {tc.status}
                    </span>
                  </div>
                  <div className="text-xs text-parchment font-medium mt-1">{tc.name}</div>
                  <div className="text-[11px] text-muted mt-0.5">{tc.tool}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── CONTACT ─────────────────────────────────────────────────────── */}
      <section id="contact" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
          CHAMBER V · MERCHANT&apos;S STUDY
        </span>
        <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment mb-6">
          DISPATCH &amp; KONTAK
        </h2>

        <div className="gothic-panel rounded p-6 max-w-2xl space-y-5">
          <p className="text-sm text-mid leading-relaxed">
            Terbuka untuk peluang magang Frontend Engineer, QA Testing, atau kolaborasi Ground
            Control Station (UAV Telemetry).
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-2 px-5 py-3 rounded bg-gold text-obsidian font-mono text-xs font-bold uppercase tracking-wider hover:bg-gold-light transition-colors"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "EMAIL DISALIN" : "yashif.vkt@gmail.com"}</span>
            </button>

            <a
              href="mailto:yashif.vkt@gmail.com"
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded border border-border text-xs font-mono text-parchment hover:border-gold"
            >
              <Mail className="h-4 w-4 text-gold" />
              <span>Kirim Email</span>
            </a>
          </div>

          <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono text-muted">
            <a
              href="https://github.com/sqiftree"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-gold"
            >
              <Github className="h-4 w-4" />
              GitHub (@sqiftree)
            </a>
            <a
              href="https://www.linkedin.com/in/yashif-victoriawan/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-gold"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </a>
            <a
              href="https://instagram.com/yashifvictoriawan"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-gold"
            >
              <Instagram className="h-4 w-4" />
              @yashifvictoriawan
            </a>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-crypt py-12 px-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-display text-2xl tracking-[0.14em] text-parchment">
              CASTLE SQIFTREE · YASHIF VICTORIAWAN
            </div>
            <p className="text-xs font-mono text-muted mt-1">
              Frontend Engineer &amp; UAV Telemetry · S1 Informatika UNS &apos;24 · Surakarta
            </p>
          </div>
          <button
            type="button"
            onClick={onEnterCastle}
            className="inline-flex items-center gap-2 px-4 py-2 rounded border border-gold/50 text-xs font-mono text-gold hover:bg-gold hover:text-obsidian transition-colors"
          >
            <Gamepad2 className="h-4 w-4" />
            <span>Kembali ke Mode 3D Castle</span>
          </button>
        </div>
      </footer>

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 z-40 h-11 w-11 rounded gothic-panel flex items-center justify-center text-gold hover:border-gold shadow-xl"
          aria-label="Kembali ke atas"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
