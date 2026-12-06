export type SkillCategory =
  | "Frontend & Web"
  | "Systems & UAV"
  | "QA & Testing"
  | "Languages & Tools";

export type SkillTier = "Utama" | "Aktif" | "Fondasi";

export interface SkillProof {
  label: string;
  projectId?: string;
  href?: string;
}

export interface RankedSkill {
  rank: number;
  name: string;
  category: SkillCategory;
  tier: SkillTier;
  context: string;
  evidenceSummary: string;
  proofs: SkillProof[];
  description: string;
}

// Keahlian disusun berdasarkan bukti artefak nyata di repositori dan riset tim,
// tanpa persentase penguasaan semu yang dikarang sendiri.
export const topSkillsData: RankedSkill[] = [
  {
    rank: 1,
    name: "React & Next.js",
    category: "Frontend & Web",
    tier: "Utama",
    context: "Produksi Klien & Web",
    evidenceSummary: "Dipakai di 3 proyek web",
    proofs: [
      { label: "Bingilo Ledger", projectId: "bingilo-ledger" },
      { label: "Narash BUV GCS", projectId: "narash-buv" },
      { label: "Castle Sqiftree", href: "https://github.com/sqiftree/porto" },
    ],
    description:
      "App Router, struktur komponen modular, Tailwind CSS, serta integrasi state antarmuka dua mode (3D & klasik).",
  },
  {
    rank: 2,
    name: "TypeScript, JavaScript & Zod",
    category: "Frontend & Web",
    tier: "Utama",
    context: "Bahasa Harian",
    evidenceSummary: "Dipakai di 4 proyek aktif",
    proofs: [
      { label: "Bingilo (Validasi Zod)", projectId: "bingilo-ledger" },
      { label: "Narash BUV GCS", projectId: "narash-buv" },
      { label: "TapClinic (SVG Interaktif)", projectId: "tapclinic" },
    ],
    description:
      "Pengetikan statis ketat, validasi skema form kas dengan Zod, manipulasi DOM/SVG, dan aliran data asinkron.",
  },
  {
    rank: 3,
    name: "UAV Telemetry, MAVLink & Leaflet",
    category: "Systems & UAV",
    tier: "Aktif",
    context: "Divisi Aero GCS Programming · Bengawan UV",
    evidenceSummary: "Dipakai di sesi uji darat tim",
    proofs: [{ label: "Narash BUV GCS", projectId: "narash-buv" }],
    description:
      "Pembacaan aliran paket telemetri MAVLink, instrumen artificial horizon & heading, serta pemetaan koordinat wahana ke Leaflet.",
  },
  {
    rank: 4,
    name: "Linux WSL2, Git & Docker",
    category: "Languages & Tools",
    tier: "Utama",
    context: "Lingkungan Harian",
    evidenceSummary: "Kontainer dev & systemd user service",
    proofs: [
      { label: "HermesBot (systemd + WSL2)", projectId: "hermesbot" },
      { label: "Castle Sqiftree (Docker)", href: "https://github.com/sqiftree/porto" },
    ],
    description:
      "Isolasi build Next.js multi-stage di Docker tanpa polusi host, pengelolaan proses systemd linger di WSL2, dan alur Git PR.",
  },
  {
    rank: 5,
    name: "Python & Bash Automation",
    category: "Languages & Tools",
    tier: "Aktif",
    context: "Tooling & Skrip Evaluasi",
    evidenceSummary: "Dipakai di 2 repositori publik",
    proofs: [
      { label: "HermesBot Gateway", projectId: "hermesbot" },
      { label: "TapClinic (Skrip Analisis SUS)", projectId: "tapclinic" },
    ],
    description:
      "Otomasi jembatan bot Telegram, skrip manajemen port & pemulihan layanan lokal, serta pengolahan data evaluasi kebergunaan.",
  },
  {
    rank: 6,
    name: "UI Verification & Usability Study",
    category: "QA & Testing",
    tier: "Aktif",
    context: "Validasi Input & Studi IMK",
    evidenceSummary: "Validasi form kas & protokol SUS",
    proofs: [
      { label: "TapClinic (Studi Kebergunaan)", projectId: "tapclinic" },
      { label: "Bingilo (Penahanan Salah Input)", projectId: "bingilo-ledger" },
    ],
    description:
      "Pengujian batas input form transaksi sebelum tersimpan, penyusunan skenario uji kebergunaan SUS, dan verifikasi lintas ukuran layar.",
  },
  {
    rank: 7,
    name: "C & C++ Programming",
    category: "Languages & Tools",
    tier: "Fondasi",
    context: "S1 Informatika UNS",
    evidenceSummary: "Praktikum algoritma & struktur data",
    proofs: [{ label: "Kurikulum Informatika UNS" }],
    description:
      "Fondasi algoritma pemrograman, struktur data, pengelolaan memori dasar, dan pemecahan masalah komputasi.",
  },
  {
    rank: 8,
    name: "Android Kotlin",
    category: "Languages & Tools",
    tier: "Fondasi",
    context: "Eksplorasi Mobile",
    evidenceSummary: "Prototipe antarmuka Android dasar",
    proofs: [{ label: "Eksplorasi Mandiri" }],
    description:
      "Dasar penyusunan layout aplikasi Android, siklus hidup komponen layar, dan penerapan komponen Material Design.",
  },
];

export const skillCategories = [
  "All",
  "Frontend & Web",
  "Systems & UAV",
  "QA & Testing",
  "Languages & Tools",
] as const;

export interface CapabilityAxis {
  axis: string;
  value: number; // Indeks keluasan bukti artefak (1 sampai 4), bukan persentase penguasaan
  fullMark: number;
  tierLabel: string;
  basis: string;
}

export const capabilityRadarData: CapabilityAxis[] = [
  {
    axis: "FRONTEND WEB",
    value: 4,
    fullMark: 4,
    tierLabel: "4 Proyek",
    basis: "Bingilo, Narash BUV, TapClinic, dan Castle Sqiftree",
  },
  {
    axis: "TELEMETRI UAV",
    value: 3,
    fullMark: 4,
    tierLabel: "Riset Tim Aktif",
    basis: "Instrumen terbang MAVLink & peta Leaflet Narash BUV",
  },
  {
    axis: "VALIDASI & QA",
    value: 3,
    fullMark: 4,
    tierLabel: "Validasi Nyata",
    basis: "Skema Zod Bingilo, studi SUS TapClinic, & build Docker",
  },
  {
    axis: "LINUX & TOOLING",
    value: 3,
    fullMark: 4,
    tierLabel: "Operasional Harian",
    basis: "HermesBot systemd WSL2 & kontainer multi-stage Docker",
  },
  {
    axis: "ALGORITMA & DATA",
    value: 2,
    fullMark: 4,
    tierLabel: "Fondasi Akademik",
    basis: "C/C++ S1 Informatika UNS & skrip analisis Python",
  },
  {
    axis: "EKSPLORASI 3D",
    value: 2,
    fullMark: 4,
    tierLabel: "Implementasi WebGL",
    basis: "Three.js & React Three Fiber pada ruang Castle Sqiftree",
  },
];

export type StandStat = CapabilityAxis;
export const standStatsData = capabilityRadarData;
