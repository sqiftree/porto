# Rencana perapian konten porto

Dokumen ini mencatat keputusan yang sudah diambil, bagian yang masih butuh data dari pemilik repo, dan pekerjaan yang sengaja ditunda. Tujuannya supaya model atau orang yang melanjutkan tidak mengulang analisis dan tidak mengarang angka.

## Prinsip

- Tidak ada angka yang dikarang. Kalau sebuah klaim butuh data dan datanya belum ada, tulis `TODO(isi)` di kode.
- Kalimat hasil harus berupa akibat, bukan deskripsi kerja. "Dipakai di sesi uji" bukan "membantu proses uji".
- Maksimal tiga butir per bagian. Proyek lemah dihapus, bukan diperpanjang.
- Tanpa em dash, tanpa superlatif, tanpa tabel di UI.

## Keputusan yang sudah dijalankan

1. `src/data/projects.ts` dirampingkan dari 5 proyek menjadi 3:
   - `narash-buv` (tim UAV, peran jelas)
   - `bingilo-ledger` (klien nyata, ada identitas merek)
   - `tapclinic` (prototipe berbasis paper, honorable mention)
   Proyek yang dibuang: `website-desa-jetis` (tugas harian mata kuliah, hanya prototipe), `halombg-mobile` (eksplorasi UI tanpa hasil), `prototype-neomypertamina` (studi konsep tanpa hasil).
2. Seluruh `tagline`, `problem`, `solution`, `myContribution`, `results`, dan `lessons` ditulis ulang lebih pendek. Klaim hasil yang butuh angka diberi `TODO(isi)`.
3. `links` yang sebelumnya menunjuk ke profil GitHub (`https://github.com/sqiftree`) dikosongkan. Tautan ke profil terlihat seperti salah tempel.
4. `src/data/experience.ts` dirapikan: entri Desa Jetis dihapus, prestasi KRTI ditulis sebagai prestasi tim, butir yang hanya berisi niat ("aktif mengeksplorasi") dibuang.
5. `src/data/activity.ts` tidak diubah karena isinya aktivitas GitHub yang nyata.

## Data yang masih dibutuhkan dari pemilik

- Narash: jumlah sesi uji darat yang diikuti, interval pembaruan posisi, apakah repo GCS boleh dibuka publik.
- Bingilo: nama klien (atau tetap disamarkan), sudah dipakai berapa lama, tautan demo kalau ada.
- TapClinic: judul paper, tautan paper atau dokumentasi, tahun yang benar.

## Pekerjaan yang ditunda

1. **Persentase skill.** `src/data/skills.ts` masih memakai angka seperti `82` dan `78`, dan angka itu dirender di `RankedSkillList.tsx`, `ClassicPortfolioView.tsx`, serta `CodexModal.tsx`. Menggantinya dengan label bukti berarti mengubah bentuk data dan tiga komponen sekaligus. Belum dikerjakan supaya perubahan konten tidak bercampur dengan perubahan UI.
2. **Render dan 3D.** Tidak disentuh. Ada catatan pemilik bahwa beberapa render belum selesai.
3. **README repo.** Belum disesuaikan dengan struktur baru. Sebaiknya diisi setelah tiga proyek final.

## Catatan verifikasi

`node_modules` di repo ini belum lengkap, `typescript` belum terpasang, jadi `tsc` dan `next build` tidak bisa dijalankan apa adanya. Verifikasi yang sudah dilakukan: kedua file data diimpor langsung dengan Node 26 (`node --experimental-strip-types`), modul berhasil dimuat, dan jumlah proyek keluar 3 dengan seluruh field wajib terisi. Sebelum push ke main, jalankan `npm install` lalu `npm run build`.