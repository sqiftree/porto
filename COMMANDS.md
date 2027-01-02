# ⚡ Cheatsheet Perintah Operasi Cepat (Quick Commands)

Panduan praktis menjalankan, memonitor, dan mengelola portofolio di lingkungan **WSL & Docker**.

---

## 1. Menjalankan Server Portofolio

Semua perintah memakai Docker. Tidak ada `npm install` di host.

| Kebutuhan | Perintah | Isi sebenarnya |
|---|---|---|
| Jalankan dev (live terminal) | `make dev` | `docker compose up` |
| Jalankan di background | `make up` | `docker compose up -d` |
| Matikan server | `make down` | `docker compose down` |
| Lihat logs real-time | `make logs` | `docker compose logs -f app` |
| Rebuild container tanpa cache | `make build` | `docker compose build --no-cache app` |
| Tes build produksi (port 3001) | `make prod` | `docker compose --profile prod up --build prod-preview` |
| Uji integritas data & UI | `make test` | `docker compose run --rm portfolio npm test` |
| Cek tipe TypeScript ketat | `make typecheck` | `docker compose run --rm portfolio npx tsc --noEmit` |
| Restart container dev | `make restart` | `docker compose restart app` |
| Cek container aktif | `make status` | `docker ps` filter nama |
| Bersihkan container dan cache | `make clean` | down + prune |

`make help` menampilkan daftar yang sama.

---

## 2. Verifikasi Satu Baris (Tanpa `node_modules` di Host)

```bash
docker compose run --rm portfolio npm test
docker compose run --rm portfolio npx tsc --noEmit
docker compose run --rm portfolio npm run build
```

Kalau Node 20 ke atas dan `node_modules` sudah ada di WSL (misalnya untuk tes yang dijalankan lokal), dua perintah pertama juga bisa dipakai tanpa Docker: `node --test tests/*.test.mjs` dan `npx tsc --noEmit`. Docker tetap acuan utama karena tidak menuntut Node di host, dan `npm run build` memang sebaiknya lewat container.

---

## 3. Cek Status & Debugging Cepat

```bash
# 1. Cek apakah container sedang aktif:
docker ps

# 2. Cek apakah port 3000 sudah merespon:
curl -I http://localhost:3000

# 3. Masuk ke dalam shell container (jika ingin inspeksi file dalam Docker):
docker exec -it yashif-portfolio-dev sh

# 4. Cek penggunaan resource RAM / CPU container:
docker stats yashif-portfolio-dev
```

---

## 4. Alamat Akses di Browser

- **Mode Development:** [http://localhost:3000](http://localhost:3000)
- **Mode Preview Produksi:** [http://localhost:3001](http://localhost:3001)

---

## 5. Lokasi File Data (Untuk Edit Konten)

Jika ingin menambah atau mengubah data portofolio, cukup edit file di bawah ini (otomatis reload tanpa perlu restart Docker):

- **Data Proyek:** `src/data/projects.ts`
- **Data Keahlian (Matriks Bukti):** `src/data/skills.ts`
- **Data Timeline Pengalaman:** `src/data/experience.ts`
- **Data Feed Aktivitas / Commit:** `src/data/activity.ts`
- **Data Test Case QA Lab:** `src/data/qa-report.ts`
- **Data Sertifikasi & Kursus:** `src/data/certifications.ts`
- **Data Quest Portfolio:** `src/data/portfolioQuests.ts`
- **Data Dunia 3D (kamar, pintu, titik pandu):** `src/data/world.ts`
- **Token Warna & Desain:** `src/app/globals.css`
- **Lintasan Orbitarium:** `src/data/orbitarium.ts` (node planet diturunkan dari `projects.ts`, jangan ubah manual isinya)
