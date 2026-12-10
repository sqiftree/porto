export interface ProjectFigure {
  src: string;
  alt: string;
  caption: string;
  source: string;
}

export interface ProjectCaseStudy {
  problem: string;
  role: string;
  solution: string;
  myContribution: string[];
  results: string[];
  lessons: string;
  paperTitle?: string;
  figures?: ProjectFigure[];
  testFile?: string;
  links: {
    github?: string;
    demo?: string;
    docs?: string;
  };
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  category:
    | "Robotics & UAV"
    | "Frontend & Web"
    | "Mobile & Apps"
    | "Client & Public Sector"
    | "Personal & Tooling";
  year: string;
  role: string;
  stack: string[];
  featured: boolean;
  coverAccent: string;
  scopeTag: string;
  repoUrl?: string;
  caseStudy: ProjectCaseStudy;
}

export const WEB_PROJECT_CATEGORIES: Project["category"][] = [
  "Frontend & Web",
  "Client & Public Sector",
  "Personal & Tooling",
];

// Empat proyek terverifikasi. Tugas kuliah harian dan prototipe latihan tanpa hasil
// nyata tidak dimuat agar sinyal rekayasa untuk perekrut tetap tajam.
export const projectsData: Project[] = [
  {
    id: "narash-buv",
    title: "Narash BUV: Ground Control Station",
    tagline:
      "Dashboard stasiun darat untuk tim UAV Bengawan UV UNS. Attitude, posisi GPS, altitude, dan tegangan baterai terbaca dalam satu layar.",
    category: "Robotics & UAV",
    year: "2025 - Sekarang",
    role: "Aero GCS Programming",
    stack: ["React", "TypeScript", "MAVLink", "Leaflet", "WebSockets"],
    featured: true,
    coverAccent: "#0062FF",
    scopeTag: "Bengawan UV UNS",
    caseStudy: {
      problem:
        "Operator butuh membaca kondisi wahana saat uji lapangan. Data mentah MAVLink tidak praktis dibaca sambil mengawasi pesawat.",
      role: "Anggota Divisi Aero GCS Programming pada sub-tim Narash BUV, mengerjakan antarmuka stasiun kendali darat (GCS) yang mengolah aliran data telemetri wahana.",
      solution:
        "Dashboard web yang memetakan koordinat ke Leaflet dan menampilkan instrumen terbang: artificial horizon, heading, altitude, dan voltase baterai.",
      myContribution: [
        "Membangun instrumen penerbangan: artificial horizon, heading, altitude, dan voltase baterai.",
        "Menghubungkan posisi wahana ke peta Leaflet dari aliran data MAVLink.",
        "Menyusun layout dashboard agar terbaca di layar laptop saat uji lapangan.",
      ],
      results: [
        // TODO(isi): ganti dengan jumlah sesi uji yang benar-benar diikuti.
        "Dipakai tim untuk memantau telemetri pada sesi uji darat.",
        "Posisi wahana diperbarui langsung dari aliran MAVLink tanpa muat ulang halaman.",
      ],
      lessons:
        "Di stasiun darat, keterbacaan instrumen lebih menentukan daripada animasi. Satu angka yang salah baca lebih mahal daripada tampilan yang membosankan.",
      // TODO(isi): kalau repo GCS private, biarkan kosong. Jangan arahkan ke profil.
      links: {},
    },
  },
  {
    id: "bingilo-ledger",
    title: "Bingilo: Pembukuan Kas untuk Klien UMKM",
    tagline:
      "Aplikasi pencatatan kas harian untuk klien usaha mikro, termasuk identitas merek yang dipakai di produknya.",
    category: "Client & Public Sector",
    year: "2024 - Sekarang",
    role: "Frontend Developer dan desain merek",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Zod"],
    featured: true,
    coverAccent: "#FF5500",
    scopeTag: "Klien UMKM",
    caseStudy: {
      problem:
        "Pemilik usaha mencatat kas secara manual. Salah nominal sulit dilacak dan rekap bulanan memakan waktu.",
      role: "Frontend developer yang mengerjakan alur input kas sekaligus identitas merek klien.",
      solution:
        "Form pencatatan kas dengan validasi Zod, daftar transaksi, dan rekap harian. Identitas merek dibuat agar aplikasi terasa sebagai produk klien, bukan template.",
      myContribution: [
        "Membangun form kas masuk dan keluar dengan validasi nominal serta tanggal.",
        "Menyusun daftar transaksi dan rekap harian yang bisa dibaca tanpa istilah akuntansi.",
        "Membuat identitas merek: logo, palet warna, dan penerapannya di antarmuka.",
      ],
      results: [
        // TODO(isi): sebut siapa kliennya dan dipakai untuk apa, kalau boleh disebut.
        "Dipakai klien untuk mencatat arus kas harian.",
        "Nominal yang salah format tertahan di form sebelum tersimpan.",
      ],
      lessons:
        "Klien menilai aplikasi dari seberapa cepat dia bisa mencatat satu transaksi, bukan dari jumlah fitur.",
      // TODO(isi): tautan repo atau demo kalau ada yang boleh dibuka publik.
      links: {},
    },
  },
  {
    id: "tapclinic",
    title: "TapClinic: Prototipe Antarmuka Klinik",
    tagline:
      "Prototipe anamnesis pra-konsultasi berbasis peta tubuh interaktif bebas papan ketik yang diturunkan langsung dari studi kebergunaan klinik kampus.",
    category: "Frontend & Web",
    year: "2026",
    role: "UI/UX dan frontend",
    stack: ["HTML", "Tailwind CSS", "JavaScript"],
    featured: true,
    coverAccent: "#0EA5E9",
    scopeTag: "Berbasis paper",
    repoUrl: "https://github.com/sqiftree/TapClinic",
    caseStudy: {
      figures: [
        {
          src: "/evidence/tapclinic-02-peta-tubuh.png",
          alt: "Peta tubuh depan dan belakang dengan satu titik ketukan di dada kiri dan zona tersorot.",
          caption: "Titik ketukan dicatat di posisi sentuh, sorotan hanya menandai zona yang memuatnya.",
          source: "https://github.com/sqiftree/TapClinic/blob/06f8acf6a49dd3a5f53b03da0fe062330c04acf7/docs/screenshots/02-peta-tubuh.png",
        },
        {
          src: "/evidence/tapclinic-04-skala-nyeri.png",
          alt: "Layar skala nyeri dengan pilihan 7 dari 10 dan durasi Hari ini.",
          caption: "Pilih tingkat nyeri dan kapan keluhan mulai terasa.",
          source: "https://github.com/sqiftree/TapClinic/blob/4a522406a414b0d7f88c337b512d0ae38f1688df/docs/screenshots/04-skala-nyeri.png",
        },
      ],
      paperTitle:
        "Evaluasi Kebergunaan TapClinic (Tap-Where-It-Hurts): Antarmuka Peta Tubuh Interaktif Bebas Papan Ketik untuk Anamnesis Pra-Konsultasi di Klinik Kampus",
      problem:
        "Alur layanan klinik sering membingungkan pasien baru. Paper yang mendasarinya sudah memetakan langkah anamnesis pra-konsultasi, tetapi belum ada bentuk interaktif yang bisa diuji langsung.",
      role: "Menerjemahkan alur pada paper menjadi prototipe antarmuka peta tubuh interaktif yang bisa diklik dan dievaluasi.",
      solution:
        "Prototipe web bebas papan ketik yang mengikuti urutan langkah dari studi kebergunaan, dari pemilihan titik keluhan pada peta tubuh sampai ringkasan pra-konsultasi.",
      myContribution: [
        "Memetakan alur anamnesis pada paper menjadi rangkaian layar interaktif bebas papan ketik.",
        "Membangun prototipe web dengan pemilihan area tubuh, sensasi keluhan, dan skala nyeri.",
        "Menjaga konsistensi visual dan navigasi antar langkah agar siap dipakai pada skenario evaluasi.",
      ],
      results: [
        "Alur dari paper bisa dicoba langsung lewat demo publik, bukan hanya dibaca di naskah studi.",
        "Terdokumentasi lengkap bersama naskah studi dan repositori publik TapClinic.",
      ],
      lessons:
        "Kalau alurnya sudah ditentukan paper, pekerjaan desain berubah menjadi soal urutan dan kejelasan, bukan soal selera.",
      links: {
        github: "https://github.com/sqiftree/TapClinic",
        demo: "https://sqiftree.github.io/TapClinic/",
        docs: "https://github.com/sqiftree/TapClinic/blob/main/paper/draft-paper.md",
      },
    },
  },
  {
    id: "hermesbot",
    title: "HermesBot: Remote Control untuk Agent Lokal",
    tagline:
      "Menjembatani agent lokal di WSL2 ke Telegram, jadi perintah bisa dikirim dari HP tanpa membuka terminal.",
    category: "Personal & Tooling",
    year: "2026",
    role: "Personal project",
    stack: ["Python", "Bash", "systemd", "Telegram Bot API", "WebSocket"],
    featured: true,
    coverAccent: "#F5A524",
    scopeTag: "Self project",
    repoUrl: "https://github.com/sqiftree/HermesBot",
    caseStudy: {
      testFile: "https://github.com/sqiftree/HermesBot/blob/44b7b6348c9482892e38d9c9e55b078311cff4a7/tests/test_bot_core.py",
      problem:
        "Agent hanya hidup selama terminal terbuka. Begitu laptop ditinggal atau tab ditutup, sesi mati dan pekerjaan berhenti.",
      role: "Membangun jembatan antara agent di WSL2 dan Telegram, termasuk urusan service supaya tetap hidup.",
      solution:
        "Agent dijalankan sebagai systemd user service dengan linger aktif, lalu dihubungkan ke Telegram. Sebagian script kecil menangani port, sinkron skill, dan notifikasi hasil kerja.",
      myContribution: [
        "Menyiapkan unit systemd dan linger agar gateway tetap jalan setelah terminal ditutup.",
        "Menyusun pemetaan port dan script pendukung untuk dashboard serta API internal.",
        "Menulis prosedur operasional: restart aman, pemulihan, dan audit akses repo.",
      ],
      results: [
        "Dipakai harian untuk memberi perintah ke agent dari HP, termasuk saat sedang di luar.",
        "Sesi tetap hidup tanpa terminal terbuka setelah linger dan keepalive dipasang.",
      ],
      lessons:
        "Masalah \"gateway mati\" ternyata bukan bug kode, tapi soal lifecycle proses. Menaruhnya di systemd dan mengaktifkan linger menyelesaikannya lebih rapi daripada menambah retry.",
      links: {
        github: "https://github.com/sqiftree/HermesBot",
      },
    },
  },
];
