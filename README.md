<div align="center">

# Castle Sqiftree

**Portofolio Web Interaktif Yashif Victoriawan (`@sqiftree`)**

Mahasiswa S1 Informatika Universitas Sebelas Maret (UNS) angkatan 2024.  
Dibangun dengan Next.js, TypeScript, Tailwind CSS, dan Three.js.

<p>
  <img src="https://img.shields.io/badge/Next.js-14.2-111111?style=flat-square&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/Three.js-0.169-111111?style=flat-square&logo=three.js&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Docker-WSL2-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
</p>

<p>
  <a href="mailto:yashif.vkt@gmail.com">
    <img src="https://img.shields.io/badge/Email-yashif.vkt%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white" alt="Email" />
  </a>
  <a href="https://github.com/sqiftree">
    <img src="https://img.shields.io/badge/GitHub-%40sqiftree-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub" />
  </a>
  <a href="https://www.linkedin.com/in/yashif-victoriawan/">
    <img src="https://img.shields.io/badge/LinkedIn-Yashif_Victoriawan-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn" />
  </a>
  <a href="https://instagram.com/yashifvictoriawan">
    <img src="https://img.shields.io/badge/Instagram-%40yashifvictoriawan-E4405F?style=flat-square&logo=instagram&logoColor=white" alt="Instagram" />
  </a>
</p>

</div>

---

## Fitur Utama

- **Mode Kastel 3D (default):** Eksplorasi ruang portofolio 3D berbasis Three.js (`@react-three/fiber` dan `@react-three/drei`) lengkap dengan HUD, peta, audio, dan mini-game labirin.
- **Mode Klasik (`/?mode=classic`):** Tampilan halaman statis untuk membaca profil, proyek, pengalaman, dan kontak secara langsung.
- **Ruang Orbitarium (`/orbitarium`):** Rute terpisah dari kastel yang menampilkan seluruh katalog proyek sebagai planet yang mengorbit satu bintang; drag memutar kamera, scroll memperbesar, klik planet membuka detail proyek. Rute ini tidak memuat state permainan kastel sehingga aman dibuka langsung sebagai tautan.
- **Keahlian berbasis bukti:** setiap keahlian ditampilkan sebagai tier (`Utama`, `Aktif`, `Fondasi`) dengan daftar bukti yang menautkan ke proyek atau repositori, tanpa persentase karangan.

---

## Proyek

### 1. Bingilo: Pembukuan Kas untuk Klien UMKM (`2024 - Sekarang`)
- **Peran:** Frontend Developer & Desain Merek
- **Stack:** `Next.js` `TypeScript` `Tailwind CSS` `Zod`
- **Ringkasan:** Aplikasi pencatatan kas harian dengan validasi form Zod, daftar transaksi, rekap harian, serta identitas merek klien.

### 2. Narash BUV: Ground Control Station (`2025 - Sekarang`)
- **Peran:** Divisi Aero GCS Programming (Bengawan UV Team UNS)
- **Stack:** `React` `TypeScript` `MAVLink` `Leaflet` `WebSockets`
- **Ringkasan:** Dashboard stasiun darat untuk memantau attitude, posisi GPS, altitude, dan tegangan baterai wahana secara langsung pada sesi uji darat.

### 3. TapClinic: Prototipe Antarmuka Klinik (`2026`)
- **Peran:** UI/UX & Frontend
- **Stack:** `HTML` `Tailwind CSS` `JavaScript`
- **Repo:** [github.com/sqiftree/TapClinic](https://github.com/sqiftree/TapClinic) · **Demo:** [sqiftree.github.io/TapClinic](https://sqiftree.github.io/TapClinic/)
- **Ringkasan:** Prototipe antarmuka web layanan klinik yang menerjemahkan alur pasien dari paper ke rangkaian layar interaktif.

### 4. HermesBot: Remote Control untuk Agent Lokal (`2026`)
- **Peran:** Personal Project
- **Stack:** `Python` `Bash` `systemd` `Telegram Bot API` `WebSocket`
- **Repo:** [github.com/sqiftree/HermesBot](https://github.com/sqiftree/HermesBot)
- **Ringkasan:** Jembatan antara agent lokal di WSL2 dan Telegram menggunakan systemd user service dengan linger aktif agar tetap berjalan tanpa terminal terbuka.

---

## Pengalaman & Pendidikan

- **S1 Informatika, Universitas Sebelas Maret (UNS)** (`2024 - Sekarang`)
  - Fokus pada algoritma, struktur data, rekayasa perangkat lunak, serta praktik pengembangan web (antarmuka, validasi data, integrasi API).
- **Divisi Aero GCS Programming, Bengawan UV Team UNS (Sub-tim Racing Plane Narash BUV)** (`2025 - Sekarang`)
  - Berkontribusi sebagai bagian dari tim Bengawan UV Team UNS untuk divisi Racing Plane pada KRTI 2026.
  - Membangun antarmuka GCS berbasis web untuk membaca telemetri MAVLink dan memetakan posisi wahana ke peta Leaflet, serta berkolaborasi dengan tim mekanik dan avionik saat uji komunikasi radio telemetri darat.
- **Frontend Developer & Desain Merek, Bingilo** (`2024 - Sekarang`)
  - Membangun antarmuka pencatatan kas dengan Next.js, Tailwind CSS, dan validasi Zod, serta membuat identitas merek klien.

---

## Menjalankan Secara Lokal

Semua jalan lewat Docker, tidak perlu install Node atau `npm install` di host. Aplikasi utama tersedia di `/`; mode klasik bisa dibuka lewat `/?mode=classic`, sedangkan Orbitarium ada di `/orbitarium`.

```bash
make dev        # Development server (http://localhost:3000)
make up         # Jalankan di background
make down       # Hentikan server
make test       # Suite uji integritas data & UI di Docker
make typecheck  # Pemeriksaan tipe TypeScript di Docker
make prod       # Preview build produksi (http://localhost:3001)
```

Butuh Docker Desktop aktif. Kalau `docker` belum ada di WSL, nyalakan Docker Desktop dulu, integrasi WSL-nya yang memasang CLI.

Verifikasi otomatis pengujian integritas, tipe TypeScript, dan build produksi lewat service CLI `portfolio` tanpa memasang paket di host:

```bash
docker compose run --rm portfolio npm test
docker compose run --rm portfolio npx tsc --noEmit
docker compose run --rm portfolio npm run build
```

Suite tes memakai runner `node:test` bawaan Node, jadi tidak perlu Jest atau Vitest, tapi tes tetap mengimpor `three` dan `typescript` dari `node_modules`, jadi dependensinya harus sudah terpasang. Kalau Node 20 ke atas dan `node_modules` sudah ada di WSL, tes bisa dijalankan langsung tanpa Docker: `node --test tests/*.test.mjs` (lokal 1 Januari 2027: 83 tes lulus, 0 gagal). Perintah Docker di atas tetap acuan utama karena tidak butuh Node di host.

Build image produksi standalone non-root:

```bash
docker build --target runner -t porto-prod:verify .
```

Stage `builder` menjalankan `next build` lengkap dengan pemeriksaan tipe TypeScript; stage `runner` menyalin hasil standalone ke image produksi non-root.

Untuk mengubah adegan 3D, mulai dari [blueprint kastel](docs/CASTLE_SCENE_BLUEPRINT.md). Rencana produk dan catatan kerja ada di [PRD](docs/PRD.md), [rencana UI/UX](docs/UI_UX_PLAN.md), dan [WORKLOG](WORKLOG.md). Daftar perintah operasi lengkap ada di [COMMANDS.md](COMMANDS.md).

---

## Struktur Direktori

```text
porto/
├── public/                 # Aset gambar, favicon, dan kredit model
├── src/
│   ├── app/                # Entry point, layout, dan styling global
│   ├── components/         # Komponen UI (ClassicPortfolioView, CodexModal, ProjectModal, dll)
│   ├── data/               # Data proyek, pengalaman, skill, aktivitas, QA, dan world 3D
│   └── game/               # Modul 3D (CastleGameRoot, CastleArchitecture, HUD, Labyrinth, audio)
├── tests/                  # Suite uji integritas portofolio (node:test tanpa dep tambahan)
├── docs/                   # PRD dan rencana arsitektur UI/UX
├── COMMANDS.md
├── WORKLOG.md
├── Dockerfile
├── docker-compose.yml
├── Makefile
└── package.json
```

---

<div align="center">

**Yashif Victoriawan**  
[Email](mailto:yashif.vkt@gmail.com) &middot; [GitHub](https://github.com/sqiftree) &middot; [LinkedIn](https://www.linkedin.com/in/yashif-victoriawan/) &middot; [Instagram](https://instagram.com/yashifvictoriawan)

</div>
