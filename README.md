# TAMSURA — Terjemahan Alquran Menurut Sunnah Rasul

Remake web aplikasi Al-Qur'an dan terjemahan TAMSURA dari APK Android lama,
dibangun dengan React, TypeScript, Vite, dan Tailwind CSS 4. Dirancang dengan
huruf besar, kontrol sederhana dan jelas, tema baca nyaman, serta posisi baca
yang mudah dilanjutkan.

## Status saat ini

Project ini berada pada tahap **beta siap hosting (Vercel)**:

- Seluruh **114 surah dan 6.236 ayat** tersedia (versi korpus
  `tamsura-kemenag-2026-12-14.1`).
- **Teks Arab** seluruh 6.236 ayat mengacu pada **Mushaf Standar Indonesia
  (Kemenag RI)** yang diambil melalui API publik `eQuran.id` v2 dan disimpan
  di `scripts/corpus/kemenag-cache.json`.
- **Terjemahan utama dan catatan kaki** berasal dari database APK lama
  (`docs/main.apk` → `assets/Hery.sqlite`) setelah pembersihan deterministik:
  **4.405 ayat TAMSURA** dan **3.515 entri catatan kaki** dalam 2.349 grup
  (termasuk 3 entri kosong/hilang pada `7:135`, `3:66`, dan `3:142` yang
  ditandai belum tersedia di sumber APK).
- **Pelengkap kekosongan**: **1.831 ayat** yang kosong di APK dilengkapi
  dengan terjemahan **Kemenag RI** dan diberi label sumber per ayat
  (`Terjemahan Kemenag RI (pengganti kekosongan)`).
- Peninjauan akhir terjemahan dan catatan kaki tetap menjadi tanggung jawab
  Arkan/keluarga.
- **Audio murottal** per surah oleh Mishary Rashid Alafasy melalui AlQuran
  Cloud / Islamic Network (streaming atau unduh/cache per surah di perangkat
  untuk tanpa internet). Audio tidak di-mirror ke repository; kontak tertulis
  ke AlQuran Cloud tetap diperlukan sebelum skala publik besar.
- **Cetak / Simpan PDF** bawaan browser (`window.print()` + CSS A4 hitam
  putih) tersedia dari halaman baca surah dan halaman daftar surah, dengan
  pilihan cakupan: Surah ini, DB APK (79 surah yang terjemahannya penuh di
  APK, termasuk Al-A'raf), Seluruh Al-Qur'an (114 surah), atau pilih beberapa
  surah.
- **Catatan perubahan UI**: fitur TTS terjemahan, tombol Laporkan per ayat,
  halaman Terjemahan terpisah, dan kontrol inline/modal preferensi baca di
  halaman baca sudah dihapus agar antarmuka lebih sederhana; seluruh
  pengaturan tampilan terpusat di halaman **Pengaturan**.

Keputusan produk/data tercatat di [`docs/DECISIONS.md`](docs/DECISIONS.md),
kebutuhan produk di [`docs/PRD.md`](docs/PRD.md), status audit di
[`docs/BETA-AUDIT.md`](docs/BETA-AUDIT.md), dan rencana pengerjaan di
[`docs/ROADMAP.md`](docs/ROADMAP.md).

## Menjalankan

Gunakan Node.js `>=22.12.0` (sesuai `engines` di `package.json`; lokal memakai
`.nvmrc` Node 24).

```bash
npm ci
npm run dev       # pengembangan
npm run build     # typecheck + build produksi + pemeriksaan bundle
npm run preview   # uji hasil build
```

Build produksi berupa folder `dist/` statis dengan aset JS/CSS/font ber-hash
di `dist/assets/` dan siap di-deploy ke **Vercel** (lihat
[`vercel.json`](vercel.json) dan [`docs/RELEASE.md`](docs/RELEASE.md)) atau
hosting statis lainnya. Data korpus berada di `public/data/corpus/` sebagai
JSON per surah yang dimuat saat dibuka (bukan dibundel ke shell), beserta
indeks pencarian dan catatan kaki.

Setelah kunjungan pertama yang berhasil, shell aplikasi, font lokal, dan
halaman tersedia tanpa internet; surah, pencarian, dan catatan kaki yang
pernah dimuat serta murottal yang sudah diunduh juga tetap tersedia. Nama
cache data korpus (`tamsura-data-<CORPUS_VERSION>`) mengikuti versi korpus
sehingga pembaruan korpus otomatis membuang cache data lama. Versi baru
aplikasi tidak memaksa muat ulang: pemberitahuan "Versi baru tersedia" memberi
tombol perbarui yang dapat ditunda.

Untuk mengambil ulang cache Kemenag RI atau membangkitkan ulang data korpus:

```bash
npx tsx scripts/fetch-kemenag.ts   # opsional, memperbarui kemenag-cache.json
npm run import:corpus              # menggabungkan APK legacy + Kemenag cache
```

Laporan impor ada di `docs/corpus/`.

## Quality gate

```bash
npm run quality
```

Perintah tersebut menjalankan:

1. `npm run lint` — ESLint;
2. `npm run format:check` — Prettier;
3. `npm run typecheck` — TypeScript tanpa emit;
4. `npm run test` — unit test Vitest;
5. `npm run validate:data` — validasi metadata, korpus 114 surah, checksum, dan statistik turunan;
6. `npm run build` — typecheck, Vite build, dan pemeriksaan ukuran bundle.

Untuk memformat file yang tercakup Prettier:

```bash
npm run format
```

Project ini tidak memakai CI; quality gate dijalankan lokal sebelum commit atau push.

## Fitur yang tersedia

- 114 surah (6.236 ayat) lengkap dengan filter Makkiyah/Madaniyah dan pencarian.
- Tiga tema baca: Terang, Sepia, dan Gelap (terpusat di Pengaturan).
- Ukuran huruf Arab dan terjemahan yang dapat diatur terpisah, plus pilihan
  huruf `Amiri` atau `Scheherazade New`.
- Catatan kaki tampil langsung di bawah terjemahan saat diaktifkan.
- Ayat tersimpan, catatan pribadi, progres bacaan, posisi terakhir baca, dan
  target bacaan harian.
- Reader skala penuh: surah panjang dirender bertahap, pemilih ayat ringkas,
  penandaan terbaca untuk kartu tinggi, dan posisi baca dipertahankan saat
  pengaturan berubah.
- Pencarian referensi (`2:255`, `Al-Baqarah 255`, `surah 2 ayat 255`),
  ranking relevansi, variasi transliterasi nama surah, pencarian Arab tanpa
  harakat, penanda kata ditemukan, dan status tersedia tanpa internet.
- Murottal per surah (putar/jeda/berhenti, posisi terakhir, unduhan tanpa
  internet per surah).
- Cetak / Simpan PDF A4 hitam-putih (surah ini, DB APK, seluruh 114 surah,
  atau pilih beberapa surah).
- Migrasi aman data lokal dari kunci lama `tamsr-quran-state-v1` dan
  `bayan-quran-state-v1` ke `tamsura-quran-state-v1`.

## Struktur folder

```text
src/
├── types/          Tipe domain surah, ayat, preferensi, dan state
├── data/           Metadata 114 surah dan ringkasan korpus turunan
├── services/       Penyimpanan, progres, pencarian, audio, cetak, dan PWA
├── store/          QuranProvider dan AudioProvider
├── hooks/          Routing hash dan status PWA
├── components/     Layout, reader, dialog cetak, dan komponen UI
├── pages/          Beranda, indeks surah, reader, bookmark, catatan, dll.
└── utils/          Utilitas kecil

scripts/            Pengambil cache Kemenag, impor & validasi korpus, cek bundle
public/data/corpus/ Data korpus 114 surah + indeks (hasil impor)
public/icons/       Ikon PWA dari docs/brand/logo.png
docs/               PRD, roadmap, keputusan, audit, brand, dan APK legacy
```

## Data lokal

Data bacaan disimpan di `localStorage` perangkat dengan kunci
`tamsura-quran-state-v1`. Tidak ada akun dan tidak ada pengiriman data bacaan
ke server oleh aplikasi ini.

Kebijakan privasi ada di halaman `#/privasi` aplikasi dan
[`docs/PRIVACY.md`](docs/PRIVACY.md). Panduan pengujian pengguna ada di
[`docs/USER-TESTING.md`](docs/USER-TESTING.md), checklist rilis dan rollback
di [`docs/RELEASE.md`](docs/RELEASE.md), dan draf kontak AlQuran Cloud (belum
dikirim) di [`docs/ALQURAN-CLOUD-CONTACT.md`](docs/ALQURAN-CLOUD-CONTACT.md).

## Lisensi

- **Kode:** MIT atas nama Arkan. Lihat [`LICENSE`](LICENSE).
- **Isi TAMSURA:** terjemahan dan catatan kaki dari APK TAMSURA milik
  Arkan/keluarga/yayasan memakai CC BY 4.0 dengan atribusi kepada Arkan.
  Lihat [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md).
- **Teks Arab & terjemahan pelengkap:** bersumber dari Kemenag RI (melalui
  API publik `eQuran.id` v2), bukan bagian dari klaim CC BY 4.0 TAMSURA.
- **Audio murottal:** rekaman Mishary Rashid Alafasy melalui AlQuran Cloud /
  Islamic Network; hak cipta rekaman tetap pada qari dan mengikuti syarat
  penyedia, bukan CC BY 4.0.
- **Aset pihak ketiga lain:** font, gambar, ikon, dan dependensi mengikuti
  lisensi pemiliknya masing-masing.
