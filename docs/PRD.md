# PRD: Castle Sqiftree, Portofolio Rekayasa Web & 3D

Status: aktif. Pemilik: Yashif Victoriawan (`@sqiftree`).
Repositori: `sqiftree/porto`. Branch kerja: `feat/verified-portfolio-and-evidence-skills`.

## 1. Tujuan Produk

Portofolio ini dipakai sebagai satu-satunya rujukan publik saat melamar magang, kolaborasi
riset, atau pekerjaan lepas. Tujuan utamanya bukan memamerkan animasi, tapi membuat perekrut
atau calon kolaborator bisa memutuskan dalam hitungan menit:

- apa yang benar-benar dikerjakan pemilik, di proyek apa, dengan peran apa;
- bukti apa yang bisa diperiksa sendiri (repositori, demo, naskah studi);
- bagaimana cara menghubungi dan apa yang sedang dikerjakan sekarang.

Ukuran keberhasilan yang dipakai: pengunjung menemukan setidaknya satu artefak yang bisa
diklik (repo, demo, atau paper) dalam satu sesi, tanpa perlu bertanya lewat email.

## 2. Ruang Lingkup

Masuk ruang lingkup:

- Dua mode tampilan: Mode Kastel 3D (default) dan Mode Klasik (`/?mode=classic`).
- Empat studi kasus proyek terverifikasi: `narash-buv`, `bingilo-ledger`, `tapclinic`,
  `hermesbot`.
- Daftar keahlian berbasis bukti artefak, tanpa persentase karangan.
- Tab QA yang memuat pemeriksaan mutu yang benar-benar dijalankan.
- Halaman pengalaman, pendidikan, dan kontak.
- Alur build dan pengembangan sepenuhnya lewat Docker.

Di luar ruang lingkup:

- Blog, CMS, atau panel admin.
- Autentikasi dan data pengguna.
- Analitik pihak ketiga.
- Klaim kuantitatif yang tidak punya sumber di repositori atau naskah.

## 3. Arsitektur Informasi

```
/                      -> Mode Kastel 3D (default)
/?mode=classic         -> Mode Klasik, jalur cepat perekrut
/orbitarium            -> Ruang Orbitarium, katalog proyek sebagai planet

Mode Klasik:
  Profil & ringkasan       identitas, pendidikan, kontak
  Proyek                   4 studi kasus, kartu dan modal detail
  Keahlian                 matriks bukti, filter kategori, radar kapabilitas
  QA & Testing             6 butir pemeriksaan dengan status
  Pengalaman               pendidikan, tim UAV, klien
  Kontak                   email, GitHub, LinkedIn, Instagram

Mode Kastel 3D:
  HUD                      status, peta, inventori
  CodexModal               panel proyek, keahlian, UAV, QA, pengalaman, kontak
  Labirin                  mini-game, tidak memuat klaim karier
```

Setiap panel di Mode Kastel punya padanan di Mode Klasik. Tidak ada informasi yang hanya
 bisa didapat lewat 3D, karena perekrut sering membaca di perangkat kecil atau dengan
animasi dimatikan.

## 4. Rencana UI/UX

Prinsip yang dipakai:

1. **Bisa dibaca tanpa WebGL.** Mode Klasik adalah jalur utama untuk membaca cepat.
   Mode 3D adalah lapisan eksplorasi, bukan syarat.
2. **Bukti selalu satu klik.** Setiap butir keahlian dan setiap studi kasus menautkan
   proyek, repo, demo, atau naskah studi. Tautan yang tidak ada tidak dirender sebagai
   tombol mati.
3. **Hierarki tipografi, bukan dekorasi berlebih.** Judul serif, label mono, isi sans.
   Angka besar hanya dipakai untuk hal yang benar-benar angka (jumlah proyek, jumlah
   pemeriksaan QA).
4. **Tanpa em dash dan tanpa superlatif.** Pemisah memakai titik dua, koma, atau titik
   tengah. Klaim hasil ditulis sebagai akibat yang teramati, bukan sebagai niat.
5. **Aksesibilitas dasar.** Modal ditutup dengan Escape, tombol filter memakai
   `aria-pressed`, animasi dekoratif menghormati `prefers-reduced-motion`, dan navigasi
   keyboard tidak memerlukan papan ketik fisik pada prototipe TapClinic.
6. **Responsif.** Tata letak dua kolom di desktop turun menjadi satu kolom di ponsel,
   dengan filter keahlian tetap bisa dioperasikan satu tangan.

## 5. Aturan Bukti Terverifikasi

### 5.1 Keahlian

Bentuk data (`src/data/skills.ts`):

```ts
interface SkillProof {
  label: string;
  projectId?: string; // merujuk ke projectsData[].id
  href?: string;      // tautan publik yang bisa dibuka
}

interface RankedSkill {
  rank: number;
  name: string;
  category: SkillCategory;
  tier: "Utama" | "Aktif" | "Fondasi";
  context: string;
  evidenceSummary: string;
  proofs: SkillProof[];
  description: string;
}
```

Aturan:

- Tidak ada field persentase. Tingkat pemakaian dinyatakan sebagai tier:
  `Utama` (dipakai berulang di beberapa proyek), `Aktif` (teruji di satu proyek atau tim),
  `Fondasi` (akademik atau eksplorasi pribadi).
- Setiap keahlian wajib punya minimal satu `proof`. Proof tanpa `projectId` maupun `href`
  hanya boleh dipakai untuk hal yang memang tidak punya artefak publik, misalnya
  "Kurikulum Informatika UNS", dan harus dinyatakan sebagai konteks, bukan hasil.
- Radar kapabilitas (`capabilityRadarData`) juga memakai skala 1 sampai 4 yang mengukur
  keluasan bukti, bukan persentase penguasaan. Setiap sumbu punya `basis` yang menyebut
  artefaknya.

### 5.2 Proyek

Setiap proyek di `src/data/projects.ts` harus memenuhi:

- `problem`, `solution`, `myContribution` ditulis dari pekerjaan yang benar-benar
  dilakukan pemilik, bukan dari deskripsi fitur umum.
- `results` hanya berisi akibat yang bisa diverifikasi. Klaim yang butuh angka yang belum
  ada diberi komentar `TODO(isi)` dan tidak diisi dengan taksiran.
- `links` hanya berisi URL yang bisa dibuka publik. Tautan ke profil GitHub pribadi tidak
  dipakai sebagai pengganti repo proyek.
- Proyek yang hanya berupa tugas kuliah harian atau prototipe tanpa hasil tidak dimuat.

Proyek `tapclinic` menjadi acuan aturan ini: tahun `2026`, repo
`https://github.com/sqiftree/TapClinic`, demo `https://sqiftree.github.io/TapClinic/`,
dan rujukan naskah studi lewat `caseStudy.paperTitle` serta `links.docs`.

### 5.3 QA

`src/data/qa-report.ts` memuat pemeriksaan yang benar-benar dijalankan. Setiap butir punya
status `TERVERIFIKASI` atau `AKTIF`. Tidak ada angka pass rate atau skor Lighthouse yang
tidak diukur; ringkasan di UI memakai jumlah butir, cakupan proyek, dan fokus aksesibilitas.

## 6. Alur Kerja Pengembangan (Docker saja)

Tidak ada `npm install` di host. `node_modules` di host dibiarkan kosong dan tidak
diperlukan.

```bash
make dev        # docker compose up, dev server di http://localhost:3000
make up         # versi detached
make test       # suite uji integritas (node:test) lewat service Docker portfolio
make typecheck  # pemeriksaan tipe tsc --noEmit lewat service Docker portfolio
make prod       # build produksi, preview di http://localhost:3001
make down       # hentikan container
```

Verifikasi integritas, tipe, dan build produksi lewat Docker:

```bash
docker compose run --rm portfolio npm test
docker compose run --rm portfolio npx tsc --noEmit
docker compose run --rm portfolio npm run build
docker build --target runner -t porto-prod:verify .
```

Target `runner` menjalankan `npm install` di stage `deps`, `npm run build` di stage
`builder` (yang sekaligus menjadi pemeriksaan tipe TypeScript penuh), lalu menyalin output
standalone ke image `node:20-alpine` dengan user non-root `nextjs`.

Prasyarat: Docker Desktop aktif di Windows dengan integrasi WSL2. Kalau `docker version`
gagal menyentuh server, build tidak bisa dijalankan dan hasilnya tidak boleh diklaim.

## 7. Risiko & Catatan Terbuka

- Beberapa angka hasil proyek masih menunggu data pemilik dan ditandai `TODO(isi)`
  (jumlah sesi uji darat Narash, identitas klien Bingilo, tautan demo Bingilo).
- Repositori GCS Narash mungkin privat; selama itu `links` dibiarkan kosong dan UI
  menampilkan keterangan artefak internal, bukan tautan palsu.
- Performa 3D di perangkat kelas bawah belum diukur secara formal.