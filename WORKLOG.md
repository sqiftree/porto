# Worklog Rekayasa Portofolio (`sqiftree/porto`)

Catatan kerja ini mendokumentasikan jejak perubahan teknis, keputusan arsitektur, pemangkasan klaim tanpa sumber, serta hasil verifikasi otomatis di lingkungan Docker WSL2. Pesan commit repositori dijaga bersih tanpa trailer atribusi; seluruh rincian pengerjaan dicatat di dokumen ini.

---

## 1. Standar Kerja Aktif

- **Eksekusi 100% via Docker:** tidak ada `npm install` di mesin host. Direktori `/home/vic/porto/node_modules` dipertahankan kosong hanya sebagai titik mount volume kontainer. Seluruh perintah Node, TypeScript, pengujian, dan Next.js dijalankan melalui `docker compose run --rm portfolio ...` atau target `Makefile`.
- **Kejujuran bukti rekayasa:** angka persentase keahlian semu ditiadakan dan diganti matriks bukti artefak nyata (`projectId` / `href`). Klaim angka atau tautan yang belum memiliki sumber primer ditandai dengan komentar `TODO(isi)` di kode data tanpa dikarang.
- **Kebersihan tipografi & teks:** nol karakter em-dash (`U+2014`) di kode sumber, data TypeScript, komponen UI, dokumentasi, maupun pesan commit.

---

## Segel, pakaian penjelajah dan aula

Hermes menambahkan durasi minimum 3,2 detik sejak pembuka tampil, kecuali saat pengguna memilih pengurangan gerak. Segel tetap menunggu interaksi dan frame 3D. Rani dan Damar memakai brokat prosedural. Karpet aula memakai pola kompas dengan peta warna dan relief terpisah. Kolom batu punya alur vertikal dan cincin emas. Serat balok kayu melengkung di sekitar mata kayu.

Di browser, Enter, klik mouse, dan ketukan menyalakan segel. Setelah klik di desktop, pembuka hilang dan tombol Rani serta Damar aktif. Pada lebar 390 piksel pembuka tidak meluber. Pada emulasi sentuh dengan SwiftShader, jeda dari segel menyala sampai pembuka hilang sekitar 168 detik pada uji awal dan 23,95 detik saat diuji ulang. Pada uji ulang tab tetap terlihat, frame pertama sudah siap saat segel menyala, lalu browser mencatat satu tugas sepanjang 21,39 detik di utas utama. Sumber tugas belum dipastikan. Angka ini bukan hasil pengukuran di ponsel fisik. Kedua model terlihat utuh di pratinjau. Damar berjalan dari halaman ke aula pada tampilan desktop. Docker: 74 tes lulus, TypeScript dan ESLint bersih. Pemeriksaan `git diff --check` lulus.

## Pembuka dan musik kastel

CastleArrival menunggu frame 3D dan tetap menyediakan akses mode baca. Musik pelataran mulai dari gestur masuk, dengan transisi per area dan preferensi mute. Uji browser: Enter menghasilkan sinyal saat sinematik sebelum bergerak. Docker: 64 tes lulus, typecheck dan lint bersih.

## Sampul mode baca

Hermes menghapus label edisi dari sampul dan mengganti judul navigasi menjadi Daftar Isi. Di Docker, 52 tes lulus, termasuk regresi sampul, beserta TypeScript dan ESLint komponen. Di browser pada lebar 390 dan 1440 piksel, keenam tautan bab memiliki target.

## Bukti karya dan studi di mode perekrut

- Dua layar demo TapClinic dapat diperbesar dan menyertakan sumber pada revisi yang sama. HermesBot menautkan berkas pengujian publik; karya tim dan klien tanpa izin publik tidak diberi gambar pengganti.
- Kartu proyek muncul saat masuk layar. Pengunjung yang memilih pengurangan gerak mendapat versi statis.
- Tiga kursus Coursera tetap ditampilkan sebagai studi berjalan, terpisah dari pendidikan UNS dan sertifikat terbit. Lima sertifikat dilampirkan sebagai foto lokal tanpa tautan verifikasi atau PDF asli. Sertifikasi Microsoft dibedakan dari kursus persiapan Azure dan bootcamp persiapan TOEFL.

## Pilihan penjelajah

Layar judul menampilkan Rani Sekarwangi dan Damar Wicaksono dengan miniatur dari referensi desain. Pilihan tersimpan di browser bersama progres kastel, tanpa pertanyaan gender. Simpanan Frost Sentinel memakai Damar untuk mempertahankan lentera dingin; dua preset lama lainnya memakai Rani.

Model pilihan kini dipakai langsung dalam permainan, lengkap dengan gerak kaki dan tangan. Cahaya lentera mengikuti tangan pada kamera bahu, sementara mode orang pertama tetap menyembunyikan badan dan mempertahankan sumber cahaya.

## Pembaruan gerbang dan mode perekrut

- Gerbang luar memakai lengkung runcing, batu bertekstur, ornamen besi dan alas pilar bersalju. Perubahan dibuat langsung di scene tanpa aset Blender baru.
- Mode perekrut memakai sampul editorial dan navigasi bab. Header serta jarak antarbagian sampul dipadatkan pada layar pendek agar tombol utama tetap terlihat.

## 2. Riwayat Terverifikasi: Transisi Docker-Only (PR #3 -> `0a3b59f`)

- **Commit acuan di `main`:** `0a3b59f` (`Merge pull request #3 from sqiftree/chore/docker-only`, menggabungkan `9bec803`).
- **Perubahan utama:**
  1. Menghapus skrip `dev.sh` yang sebelumnya memicu instalasi dan eksekusi Node lokal di host WSL.
  2. Memusatkan seluruh siklus hidup server pengembangan dan pratinjau produksi pada `Dockerfile` multi-stage (`deps`, `dev`, `builder`, `runner`), `docker-compose.yml`, dan `Makefile`.
  3. Memastikan volume anonim `/app/node_modules` dan `/app/.next` mengisolasi dependensi di dalam kontainer sehingga pohon kerja host tetap bersih.
- **Penambahan service CLI di PR #4:** menambahkan service `portfolio` (`profiles: ["cli"]`, `target: dev`) pada `docker-compose.yml` serta target `make test` dan `make typecheck` pada `Makefile` agar perintah satu baris `docker compose run --rm portfolio ...` dapat dijalankan kapan saja tanpa bentrok port atau nama kontainer dengan service `app`.

---

## 3. Bukti Artefak & Perombakan PR #4 (`feat/verified-portfolio-and-evidence-skills`)

### 3.1 Perombakan Data Keahlian, Studi Kasus, dan QA (`26fb8cc`)

- **`src/data/skills.ts`:**
  - Menghapus properti skor persentase kemahiran dan menggantinya dengan struktur `SkillItem` berbasis `tier` (`Utama`, `Aktif`, `Fondasi`), `context`, `evidenceSummary`, serta daftar `proofs` (`SkillProof[]`).
  - Menautkan 8 butir keahlian langsung ke ID studi kasus valid di `projectsData` (`narash-buv`, `bingilo-ledger`, `tapclinic`, `hermesbot`) dan URL artefak publik (repositori GitHub, demo GitHub Pages TapClinic, serta draf naskah studi).
  - Mengubah `capabilityRadarData` dari skala persentase menjadi skala cakupan artefak `1..4` dengan penjelasan `basis` per domain.
- **`src/data/projects.ts`:**
  - Menyajikan 4 proyek terverifikasi (`narash-buv`, `bingilo-ledger`, `tapclinic`, `hermesbot`) dan mempertahankan 4 komentar `TODO(isi)` jujur untuk rincian sesi uji lapangan Narash BUV serta keterangan artefak privat GCS dan klien Bingilo.
- **`src/data/qa-report.ts`:**
  - Mengganti angka pass-rate karangan dengan `qaMetrics` faktual dan 6 pemeriksaan mutu terukur (`CHK-01` s.d. `CHK-06`).

### 3.2 Komponen UI Berbasis Chip Bukti di Dua Mode (`b80377a`)

- **`src/components/RankedSkillList.tsx` & `ClassicPortfolioView.tsx`:** merender tier pemakaian dan chip bukti interaktif yang langsung membuka `ProjectModal` studi kasus atau tautan eksternal pada Mode Baca Perekrut (`/?mode=classic`).
- **`src/components/CodexModal.tsx` & `QATestingTab.tsx`:** menyamakan perilaku chip bukti keahlian dan laporan pemeriksaan mutu di dalam ruang Grand Library serta Hall of Chronicles pada Mode Kastel 3D (`/`).
- **`src/components/StatBar.tsx` & `StatRadar.tsx`:** menyelaraskan kartu ringkasan dan grafik poligon dengan skala cakupan 4 tingkat.

### 3.3 Dokumentasi Produk, Arsitektur UI/UX, dan Suite Uji Integritas (`ac8f078` + pembaruan PR #4)

- **`docs/PRD.md`:** mendefinisikan sasaran produk, batasan kejujuran data, cakupan fitur dua mode, serta alur build Docker.
- **`docs/UI_UX_PLAN.md`:** memetakan arsitektur Mode Klasik vs Mode Eksplorasi Kastel 3D (`Three.js` / `@react-three/fiber`), alur pengguna, hierarki tata letak, kontrak 6 komponen utama (`ClassicPortfolioView`, `RankedSkillList`, `ProjectModal`, `CodexModal`, `QATestingTab`, `CastleHUD`), kontras warna aksesibel, isolasi keyboard/fokus modal, dan perilaku responsif di lebar viewport `360px`, `768px`, serta `1440px`.
- **`tests/portfolio-integrity.test.mjs`:** suite pengujian otomatis berbasis modul bawaan Node (`node:test`, `node:assert/strict`) dan transpiler TypeScript yang sudah tersedia di kontainer, tanpa menambah dependensi npm baru:
  1. Memverifikasi keberadaan dokumen wajib dan memastikan 0 karakter em-dash (`U+2014`) di seluruh `src/`, `docs/`, `tests/`, `README.md`, `COMMANDS.md`, `WORKLOG.md`, dan `public/models/CREDITS.md`.
  2. Memvalidasi struktur runtime `src/data/skills.ts` dan komponen keahlian: bebas field persentase/level numerik, setiap item skill memiliki minimal 1 `proofs`, setiap `projectId` cocok dengan `projectsData`, dan setiap `href` berupa URL publik valid.
  3. Memvalidasi `src/data/projects.ts` dan `src/data/qa-report.ts`: tidak ada elemen array kosong, tautan tidak mengarah ke profil umum sebagai pengganti repo, 4 komentar `TODO(isi)` tetap terjaga, dan tidak ada placeholder mentah yang bocor ke data UI.
- **`public/models/CREDITS.md`:** membersihkan satu karakter em-dash warisan pada deskripsi karakter penjelajah agar seluruh repositori konsisten 0 em-dash.

---

## 4. Hasil Verifikasi Kontainer Docker

Verifikasi dijalankan di `/home/vic/porto` pada Minggu, 6 Desember 2026 tanpa memasang paket di host (`node_modules` host tetap kosong, hanya direktori mountpoint `.` dan `..`):

1. **Suite Uji Integritas (`docker compose run --rm portfolio npm test`):**
   - Status: **LULUS** (`exit 0`, TAP version 13: `# tests 3`, `# pass 3`, `# fail 0`).
   - Cakupan lulus:
     - Subtest 1: seluruh kode sumber, data, dan dokumentasi wajib ada serta bebas karakter em-dash (`U+2014`).
     - Subtest 2: `src/data/skills.ts` dan komponen skill bebas persentase palsu serta semua bukti (`projectId` & `href`) valid.
     - Subtest 3: `src/data/projects.ts` dan `qa-report.ts` konsisten, tautan jujur, serta 4 marker `TODO(isi)` terjaga tanpa bocor ke UI.
2. **Pemeriksaan Tipe TypeScript (`docker compose run --rm portfolio npx tsc --noEmit`):**
   - Status: **LULUS** (`exit 0`, 0 galat tipe pada konfigurasi `strict: true`).
3. **Build Produksi Next.js (`docker compose run --rm portfolio npm run build`):**
   - Status: **LULUS** (`exit 0`, Next.js `14.2.20` berhasil kompilasi dan prerender `5/5` halaman statis; rute `/` berukuran `17.7 kB` dengan First Load JS `105 kB`).

---

## 5. Audit QA Interaktif & Perbaikan Bug Mode Kastel 3D + Klasik

Berdasarkan pengujian langsung pada kontainer `yashif-portfolio-dev` (`http://localhost:3000` dan `http://localhost:3000/?mode=classic`), ditemukan dan diperbaiki 8 bug interaksi dan tata letak:

1. **Rotasi karakter berputar 360 derajat saat berjalan lurus ke utara (`ExplorerController.tsx`):** interpolasi linear biasa pada sudut `Math.atan2(moveDx, moveDz)` melompati batas diskontinuitas `+pi` ke `-pi` saat `moveDz < 0`. Diperbaiki dengan fungsi selisih sudut terpendek (`shortestAngleStep`).
2. **Kamera Over-the-Shoulder menembus dinding tipis antar-ruang (`ExplorerController.tsx`):** pengecekan tabrakan sebelumnya hanya menguji titik akhir kamera, bukan jalur pandang dari karakter ke kamera. Diperbaiki dengan `sweepCameraAgainstWalls` (18 sampel sepanjang segmen karakter ke kamera) sehingga kamera berhenti sebelum menembus partisi sayap maupun dinding luar.
3. **Tombol gerak lengket saat modal terbuka atau jendela kehilangan fokus (`ExplorerController.tsx`, `LabyrinthMiniGame.tsx`):** peta `keys` dan status drag kini dibersihkan otomatis saat `paused` berubah, saat event `window.blur`, serta saat pointer keluar dari tombol kemudi layar (`onMouseLeave` / `onTouchCancel`). Tombol `Space` dan panah tidak lagi menggeser scroll halaman atau memicu ulang tombol HUD yang sedang fokus.
4. **Salah picu jalan otomatis saat melepas drag kamera & jalan tanpa henti menabrak dinding (`CastleArchitecture.tsx`, `ExplorerController.tsx`):** lantai 3D kini membedakan klik singkat dari drag kamera berdasarkan jarak piksel dan durasi tahan, memiliki deteksi macet (`stuckTimerRef`) untuk membatalkan jalan otomatis bila terhalang tembok, serta langsung membuka panel bila karakter sudah berada di titik tujuan.
5. **Tabrakan bilah HUD atas di layar laptop 1280px sampai 1700px & tombol Journal mati di layar kecil (`CastleHUD.tsx`, `CastleGameRoot.tsx`):** baris status sayap kiri dan tombol kontrol kanan disatukan dalam baris flex responsif bebas tumpang tindih, duplikasi bilah 7 ruang di tengah atas dihapus, panel `EXPEDITION LOG` kini bisa dibuka/ditutup lewat tombol Journal di semua ukuran layar (otomatis terbuka di desktop `>= 1024px` dan tertutup awal di layar sempit), serta layar judul diberi `overflow-y-auto` agar tidak terpotong di tinggi layar pendek.
6. **Tombol `Escape` menutup dua modal bertumpuk sekaligus (`CodexModal.tsx`, `CastleGameRoot.tsx`):** saat `ProjectModal` dibuka dari dalam `CodexModal`, penekanan `Escape` pertama kini hanya menutup `ProjectModal` dan mengembalikan pengguna ke ruang `CodexModal`.
7. **Filter kategori proyek `"MOBILE"` kosong di `CodexModal` (`CodexModal.tsx`, `ClassicPortfolioView.tsx`):** filter di dalam ruang Artisan Atelier diselaraskan dengan 4 proyek terverifikasi (`SEMUA (4)`, `UAV & GCS (1)`, `KLIEN & STUDI WEB (2)`, `TOOLING & AGENT (1)`) dan dilengkapi pesan kosong saat kata kunci pencarian tidak cocok.
8. **Keamanan scroll vertikal modal peta dan labirin (`CastleMapModal.tsx`, `LabyrinthMiniGame.tsx`):** penambahan `overflow-y-auto` dan batas tinggi maksimum agar modal tetap dapat diakses utuh di layar ponsel maupun jendela pendek.

---

## 6. Audit Bug Lanjutan & Pemurnian Sistem Desain Kastil (Desember 2026)

1. **Lentera mati di mode First-Person (`ExplorerController.tsx`):** `pointLight` lentera sebelumnya berada di dalam `<group visible={cameraMode !== "fps"}>` sehingga ikut dinonaktifkan Three.js saat kamera masuk mode FPS. Dipindahkan ke `pointLight` mandiri dengan pelacakan posisi per-frame agar pencahayaan lentera bekerja di semua 3 mode kamera (`OTS`, `FPS`, `ORBIT`).
2. **Salju menembus atap kastil & objek padat tembus (`Atmosphere.tsx`, `world.ts`, `ExplorerController.tsx`):** partikel salju dibatasi ke koordinat luar ruangan (`z >= 0.8`), ditambahkan `CASTLE_OBSTACLES` untuk 6 kolom Main Hall, air mancur halaman, pedestal labirin, dan dais, serta jalur `WAYPOINT_GRAPH` dialihkan lewat lorong kiri/kanan agar auto-walk tidak menabrak meja labirin. Klik lantai luar tembok halaman dijaga dengan `clampFloorTarget`.
3. **Kebocoran tekstur GPU, klik-drag palsu, dan fisika labirin (`CastleArchitecture.tsx`, `LabyrinthMiniGame.tsx`, `CastleGameRoot.tsx`):** ditambahkan `dispose()` tekstur saat unmount, penjagaan `e.delta > 5` pada beacon/medali, pantulan vektor normal dinding pada labirin + update `setRunesCount` hanya saat rune baru terambil, pembersihan timer toast saat unmount, orientasi kamera ke artefak saat tiba di ruang, serta pintasan `[Enter]` judul, `[ESC]/[Space]` skip sinematik, dan `[J]` toggle Expedition Log.
4. **Sistem UI/UX Kastil Anti-"AI Slop" (`globals.css`, `CastleGameRoot.tsx`, `CastleHUD.tsx`, `ClassicPortfolioView.tsx`, `CodexModal.tsx`):** penyelarasan palet 60-30-10 (`#080A0E`, `#0F131B`, `#EAE2D3`, `#C5A059`, `#6E171E`, `#65A384`), sudut terpotong `2px` + bingkai kuningan `.castle-corner-frame`, tata letak layar judul asimetris RE8 agar siluet menara kastil 3D tampil utuh di sisi kanan, dan sistem tombol 3 tingkat tanpa 4 kotak sejajar di footer kartu.
5. **Nol peringatan ESLint (`CodexModal.tsx`, `ProfileHeader.tsx`, `ProjectCarousel.tsx`, `StatBar.tsx`, `StatRadar.tsx`):** pemakaian `next/image`, perbaikan dependensi hook `useCallback`, dan pembaruan token CSS komponen lama.

---

## 7. Penghapusan Kamera Pengamat Jauh (`tactical`)

Kamera pengamat jauh yang menempatkan bidikan pada `(pos + 6.5, 11.5, pos + 9.5)` dan menukik ke pemain dihapus total karena memperlihatkan keseluruhan kastil dari atas dan merusak kesan horor skala manusia.

- **Mode kamera:** `CameraMode` kini hanya `"ots" | "fps"`. Siklus tombol `[V]` hanya berpindah OTS ke FPS dan sebaliknya (`CastleGameRoot.tsx`), dan label HUD hanya menampilkan `OTS [V]` atau `FPS [V]` (`CastleHUD.tsx`).
- **Modul rig murni baru:** `src/game/cameraRig.ts` memuat `computeOtsCamera`, `computeTitleCamera`, `computeCinematicCamera`, serta batas `PLAY_CAMERA` dan `CINEMATIC_CAMERA`, sehingga kamera bermain tidak pernah melewati `maxHeight` 2.85 m dan pitch OTS dijepit ke `0.42` rad.
- **Modul tabrakan murni baru:** `src/game/castleCollision.ts` memindahkan `isInsideAnyWall`, `pushAgainstCastleWalls`, dan `sweepCameraAgainstWalls` agar sapuan kamera terhadap dinding dapat diuji langsung tanpa React.
- **Sinematik:** `CastleCinematic.tsx` memakai `cameraRig` sehingga seluruh bingkai judul dan 3 babak pendekatan tetap rendah (maksimum 4.0 m) serta menengadah atau mendatar, tidak pernah menukik ke atap.
- **Dokumentasi:** `docs/UI_UX_PLAN.md` menyebut dua perspektif kamera; mesh avatar tidak diubah.
- **Regresi baru:** `tests/camera-mode.test.mjs` memverifikasi tidak ada label/mode overhead yang tersisa, batas tinggi dan pitch OTS, sapuan kamera berhenti sebelum dinding, serta bingkai sinematik tidak menukik.

## 8. Wajah penjelajah

Wajah Rani dan Damar yang disetujui kini dipasang oleh `buildExplorer`. Halaman pratinjau dan karakter yang dimainkan di kastel memakai model yang sama.

## 2026-12-12 interior kesatria
- Perbaiki rak nabrak: hapus bookshelf lama Chamber 3, hapus workbench Atelier lama, naikkan blueprint/tablet/POS ke meja joinery baru (top y 0.9).
- Gate: tsc OK, lint bersih, 56/56 tes, diff-check OK di container.
- Commit 61f9979 feat(castle): interior joinery dengan collider satu sumber kebenaran.

## 2026-12-12 rak Grand Library: inset dibatalkan, rak barat dihapus
- Koreksi dari pengguna: jangan geser rak. Inset dibatalkan, posisi `CABINETS` kembali ke `x = ±13.15` (posisi semula).
- Rak barat Grand Library (`[-13.15, -12]`) yang tampak menembus tembok dihapus, sisanya 3 kabinet.
- Titik tes `-13.2, -12` dihapus dari `tests/interior.test.mjs` karena rak di koordinat itu sudah tidak ada.
- Gate: tsc bersih, lint bersih, 76/76 tes node:test lulus.

## 2026-12-13 tabrakan menara sudut dan rak buku

- Data menara sudut dipindah ke `CORNER_TOWERS` di `src/data/world.ts`, dan `CastleArchitecture.tsx` membangun kedua menara dari data itu ketimbang angka lepas `[-14, 14]`.
- `TOWER_COLLIDERS` menambahkan tiga footprint per menara ke `CASTLE_OBSTACLES`, jadi pemain dan kamera berhenti di dinding menara saat berada di ruang.
- Rak Grand Library digeser keluar dari badan menara: rak barat `[-13.15, -5.1, 0.8, 4.4]`, rak timur `[13.15, -4.5, 0.8, 3.4]`.
- `tests/interior.test.mjs` menambah 6 titik tabrakan menara dan tes jarak sudut rak ke pusat menara agar tidak ada rak yang masuk ke dalam tabung menara lagi.
- Commit `0cc4736`.

## 2026-12-28 cek target make di dokumentasi

- Tambah `tests/make-targets.test.mjs` (3 tes). README, COMMANDS.md, dan semua file `docs/*.md` menyebut perintah `make <target>`, tapi tidak ada tes yang membaca Makefile, jadi target yang diganti nama bisa meninggalkan perintah mati di dokumentasi.
- Tes memungut `make <target>` hanya dari backtick atau blok kode (bukan prosa), lalu memastikan setiap target punya definisi di Makefile. Dua tes lain memastikan tiap target `.PHONY` kecuali `help` muncul di keluaran `make help`, dan bahwa target karangan tidak dianggap ada.
- Kontrol negatif: menyisipkan `make tidak-ada` ke COMMANDS.md membuat tes gagal, lalu file dikembalikan.
- Gate: `node --test tests/*.test.mjs` 80 lulus, 0 gagal (node lokal; Docker tidak dipakai untuk tes ini).

## 2026-12-29 tautan dokumen di README dan tes tautan relatif

- README sebelumnya hanya menyebut PRD, UI/UX plan, WORKLOG, dan COMMANDS sebagai kode, bukan tautan. Keempatnya sekarang menjadi tautan relatif.
- Tambah `tests/docs-links.test.mjs` (3 tes): setiap tautan relatif di README, COMMANDS.md, WORKLOG.md, dan `docs/*.md` harus menunjuk berkas yang benar-benar ada, berkas yang tidak ada harus ditolak, dan tautan luar (http/https/mailto) dilewati.
- Kontrol negatif: menaruh tautan rusak di satu dokumen membuat tes gagal, lalu file dikembalikan.
- Gate: `node --test tests/*.test.mjs` 83 lulus, 0 gagal.

## 2027-01-01 catatan cara menjalankan tes tanpa Docker

- README bilang semua jalan lewat Docker, padahal suite tes cuma butuh runner `node:test` bawaan Node plus `node_modules`. Bagian verifikasi sekarang mencatat bahwa tes bisa dijalankan lokal dengan `node --test tests/*.test.mjs` asal Node 20 ke atas dan dependensi (`three`, `typescript`) sudah terpasang.
- Tidak ada kode yang berubah. Gate: `node --test tests/*.test.mjs` 83 lulus, 0 gagal.

## 2027-01-02 cara tes lokal di COMMANDS.md

- README sudah menyebut tes bisa jalan tanpa Docker sejak 1 Januari, tapi COMMANDS.md masih menulis semua perintah memakai Docker. Bagian 2 sekarang mencatat bahwa `node --test tests/*.test.mjs` dan `npx tsc --noEmit` bisa dipakai lokal kalau Node 20 ke atas dan `node_modules` sudah ada, sementara `npm run build` tetap sebaiknya lewat container.
- Tidak ada kode yang berubah. Gate: `node --test tests/*.test.mjs` 83 lulus, 0 gagal.
