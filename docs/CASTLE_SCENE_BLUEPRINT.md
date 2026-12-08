# Blueprint visual Castle Sqiftree

**Tujuan:** pemain bisa menemukan pintu tanpa lentera, tetapi menyalakan lentera membuat ukiran, sambungan batu dan benda di dekat tangan lebih mudah dibaca. Kastel dinilai dari kamera pemain, bukan dari editor. `/` tetap jalur eksplorasi; `/?mode=classic` tidak bergantung pada adegan 3D.

## Peta keputusan untuk agent

| Yang ingin diubah | Mulai di sini | Batas desain |
| --- | --- | --- |
| Jarak bahu, tinggi, pitch, lintasan intro | `src/game/cameraRig.ts`, `castleCollision.ts`, `ExplorerController.tsx` | `[V]` hanya OTS dan FPS. Pendekkan jarak kamera saat membelakangi tembok. Peta `[M]` memilih rute, tidak memindahkan kamera ke udara. |
| Langit, cahaya bulan, lantai yang terlihat rata | `src/game/lighting.json`, `Atmosphere.tsx` | Atur cahaya global sebelum albedo atau vignette. Jangan menaikkan seluruh ruangan untuk satu sudut gelap. |
| Area hangat dan radius lentera | `lighting.json`, `CastleArchitecture.tsx`, `ExplorerController.tsx` | Lampu tetap menandai pintu dan tujuan; lentera mengungkap permukaan dekat. Mesh tangan boleh hilang saat FPS, sumber cahaya tidak. Jaga jumlah lampu dan shadow pass. |
| Jendela, bingkai, benda menempel ke dinding | `CastleArchitecture.tsx`, `textures.ts`, `src/data/world.ts` | Tentukan muka dinding, normal keluar, lebar dan tinggi fixture. Pisahkan kedalaman panel dari penyangga. Jangan menambal permukaan berimpit dengan transparansi atau `depthTest=false`. |
| Siluet karakter | [Referensi 3D A/B yang disetujui](design/referensi-karakter.png), lalu rig di `ExplorerController.tsx` | Semua pemain bebas memilih Rani (mantel panjang) atau Damar (jaket pendek). Uji keduanya dari kamera bahu; pastikan lentera tetap menyala saat beralih ke kamera mata. |

### Urutan penempatan dekorasi

1. Pilih ruang dan bidang pemasangan di layout. Catat koordinat dunia, sumbu normal, lebar dan tinggi yang tersedia. Posisi tengah dinding bukan posisi permukaannya: hitung muka dari setengah ketebalan.
2. Pasang bingkai dan panel dalam koordinat lokal yang sama. Panel, trim dan dinding tidak boleh berbagi muka pada kedalaman yang sama. Batu, kayu, kain dan pelat logam solid harus menutup objek di belakangnya. Transparansi hanya untuk efek yang memang tembus cahaya, misalnya partikel.
3. Lihat dari pintu masuk dan dari samping. Penyangga harus menyentuh bidangnya; tidak ada prop melayang, masuk ke dinding, memotong bukaan, atau menutupi petunjuk interaksi. Cek tabrakan untuk benda yang mengambil ruang berjalan.

## Rute penerimaan sebelum menutup perubahan

| Lokasi dan tindakan | Tanda lolos |
| --- | --- |
| Courtyard: diam menghadap jendela gerbang, lalu strafe dan drag pelan dari kiri ke kanan | Panel tetap menutup bingkai. Tidak ada pola titik yang berganti menjadi batu atau langit antar-frame. Nilai dari beberapa frame, bukan satu screenshot; bedakan salju yang melintas dari kedipan panel. |
| Gerbang dan sudut aula: tekan `[V]` empat kali, putar kamera sambil mundur ke tembok | Urutan bahu, mata, bahu berulang. Tidak ada lompatan ke atas, kamera tidak meloloskan pandangan ke luar tembok. Peta masih bisa memilih Main Hall. |
| Main Hall dan satu ruang samping: berdiri 1 sampai 2 m dari plinth atau dinding dalam FPS, tidak bergerak, ambil gambar `[L]` mati dan menyala | Dengan lentera mati: lantai, ambang pintu dan tujuan tetap terbaca. Saat menyala: permukaan dekat menjadi hangat dan teksturnya lebih jelas, bukan seluruh ruangan berganti terang. Ulangi di Medium dan High serta catat loadout. |
| Masuk ruang samping dari ambang pintu lalu dekati panel hingga sudut miring | Bingkai, isi panel dan benda di depannya konsisten urutan kedalamannya. Label atau relief bisa dilihat dari jalur pemain, tidak dari balik dinding saja. |
| Buka `/?mode=classic` langsung | Informasi portofolio tetap dapat dibuka tanpa menuntaskan rute atau menggunakan WebGL. |

Simpan bukti dengan nama `lokasi-mode-kualitas-lentera`, viewport tetap dan arah kamera yang sama. Bandingkan area lantai/dinding, bukan HUD, api atau avatar. Laporkan ruang yang belum diuji; tes matematika bukan pengganti pemeriksaan visual.

## Verifikasi teknis (Docker saja)

```sh
docker compose up -d app
docker compose exec -T app npm test
docker compose exec -T app npm run typecheck
docker compose exec -T app npm run lint
docker compose build prod-preview
```

Tes kamera mengunci lintasan dan tabrakan; tes pencahayaan membandingkan pengaruh nominal lentera pada 2 m dan 6 m terhadap fill. Tes itu tidak mengukur kecerahan akhir di monitor. Jika yang gagal hanya satu sayap, perbaiki lampu atau bidang pemasangan setempat dan ulangi rute kontrol di aula, bukan mengubah eksposur semua ruang.
