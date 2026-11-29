# Castle Sqiftree: Portofolio Yashif Victoriawan

Portofolio web pribadi Yashif Victoriawan (`@sqiftree`), mahasiswa S1 Informatika Universitas Sebelas Maret (UNS) angkatan 2024. Dibangun dengan Next.js, TypeScript, Tailwind CSS, dan Three.js.

## Fitur Utama

- **Mode Kastel 3D (default):** Eksplorasi ruang portofolio 3D berbasis Three.js (`@react-three/fiber` dan `@react-three/drei`) lengkap dengan HUD, peta, audio, dan mini-game labirin.
- **Mode Klasik (`/?mode=classic`):** Tampilan halaman statis untuk membaca profil, proyek, pengalaman, dan kontak secara langsung.

## Proyek

Daftar proyek mengacu pada `src/data/projects.ts`:

1. **Narash BUV: Ground Control Station** (`2024 - Sekarang`)
   - Peran: GCS & Telemetry Programmer (Bengawan UV UNS)
   - Stack: React, TypeScript, MAVLink, Leaflet, WebSockets
   - Ringkasan: Dashboard stasiun darat untuk memantau attitude, posisi GPS, altitude, dan tegangan baterai wahana secara langsung pada sesi uji darat.

2. **Bingilo: Pembukuan Kas untuk Klien UMKM** (`2024`)
   - Peran: Frontend Developer dan desain merek
   - Stack: Next.js, TypeScript, Tailwind CSS, Zod
   - Ringkasan: Aplikasi pencatatan kas harian dengan validasi form Zod, daftar transaksi, rekap harian, serta identitas merek klien.

3. **TapClinic: Prototipe Antarmuka Klinik** (`2025`)
   - Peran: UI/UX dan frontend
   - Stack: HTML, Tailwind CSS, JavaScript
   - Ringkasan: Prototipe antarmuka web layanan klinik yang menerjemahkan alur pasien dari paper ke rangkaian layar interaktif.

4. **HermesBot: Remote Control untuk Agent Lokal** (`2025`)
   - Peran: Personal project
   - Stack: Python, Bash, systemd, Telegram Bot API, WebSocket
   - Repo: [github.com/sqiftree/HermesBot](https://github.com/sqiftree/HermesBot)
   - Ringkasan: Jembatan antara agent lokal di WSL2 dan Telegram menggunakan systemd user service dengan linger aktif agar tetap berjalan tanpa terminal terbuka.

## Pengalaman & Pendidikan

Mengacu pada `src/data/experience.ts`:

- **S1 Informatika, Universitas Sebelas Maret (UNS)** (`2024 - Sekarang`)
  - Fokus pada algoritma, struktur data, rekayasa perangkat lunak, serta praktik pengembangan web (antarmuka, validasi data, integrasi API).
- **Programmer Divisi GCS, Bengawan UV Team UNS (tim Narash BUV)** (`2024 - Sekarang`)
  - Anggota tim yang meraih Juara 1 Divisi Racing Plane pada KRTI Nasional.
  - Membangun antarmuka GCS berbasis web untuk membaca telemetri MAVLink dan memetakan posisi wahana ke peta Leaflet, serta berkolaborasi dengan tim mekanik dan avionik saat uji komunikasi radio telemetri darat.
- **Frontend Developer dan Desain Merek, Bingilo** (`2024`)
  - Membangun antarmuka pencatatan kas dengan Next.js, Tailwind CSS, dan validasi Zod, serta membuat identitas merek klien.

## Tech Stack

- Next.js 14.2 (App Router), React 18, TypeScript 5.7
- Three.js 0.169, `@react-three/fiber`, `@react-three/drei`
- Tailwind CSS 3.4, Lucide React
- Docker & Docker Compose (WSL2)

## Menjalankan Secara Lokal

### Docker

```bash
./dev.sh up        # Development server (http://localhost:3000)
./dev.sh detached  # Jalankan di background
./dev.sh stop      # Hentikan server
./dev.sh prod      # Preview build produksi (http://localhost:3001)
```

### Node.js

```bash
npm install
npm run dev
```

## Struktur Direktori

```text
porto/
├── public/                 # Aset gambar, favicon, dan kredit model
├── src/
│   ├── app/                # Entry point, layout, dan styling global
│   ├── components/         # Komponen UI (ClassicPortfolioView, CodexModal, ProjectModal, dll)
│   ├── data/               # Data proyek, pengalaman, skill, aktivitas, QA, dan world 3D
│   └── game/               # Modul 3D (CastleGameRoot, CastleArchitecture, HUD, Labyrinth, audio)
├── COMMANDS.md
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## Kontak

- Email: [yashif.vkt@gmail.com](mailto:yashif.vkt@gmail.com)
- GitHub: [@sqiftree](https://github.com/sqiftree)
- LinkedIn: [linkedin.com/in/yashif-victoriawan](https://www.linkedin.com/in/yashif-victoriawan/)
- Instagram: [@yashifvictoriawan](https://instagram.com/yashifvictoriawan)
