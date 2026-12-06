export interface TestCase {
  id: string;
  category:
    | "Form & Schema Validation"
    | "Usability & Interaction"
    | "Build & Container"
    | "Runtime & Process"
    | "Accessibility & Viewport";
  name: string;
  expectedResult: string;
  status: "TERVERIFIKASI" | "AKTIF";
  tool: string;
}

// Daftar pemeriksaan mutu yang benar-benar dijalankan pada proyek di portofolio ini,
// menggantikan metrik template otomatis yang tidak ada di repositori.
export const testCasesData: TestCase[] = [
  {
    id: "CHK-01",
    category: "Build & Container",
    name: "Kompilasi TypeScript Ketat & Build Standalone di Docker",
    expectedResult:
      "Seluruh halaman dan modul 3D lulus pemeriksaan tipe TypeScript 5.7 serta next build multi-stage di kontainer node:20-alpine tanpa memasang paket di host.",
    status: "TERVERIFIKASI",
    tool: "Docker Multi-Stage + Next.js 14",
  },
  {
    id: "CHK-02",
    category: "Form & Schema Validation",
    name: "Penahanan Input Kas Salah Format pada Bingilo Ledger",
    expectedResult:
      "Nominal kosong, negatif, atau tanggal tidak valid tertahan oleh skema Zod di sisi form sebelum masuk ke daftar transaksi harian.",
    status: "TERVERIFIKASI",
    tool: "Zod Schema Validation",
  },
  {
    id: "CHK-03",
    category: "Usability & Interaction",
    name: "Hitbox Peta Tubuh SVG & Skrip Evaluasi SUS TapClinic",
    expectedResult:
      "Pemilihan zona anatomi bebas papan ketik berjalan tanpa input ketik manual, disertai pengujian unit pada skrip perhitungan skor SUS.",
    status: "TERVERIFIKASI",
    tool: "Vanilla JS SVG + Python unittest",
  },
  {
    id: "CHK-04",
    category: "Runtime & Process",
    name: "Ketahanan Sesi systemd Linger pada HermesBot WSL2",
    expectedResult:
      "Layanan jembatan agent ke Telegram tetap berjalan setelah terminal ditutup berkat konfigurasi unit systemd user dan loginctl enable-linger.",
    status: "AKTIF",
    tool: "systemd + Bash Healthcheck",
  },
  {
    id: "CHK-05",
    category: "Accessibility & Viewport",
    name: "Jalur Cepat Perekrut & Navigasi Keyboard Modal",
    expectedResult:
      "Pengunjung dapat langsung berpindah antara Mode Kastel 3D dan Mode Baca Perekrut (?mode=classic), serta menutup seluruh modal dengan tombol Escape.",
    status: "TERVERIFIKASI",
    tool: "Audit Navigasi & Viewport Manual",
  },
  {
    id: "CHK-06",
    category: "Accessibility & Viewport",
    name: "Penghormatan Preferensi Gerak (prefers-reduced-motion)",
    expectedResult:
      "Partikel salju dekoratif dihentikan secara otomatis lewat aturan CSS media query ketika perangkat pengguna mengaktifkan pengurangan animasi.",
    status: "TERVERIFIKASI",
    tool: "CSS prefers-reduced-motion",
  },
];

export const qaMetrics = {
  buildGate: "Docker Build",
  projectCoverage: "4 Proyek Inti",
  checksCount: testCasesData.length,
  a11yFocus: "Keyboard & Reduced Motion",
};
