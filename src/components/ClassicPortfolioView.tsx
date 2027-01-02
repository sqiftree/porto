"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  Github,
  Instagram,
  Landmark,
  Linkedin,
  Mail,
  Menu,
  Search,
  X,
} from "lucide-react";
import { Project, projectsData } from "@/data/projects";
import { PortfolioQuestBoard } from "@/components/PortfolioQuestBoard";
import { capabilityRadarData } from "@/data/skills";
import { experienceData } from "@/data/experience";
import { qaMetrics, testCasesData } from "@/data/qa-report";
import { RankedSkillList } from "@/components/RankedSkillList";
import { StudyChapter } from "@/components/StudyChapter";
import { ProjectFigures } from "@/components/ProjectFigures";
import {
  ChapterCounter,
  ChapterOpener,
  ChapterRail,
  ChapterReadout,
  RevealOnView,
} from "@/components/ChapterMotion";
import {
  EditorialReveal,
  MagneticWrap,
  SpotlightCard,
  usePrefersReducedMotion,
} from "@/components/EditorialMotion";

interface ClassicPortfolioViewProps {
  onEnterCastle: () => void;
  onOpenProject: (project: Project) => void;
}

const EMBER_SPECS = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  left: `${(i * 41 + 7) % 96}%`,
  size: `${2 + (i % 3)}px`,
  dur: `${9 + (i % 5) * 2.5}s`,
  delay: `${-(i % 7) * 1.3}s`,
  drift: `${((i % 5) - 2) * 14}px`,
  opacity: 0.25 + (i % 4) * 0.14,
}));

type ProjectFilterKey = "all" | "uav" | "web" | "tooling";
type NavSectionId = "hero" | "about" | "projects" | "skills" | "experience" | "certifications" | "contact";

const CHAPTER_WAYPOINTS: ReadonlyArray<{ id: NavSectionId; href: string; label: string }> = [
  { id: "hero", href: "#hero", label: "Gerbang" },
  { id: "about", href: "#about", label: "Profil" },
  { id: "projects", href: "#projects", label: "Karya" },
  { id: "skills", href: "#skills", label: "Arsenal" },
  { id: "experience", href: "#experience", label: "Riwayat" },
  { id: "certifications", href: "#certifications", label: "Sertifikasi" },
  { id: "contact", href: "#contact", label: "Kontak" },
];

/** Short editorial descriptors for the cover table of contents. */
const CHAPTER_NOTES: Record<string, string> = {
  about: "TENTANG",
  projects: "STUDI KASUS",
  skills: "KOMPETENSI",
  experience: "KRONIK",
  certifications: "STUDI",
  contact: "KOLABORASI",
};

function GothicCrestMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-6 w-6 text-gold flex-shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 2.5L26 12.5L16 29.5L6 12.5L16 2.5Z"
        stroke="currentColor"
        strokeWidth="1.25"
        opacity="0.85"
      />
      <path
        d="M16 7.5L21 12.5L16 23L11 12.5L16 7.5Z"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.55"
      />
      <rect x="14.5" y="11" width="3" height="3" transform="rotate(45 16 12.5)" fill="currentColor" />
    </svg>
  );
}

function ProjectPlateArt({ projectId }: { projectId: string }) {
  if (projectId === "narash-buv") {
    return (
      <svg viewBox="0 0 320 96" className="w-full h-full opacity-55" fill="none" aria-hidden="true">
        <circle cx="228" cy="48" r="54" stroke="#8FAAC4" strokeOpacity="0.32" strokeDasharray="3 4" />
        <circle cx="228" cy="48" r="34" stroke="#C5A059" strokeOpacity="0.48" />
        <line x1="158" y1="48" x2="298" y2="48" stroke="#C5A059" strokeOpacity="0.35" />
        <path d="M214 48L228 40L242 48L228 53Z" stroke="#DFC07C" strokeWidth="1.2" />
        <path d="M18 76Q84 22 146 62T276 34" stroke="#8FAAC4" strokeOpacity="0.26" />
      </svg>
    );
  }
  if (projectId === "bingilo-ledger") {
    return (
      <svg viewBox="0 0 320 96" className="w-full h-full opacity-55" fill="none" aria-hidden="true">
        <line x1="168" y1="16" x2="292" y2="16" stroke="#C5A059" strokeOpacity="0.28" />
        <line x1="168" y1="38" x2="278" y2="38" stroke="#C5A059" strokeOpacity="0.42" />
        <line x1="168" y1="60" x2="292" y2="60" stroke="#C5A059" strokeOpacity="0.28" />
        <line x1="168" y1="80" x2="250" y2="80" stroke="#C5A059" strokeOpacity="0.2" />
        <rect x="240" y="24" width="38" height="38" transform="rotate(45 259 43)" stroke="#DFC07C" strokeOpacity="0.48" />
        <circle cx="259" cy="43" r="6" stroke="#DFC07C" strokeOpacity="0.7" />
      </svg>
    );
  }
  if (projectId === "tapclinic") {
    return (
      <svg viewBox="0 0 320 96" className="w-full h-full opacity-55" fill="none" aria-hidden="true">
        <circle cx="232" cy="48" r="36" stroke="#8FAAC4" strokeOpacity="0.38" />
        <circle cx="232" cy="48" r="18" stroke="#C5A059" strokeOpacity="0.52" />
        <line x1="232" y1="6" x2="232" y2="90" stroke="#8FAAC4" strokeOpacity="0.25" />
        <line x1="186" y1="48" x2="278" y2="48" stroke="#8FAAC4" strokeOpacity="0.25" />
        <circle cx="232" cy="30" r="3" fill="#DFC07C" />
        <circle cx="216" cy="54" r="3" fill="#8FAAC4" />
        <circle cx="248" cy="54" r="3" fill="#8FAAC4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 96" className="w-full h-full opacity-55" fill="none" aria-hidden="true">
      <circle cx="204" cy="48" r="7" stroke="#C5A059" strokeOpacity="0.7" />
      <circle cx="268" cy="24" r="5" stroke="#8FAAC4" strokeOpacity="0.6" />
      <circle cx="268" cy="72" r="5" stroke="#8FAAC4" strokeOpacity="0.6" />
      <line x1="211" y1="45" x2="263" y2="26" stroke="#C5A059" strokeOpacity="0.42" />
      <line x1="211" y1="51" x2="263" y2="70" stroke="#C5A059" strokeOpacity="0.42" />
      <path d="M168 48Q184 20 204 48T240 48" stroke="#C5A059" strokeOpacity="0.26" />
    </svg>
  );
}

export function ClassicPortfolioView({
  onEnterCastle,
  onOpenProject,
}: ClassicPortfolioViewProps) {
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [heroParallax, setHeroParallax] = useState(0);
  const [activeSection, setActiveSection] = useState<NavSectionId>("hero");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProjectFilterKey>("all");
  const [copied, setCopied] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let rafId: number | null = null;
    const updateScroll = () => {
      rafId = null;
      const y = window.scrollY;
      setScrolled(y > 40);
      setShowTop(y > 420);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0);
      setHeroParallax(reducedMotion ? 0 : Math.min(y * 0.18, 120));
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const elements = CHAPTER_WAYPOINTS.map((w) => document.getElementById(w.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id as NavSectionId);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    heroRef.current.style.setProperty("--pointer-x", `${x.toFixed(1)}%`);
    heroRef.current.style.setProperty("--pointer-y", `${y.toFixed(1)}%`);
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projectsData.filter((p) => {
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.scopeTag.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q));
      if (!matchSearch) return false;
      if (selectedCategory === "all") return true;
      if (selectedCategory === "uav") return p.category === "Robotics & UAV";
      if (selectedCategory === "web") {
        return p.category === "Frontend & Web" || p.category === "Client & Public Sector";
      }
      if (selectedCategory === "tooling") return p.category === "Personal & Tooling";
      return true;
    });
  }, [searchQuery, selectedCategory]);

  const copyEmail = () => {
    navigator.clipboard.writeText("yashif.vkt@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div className="min-h-screen bg-obsidian text-parchment relative selection:bg-gold/25 selection:text-gold-light">
      <noscript>
        <style>{`.chapter-reveal{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      {/* ─── FLOATING TRANSLUCENT FILIGREE HEADER ──────────────────────── */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-obsidian/88 backdrop-blur-xl border-b border-gold/20 shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
            : "bg-gradient-to-b from-obsidian/85 via-obsidian/45 to-transparent"
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-4">
          <a href="#hero" className="flex items-center gap-2.5 group">
            <GothicCrestMark />
            <span className="font-display text-lg sm:text-xl tracking-[0.22em] text-parchment group-hover:text-gold-light transition-colors">
              SQIFTREE
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-4 xl:gap-7 text-[11px] font-sans uppercase tracking-[0.16em] xl:tracking-[0.2em] text-mid">
            {CHAPTER_WAYPOINTS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`relative py-2 transition-colors ${
                    isActive ? "text-gold-light font-semibold" : "hover:text-parchment"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`absolute left-1/2 -bottom-0.5 -translate-x-1/2 h-1.5 w-1.5 rotate-45 bg-gold transition-all duration-300 ${
                      isActive ? "opacity-100 scale-100" : "opacity-0 scale-0"
                    }`}
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden md:block">
              <MagneticWrap>
                <button
                  type="button"
                  onClick={onEnterCastle}
                  className="btn-filigree-portal whitespace-nowrap px-4 py-2 text-[11px]"
                >
                  <Landmark className="h-3.5 w-3.5 text-gold-light" />
                  <span>KASTEL 3D</span>
                </button>
              </MagneticWrap>
            </div>

            <button
              type="button"
              onClick={onEnterCastle}
              className="md:hidden btn-filigree-portal px-2.5 py-1.5 text-[10px]"
            >
              <Landmark className="h-3.5 w-3.5 text-gold-light" />
              <span>KASTEL 3D</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              className="lg:hidden p-2 border border-gold/25 bg-obsidian/70 text-parchment hover:border-gold transition-colors"
              aria-label={mobileMenu ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={mobileMenu}
            >
              {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Reading Progress Line */}
        <div
          className="h-[1.5px] w-full bg-gradient-to-r from-gold via-gold-light to-crimson-bright origin-left transition-transform duration-75 pointer-events-none"
          style={{ transform: `scaleX(${scrollProgress})` }}
          aria-hidden="true"
        />

        {mobileMenu && (
          <div className="lg:hidden border-t border-gold/20 bg-obsidian/95 backdrop-blur-xl px-5 py-4 flex flex-col gap-3 text-xs font-mono uppercase tracking-[0.18em]">
            {CHAPTER_WAYPOINTS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileMenu(false)}
                className={`py-1.5 border-b border-border/40 transition-colors ${
                  activeSection === item.id ? "text-gold-light" : "text-mid hover:text-gold"
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* ─── RIGHT-EDGE CHAPTER INDEX ──────────────────────────────────── */}
      <ChapterRail
        chapters={CHAPTER_WAYPOINTS}
        activeId={activeSection}
        progress={scrollProgress}
      />

      {scrolled && !mobileMenu && (
        <ChapterReadout chapters={CHAPTER_WAYPOINTS} activeId={activeSection} />
      )}

      {/* ─── FULL-VIEWPORT EDITORIAL COVER ─────────────────────────────── */}
      <section
        id="hero"
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        className="relative min-h-[100dvh] flex flex-col overflow-hidden pt-16"
      >
        <div
          className="cover-media"
          style={{
            backgroundImage: "url('/castle-village-hero.png')",
            transform: `translate3d(0, ${heroParallax}px, 0)`,
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/80 to-obsidian/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-obsidian/60"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(540px circle at var(--pointer-x, 28%) var(--pointer-y, 44%), rgba(223, 192, 124, 0.11), transparent 65%)",
          }}
          aria-hidden="true"
        />

        {/* Delicate Rising Golden Embers */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          {EMBER_SPECS.map((e) => (
            <span
              key={e.id}
              className="gold-ember"
              style={
                {
                  left: e.left,
                  width: e.size,
                  height: e.size,
                  "--ember-dur": e.dur,
                  "--ember-delay": e.delay,
                  "--ember-drift": e.drift,
                  "--ember-opacity": e.opacity,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="cover-grain" aria-hidden="true" />
        <div className="cover-frame" aria-hidden="true">
          <span className="cover-frame-inner" />
        </div>

        {/* Masthead */}
        <div className="cover-masthead">
          <span className="cover-masthead-left">PORTFOLIO</span>
          <span className="cover-masthead-right">
            <span>SURAKARTA, ID</span>
            <span className="cover-masthead-dot" aria-hidden="true">
              &#9670;
            </span>
            <span className="cover-masthead-count">
              <ChapterCounter to={CHAPTER_WAYPOINTS.length - 1} pad={2} /> BAB
            </span>
          </span>
        </div>

        {/* Cover Composition */}
        <div
          className="cover-grid"
          style={{
            transform: reducedMotion ? undefined : `translate3d(0, ${heroParallax * -0.12}px, 0)`,
            opacity: reducedMotion ? 1 : Math.max(0.25, 1 - heroParallax / 260),
          }}
        >
          <div className="max-w-2xl">
            <div className="cover-seq" style={{ "--cover-delay": "140ms" } as React.CSSProperties}>
              <div className="cover-eyebrow">
                <span className="cover-eyebrow-line" aria-hidden="true" />
                <span className="text-[9px] text-gold" aria-hidden="true">
                  &#9670;
                </span>
                <span>YASHIF VICTORIAWAN · AERO GCS &amp; FRONTEND</span>
              </div>
            </div>

            <h1 className="cover-name">
              <span
                className="cover-seq block"
                style={{ "--cover-delay": "220ms" } as React.CSSProperties}
              >
                YASHIF
              </span>
              <span
                className="cover-name-gold cover-seq"
                style={{ "--cover-delay": "320ms" } as React.CSSProperties}
              >
                VICTORIAWAN
              </span>
            </h1>

            <p
              className="cover-standfirst cover-seq"
              style={{ "--cover-delay": "430ms" } as React.CSSProperties}
            >
              Merancang antarmuka web modern dan perangkat lunak Ground Control Station untuk
              wahana tanpa awak Narash BUV di Bengawan UV Team UNS.
            </p>

            <div
              className="cover-actions cover-seq"
              style={{ "--cover-delay": "520ms" } as React.CSSProperties}
            >
              <MagneticWrap>
                <a href="#projects" className="btn-filigree-gold px-6 py-3 text-xs">
                  <span>LIHAT BUKTI KARYA</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </MagneticWrap>

              <MagneticWrap>
                <a href="/Yashif-Victoriawan-CV.pdf" download
                  className="btn-filigree-glass px-6 py-3 text-xs">
                  UNDUH CV (PDF)
                </a>
              </MagneticWrap>

              <MagneticWrap>
                <button
                  type="button"
                  onClick={onEnterCastle}
                  className="btn-filigree-glass px-6 py-3 text-xs"
                >
                  <Compass className="h-4 w-4 text-gold" />
                  <span>MASUK KASTEL 3D</span>
                </button>
              </MagneticWrap>
            </div>
          </div>

          {/* Table of contents plate */}
          <aside
            className="cover-index cover-seq"
            style={{ "--cover-delay": "400ms" } as React.CSSProperties}
            aria-label="Daftar isi"
          >
            <div className="cover-index-head">
              <span className="cover-index-title">DAFTAR ISI</span>
              <span className="cover-index-meta">
                {String(CHAPTER_WAYPOINTS.length - 1).padStart(2, "0")} BAB
              </span>
            </div>

            <div>
              {CHAPTER_WAYPOINTS.slice(1).map((item, index) => (
                <a key={item.id} href={item.href} className="cover-index-link">
                  <span className="cover-index-num">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="cover-index-label">{item.label}</span>
                  <span className="cover-index-note">{CHAPTER_NOTES[item.id]}</span>
                </a>
              ))}
            </div>
          </aside>
        </div>

        {/* Cover contents bar */}
        <div className="cover-bar">
          <div className="cover-bar-inner">
            <div className="hero-stat-strip flex-1">
              {[
                ["Kompetisi Tim", "KRTI 2026 · Racing Plane"],
                ["Divisi Riset", "Aero GCS Programming · Narash BUV"],
                ["Fokus Utama", "Next.js · TypeScript · MAVLink"],
              ].map(([kicker, val]) => (
                <div key={kicker} className="hero-stat">
                  <span className="hero-stat-label">{kicker}</span>
                  <span className="mt-1 block text-[11px] sm:text-xs text-parchment/90 leading-snug">
                    {val}
                  </span>
                </div>
              ))}
            </div>

            <a href="#about" className="hero-scroll-cue">
              <span>GULIR</span>
              <span className="hero-scroll-cue-track" aria-hidden="true">
                <span className="scroll-line-pulse hero-scroll-cue-thumb" />
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* ─── CHAPTER I: PROFIL & FOKUS KARYA ───────────────────────────── */}
      <section id="about" className="py-24 max-w-6xl mx-auto px-5 sm:px-6">
        <ChapterOpener
          numeral="I"
          kicker="PROFIL ARSITEK"
          title="REKAYASA &amp; FOKUS KARYA"
          subtitle="Menggabungkan ketajaman tipografi antarmuka web dengan kejelasan instrumen operasi lapangan."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Framed Architectural Portrait Plate */}
          <EditorialReveal delayMs={60} className="lg:col-span-5">
            <div className="medieval-plate p-3">
              <div className="relative aspect-[4/4.3] overflow-hidden bg-crypt">
                <div
                  className="absolute inset-0 bg-cover bg-center scale-105"
                  style={{ backgroundImage: "url('/castle-village-hero.png')" }}
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-obsidian/15"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-3 border border-gold/25 pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative z-10 h-full flex flex-col justify-between p-6">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-gold-light">
                    <span>SURAKARTA</span>
                    <span>UNS &apos;24</span>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-gold block">
                      CASTLE SQIFTREE
                    </span>
                    <div className="font-display text-lg sm:text-xl tracking-[0.12em] text-parchment">
                      YASHIF VICTORIAWAN
                    </div>
                    <p className="text-xs font-mono text-frost">
                      Bengawan UV Team UNS · Divisi Aero GCS Programming
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </EditorialReveal>

          {/* Editorial Bio + Open Chronicle Ledger */}
          <EditorialReveal delayMs={140} className="lg:col-span-7 space-y-6">
            <div className="space-y-4 text-mid leading-relaxed">
              <p className="text-parchment/95 text-base sm:text-lg font-serif leading-relaxed">
                Saya <strong className="text-gold-light font-semibold">Yashif Victoriawan</strong> (
                <code className="text-gold text-sm font-mono">@sqiftree</code>), mahasiswa S1
                Informatika Universitas Sebelas Maret (UNS) angkatan 2024 di Surakarta.
              </p>
              <p className="text-sm sm:text-base">
                Fokus rekayasa saya berada pada pengembangan aplikasi web dengan{" "}
                <strong className="text-parchment">Next.js, React, TypeScript, dan Tailwind CSS</strong>
                , penahanan validasi skema menggunakan <strong className="text-parchment">Zod</strong>
                , serta pengembangan perangkat lunak stasiun kendali darat (GCS) pemantau telemetri
                penerbangan <strong className="text-parchment">MAVLink</strong> di Divisi Aero GCS
                Programming,{" "}
                <strong className="text-parchment">Bengawan UV Team UNS (sub-tim Narash BUV)</strong>.
              </p>
            </div>

            <blockquote className="border-l border-gold/60 pl-5 py-1 font-serif italic text-xl text-parchment/95">
              &ldquo;Antarmuka terbaik bekerja dengan tenang: menyaring kebisingan visual dan
              menghadirkan kejelasan keputusan pada detik pertama.&rdquo;
            </blockquote>

            <div className="flex flex-wrap gap-2">
              {[
                "Surakarta",
                "Informatika UNS '24",
                "Bengawan UV Team",
                "KRTI 2026 · Racing Plane",
                "Divisi Aero GCS Programming",
              ].map((pill) => (
                <span
                  key={pill}
                  className="px-3 py-1 border border-gold/25 bg-crypt/80 text-[11px] font-mono text-gold-light"
                >
                  {pill}
                </span>
              ))}
            </div>

            {/* Minimal Horizontal Chronicle Ledger */}
            <div className="pt-4 border-t border-gold/20 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                ["2024 - Sekarang", "Akademik & Klien", "Informatika UNS & Bingilo"],
                ["2025 - Sekarang", "Riset Wahana", "Narash BUV Aero GCS"],
                ["2026", "Studi & Tooling", "TapClinic & HermesBot"],
              ].map(([period, role, org]) => (
                <div key={org} className="space-y-0.5">
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold block">
                    {period}
                  </span>
                  <div className="font-serif text-base text-parchment font-semibold">{role}</div>
                  <div className="text-xs text-muted">{org}</div>
                </div>
              ))}
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* ─── CHAPTER II: KARYA PILIHAN ─────────────────────────────────── */}
      <section id="projects" className="py-24 max-w-6xl mx-auto px-5 sm:px-6 border-t border-gold/15">
        <ChapterOpener
          numeral="II"
          kicker="KARYA PILIHAN"
          title="ARSIP STUDI KASUS"
          subtitle="Lihat alur prototipe, baca berkas pengujian, atau buka studi kasus untuk melihat kontribusi saya."
        />

        {/* Minimalist Toolbar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 border-b border-gold/20">
          <div
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
            role="group"
            aria-label="Filter kategori proyek"
          >
            {(
              [
                ["all", "SEMUA"],
                ["uav", "UAV & GCS"],
                ["web", "KLIEN & WEB"],
                ["tooling", "TOOLING & AGENT"],
              ] as const
            ).map(([val, lbl]) => {
              const active = selectedCategory === val;
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(val)}
                  className={`pb-2.5 border-b-2 text-xs font-mono uppercase tracking-[0.16em] transition-colors ${
                    active
                      ? "border-gold text-gold-light font-semibold"
                      : "border-transparent text-muted hover:text-parchment"
                  }`}
                >
                  {lbl}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 pb-2">
            <Search className="h-3.5 w-3.5 text-gold/70 absolute left-0 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari proyek atau stack..."
              aria-label="Cari proyek atau teknologi"
              className="w-full pl-6 pr-2 py-1 bg-transparent border-b border-gold/25 focus:border-gold text-sm text-parchment placeholder:text-muted/70 outline-none transition-colors"
            />
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="medieval-plate p-10 text-center text-xs font-mono text-muted">
            Tidak ada proyek yang cocok dengan pencarian tersebut.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {filteredProjects.map((project, idx) => {
              const repoHref = project.caseStudy.links.github || project.repoUrl;
              const demoHref = project.caseStudy.links.demo;
              const docsHref = project.caseStudy.links.docs;

              return (
                <RevealOnView key={`${selectedCategory}-${project.id}`} delayMs={(idx % 2) * 70} rise={14} className="min-w-0">
                <SpotlightCard className="group medieval-plate overflow-hidden h-full flex flex-col justify-between motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1">
                  {/* Bespoke Architectural Plate Header */}
                  <div>
                    <div className="relative h-24 bg-obsidian/80 border-b border-gold/20 px-6 flex items-center justify-between overflow-hidden">
                      <div className="absolute inset-0 pointer-events-none">
                        <ProjectPlateArt projectId={project.id} />
                      </div>
                      <div className="relative z-10 flex items-center gap-3">
                        <span className="font-display text-3xl text-gold opacity-35 group-hover:opacity-75 transition-opacity tabular-nums">
                          0{idx + 1}
                        </span>
                        <div>
                          <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-gold">
                            {project.scopeTag}
                          </span>
                          <span className="block text-[11px] font-mono text-muted">
                            {project.year}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="relative z-10 p-6 space-y-3.5">
                      <div>
                        <h3 className="font-serif text-2xl text-parchment group-hover:text-gold-light transition-colors leading-snug">
                          {project.title}
                        </h3>
                        <p className="text-[11px] font-mono text-frost uppercase tracking-[0.14em] mt-1">
                          {project.role}
                        </p>
                      </div>

                      <p className="text-sm text-mid leading-relaxed">{project.tagline}</p>

                      {!!project.caseStudy.figures?.length && (
                        <div className="border-t border-gold/20 pt-3 space-y-2">
                          <h4 className="text-xs font-mono uppercase tracking-widest text-gold">Lampiran · Layar prototipe (data demo)</h4>
                          <ProjectFigures figures={project.caseStudy.figures} />
                        </div>
                      )}

                      {project.caseStudy.testFile && (
                        <a href={project.caseStudy.testFile} target="_blank" rel="noopener noreferrer" className="block border-l-2 border-gold/50 bg-obsidian/70 p-3 text-sm text-parchment hover:underline">
                          <span className="block text-xs font-mono uppercase tracking-widest text-gold">Lampiran · Kode pengujian</span>
                          Baca pengujian penyimpanan sesi dan pemrosesan pesan ↗
                        </a>
                      )}

                      {project.caseStudy.paperTitle && (
                        <div className="p-3 bg-obsidian/70 border-l-2 border-gold/50 text-xs text-parchment/90 font-serif">
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold block mb-0.5">
                            Naskah Studi Terkait
                          </span>
                          &ldquo;{project.caseStudy.paperTitle}&rdquo;
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 px-6 pb-6 pt-4 border-t border-gold/15 space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="text-[11px] font-mono px-2.5 py-0.5 bg-obsidian/80 border border-border/80 text-parchment/85"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project)}
                        className="btn-filigree-glass px-4 py-2 text-[11px]"
                      >
                        <span>Buka Studi Kasus</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-gold transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>

                      <div className="flex flex-wrap items-center gap-3.5 text-[11px]">
                        {demoHref && (
                          <a
                            href={demoHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-castle-ghost text-gold-light underline decoration-gold/40 underline-offset-4"
                          >
                            <span>Demo</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {docsHref && (
                          <a
                            href={docsHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-castle-ghost"
                          >
                            <FileText className="h-3 w-3 text-gold" />
                            <span>Paper</span>
                          </a>
                        )}
                        {repoHref && (
                          <a
                            href={repoHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-castle-ghost"
                          >
                            <Github className="h-3 w-3 text-gold" />
                            <span>Repo</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
                </RevealOnView>
              );
            })}
          </div>
        )}
      </section>

      <PortfolioQuestBoard />

      {/* ─── CHAPTER III: ARSENAL TEKNIS ───────────────────────────────── */}
      <section id="skills" className="py-24 max-w-6xl mx-auto px-5 sm:px-6 border-t border-gold/15">
        <ChapterOpener
          numeral="III"
          kicker="ARSENAL TEKNIS"
          title="KEAHLIAN &amp; ARTEFAK"
          subtitle="Setiap kompetensi ditautkan ke proyek nyata dan studi teknik agar rekam jejak bisa ditinjau langsung."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <EditorialReveal delayMs={60} className="lg:col-span-8">
            <RankedSkillList onSelectProject={onOpenProject} />
          </EditorialReveal>

          <EditorialReveal delayMs={140} className="lg:col-span-4 medieval-plate p-6 space-y-5">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-gold block">
                RINGKASAN CAKUPAN
              </span>
              <h3 className="font-serif text-2xl text-parchment mt-1">Sebaran Bukti per Domain</h3>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Kedalaman implementasi berdasarkan artefak nyata pada proyek web, instrumen GCS,
                dan infrastruktur.
              </p>
            </div>

            <div className="space-y-4 pt-3 border-t border-gold/15">
              {capabilityRadarData.map((item) => (
                <div key={item.axis} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-parchment font-medium">{item.axis}</span>
                    <span className="text-gold-light">{item.tierLabel}</span>
                  </div>

                  <div
                    className="grid grid-cols-4 gap-1.5"
                    aria-label={`Cakupan bukti ${item.axis}: ${item.value} dari ${item.fullMark}`}
                  >
                    {Array.from({ length: item.fullMark }).map((_, pipIdx) => (
                      <span
                        key={pipIdx}
                        className={`h-1 transition-colors ${
                          pipIdx < item.value ? "bg-gold" : "bg-obsidian border border-border/80"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-[11px] text-muted leading-snug">{item.basis}</p>
                </div>
              ))}
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* ─── CHAPTER IV: KRONIK & MUTU REKAYASA ────────────────────────── */}
      <section
        id="experience"
        className="py-24 max-w-6xl mx-auto px-5 sm:px-6 border-t border-gold/15"
      >
        <ChapterOpener
          numeral="IV"
          kicker="KRONIK &amp; STANDAR"
          title="RIWAYAT &amp; MUTU REKAYASA"
          subtitle="Jejak kontribusi tim kompetisi nasional, proyek klien, serta standar pengujian sebelum rilis."
        />

        {/* Heraldic Team Honor Plaque */}
        <EditorialReveal delayMs={60}>
          <div className="medieval-plate p-6 mb-10 relative overflow-hidden">
            <div
              className="absolute -left-10 -top-10 h-44 w-44 rounded-full bg-gold opacity-10 blur-2xl pointer-events-none"
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="h-12 w-12 flex items-center justify-center border border-gold/45 bg-obsidian/80 flex-shrink-0">
                <Award className="h-6 w-6 text-gold" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-gold block">
                  KOMPETISI TIM · KONTES ROBOT TERBANG INDONESIA (KRTI) 2026
                </span>
                <h3 className="font-serif text-xl sm:text-2xl text-parchment">
                  Bengawan UV Team UNS · Divisi Racing Plane
                </h3>
                <p className="text-xs sm:text-sm text-mid">
                  Terlibat bersama tim wahana Narash BUV dalam pengembangan dan persiapan
                  kompetisi KRTI 2026 pada Divisi Aero GCS Programming.
                </p>
              </div>
            </div>
          </div>
        </EditorialReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Open Chronicle Spine (No Box-in-Box Clutter) */}
          <EditorialReveal delayMs={100} className="lg:col-span-7">
            <div className="relative pl-7 border-l border-gold/30 space-y-10">
              {experienceData.map((exp) => (
                <div key={exp.id} className="relative space-y-2.5">
                  <span
                    className="absolute -left-[33px] top-1.5 h-2.5 w-2.5 rotate-45 bg-obsidian border border-gold ring-4 ring-obsidian"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-gold block">
                    {exp.period} · {exp.location}
                  </span>
                  <div>
                    <h3 className="font-serif text-2xl text-parchment">{exp.role}</h3>
                    <div className="text-xs font-mono text-frost mt-0.5">{exp.organization}</div>
                  </div>
                  <ul className="space-y-1.5 text-sm text-mid leading-relaxed pt-1">
                    {exp.achievements.map((a, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-[9px] text-gold/75 mt-1.5 flex-shrink-0">&#9670;</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </EditorialReveal>

          {/* Architectural Quality Standards Ledger */}
          <EditorialReveal delayMs={180} className="lg:col-span-5 medieval-plate p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gold/20 pb-3.5 gap-2">
              <div>
                <span className="text-[10px] font-mono text-gold uppercase tracking-[0.22em] block">
                  STANDAR REKAYASA
                </span>
                <h3 className="font-display text-lg tracking-wider text-parchment mt-0.5">
                  CATATAN MUTU PROYEK
                </h3>
              </div>
              <span className="text-[11px] font-mono px-2.5 py-1 bg-obsidian text-gold-light border border-gold/35">
                {qaMetrics.buildGate}
              </span>
            </div>

            <div className="divide-y divide-gold/15">
              {testCasesData.slice(0, 5).map((tc) => (
                <div key={tc.id} className="py-3 first:pt-1 last:pb-1 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-gold font-semibold">{tc.id}</span>
                    <span className="text-[10px] text-muted truncate">{tc.tool}</span>
                  </div>
                  <div className="text-xs text-parchment leading-snug">{tc.name}</div>
                </div>
              ))}
            </div>
          </EditorialReveal>
        </div>
      </section>

      <StudyChapter />

      {/* Bab VI: Kontak */}
      <section
        id="contact"
        className="py-24 max-w-6xl mx-auto px-5 sm:px-6 border-t border-gold/15"
      >
        <div className="max-w-3xl mx-auto text-center">
          <ChapterOpener
            align="center"
            numeral="VI"
            kicker="KONTAK LANGSUNG"
            title="DISKUSI &amp; KOLABORASI"
            subtitle="Terbuka untuk peluang magang Frontend Developer, pengujian antarmuka web, maupun kolaborasi perangkat lunak Ground Control Station."
          />

          <EditorialReveal delayMs={80} className="space-y-8">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <MagneticWrap>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="btn-filigree-gold px-6 py-3.5 text-xs"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? "EMAIL DISALIN" : "yashif.vkt@gmail.com"}</span>
                </button>
              </MagneticWrap>

              <MagneticWrap>
                <a
                  href="mailto:yashif.vkt@gmail.com"
                  className="btn-filigree-glass px-6 py-3.5 text-xs"
                >
                  <Mail className="h-4 w-4 text-gold" />
                  <span>Kirim Email</span>
                </a>
              </MagneticWrap>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-8 pt-2 text-xs font-mono uppercase tracking-[0.18em] text-muted">
              <a
                href="https://github.com/sqiftree"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold-light transition-colors"
              >
                <Github className="h-4 w-4 text-gold" />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/yashif-victoriawan/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold-light transition-colors"
              >
                <Linkedin className="h-4 w-4 text-gold" />
                <span>LinkedIn</span>
              </a>
              <a
                href="https://instagram.com/yashifvictoriawan"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold-light transition-colors"
              >
                <Instagram className="h-4 w-4 text-gold" />
                <span>Instagram</span>
              </a>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* ─── ARCHITECTURAL CATHEDRAL FOOTER ────────────────────────────── */}
      <footer className="relative bg-[#05070B] pt-14 pb-12 px-5 sm:px-6 overflow-hidden">
        <div
          className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-start gap-3.5">
            <GothicCrestMark />
            <div>
              <div className="font-display text-lg tracking-[0.2em] text-parchment">
                CASTLE SQIFTREE
              </div>
              <p className="text-xs font-mono text-muted mt-1">
                Yashif Victoriawan · Aero GCS Programming &amp; Frontend · Surakarta
              </p>
            </div>
          </div>

          <nav
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-mono uppercase tracking-[0.18em] text-muted"
            aria-label="Navigasi footer"
          >
            {CHAPTER_WAYPOINTS.slice(1).map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="hover:text-gold-light transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <MagneticWrap>
            <button
              type="button"
              onClick={onEnterCastle}
              className="btn-filigree-portal px-5 py-2.5 text-[11px]"
            >
              <Landmark className="h-3.5 w-3.5 text-gold-light" />
              <span>JELAJAHI KASTEL 3D</span>
            </button>
          </MagneticWrap>
        </div>
      </footer>

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-5 right-5 z-40 h-9 w-9 medieval-plate flex items-center justify-center text-gold hover:border-gold shadow-2xl"
          aria-label="Kembali ke atas"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
