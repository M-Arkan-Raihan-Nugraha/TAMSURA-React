# TAMSURA — Terjemahan Alquran Menurut Sunnah Rasul

Remake web aplikasi Al-Qur'an dan terjemahan TAMSURA dari APK Android lama,
dibangun dengan React, TypeScript, Vite, dan Tailwind CSS 4. Target utamanya
adalah pembaca usia 40 tahun ke atas hingga lansia: huruf besar, kontrol jelas,
dan posisi baca yang mudah dilanjutkan.

## Status saat ini

Project ini berada pada tahap **persiapan beta (Fase 7)**: korpus beta,
audio MVP, reader/pencarian skala penuh, laporan kesalahan per ayat, dan
kebijakan privasi sudah disiapkan, tetapi gerbang beta dan rilis publik
belum terpenuhi (lihat [`docs/BETA-AUDIT.md`](docs/BETA-AUDIT.md)) dan belum
siap disebut rilis TAMSURA lengkap.

- Metadata 114 surah tersedia.
- Korpus beta berisi **78 surah, 3.963 ayat, dan 3.310 catatan kaki** dari
  database APK legacy (`docs/main.apk` → `assets/Hery.sqlite`) setelah
  pembersihan deterministik yang disetujui Kan. Statusnya **belum
  terverifikasi** dan tidak boleh dikutip sebagai TAMSURA final.
- Dari 79 surah yang terjemahannya terisi penuh, Al-A'raf ditahan dari beta
  karena satu grup catatan kaki (ayat 135) hilang dari sumber.
- 35 surah belum lengkap; antrean pelengkapannya 1.831 referensi ayat.
  Kekosongan tidak diisi terjemahan umum atau buatan AI, dan surah tersebut
  tidak ditampilkan sebagai bacaan beta.
- Teks Arab yang tampil adalah teks legacy dan belum dicocokkan dengan mushaf
  standar Indonesia. Peninjauan dan pelengkapan menjadi tanggung jawab
  Kan/keluarga.
- Audio MVP tersedia untuk 78 surah beta: murottal per surah oleh Mishary
  Rashid Alafasy melalui AlQuran Cloud / Islamic Network (streaming, atau
  unduh/cache per surah di perangkat untuk tanpa internet, dengan perkiraan
  ukuran dan tombol hapus), serta TTS terjemahan `id-ID` kecepatan
  Pelan/Normal. Murottal dan TTS dikelola satu pengelola audio dan tidak
  berbunyi bersamaan. Audio tidak di-mirror ke repository; kontak tertulis
  ke AlQuran Cloud tetap diperlukan sebelum mirror atau skala publik besar.

Keputusan produk/data tercatat di [`docs/DECISIONS.md`](docs/DECISIONS.md),
kebutuhan produk di [`docs/PRD.md`](docs/PRD.md), dan rencana pengerjaan di
[`docs/ROADMAP.md`](docs/ROADMAP.md).

## Menjalankan

Gunakan Node.js sesuai [`.nvmrc`](.nvmrc) (Node 24). Rentang Node yang
didukung juga dicatat pada `engines` di `package.json`.

```bash
npm ci
npm run dev       # pengembangan
npm run build     # typecheck + build produksi + pemeriksaan bundle
npm run preview   # uji hasil build
```

Build produksi berupa folder `dist/` statis: `index.html` kecil plus aset
JS/CSS/font ber-hash di `dist/assets/` (Fase 5 melepas bundel satu berkas
agar halaman dapat dimuat malas, aset ter-cache jangka panjang, dan
pembaruan hanya mengunduh berkas yang berubah). Unggah seluruh folder
`dist/` ke hosting statis mana pun, termasuk dari sub-path. Data korpus
beta berada di `public/data/corpus/` sebagai JSON per surah yang dimuat
saat surah dibuka (bukan dibundel ke shell), beserta indeks pencarian dan
catatan kaki yang dimuat saat dibutuhkan.

Setelah kunjungan pertama yang berhasil, shell aplikasi, font lokal, dan
halaman tersedia tanpa internet; surah, pencarian, dan catatan kaki yang
pernah dimuat serta murottal yang sudah diunduh juga tetap tersedia.
Membuka surah/pencarian pertama kali dan streaming murottal butuh
internet. Versi baru tidak memaksa muat ulang: pemberitahuan "Versi baru
tersedia" memberi tombol perbarui yang dapat ditunda. Anggaran ukuran
awal, chunk, aset, dan precache diperiksa otomatis pada setiap build
(`scripts/check-bundle.mjs`). Font Amiri, Scheherazade New, Lora, dan
Plus Jakarta Sans di-host lokal dari paket Fontsource (SIL Open Font
License 1.1), tidak lagi dari Google Fonts.

Untuk membangkitkan ulang data korpus dari APK legacy:

```bash
npm run import:corpus
```

Script memverifikasi checksum APK/database, hanya menerapkan pembersihan
deterministik yang disetujui, dan gagal keras bila pola sumber berubah dari
audit. Laporan impor ada di `docs/corpus/`.

## Quality gate

```bash
npm run quality
```

Perintah tersebut menjalankan:

1. `npm run lint` — ESLint;
2. `npm run format:check` — Prettier;
3. `npm run typecheck` — TypeScript tanpa emit;
4. `npm run test` — unit test Vitest;
5. `npm run validate:data` — validasi metadata, korpus beta, checksum, dan statistik turunan;
6. `npm run build` — typecheck, Vite build, dan pemeriksaan ukuran bundle.

Untuk memformat file yang tercakup Prettier:

```bash
npm run format
```

Project ini tidak memakai CI; quality gate dijalankan lokal sebelum commit atau push.

## Fitur fondasi yang sudah ada

- Daftar metadata 114 surah; 78 surah beta dapat dibaca, surah lain ditandai
  terjemahannya belum lengkap atau ditahan.
- Tiga tema baca: Terang, Sepia, dan Gelap.
- Ukuran huruf Arab dan terjemahan yang dapat diatur terpisah.
- Ayat tersimpan, catatan pribadi, progres, posisi terakhir baca, target harian, dan
  pencarian lokal.
- Reader skala penuh: surah panjang dirender bertahap (Al-Baqarah mulai dari
  30 kartu ayat, diperluas saat menggulir atau lewat tombol), pemilih ayat
  ringkas (nomor ayat + tombol Lompat + kelompok ayat), penandaan terbaca
  untuk kartu lebih tinggi dari layar, dan posisi baca dipertahankan saat
  ukuran huruf/tema berubah.
- Pencarian referensi (`2:255`, `Al-Baqarah 255`, `surah 2 ayat 255`),
  ranking relevansi kata kunci, variasi transliterasi nama surah
  (Baqarah, Al-Kahfi, Yasin, Thoha, ...), pencarian Arab tanpa harakat,
  penanda kata yang ditemukan, dan status tersedia tanpa internet per hasil
  berdasarkan cache perangkat. Cakupan isi tetap 78 surah beta; referensi ke
  surah yang belum tersedia dinyatakan jujur.
- Ekspor/impor cadangan JSON dengan validasi ketat dan batas ukuran 1 MB.
- Data korpus per surah yang dimuat saat dibutuhkan dan disimpan untuk
  bacaan tanpa internet berikutnya.
- Migrasi aman data lokal dari kunci lama `tamsr-quran-state-v1` dan `bayan-quran-state-v1` ke
  `tamsura-quran-state-v1`; kunci lama hanya dihapus setelah penulisan baru
  berhasil.

- Murottal per surah (putar/jeda/berhenti, posisi terakhir, unduhan tanpa internet
  per surah) dan TTS terjemahan per ayat dengan sorotan ayat aktif.

Fitur tersebut belum berarti korpus atau pengalaman MVP sudah lengkap.
Korpus beta belum terverifikasi dan belum lengkap 114 surah. Pengujian
audio dan PWA pada browser/perangkat nyata (pasang aplikasi, mode
pesawat, pembaruan versi, unduhan tanpa internet, dan suara TTS Bahasa
Indonesia) masih perlu dilakukan; klaim tanpa internet di atas berdasarkan
uji lokal hasil build.

## Struktur folder

```text
src/
├── types/          Tipe domain surah, ayat, preferensi, dan state
├── data/           Metadata 114 surah dan ringkasan korpus turunan
├── services/       Penyimpanan, backup, progres, pencarian, audio, dan PWA
├── store/          QuranProvider untuk preferensi dan koleksi lokal
├── hooks/          Routing hash dan status PWA
├── components/     Layout, reader, dan komponen UI
├── pages/          Beranda, indeks surah, reader, bookmark, catatan, dll.
└── utils/          Utilitas kecil

scripts/            Impor korpus legacy, validasi korpus, pemeriksaan bundle
public/data/corpus/ Data korpus beta per surah + indeks (hasil impor)
docs/               PRD, roadmap, keputusan, dan APK legacy
```

## Data lokal

Data bacaan disimpan di `localStorage` perangkat dengan kunci
`tamsura-quran-state-v1`. Tidak ada akun dan tidak ada pengiriman data bacaan ke
server oleh aplikasi ini.

Impor cadangan menolak berkas yang terlalu besar, JSON rusak, referensi ayat
di luar rentang, serta bentuk bookmark/catatan yang tidak valid. Cadangan lama
sebelum penggantian nama produk tetap diterima bila isinya valid.

## Kontribusi dan laporan kesalahan teks

Di aplikasi, tombol **Laporkan** pada setiap ayat menyusun laporan
terstruktur (surah:ayat, versi korpus, jenis kesalahan) yang dapat
diperiksa pengguna, lalu disalin atau dibuka sebagai GitHub Issues terisi
awal. Tidak ada pengiriman diam-diam; laporan lewat GitHub terlihat
publik. Baca juga [`CONTRIBUTING.md`](CONTRIBUTING.md). Keputusan akhir
koreksi isi berada pada Kan/keluarga.

Kebijakan privasi ada di halaman `#/privasi` aplikasi dan
[`docs/PRIVACY.md`](docs/PRIVACY.md). Panduan pengujian pengguna
40+/lansia ada di [`docs/USER-TESTING.md`](docs/USER-TESTING.md),
checklist rilis dan rollback di [`docs/RELEASE.md`](docs/RELEASE.md),
dan draf kontak AlQuran Cloud (belum dikirim) di
[`docs/ALQURAN-CLOUD-CONTACT.md`](docs/ALQURAN-CLOUD-CONTACT.md).

## Lisensi

- **Kode:** MIT atas nama Arkan. Lihat [`LICENSE`](LICENSE).
  `package.json` memakai `"private": true` hanya untuk mencegah publikasi
  paket npm yang tidak disengaja; itu tidak mengubah lisensi MIT kode.
- **Isi TAMSURA:** terjemahan, catatan kaki, dan database TAMSURA milik
  Arkan/keluarga/yayasan memakai CC BY 4.0 dengan atribusi kepada Arkan.
  Lihat [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md).
- **Audio murottal:** rekaman Mishary Rashid Alafasy melalui AlQuran Cloud /
  Islamic Network; hak cipta rekaman tetap pada qari dan mengikuti syarat
  penyedia, bukan CC BY 4.0.
- **Aset pihak ketiga lain:** font, gambar, ikon, dan dependensi mengikuti
  lisensi pemiliknya masing-masing.
