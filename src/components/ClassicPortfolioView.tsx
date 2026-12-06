"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  Copy,
  ExternalLink,
  FileText,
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
import { capabilityRadarData } from "@/data/skills";
import { experienceData } from "@/data/experience";
import { qaMetrics, testCasesData } from "@/data/qa-report";
import { RankedSkillList } from "@/components/RankedSkillList";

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

type ProjectFilterKey = "all" | "uav" | "web" | "tooling";

export function ClassicPortfolioView({
  onEnterCastle,
  onOpenProject,
}: ClassicPortfolioViewProps) {
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProjectFilterKey>("all");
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
    <div className="min-h-screen bg-obsidian text-parchment relative">
      {/* NAVBAR */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all border-b ${
          scrolled
            ? "bg-obsidian/95 border-gold/30 backdrop-blur-md shadow-2xl"
            : "bg-obsidian/75 border-border/60 backdrop-blur-sm"
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex items-center justify-between gap-4">
          <a href="#hero" className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-gold" />
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl tracking-[0.16em] text-parchment">
                SQIFTREE
              </span>
              <span className="hidden sm:inline text-[10px] font-mono uppercase tracking-[0.18em] text-gold-light">
                Mode Baca Perekrut
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-xs font-mono uppercase tracking-[0.14em] text-mid">
            <a href="#about" className="hover:text-gold transition-colors">
              Profil
            </a>
            <a href="#projects" className="hover:text-gold transition-colors">
              Proyek (4)
            </a>
            <a href="#skills" className="hover:text-gold transition-colors">
              Bukti Skill
            </a>
            <a href="#experience" className="hover:text-gold transition-colors">
              Jejak &amp; Mutu
            </a>
            <a href="#contact" className="hover:text-gold transition-colors">
              Kontak
            </a>
            <button
              type="button"
              onClick={onEnterCastle}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-gradient-to-r from-crimson to-crimson-bright border border-gold/60 text-parchment font-display text-xs tracking-[0.16em] hover:brightness-110 transition-all shadow-lg"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>MASUK KASTEL 3D</span>
            </button>
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={onEnterCastle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-crimson border border-gold/60 text-[11px] font-mono text-parchment"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>KASTEL 3D</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              className="p-2 rounded border border-border text-parchment"
              aria-label="Buka menu navigasi"
            >
              {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-border bg-obsidian/95 px-5 py-4 flex flex-col gap-3 text-xs font-mono uppercase tracking-wider">
            {[
              ["#about", "Profil"],
              ["#projects", "Proyek (4)"],
              ["#skills", "Bukti Skill"],
              ["#experience", "Jejak & Mutu"],
              ["#contact", "Kontak"],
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

      {/* HERO */}
      <section
        id="hero"
        className="relative min-h-[88vh] flex items-center pt-24 pb-16 overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ backgroundImage: "url('/castle-village-hero.png')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/88 to-obsidian/50"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-obsidian/60"
          aria-hidden="true"
        />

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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-gold/50 bg-obsidian/80 text-[11px] font-mono uppercase tracking-[0.2em] text-gold-light">
              <span>SURAKARTA · S1 INFORMATIKA UNS &apos;24 · BENGAWAN UV</span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl tracking-[0.06em] leading-[0.95] text-parchment">
              YASHIF <br />
              <span className="text-gold">VICTORIAWAN</span>
            </h1>

            <p className="font-serif text-lg sm:text-xl text-parchment/95 leading-relaxed">
              Frontend Developer &amp; Programmer Divisi Ground Control Station (GCS) di Bengawan UV
              Team UNS. Membangun aplikasi web tervalidasi dengan Next.js, prototipe antarmuka studi
              kebergunaan, dan dashboard telemetri wahana tanpa awak Narash BUV.
            </p>

            {/* Quick Recruiter Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {[
                ["4 Proyek", "Terverifikasi"],
                ["Juara 1 KRTI", "Tim Bengawan UV"],
                ["Next.js & Zod", "Produksi Klien"],
                ["MAVLink GCS", "Telemetri UAV"],
              ].map(([val, sub]) => (
                <div
                  key={val}
                  className="rounded border border-border/80 bg-obsidian/80 px-3 py-2 backdrop-blur-sm"
                >
                  <div className="font-mono text-xs sm:text-sm font-bold text-gold-light">
                    {val}
                  </div>
                  <div className="font-mono text-[10px] text-muted">{sub}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded bg-gold text-obsidian font-mono text-xs font-bold uppercase tracking-[0.16em] hover:bg-gold-light transition-colors"
              >
                <span>TELUSURI 4 PROYEK</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={onEnterCastle}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded bg-gradient-to-r from-crimson to-crimson-bright border border-gold/60 text-parchment font-display text-xs sm:text-sm tracking-[0.16em] uppercase shadow-[0_0_24px_rgba(140,29,36,0.45)] hover:brightness-110 transition-all"
              >
                <Gamepad2 className="h-4 w-4" />
                <span>JELAJAHI KASTEL 3D</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
          BAGIAN I · RINGKASAN PEREKRUT
        </span>
        <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment mb-10">
          PROFIL &amp; FOKUS REKAYASA
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4 text-mid leading-relaxed">
            <p className="text-parchment/90">
              Saya <strong className="text-parchment">Yashif Victoriawan</strong> (
              <code className="text-gold">@sqiftree</code>), mahasiswa S1 Informatika Universitas
              Sebelas Maret (UNS) angkatan 2024 di Surakarta.
            </p>
            <p>
              Pekerjaan utama saya di luar kelas berpusat pada antarmuka web dengan{" "}
              <strong className="text-parchment">Next.js, React, TypeScript, dan Tailwind CSS</strong>
              , penahanan salah input di sisi form menggunakan{" "}
              <strong className="text-parchment">Zod</strong>, serta pembacaan telemetri penerbangan{" "}
              <strong className="text-parchment">MAVLink</strong> pada sub-tim{" "}
              <strong className="text-parchment">Narash BUV di Bengawan UV Team UNS</strong>.
            </p>
            <blockquote className="border-l-2 border-gold pl-4 py-1 font-serif italic text-xl text-parchment">
              &ldquo;Antarmuka yang baik mengutamakan keterbacaan dan urutan langkah yang jelas, baik
              saat operator memantau pesawat di lapangan maupun saat pemilik usaha mencatat kas
              harian.&rdquo;
            </blockquote>

            <div className="flex flex-wrap gap-2 pt-2">
              {[
                "Surakarta, Indonesia",
                "Informatika UNS '24",
                "Bengawan UV Team",
                "Tim Juara 1 KRTI Racing Plane",
                "Frontend, Studi UI & UAV GCS",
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
              <span>LINIMASA AKTIF</span>
            </div>
            <div className="space-y-4 border-l border-gold/40 pl-4">
              {[
                ["AKADEMIK", "S1 Informatika UNS", "2024 - Sekarang"],
                ["PROYEK KLIEN", "Bingilo: Pembukuan Kas UMKM", "2024 - Sekarang"],
                ["RISET WAHANA", "Bengawan UV: Narash BUV GCS", "2025 - Sekarang"],
                ["STUDI & TOOLING", "TapClinic & HermesBot WSL2", "2026"],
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

      {/* PROJECTS */}
      <section id="projects" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
              BAGIAN II · STUDI KASUS TERVERIFIKASI
            </span>
            <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment">
              EMPAT PROYEK INTI
            </h2>
          </div>
          <p className="text-xs font-mono text-muted max-w-md">
            Hanya memuat proyek klien, riset tim, prototipe studi kebergunaan, dan perkakas yang
            benar-benar terpakai. Klik kartu untuk membaca masalah, kontribusi, dan bukti hasil.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-8">
          <div className="relative flex-1 min-w-[240px] max-w-sm">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari proyek, peran, atau stack..."
              aria-label="Cari proyek atau teknologi"
              className="w-full pl-9 pr-3 py-2.5 rounded bg-crypt border border-border text-sm text-parchment focus:border-gold outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori proyek">
            {(
              [
                ["all", "SEMUA (4)"],
                ["uav", "UAV & GCS (1)"],
                ["web", "KLIEN & STUDI WEB (2)"],
                ["tooling", "TOOLING & AGENT (1)"],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={selectedCategory === val}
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

        {filteredProjects.length === 0 ? (
          <div className="gothic-panel rounded p-8 text-center text-xs font-mono text-muted">
            Tidak ada proyek yang cocok dengan pencarian tersebut.
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project, idx) => {
            const repoHref = project.caseStudy.links.github || project.repoUrl;
            const demoHref = project.caseStudy.links.demo;
            const docsHref = project.caseStudy.links.docs;

            return (
              <article
                key={project.id}
                className="gothic-panel rounded p-6 hover:border-gold/70 transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-gold/40 text-gold uppercase">
                        PROYEK 0{idx + 1}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-obsidian border border-border text-parchment">
                        {project.scopeTag}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-muted">{project.year}</span>
                  </div>

                  <div>
                    <h3 className="font-serif text-2xl text-parchment leading-snug">
                      {project.title}
                    </h3>
                    <p className="text-[11px] font-mono text-frost uppercase mt-1">
                      {project.role}
                    </p>
                  </div>

                  <p className="text-sm text-mid leading-relaxed">{project.tagline}</p>

                  {project.caseStudy.paperTitle && (
                    <div className="p-2.5 rounded bg-obsidian/70 border border-gold/30 text-xs text-parchment/90 font-serif">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-gold block mb-0.5">
                        Naskah Studi Terkait
                      </span>
                      &ldquo;{project.caseStudy.paperTitle}&rdquo;
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-border/60 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-obsidian border border-border text-parchment/90"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenProject(project)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-gold/15 border border-gold/50 text-xs font-mono font-semibold text-gold-light hover:bg-gold hover:text-obsidian transition-colors"
                    >
                      <span>Buka Studi Kasus</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      {demoHref && (
                        <a
                          href={demoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-obsidian border border-gold/40 text-[11px] font-mono text-gold-light hover:border-gold"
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
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-obsidian border border-border text-[11px] font-mono text-parchment hover:border-gold"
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
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-obsidian border border-border text-[11px] font-mono text-parchment hover:border-gold"
                        >
                          <Github className="h-3 w-3 text-gold" />
                          <span>Repo</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        )}
      </section>

      {/* SKILLS & EVIDENCE */}
      <section id="skills" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
          BAGIAN III · BUKTI KEAHLIAN
        </span>
        <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment mb-8">
          ARSENAL TEKNIS &amp; JEJAK PROYEK
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <RankedSkillList onSelectProject={onOpenProject} />
          </div>

          <aside className="lg:col-span-4 gothic-panel rounded p-5 space-y-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold block">
                RINGKASAN CAKUPAN
              </span>
              <h3 className="font-serif text-xl text-parchment mt-0.5">
                Sebaran Bukti per Domain
              </h3>
              <p className="text-xs text-muted mt-1 leading-relaxed">
                Indikator bertingkat (1 sampai 4) menunjukkan keluasan artefak nyata yang sudah
                dikerjakan, bukan klaim persentase kemahiran.
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-border/70">
              {capabilityRadarData.map((item) => (
                <div
                  key={item.axis}
                  className="p-3 rounded bg-obsidian/70 border border-border/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-parchment font-semibold">{item.axis}</span>
                    <span className="text-gold-light">{item.tierLabel}</span>
                  </div>

                  <div
                    className="grid grid-cols-4 gap-1.5"
                    aria-label={`Cakupan bukti ${item.axis}: ${item.value} dari ${item.fullMark}`}
                  >
                    {Array.from({ length: item.fullMark }).map((_, pipIdx) => (
                      <span
                        key={pipIdx}
                        className={`h-1.5 rounded-sm ${
                          pipIdx < item.value ? "bg-gold" : "bg-crypt border border-border"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-[11px] text-muted leading-snug">{item.basis}</p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {/* EXPERIENCE & QA VERIFICATION */}
      <section id="experience" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
          BAGIAN IV · RIWAYAT &amp; VERIFIKASI
        </span>
        <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment mb-8">
          PENGALAMAN &amp; PRAKTIK MUTU
        </h2>

        <div className="gothic-panel rounded p-4 mb-8 flex items-center gap-3 border-gold/50">
          <Award className="h-7 w-7 text-gold flex-shrink-0" />
          <div className="text-sm">
            <strong className="text-gold-light block">
              Tim Peraih Juara 1 Divisi Racing Plane pada Kontes Robot Terbang Indonesia (KRTI)
              Nasional
            </strong>
            <span className="text-mid text-xs">
              Capaian tim Bengawan UV Team UNS (berkontribusi pada Divisi GCS &amp; Telemetri
              Narash BUV).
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
                <ul className="list-disc list-inside space-y-1.5 text-xs text-mid pt-1 leading-relaxed">
                  {exp.achievements.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 gothic-panel rounded p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3 gap-2">
              <div>
                <span className="text-[10px] font-mono text-gold uppercase tracking-wider block">
                  PRAKTIK VERIFIKASI
                </span>
                <h3 className="font-display text-lg text-parchment">CATATAN MUTU PROYEK</h3>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {qaMetrics.buildGate}
              </span>
            </div>

            <div className="space-y-2.5">
              {testCasesData.slice(0, 5).map((tc) => (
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

      {/* CONTACT */}
      <section id="contact" className="py-20 max-w-6xl mx-auto px-5 border-t border-border/60">
        <span className="font-mono text-xs uppercase tracking-[0.24em] text-gold block mb-2">
          BAGIAN V · KONTAK LANGSUNG
        </span>
        <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-parchment mb-6">
          DISKUSI &amp; KOLABORASI
        </h2>

        <div className="gothic-panel rounded p-6 max-w-2xl space-y-5">
          <p className="text-sm text-mid leading-relaxed">
            Terbuka untuk peluang magang Frontend Developer, pengujian antarmuka web, maupun
            kolaborasi pada sistem Ground Control Station (UAV Telemetry).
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

      {/* FOOTER */}
      <footer className="border-t border-border bg-crypt py-12 px-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-display text-2xl tracking-[0.14em] text-parchment">
              CASTLE SQIFTREE · YASHIF VICTORIAWAN
            </div>
            <p className="text-xs font-mono text-muted mt-1">
              Frontend Developer &amp; UAV Telemetry · S1 Informatika UNS &apos;24 · Surakarta
            </p>
          </div>
          <button
            type="button"
            onClick={onEnterCastle}
            className="inline-flex items-center gap-2 px-4 py-2 rounded border border-gold/50 text-xs font-mono text-gold hover:bg-gold hover:text-obsidian transition-colors"
          >
            <Gamepad2 className="h-4 w-4" />
            <span>Masuk ke Mode Kastel 3D</span>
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
