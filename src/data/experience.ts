export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  type: "Education" | "Robotics & Competition" | "Client Project" | "Public Sector";
  achievements: string[];
  skillsUsed: string[];
}

export const experienceData: ExperienceItem[] = [
  {
    id: "uns-informatics",
    role: "S1 Informatika (Informatics Engineering)",
    organization: "Universitas Sebelas Maret (UNS)",
    period: "2024 - Sekarang",
    location: "Surakarta, Jawa Tengah",
    type: "Education",
    achievements: [
      "Mahasiswa S1 Informatika UNS, angkatan 2024. Fokus mata kuliah: algoritma, struktur data, dan rekayasa perangkat lunak.",
      "Sebagian besar kerja praktik di luar kelas berjalan di web: antarmuka, validasi data, dan integrasi API.",
    ],
    skillsUsed: ["C/C++", "Python", "JavaScript", "TypeScript", "Algorithms", "Linux", "Git"],
  },
  {
    id: "bengawan-uv-narash",
    role: "Divisi Aero GCS Programming",
    organization: "Bengawan UV Team UNS · Sub-tim Racing Plane (Narash BUV)",
    period: "2025 - Sekarang",
    location: "Surakarta, Indonesia",
    type: "Robotics & Competition",
    achievements: [
      "Berkontribusi sebagai bagian dari tim Bengawan UV Team UNS (Narash BUV) untuk divisi Racing Plane pada Kontes Robot Terbang Indonesia (KRTI) 2026.",
      "Membangun perangkat lunak Ground Control Station (GCS) berbasis web untuk memantau telemetri wahana: attitude, altitude, koordinat GPS, dan status daya.",
      "Mengimplementasikan pembacaan MAVLink dan memetakan posisi wahana ke peta Leaflet.",
      "Bekerja dengan tim mekanik dan avionik saat pengujian komunikasi radio telemetri darat.",
    ],
    skillsUsed: ["MAVLink", "React", "TypeScript", "Leaflet", "Telemetry", "WebSockets"],
  },
  {
    id: "bingilo-client-project",
    role: "Frontend Developer dan desain merek",
    organization: "Bingilo, sistem pembukuan kas UMKM",
    period: "2024 - Sekarang",
    location: "Indonesia",
    type: "Client Project",
    achievements: [
      "Membangun antarmuka pencatatan kas dan ledger transaksi dengan Next.js dan Tailwind CSS.",
      "Menerapkan validasi form dengan Zod agar nominal dan tanggal tidak masuk dalam format salah.",
      "Membuat identitas merek klien: logo, palet warna, dan penerapannya di antarmuka aplikasi.",
    ],
    skillsUsed: ["Next.js", "TypeScript", "Tailwind CSS", "Zod", "Branding"],
  },
];
