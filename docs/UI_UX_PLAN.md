# Rencana Arsitektur UI/UX: Castle Sqiftree

Dokumen ini memetakan arsitektur antarmuka, alur interaksi, hierarki tata letak, sistem komponen, serta standar kejujuran visual dan aksesibilitas yang benar-benar terimplementasi di kode sumber `src/`. Seluruh spesifikasi selaras dengan `docs/PRD.md`.

## 1. Arsitektur Pengalaman Dua Mode

Aplikasi masuk melalui satu rute tunggal `src/app/page.tsx` dan menyediakan dua mode baca yang setara secara informasi tanpa mengunci konten karier di balik WebGL:

| Aspek | Mode Klasik (`/?mode=classic`) | Mode Eksplorasi Kastel 3D (`/` default) |
|---|---|---|
| **Target Utama** | Perekrut, reviewer teknis, pengguna ponsel, atau perangkat tanpa akselerasi GPU | Pengunjung yang ingin menjelajahi ruang interaktif 3D dan simulasi instrumen |
| **Komponen Akar** | `src/components/ClassicPortfolioView.tsx` | `src/game/CastleGameRoot.tsx` (dimuat dinamis dengan `ssr: false`) |
| **Mesin Render** | DOM semantik React + Tailwind CSS | `Three.js` `0.169` + `@react-three/fiber` + `@react-three/drei` + overlay DOM |
| **Kecepatan Pindai** | Satu halaman vertikal terstruktur, seluruh bukti proyek & skill dapat dipindai dalam hitungan detik | Eksplorasi spasial 6 ruang arsip + 1 meja labirin dengan bantuan auto-walk satu klik |
| **Paritas Konten** | Memuat 4 studi kasus, 8 butir matriks bukti keahlian, 6 sumbu cakupan domain, 3 riwayat pengalaman, 6 butir QA, dan kontak | Memuat seluruh data yang sama melalui `CodexModal` dan `ProjectModal`, ditambah simulasi HUD MAVLink, medali biru, dan mini-game labirin |

### Mekanisme Perpindahan & Fallback Mode (`src/app/page.tsx` & `CastleGameRoot.tsx`)

1. **Sinkronisasi URL tanpa reload:** fungsi `applyMode` memperbarui query parameter `?mode=classic` lewat `window.history.replaceState` dan mendengarkan event `popstate` serta custom event `sqiftree:set-mode`.
2. **Pintasan saat pemuatan aset 3D:** layar tunggu `dynamic(() => import("@/game/CastleGameRoot"))` langsung menampilkan tombol **Langsung ke Mode Baca Perekrut** agar perekrut tidak perlu menunggu kompilasi shader atau kanvas 3D.
3. **Deteksi kemampuan WebGL otomatis:** saat `CastleGameRoot` dipasang, efek inisialisasi memeriksa ketersediaan konteks `webgl2` atau `webgl`. Bila perangkat tidak mendukung WebGL, aplikasi otomatis memanggil `onSwitchToClassic()`.
4. **Modal Studi Kasus Bersama:** state `selectedProject` dikelola di `src/app/page.tsx` sehingga `ProjectModal` dapat dibuka secara konsisten baik dari kartu proyek/bukti skill di Mode Klasik maupun dari dalam `CodexModal` di Mode Kastel 3D.

---

## 2. Alur Pengguna (User Flow)

### 2.1 Jalur Cepat Perekrut (Mode Klasik)

```text
Buka /?mode=classic (atau klik "MODE PEREKRUT" / "OPEN CLASSIC CODEX" dari layar 3D)
  -> Hero: baca identitas, peran GCS & Frontend, serta 4 metrik ringkas di strip perekrut
  -> Klik "TELUSURI 4 PROYEK" atau gulir ke Bagian II (#projects)
  -> Saring kategori (Semua / UAV & GCS / Klien & Studi Web / Tooling & Agent) atau ketik kata kunci stack
  -> Klik "Buka Studi Kasus" untuk membuka ProjectModal, atau langsung klik tautan Demo / Paper / Repo
  -> Gulir ke Bagian III (#skills): saring kategori skill -> klik chip bukti proyek untuk membuka ProjectModal terkait
  -> Gulir ke Bagian IV (#experience) & Bagian V (#contact): periksa jejak tim KRTI, 6 pemeriksaan QA, lalu salin email satu klik
```

### 2.2 Jalur Eksplorasi Spasial (Mode Kastel 3D)

```text
Buka / (Mode Kastel 3D)
  -> Fase "title": pilih mantel & lentera penjelajah (Winter Trench / Crimson Inquisitor / Frost Sentinel)
     - Klik "ENTER THE CASTLE" -> masuk Fase "cinematic" (kamera pendekatan musim dingin, bisa dilewati dengan "SKIP CINEMATIC"; otomatis dilewati bila prefers-reduced-motion aktif)
     - Klik "Continue (N/6)" (muncul bila ada progres tersimpan di localStorage "castle-sqiftree-save-v1") -> langsung ke Fase "play"
     - Klik "OPEN CLASSIC CODEX" -> pindah instan ke /?mode=classic
  -> Fase "play": navigasi ruang kastel
     - Gerak manual: WASD + Shift (lari dengan bar stamina), drag mouse rotasi kamera, atau analog virtual sentuh di layar mobile
     - Navigasi cepat bebas tersangkut: klik nama ruang di bilah atas, jurnal "EXPEDITION LOG", atau peta cetak biru SVG [M] (`CastleMapModal`) untuk menjalankan auto-walk berbasis BFS (`findWaypointPath` pada `WAYPOINT_GRAPH`, lebar pintu >= 3.6m)
  -> Interaksi Meja Artefak / Pedestal Ruang (radius < 3.0m atau tekan [E]):
     - 6 Ruang Inti (`about`, `uav`, `skills`, `projects`, `experience`, `contact`) -> membuka `CodexModal` (+100 Lei saat pertama ditemukan)
     - Meja tengah Main Hall (`labyrinth`) -> membuka mini-game fisika bola perak `LabyrinthMiniGame` (+500 Lei saat diselesaikan)
     - 5 Medali Biru tergantung di arsitektur kastel -> klik langsung di ruang 3D untuk menghancurkan (+150 Lei per medali)
```

---

## 3. Hierarki Tata Letak & Sistem Komponen Inti

### 3.1 Tata Letak Mode Klasik (`ClassicPortfolioView.tsx`)

Halaman memakai pembungkus pusat `max-w-6xl mx-auto px-5` dengan pemisah antarbagian `border-t border-border/60` dan lima penanda bagian bernomor Romawi:

1. **Header Mengambang Transparan & Waypoint Rail:** `fixed top-0 z-40` transparan di puncak Hero dan berubah menjadi kaca gelap berlapis `backdrop-blur-xl` saat gulir, dilengkapi logo perisai gotik `SQIFTREE`, indikator titik berlian emas aktif, bilah progres gulir `1.5px`, tombol chamfered portal `.btn-filigree-portal` (`KASTEL 3D`), serta rel navigasi titik berlian (`Chapter Waypoint Rail`) di sisi kanan layar lebar (`xl:flex`).
2. **Hero Sinematik Satu Layar (`min-h-[100dvh]`):** latar kastel `/castle-village-hero.png` dengan paralaks kedalaman gulir, cahaya hangat mengikuti kursor, partikel bara emas naik halus (`.gold-ember`), tipografi bertopeng (`MaskTextReveal`), dua tombol chamfered `.btn-filigree-gold` dan `.btn-filigree-glass`, serta strip jangkar arsitektural berisi 3 pilar fakta (`Kompetisi Tim`, `Divisi Riset`, `Fokus Utama`) tanpa teks berjalan.
3. **Bagian I · Profil & Fokus Karya (`#about`):** dibuka `ChapterHeading` berangka Romawi sebaris di atas judul tanpa margin negatif tumpang-tindih, memadukan pelat potret berbingkai garis emas (`.medieval-plate`) dengan narasi ringkas dan linimasa horizontal (`2024`, `2025`, `2026`).
4. **Bagian II · Karya Pilihan (`#projects`):** bilah tab garis bawah minimalis dan pencarian bergaris bawah, diikuti grid `md:grid-cols-2` berisi `SpotlightCard` bermuatan header SVG arsitektural unik tiap proyek (`ProjectPlateArt`), spotlight kursor radial, tilt 3D ringan, penanda `scopeTag`, daftar `stack`, tombol `Buka Studi Kasus`, serta tautan langsung (`Demo`, `Paper`, `Repo`).
5. **Bagian III · Arsenal Teknis (`#skills`):** grid `lg:grid-cols-12` yang memasangkan `RankedSkillList` terbuka bertab garis bawah (`lg:col-span-8`) dengan stele samping `Sebaran Bukti per Domain` (`lg:col-span-4`) yang memvisualisasikan `capabilityRadarData` (`grid-cols-4`).
6. **Bagian IV · Kronik & Mutu Rekayasa (`#experience`):** plakat tim KRTI 2026 (`Bengawan UV Team UNS`, wahana `Narash BUV`, `Divisi Racing Plane`, `Divisi Aero GCS Programming`), diikuti tulang linimasa vertikal terbuka (`experienceData`, `lg:col-span-7`) dan daftar `CATATAN MUTU PROYEK` (`lg:col-span-5`).
7. **Bagian V · Kontak (`#contact`) & Cathedral Footer:** komposisi terpusat simetris dengan tombol salin email (`.btn-filigree-gold`), `mailto:` (`.btn-filigree-glass`), tautan profil eksternal (`GitHub`, `LinkedIn`, `Instagram`), footer dengan garis cakrawala emas memudar dari tengah ke tepi, dan tombol mengambang `Kembali ke atas` saat guliran melewati `420px`.

### 3.2 Matriks Bukti Keahlian (`RankedSkillList.tsx`)

- Menggantikan komponen bar persentase lama dengan daftar kartu berbasis artefak nyata dari `topSkillsData` (`src/data/skills.ts`).
- Menampilkan legenda tiga tingkat pemakaian:
  - `Utama` (emas): dipakai berulang di beberapa proyek aktif.
  - `Aktif` (biru es `frost`): teruji pada proyek nyata atau riset tim.
  - `Fondasi` (abu batu `crypt`): dasar akademik kurikulum Informatika UNS atau eksplorasi mandiri.
- Menyediakan filter kategori bersih (`Semua`, `Frontend & Web`, `UAV & Telemetri`, `Validasi & QA`, `Bahasa & Tooling`) dengan status `aria-pressed`.
- Merender setiap `SkillProof` secara kontekstual:
  1. Jika `proof.projectId` cocok dengan `projectsData` dan `onSelectProject` tersedia, dirender sebagai `<button>` berikon panah yang langsung membuka `ProjectModal` studi kasus terkait.
  2. Jika `proof.href` tersedia, dirender sebagai tautan `<a>` eksternal aman (`target="_blank" rel="noopener noreferrer"`).
  3. Jika tanpa tautan publik (misalnya `Kurikulum Informatika UNS` atau `Eksplorasi Mandiri`), dirender sebagai badge teks statis `<span>` non-interaktif agar tidak menciptakan tombol mati.

### 3.3 Modal Studi Kasus Proyek (`ProjectModal.tsx`)

- Berjalan pada lapis tertinggi (`z-[80]`) dengan `role="dialog"`, `aria-modal="true"`, dan `aria-labelledby="modal-title"`.
- Struktur baca berurutan untuk memudahkan evaluasi teknis cepat:
  - Header metadata: `category`, `scopeTag`, `year`, judul, tagline, dan tombol tutup.
  - Pita ringkas 3 kolom: `Peran`, `Periode`, dan `Konteks`.
  - Kotak rujukan naskah studi (`paperTitle`) khusus proyek berbasis riset seperti TapClinic.
  - Lima seksi bernomor tetap: `01 / Masalah & Kebutuhan Sistem`, `02 / Arsitektur & Pendekatan Teknis`, `03 / Kontribusi Nyata`, `04 / Dampak & Implementasi`, dan `05 / Catatan Rekayasa`, diikuti daftar `Tech Stack & Libraries`.
  - Footer aksi yang jujur: hanya menampilkan tombol `Coba Demo Langsung`, `Baca Naskah Studi`, atau `Repositori GitHub` apabila field tautannya terisi. Bila ketiganya kosong (seperti pada artefak internal tim atau klien privat), footer menampilkan keterangan eksplisit `"Repositori internal tim & klien privat"`.

### 3.4 Panel Arsip Ruang Kastel (`CodexModal.tsx`)

- Dialog berlapis `z-[65]` yang memetakan 6 ruang kastel (`CHAMBERS` dengan `isPortfolioChamber: true`) ke panel antarmuka terfokus:
  - `about` (Main Hall): potret lanskap kastel, tabel ringkas domisili/studi/tim/status magang, dan ringkasan fokus rekayasa.
  - `uav` (Clockwork Observatory): menyematkan `MavlinkSimulatorWidget` berupa instrumen SVG Artificial Horizon interaktif (mode terbang otomatis 90ms atau slider manual Pitch `-25..25°` dan Roll `-45..45°`, lengkap pembacaan Altitude, Airspeed, Heading, dan Link/Battery) di atas ringkasan studi kasus `narash-buv`.
  - `projects` (Artisan Atelier): pencarian instan dan filter kategori untuk artefak perangkat lunak, masing-masing membuka `ProjectModal` saat diklik.
  - `skills` (Grand Library): memadukan `CapabilityRadarSVG` berskala 4 cincin dengan daftar keahlian ber-chip bukti yang dapat diklik untuk membuka `ProjectModal` atau repositori.
  - `experience` (Hall of Chronicles): memiliki sub-tab `Riwayat & Prestasi` (riwayat pendidikan, Bengawan UV KRTI, proyek klien) dan `Standar Mutu & QA` (4 kartu `qaMetrics` + daftar lengkap `testCasesData`).
  - `contact` (Merchant's Study): tombol salin email, daftar kanal sosial, dan formulir `Kirim Pesan Langsung` yang merakit tautan `mailto:` otomatis dari subjek dan isi pesan.

### 3.5 Tab Pemeriksaan Mutu (`QATestingTab.tsx`)

- Komponen mandiri untuk memaparkan catatan verifikasi mutu (`src/data/qa-report.ts`) tanpa metrik pass-rate atau skor sintetis yang dikarang.
- Menampilkan 4 indikator faktual: `Build Gate` (`Docker Build`), `Cakupan` (`4 Proyek Inti`, `6 butir pemeriksaan`), `Interaksi` (`Keyboard & Reduced Motion` dengan pembacaan langsung `window.matchMedia("(prefers-reduced-motion: reduce)")`), serta `Viewport Aktif` yang memperbarui ukuran piksel jendela secara langsung saat `resize`.
- Menyediakan penyaring kategori untuk keenam pemeriksaan (`CHK-01` s.d. `CHK-06`) beserta alat uji dan kriteria keberhasilannya.

### 3.6 HUD Eksplorasi & Ruang 3D (`CastleHUD.tsx`, `CastleMapModal.tsx`, `LabyrinthMiniGame.tsx`)

- **`CastleHUD` (`z-[45]`):** menggunakan pembungkus `pointer-events-none` agar klik kanvas 3D tetap tembus ke lantai dan medali, sementara sub-panel aktif diberi `pointer-events-auto`:
  - Kiri atas: nama sayap ruangan aktif (`getWingName`), penghitung `CHAMBERS (N/6)`, `MEDALLIONS (N/5)`, perolehan `Lei`, serta pita status `Auto-Walk` dengan tombol `BATAL`.
  - Tengah atas (`xl:flex`): bilah pintas 7 ruang untuk auto-walk satu klik di layar lebar.
  - Kanan atas: tombol ganti kamera `[V]` (`OTS VIEW`, `FIRST PERSON`, `CASTLE CAM`), sakelar lentera `[L]`, tombol peta `[M]`, sakelar jurnal `EXPEDITION LOG`, sakelar audio, dan tombol utama `MODE PEREKRUT`.
  - Kanan tengah (`lg:flex`): panel lipat `EXPEDITION LOG` berisi daftar checklist ketujuh titik tujuan.
  - Tengah bawah: prompt interaksi diegetik `[E]` yang muncul otomatis ketika jarak pemain ke pedestal ruang kurang dari ambang interaksi, serta pita notifikasi pencapaian di tengah atas.
  - Bawah HUD (`Band 3`): bar stamina & legenda kontrol keyboard di desktop, atau analog virtual sentuh + tombol `MAP` dan `OPEN [E]` di perangkat mobile.
- **`CastleMapModal` (`z-[70]`):** peta cetak biru SVG (`viewBox="0 0 500 460"`) yang memproyeksikan posisi langsung pemain `(playerX, playerZ)`, status ruang (`✓` selesai atau `◆` belum dibuka), lokasi medali biru yang tersisa, serta daftar petunjuk dan tombol auto-walk.
- **`LabyrinthMiniGame` (`z-[75]`):** permainan ketangkasan bola perak berbasis `<canvas>` 2D (`440x340`) dengan deteksi tumbukan dinding AABB, tiga permata rune, lubang abyss, dan tombol kemiringan layar untuk pengguna tetikus maupun layar sentuh.

---

## 4. Prinsip Desain Jujur, Tipografi, Aksesibilitas, dan Viewport

### 4.1 Kejujuran Data & Anti-Persentase Semu

1. **Nol progress bar kemahiran:** tidak ada klaim seperti `"TypeScript 90%"` di data maupun komponen UI. Komponen keahlian hanya menampilkan `tier` (`Utama`, `Aktif`, `Fondasi`), konteks pemakaian, dan chip bukti (`SkillProof`) yang mengarah ke studi kasus atau URL nyata.
2. **Indeks cakupan berbasis cacah artefak:** grafik radar dan bar 4 segmen pada `capabilityRadarData` memakai rentang bulat `1..4` yang disertai kalimat `basis` (daftar proyek nyata yang menjadi dasarnya).
3. **Penanda `TODO(isi)` untuk data yang belum bersumber:** klaim kuantitatif atau tautan yang masih menunggu konfirmasi primer (seperti jumlah sesi uji lapangan Narash BUV atau tautan publik klien Bingilo) dijaga tetap jujur di `src/data/projects.ts` menggunakan komentar `TODO(isi)` tanpa diganti angka taksiran.
4. **Tanpa karakter em-dash (`U+2014`):** seluruh teks antarmuka, data studi kasus, dan dokumentasi memakai titik dua, koma, tanda kurung, atau titik tengah (`·`) agar ritme kalimat tetap bersih dan alami.

### 4.2 Sistem Warna Kontras Tinggi & Tipografi (`globals.css` & `layout.tsx`)

| Token CSS | Nilai Hex | Peran Visual & Kontras |
|---|---|---|
| `--clr-obsidian` | `#080A0E` | Latar dasar halaman dan ruang 3D (60% permukaan) |
| `--clr-crypt` | `#0F131B` | Permukaan panel kartu, input, dan chip bukti |
| `--clr-stone` | `#171D27` | Elemen sekunder dan latar indikator |
| `--clr-parchment` | `#EAE2D3` | Teks bacaan utama (kontras tinggi di atas `#080A0E` & `#0F131B`, > 13:1) |
| `--clr-mid` | `#B7B0A2` | Paragraf pendukung dan deskripsi studi kasus (kontras > 8:1 di atas `#080A0E`) |
| `--clr-muted` | `#7F8796` | Label sekunder dan metadata teknis (lulus WCAG AA) |
| `--clr-gold` / `--clr-gold-light` | `#C5A059` / `#DFC07C` | Aksen kuningan terbakar utama dan tepi arsitektural (10% aksen) |
| `--clr-crimson` / `--clr-crimson-bright` | `#6E171E` / `#8F2029` | Lapisan lak merah marun tombol portal Kastel 3D tanpa pendaran neon |
| `--clr-frost` | `#8FAAC4` | Badge tier `Aktif`, pembacaan telemetri UAV, dan indikator medali biru |
| `--clr-verdigris` | `#65A384` | Patina tembaga redup untuk status `TERVERIFIKASI` dan gate build |

Sistem tombol mengikuti hierarki ketat 3 tingkat dengan sudut terpotong `2px` (`.btn-castle-primary` / `.btn-castle-portal`, `.btn-castle-secondary`, dan `.btn-castle-ghost`) serta bingkai sudut kuningan `.castle-corner-frame`.

Pasangan tipografi dimuat lewat `next/font/google` dengan `display: "swap"`:
- **Display (`--ff-display` / `Cinzel`):** judul bagian utama, nama ruang kastel, dan tombol aksi utama.
- **Serif (`--ff-serif` / `Cormorant Garamond`):** judul kartu proyek, nama keahlian, dan kutipan prinsip rekayasa.
- **Sans (`--ff-body` / `Inter`):** isi paragraf studi kasus, daftar kontribusi, dan kriteria pemeriksaan QA.
- **Mono (`--ff-mono` / `JetBrains Mono`):** label metadata, filter kategori, chip bukti, dan angka instrumen telemetri (`tabular-nums`).

### 4.3 Navigasi Keyboard, Fokus Modal, dan Preferensi Gerak

- **Penutupan konsisten dengan `Escape`:** keempat dialog (`ProjectModal`, `CodexModal`, `CastleMapModal`, `LabyrinthMiniGame`) mendaftarkan listener `keydown` untuk menutup lapisan aktif saat tombol `Escape` ditekan, serta mendukung klik backdrop luar.
- **Isolasi input saat modal terbuka:** `ProjectModal` mengunci guliran halaman belakang (`document.body.style.overflow = "hidden"`). Di Mode Kastel 3D, state `anyModalOpen` menjeda pergerakan `ExplorerController` (`paused={anyModalOpen}`), dan pintasan keyboard `[M]` diabaikan bila fokus pengguna sedang berada di elemen `INPUT` atau `TEXTAREA` (seperti kolom pencarian proyek atau komposer pesan di `CodexModal`).
- **Semantik tombol dan filter:** seluruh tombol aksi memakai `type="button"` eksplisit, tombol ikon memiliki `aria-label`, dialog memakai `role="dialog"` + `aria-modal="true"`, dan tombol penyaring di Mode Klasik maupun `RankedSkillList` menyertakan `aria-pressed`.
- **Penghormatan `prefers-reduced-motion`:** aturan `@media (prefers-reduced-motion: reduce)` di `src/app/globals.css` mematikan animasi partikel salju (`.snow-flake`), denyut lentera (`.animate-lantern`), serta scroll halus. Di sisi 3D (`CastleGameRoot.tsx`), preferensi ini dilewatkan ke `<Atmosphere reducedMotion={reducedMotion} />` dan melewati sekuens kamera sinematik pembuka agar pengguna langsung masuk ke fase kendali tenang.

### 4.4 Perilaku Responsif pada Tiga Lebar Viewport Acuan

| Lebar Acuan | Mode Klasik (`ClassicPortfolioView`) | Mode Kastel 3D (`CastleGameRoot` & `CastleHUD`) |
|---|---|---|
| **360px (Mobile)** | Header menampilkan tombol ringkas `KASTEL 3D` + tombol menu hamburger; strip metrik hero menjadi grid `2x2`; seluruh bagian utama, kartu proyek, dan matriks skill tersusun 1 kolom penuh tanpa luapan horizontal (`overflow-x: hidden`); chip filter membungkus rapi (`flex-wrap`) agar nyaman disentuh satu tangan. | Label teks sekunder pada tombol kontrol atas disembunyikan (`hidden sm:inline` / `hidden md:inline`) sehingga bilah kontrol tidak bertumpuk; panel jurnal kanan dan legenda keyboard disembunyikan; kontrol sentuh D-pad 3x3 serta tombol `MAP` dan `OPEN [E]` aktif di bagian bawah layar. |
| **768px (Tablet / `md`)** | Bilah navigasi penuh tampil mendatar (`md:flex`); strip metrik hero menjadi 4 kolom sejajar (`sm:grid-cols-4`); daftar proyek dan kartu bukti `RankedSkillList` beralih ke grid 2 kolom (`md:grid-cols-2`); isi `CodexModal` dan `CastleMapModal` mulai terbagi menjadi kolom visual dan kolom daftar (`md:grid-cols-12`). | D-pad sentuh mobile digantikan oleh indikator `STAMINA` dan petunjuk kontrol keyboard/mouse di sudut kiri bawah (`md:flex`); label teks tombol lentera dan jurnal tampil penuh di kanan atas. |
| **1440px (Desktop / `lg` & `xl`)** | Kontainer utama terkunci proporsional di `max-w-6xl` (`1152px`) dengan ruang napas tepi yang lega; tata letak dua kolom asimetris aktif penuh (`7:5` pada Profil dan Pengalaman/QA, serta `8:4` antara `RankedSkillList` dan panel `Sebaran Bukti per Domain`). | Panel `EXPEDITION LOG` terbuka di sisi kanan (`lg:flex w-72`), dan bilah pintas auto-walk 7 ruang tampil terpusat di tepi atas layar (`xl:flex`) tanpa menghalangi titik bidik tengah kanvas 3D. |
