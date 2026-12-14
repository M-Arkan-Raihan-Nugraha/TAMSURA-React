# Roadmap Perbaikan TAMSURA

Dokumen ini adalah rencana perbaikan TAMSURA dari kondisi fondasi/prototipe saat ini menjadi MVP yang sesuai PRD, aman diuji pengguna usia 40 tahun ke atas dan lansia, lalu siap dirilis publik.

## 1. Kondisi awal

Berdasarkan pemeriksaan repository pada 11 Desember 2026:

- Aplikasi sudah memiliki reader, daftar 114 surah, tiga tema, pengaturan huruf, bookmark, catatan, progres, pencarian lokal, ekspor/impor, dan fondasi PWA.
- Korpus baru mencakup 18 surah dan 146 ayat; sebagian surah panjang hanya berisi potongan awal.
- Fitur murottal dan Text-to-Speech (TTS) terjemahan yang menjadi inti PRD belum diimplementasikan.
- Nama produk belum konsisten: PRD/repository memakai **TAMSURA**, sedangkan aplikasi memakai **Bayan**.
- Aksesibilitas lansia belum memenuhi target PRD, terutama ukuran tombol, ukuran teks antarmuka, dan kontras.
- Build dan type-check berhasil, tetapi belum ada automated test, lint, dan quality gate.
- Arsitektur single-file dan pemuatan seluruh korpus di awal belum siap untuk 6.236 ayat.

## 2. Tujuan roadmap

Roadmap ini mengejar empat hasil:

1. **Benar secara isi** — teks Arab dan terjemahan lengkap, bersumber jelas, terverifikasi, dan memiliki izin penggunaan.
2. **Sesuai target pengguna** — mudah dibaca, disentuh, didengar, dan dilanjutkan oleh pengguna 40+ dan lansia.
3. **Lengkap sebagai MVP** — membaca, murottal, TTS, bookmark, lanjut baca, dan offline bekerja sebagai satu pengalaman.
4. **Aman dikembangkan** — perubahan berikutnya dilindungi test, quality gate lokal, validasi data, dan proses rilis yang jelas.

## 3. Prinsip pengerjaan

- Keputusan produk dan data diselesaikan sebelum fitur besar dibangun.
- Aksesibilitas bukan tahap poles di akhir; ia menjadi syarat penerimaan setiap fitur.
- Korpus Al-Qur’an diperlakukan sebagai data terverifikasi, bukan sekadar file teks di repository.
- Audio murottal dan TTS dikoordinasikan oleh satu pengelola audio agar tidak pernah berbunyi bersamaan.
- Fitur tambahan tidak boleh mengalahkan tugas inti: membuka surah, membaca, mendengar, dan melanjutkan bacaan.
- Setiap fase harus menghasilkan sesuatu yang dapat diuji, bukan hanya perubahan internal.

## 4. Ringkasan fase

| Fase | Fokus | Estimasi kerja fokus | Hasil utama |
|---|---|---:|---|
| 0 | Keputusan produk dan data | 1–3 hari | Nama, sumber korpus, sumber audio, dan lisensi jelas |
| 1 | Stabilisasi repository dan quality gate | 2–4 hari | Test, lint, type-check, dan validasi dasar |
| 2 | Aksesibilitas lansia | 3–5 hari | Tombol, teks, kontras, fokus, dan navigasi sesuai PRD |
| 3 | Pipeline korpus lengkap | 4–7 hari engineering | 114 surah/6.236 ayat terstruktur dan tervalidasi |
| 4 | Audio MVP | 5–10 hari | Murottal dan TTS terkoordinasi |
| 5 | Performa, PWA, dan offline | 3–5 hari | Data per surah, cache berversi, font lokal, update aman |
| 6 | Reader dan pencarian skala penuh | 3–5 hari | Reader ringan dan pencarian relevan untuk korpus lengkap |
| 7 | Beta pengguna dan rilis | 1–2 minggu | Uji lansia, perbaikan, dan gerbang rilis publik |

Estimasi di atas adalah waktu kerja fokus untuk satu pengembang. Waktu kalender dapat lebih panjang, terutama bila izin korpus, peninjauan ahli, atau sumber audio belum tersedia. Target realistis menuju beta adalah **4–7 minggu**, dengan catatan keputusan Fase 0 tidak berlarut-larut.

---

## Fase 0 — Keputusan produk dan data

**Tujuan:** menghilangkan ketidakpastian yang dapat membuat pekerjaan berikutnya harus diulang.

### Tugas

- [ ] Putuskan nama produk akhir: TAMSURA, Bayan, atau kombinasi yang jelas.
- [ ] Putuskan nama edisi terjemahan dan cara menuliskannya di aplikasi.
- [ ] Tentukan sumber resmi teks Arab dan standar mushaf yang dipakai.
- [ ] Tentukan sumber terjemahan TAMSURA yang sebenarnya; bedakan teks migrasi APK lama dari teks contoh.
- [ ] Tentukan peninjau ahli dan proses persetujuan koreksi terjemahan.
- [ ] Tentukan sumber murottal, qari awal, format audio, dan izin distribusinya.
- [ ] Putuskan apakah audio di-streaming, diunduh per surah, atau dibundel sebagian.
- [ ] Tentukan lisensi kode, teks, font, gambar, ikon, dan APK lama.
- [ ] Putuskan nasib `docs/main.apk`: tetap di repository, pindah ke GitHub Release, atau dikeluarkan dari repository publik.
- [ ] Catat semua keputusan di `docs/DECISIONS.md`.

### Kriteria selesai

- Tidak ada lagi dua nama produk yang dipakai tanpa penjelasan.
- Sumber korpus dan audio memiliki pemilik, lisensi, dan jalur perolehan yang jelas.
- Ada penanggung jawab verifikasi isi.
- Keputusan yang belum final memiliki pemilik dan tenggat, bukan dibiarkan menggantung.

### Gerbang

Fase 3 dan 4 tidak dimulai sebelum sumber korpus dan audio cukup jelas. Fase 1 dan 2 dapat berjalan paralel.

---

## Fase 1 — Stabilisasi repository dan quality gate

**Tujuan:** membuat perubahan berikutnya aman dan mudah diperiksa.

### Tugas repository

- [x] Lengkapi `.gitignore`: `node_modules/`, `dist/`, `.env*`, log, cache, dan file editor/sistem operasi.
- [x] Ganti nama package dari `react-vite-tailwind` menjadi nama project yang benar.
- [x] Tetapkan versi aplikasi awal, misalnya `0.1.0`.
- [x] Tambahkan pin versi Node.js melalui `engines` dan/atau `.nvmrc`.
- [x] Tambahkan `LICENSE` sesuai keputusan Fase 0.
- [x] Tambahkan panduan kontribusi dan cara melaporkan kesalahan teks/terjemahan.
- [x] Perbarui README agar klaim fitur sesuai kondisi sebenarnya.

### Tugas quality gate

- [x] Tambahkan script `typecheck`.
- [x] Ubah build agar gagal bila type-check gagal.
- [x] Tambahkan lint dan format check.
- [x] Tambahkan unit test untuk routing, pencarian, penyimpanan, impor backup, progres, dan normalisasi Arab/Latin.
- [x] Tambahkan validasi data korpus: jumlah surah, jumlah ayat, urutan ayat, duplikasi, penanda catatan kaki, dan metadata.
- [x] Sediakan quality gate lokal untuk lint, type-check, test, validasi data, dan build. Project tidak memakai CI sesuai keputusan Kan.
- [x] Tambahkan pemeriksaan ukuran bundle agar regresi performa terlihat.

### Perbaikan bug awal

- [x] Perketat validasi impor backup, termasuk batas ukuran file dan bentuk bookmark/catatan.
- [x] Tampilkan pesan kepada pengguna bila penyimpanan lokal gagal.
- [x] Perbaiki progres surah agar memakai total ayat surah, bukan hanya ayat yang tersedia.
- [x] Jangan mengubah posisi terakhir baca hanya karena halaman surah dibuka.
- [x] Validasi parameter surah dan ayat dari URL secara ketat.

### Kriteria selesai

- Quality gate lokal harus lulus sebelum commit atau push.
- File backup yang rusak tidak dapat merusak state aplikasi.
- README tidak lagi memberi kesan korpus sudah lengkap bila belum lengkap.

### Status pengerjaan

Fase 1 selesai di salinan lokal pada 11 Desember 2026: branding UI diganti
menjadi TAMSURA dengan migrasi storage lama yang aman, korpus yang dibundel
dilabeli jujur sebagai contoh pengembangan, quality gate lokal lulus, dan
quality gate dijalankan lokal tanpa CI.

Kan memutuskan project ini tidak memakai CI; pemeriksaan dilakukan lokal sebelum commit atau push.

---

## Fase 2 — Aksesibilitas untuk pengguna 40+ dan lansia

**Tujuan:** memenuhi janji utama PRD sebelum menambah kompleksitas.

**Status 11 Desember 2026:** implementasi lokal selesai dan quality gate lokal dijalankan. Belum di-push. Pengujian visual manual pada perangkat nyata, zoom browser 200%, pembaca layar, dan pengguna lansia belum dilakukan; yang dilakukan adalah audit CSS/komponen dan unit test. Mode **Tampilan sederhana** memakai kemampuan lama yang menyembunyikan panel samping dan hiasan saat membaca, dengan nama serta penjelasan yang lebih mudah dipahami; kecukupannya tetap perlu dibuktikan lewat pengujian pengguna sebelum menambah mode lain.

### Tugas

- [x] Naikkan target sentuh tombol utama menjadi minimal 48×48 px; tombol audio dan lanjut baca diarahkan ke 56 px.
- [x] Perbesar kontrol ukuran huruf Arab dan terjemahan.
- [x] Naikkan ukuran teks antarmuka penting; hindari teks fungsional 9–11 px.
- [x] Perbaiki kontras warna `faint`, `muted`, dan `gold` hingga memenuhi WCAG AA untuk teks normal.
- [x] Buat aksi ayat selalu mudah ditemukan; jangan hanya muncul saat hover.
- [x] Beri label teks pada aksi penting, bukan hanya ikon.
- [x] Tambahkan focus trap, pengembalian fokus, dan label dialog yang benar pada modal/drawer/pencarian.
- [x] Pastikan seluruh tugas inti dapat dilakukan dengan keyboard.
- [ ] Periksa tampilan pada zoom browser 200% dan ukuran huruf sistem besar. Audit CSS dan batas lebar sudah dilakukan, tetapi pemeriksaan visual manual belum dilakukan.
- [x] Sederhanakan bahasa antarmuka; hindari istilah teknis seperti PWA, offline, fokus, dan sinkronisasi tanpa penjelasan.
- [x] Evaluasi apakah streak dan target harian perlu ditampilkan menonjol kepada lansia atau dipindah menjadi fitur sekunder. Keduanya kini menjadi informasi pendukung pada kartu bacaan hari ini, bukan elemen utama beranda.
- [x] Tambahkan mode tampilan sederhana bila pengujian menunjukkan antarmuka sekarang terlalu ramai. Kemampuan yang sudah ada diberi nama **Tampilan sederhana** dan menyembunyikan panel samping/hiasan; kebutuhan mode yang lebih jauh menunggu pengujian pengguna.

### Kriteria selesai

- Pengguna dapat membuka surah, memperbesar huruf, dan kembali ke bacaan terakhir tanpa tombol kecil atau hover.
- Tidak ada teks fungsional penting yang gagal kontras AA.
- Tugas inti dapat diselesaikan dengan sentuhan dan keyboard; zoom 200% masih menunggu pemeriksaan visual manual.
- Pengujian manual pada layar ponsel kecil, tablet, dan desktop masih harus dilakukan sebelum beta.

---

## Fase 3 — Pipeline korpus lengkap dan terverifikasi

**Tujuan:** mengganti korpus contoh menjadi data Al-Qur’an dan terjemahan TAMSURA yang lengkap serta dapat diaudit.

### Model data

Setiap ayat minimal memiliki:

- nomor surah dan ayat;
- teks Arab;
- terjemahan TAMSURA;
- catatan kaki bila ada;
- sumber teks Arab;
- sumber terjemahan;
- versi korpus;
- status verifikasi;
- checksum atau hash isi.

### Tugas

- [x] Buat format data korpus yang terpisah dari komponen UI. Data beta berupa JSON per surah di `public/data/corpus/` plus manifest, indeks pencarian, dan indeks catatan kaki; dimuat saat dibutuhkan, bukan dibundel ke shell.
- [x] Buat script impor/konversi dari sumber resmi ke format aplikasi. `npm run import:corpus` membaca `docs/main.apk` → `assets/Hery.sqlite`, memverifikasi checksum, dan hanya menerapkan pembersihan deterministik yang disetujui Kan (buang 6 duplikat identik, pindahkan baris Thahaa 29:22 menjadi 20:22, normalisasi 8 `FOOTNOTE_FK` string kosong). Script gagal keras bila pola sumber berubah dari audit.
- [x] Impor metadata 114 surah dan 6.236 ayat. Metadata dan seluruh referensi ayat terimpor untuk audit; yang ditampilkan di beta hanya 78 surah lengkap (3.963 ayat).
- [x] Cocokkan jumlah ayat setiap surah dengan metadata.
- [x] Validasi tidak ada ayat hilang, ganda, kosong, atau di luar urutan pada korpus beta; kekosongan terjemahan di luar beta tercatat sebagai antrean 1.831 referensi.
- [x] Validasi setiap penanda catatan kaki memiliki catatan yang sesuai. Satu pengecualian nyata: grup catatan kaki 7:135 (ID 463) hilang, sehingga Al-A'raf ditahan dari beta. Dua entri catatan kaki kosong dan empat grup bernomor duplikat dipertahankan apa adanya dan ditandai/dilaporkan.
- [x] Pisahkan statistik turunan dari data manual agar tidak mudah tidak sinkron. Statistik dibangkitkan ke `src/data/corpus-index.ts` dan manifest.
- [x] Turunkan daftar surah tersedia dari data nyata, bukan daftar manual terpisah.
- [x] Buat laporan perbedaan bila korpus diperbarui. Laporan impor, audit per surah, dan antrean ayat kosong ada di `docs/corpus/`; setiap impor ulang membangkitkannya kembali untuk dibandingkan.
- [ ] Buat proses koreksi: laporan pengguna, peninjauan ahli, perubahan versi, dan catatan rilis. Panduan laporan kesalahan ada di `CONTRIBUTING.md`; proses peninjauan dan catatan rilis formal belum dibuat.
- [x] Tampilkan sumber, versi edisi, dan status verifikasi di halaman tentang/terjemahan, termasuk lisensi isi CC BY 4.0 dan atribusi Arkan.

### Status pengerjaan

Pipeline korpus beta selesai lokal pada 11 Desember 2026: 79 surah kandidat
struktural (4.169 ayat), **78 surah siap beta (3.963 ayat, 3.310 catatan
kaki dalam 2.199 grup)**, Al-A'raf ditahan menunggu keputusan catatan kaki
7:135, dan 35 surah belum lengkap dengan antrean 1.831 referensi. Korpus
berstatus **belum terverifikasi**.

### Kriteria selesai

- [ ] 114 surah dan 6.236 ayat tersedia. Baru 78 surah tampil di beta; sisanya menunggu pelengkapan dan keputusan catatan kaki.
- [x] Seluruh validasi korpus beta lolos pada quality gate lokal.
- [x] Setiap perubahan teks dapat ditelusuri ke sumber dan versi korpus (`tamsura-legacy-2026-12-11.1`, checksum per ayat dan per surah).
- [x] Aplikasi tidak lagi menyebut korpus contoh sebagai edisi final; status beta dan belum terverifikasi dinyatakan terbuka.

### Sisa pekerjaan Fase 3

- Pelengkapan 1.831 referensi terjemahan kosong oleh Kan/keluarga.
- Keputusan catatan kaki hilang 7:135 → ID 463 agar Al-A'raf dapat masuk beta.
- Peninjauan dua entri catatan kaki kosong dan empat grup bernomor duplikat.
- Pencocokan teks Arab legacy dengan mushaf standar Indonesia; edisi/sumber digital persisnya belum dicatat, jadi laporan perbedaan belum dibuat.
- Verifikasi teks Arab, terjemahan, dan catatan kaki oleh Kan/keluarga.
- Proses koreksi formal dan catatan rilis per versi korpus.

### Catatan risiko

Pekerjaan engineering fase ini relatif jelas, tetapi perolehan teks resmi, izin, dan peninjauan ahli dapat menjadi jalur kritis terpanjang.

---

## Fase 4 — Audio MVP: murottal dan TTS

**Tujuan:** memenuhi fitur inti PRD dan kriteria maksimal tiga ketukan.

### Arsitektur

- [x] Buat satu `AudioController` sebagai sumber kebenaran status audio.
- [x] Definisikan status: berhenti, memuat, memutar, jeda, selesai, dan error.
- [x] Pastikan memulai murottal menghentikan TTS.
- [x] Pastikan memulai TTS menghentikan murottal.
- [x] Tangani pergantian surah/ayat saat audio sedang berjalan.
- [x] Tangani audio yang gagal dimuat, jaringan putus, dan browser yang memblokir autoplay.

### Murottal

- [x] Tambahkan tombol besar **Putar Murottal** di halaman surah.
- [x] Tambahkan kontrol bawah yang tetap terlihat: putar, jeda, berhenti, dan nama surah.
- [x] Tampilkan status memuat dan pesan error yang mudah dipahami.
- [x] Tentukan perilaku offline: streaming dari CDN AlQuran Cloud, dengan unduh/cache pilihan pengguna per surah (ukuran perkiraan ditampilkan, dapat dihapus).
- [x] Simpan posisi audio terakhir bila memungkinkan.

### TTS terjemahan

- [x] Tambahkan tombol besar **Dengarkan Terjemahan** per ayat dan mulai dari ayat terpilih.
- [x] Gunakan Web Speech API dengan bahasa `id-ID`.
- [x] Sediakan kecepatan **Pelan** dan **Normal**.
- [x] Sediakan putar, jeda/lanjut, dan berhenti.
- [x] Sorot ayat yang sedang dibacakan dan gulir secara halus bila diperlukan.
- [x] Bersihkan penanda catatan kaki dan simbol yang tidak perlu dibacakan.
- [x] Deteksi bila suara Bahasa Indonesia tidak tersedia dan tampilkan penjelasan ramah.
- [ ] Uji perbedaan perilaku Chrome, Edge, Safari, Android, dan iOS.

### Kriteria selesai

- Pengguna dapat memutar murottal atau TTS maksimal dalam tiga ketukan dari halaman surah.
- Tidak ada skenario murottal dan TTS berbunyi bersamaan.
- Error audio tidak membuat aplikasi diam tanpa penjelasan.
- Kontrol audio memenuhi ukuran sentuh dan label aksesibilitas Fase 2.

### Status pengerjaan

Fase 4 selesai di salinan lokal pada 11 Desember 2026: satu `AudioController`
mengelola murottal AlQuran Cloud (`ar.alafasy`, 128 kbps) dan TTS `id-ID`
agar tidak berbunyi bersamaan, kontrol bawah tetap terlihat, posisi murottal
terakhir disimpan per surah, dan unduhan offline per surah memakai Cache
Storage + service worker (CDN tanpa CORS, jadi ukuran ditampilkan sebagai
perkiraan dari durasi dan progres unduhan tidak terbaca). Pola URL CDN
diverifikasi dari dokumentasi resmi dan uji HEAD surah 1, 2, 36, 114.
Yang belum dilakukan: pengujian browser/perangkat nyata (Chrome, Edge,
Safari, Android, iOS), termasuk unduhan offline surah besar, pemutaran dari
cache tanpa internet, dan ketersediaan suara TTS Bahasa Indonesia.
Kontak tertulis ke AlQuran Cloud tetap diperlukan sebelum mirror atau
rilis publik berskala besar.

---

## Fase 5 — Performa, PWA, dan offline

**Tujuan:** aplikasi tetap ringan setelah korpus lengkap dan audio ditambahkan.

### Tugas performa

- [x] Hentikan pemuatan seluruh korpus dalam bundle awal.
- [x] Muat data per surah atau per kelompok surah sesuai kebutuhan.
- [x] Lazy-load halaman yang tidak dibutuhkan di awal.
- [x] Evaluasi kembali `vite-plugin-singlefile`; gunakan hanya bila manfaatnya lebih besar daripada biaya bundle besar. Keputusan Fase 5: dilepas, aset terpisah ber-hash.
- [x] Tetapkan anggaran performa, misalnya JavaScript awal dan data surah pertama. Anggaran awal/chunk/aset/precache diperiksa `scripts/check-bundle.mjs` pada setiap build.
- [x] Optimalkan gambar pola dan ikon; pertimbangkan format yang lebih ringan. Pola arabesque PNG 198 KB diganti SVG geometris sebaris; ikon 512px tidak di-precache.
- [x] Self-host font Arab dan antarmuka agar tidak bergantung pada Google Fonts. Fontsource (SIL OFL 1.1), subset dan ketebalan yang dipakai saja.

### Tugas PWA/offline

- [x] Beri versi cache yang berubah mengikuti versi aplikasi/korpus. Versi cache = versi aplikasi + versi korpus + hash isi shell, ditulis plugin build ke `dist/sw.js`.
- [x] Jangan aktifkan service worker di mode development.
- [x] Jangan menelan kegagalan precache tanpa status yang dapat didiagnosis. Install gagal terbuka, status tampil di Pengaturan.
- [x] Pastikan shell, manifest, ikon, font, dan data surah yang dijanjikan tanpa internet benar-benar masuk cache. Shell/font di-precache; data surah yang pernah dibuka disimpan di cache data terpisah.
- [x] Tambahkan pemberitahuan **Versi baru tersedia** dan tombol perbarui. Tidak memaksa muat ulang; dapat ditunda.
- [ ] Uji install, buka ulang, mode pesawat, pembaruan versi, dan penghapusan cache.
- [x] Jelaskan kepada pengguna data apa yang tersedia tanpa internet dan data apa yang membutuhkan jaringan. Di Pengaturan, banner tanpa internet, dan halaman Tentang.

### Status pengerjaan

Fase 5 selesai lokal pada 11 Desember 2026: bundel satu berkas dilepas
menjadi aset terpisah ber-hash dengan halaman lazy-load (awal
115,2 KiB gzip dari sebelumnya shell 482,3 KiB mentah/131,2 KiB gzip
belum termasuk font Google), font lokal Fontsource, pola SVG, anggaran
performa otomatis, service worker berversi dengan pemberitahuan
pembaruan, dan penjelasan tanpa internet di UI. Simulasi service worker
dan sajian HTTP hasil build lulus lokal. Yang belum diuji: pasang
aplikasi nyata, mode pesawat perangkat, pembaruan versi nyata di
browser, dan penghapusan cache oleh browser — checklist uji perangkat
di atas sengaja belum ditandai selesai.

### Kriteria selesai

- Aplikasi dapat dibuka ulang tanpa jaringan setelah kunjungan pertama yang berhasil.
- Pembaruan aplikasi tidak membuat pengguna terjebak pada versi lama.
- Korpus lengkap tidak membuat halaman awal memuat seluruh teks Al-Qur’an.
- Klaim offline sesuai hasil pengujian nyata.

---

## Fase 6 — Reader dan pencarian skala penuh

**Tujuan:** pengalaman membaca dan mencari tetap nyaman pada surah terpanjang dan korpus lengkap.

### Reader

- [x] Hindari merender ratusan kartu ayat sekaligus tanpa strategi performa.
- [x] Ganti ratusan tombol lompat ayat dengan pemilih ayat yang ringkas dan mudah disentuh.
- [x] Perbaiki penandaan ayat terbaca untuk ayat yang kartunya lebih tinggi dari layar.
- [x] Perbaiki scroll-spy dan pemulihan posisi baca.
- [x] Pastikan tautan langsung ke ayat bekerja setelah data dimuat.
- [x] Pertahankan posisi baca saat ukuran huruf atau tema berubah.

### Pencarian

- [x] Dukung query referensi seperti `2:255`, `Al-Baqarah 255`, dan nomor surah.
- [x] Tambahkan ranking relevansi, bukan hanya hasil pertama.
- [x] Dukung variasi ejaan nama surah dan transliterasi umum.
- [x] Perbaiki pencarian Arab tanpa harakat dan dengan variasi huruf.
- [x] Tampilkan konteks hasil dan status ketersediaan offline.
- [ ] Uji performa pencarian pada 6.236 ayat di perangkat kelas bawah.

### Kriteria selesai

- Surah Al-Baqarah lengkap tetap dapat dibuka dan digulir dengan lancar.
- Pencarian referensi ayat dan kata kunci menghasilkan hasil yang relevan.
- Posisi terakhir baca dapat dipulihkan secara akurat.

### Status pengerjaan

Fase 6 selesai di salinan lokal pada 11 Desember 2026. Reader merender
jendela 30 kartu ayat di sekitar posisi baca (Al-Baqarah: 286 kartu
menjadi 30 kartu awal), diperluas 30 ayat saat menggulir mendekati tepi
atau lewat tombol "Tampilkan ayat sebelumnya/berikutnya", ditambah
`content-visibility` per kartu. Pemilih ayat ringkas berupa masukan nomor
ayat besar + tombol Lompat + tombol kelompok (1, 51, 101, ...) mengganti
ratusan tombol lompat. Penandaan terbaca memakai tinggi terlihat absolut
(separuh kartu atau 40% layar) sehingga kartu lebih tinggi dari layar
tetap terhitung; scroll-spy memilih ayat yang memuat garis baca dan hanya
berjalan setelah pengguna benar-benar menggulir; tautan langsung, lompat
ayat, dan sorotan TTS membuka jendela ke ayat tujuan; posisi baca
dipertahankan saat ukuran huruf, tema, atau tampilan berubah.

Pencarian mendukung referensi `2:255`, `2.255`, `2 255`, angka
Arab-Indic, `Al-Baqarah 255`, `surah 2 ayat 255`, `ayat 255 surah 2`, dan
nomor surah saja; referensi ke surah yang belum tersedia di beta (termasuk
Al-A'raf yang ditahan) dan ayat melebihi jumlah ayat dijelaskan jujur.
Kata kunci diurutkan berdasarkan relevansi (frasa persis, posisi,
kecocokan kata utuh, semua kata ditemukan), nama surah mengenali variasi
transliterasi umum (Baqarah, Al-Kahfi, Yasin, Thoha, Arrohman, Ikhlash,
...), pencarian Arab bekerja tanpa harakat dan menyamakan hamzah, ta
marbuta, ya/alif maqsura, dan tatweel. Hasil menampilkan konteks dengan
penanda kata yang ditemukan serta status "Tersedia tanpa internet" hanya
bila data surah benar-benar ada di cache perangkat. Cakupan isi tetap
78 surah beta/3.963 ayat dan dinyatakan jujur, bukan 114 surah.

Pengukuran lokal pada indeks beta nyata (3.963 ayat, VM pengembangan,
rata-rata 50 kali): membangun catatan pencarian ±89 ms sekali saat dialog
dibuka; query referensi <0,1 ms; kata kunci satu kata ±2–3 ms; frasa
banyak kata ±6–10 ms setelah snippet hanya dibuat untuk hasil teratas
(sebelumnya ±46–63 ms). Uji perangkat kelas bawah nyata dan korpus
lengkap 6.236 ayat belum dapat dilakukan dan checklist-nya sengaja belum
ditandai selesai.

---

## Fase 7 — Beta pengguna, perbaikan, dan rilis

**Tujuan:** membuktikan aplikasi mudah digunakan oleh target pengguna sebenarnya.

### Pengujian pengguna

- [ ] Rekrut minimal 5–10 penguji usia 40+, termasuk lansia dan pengguna dengan penglihatan terbatas.
- [ ] Beri tugas nyata: buka surah, perbesar huruf, putar murottal, dengarkan TTS, bookmark ayat, tutup aplikasi, lalu lanjutkan bacaan.
- [ ] Catat keberhasilan tugas, jumlah ketukan, waktu, kesalahan, dan titik kebingungan.
- [ ] Uji pada ponsel Android kelas bawah, iPhone, tablet, dan desktop.
- [ ] Uji jaringan lambat, mode pesawat, dan pembaruan PWA.

### Gerbang beta

- [ ] Korpus lengkap dan terverifikasi.
- [ ] Audio MVP bekerja dan tidak tumpang tindih.
- [ ] Aksesibilitas dasar lolos pemeriksaan manual.
- [ ] Tidak ada bug kritis pada reader, audio, penyimpanan, dan offline.
- [x] Ada cara mudah melaporkan kesalahan teks atau terjemahan. (Fase 7: tombol Laporkan per ayat, salin/GitHub Issues terisi awal, tanpa pengiriman diam-diam.)

### Status pengerjaan Fase 7

Persiapan teknis Fase 7 selesai lokal pada 11 Desember 2026: audit gerbang
di `docs/BETA-AUDIT.md`, laporan kesalahan per ayat, kebijakan privasi di
aplikasi dan repo, panduan pengujian pengguna di `docs/USER-TESTING.md`,
checklist rilis/rollback di `docs/RELEASE.md`, dan draf kontak AlQuran
Cloud di `docs/ALQURAN-CLOUD-CONTACT.md` (belum dikirim). Gerbang beta dan
rilis publik **belum terpenuhi**: korpus belum lengkap/terverifikasi,
pengujian pengguna dan perangkat nyata belum dilakukan, hosting/domain
dan tanggal beta belum diputuskan, dan kontak AlQuran Cloud belum dikirim.

### Gerbang rilis publik

- [ ] Lisensi dan atribusi lengkap.
- [ ] Peninjau ahli menyetujui versi korpus yang dirilis.
- [x] Kebijakan privasi tersedia dan sesuai perilaku aplikasi. (Fase 7: halaman `#/privasi` + `docs/PRIVACY.md`.)
- [ ] Quality gate lokal, test, validasi korpus, dan build rilis lolos.
- [x] Ada rencana rollback bila versi baru bermasalah. (Fase 7: `docs/RELEASE.md`; belum dipraktikkan di hosting nyata.)
- [ ] README, halaman tentang, manifest, dan materi promosi memakai nama serta klaim yang konsisten.

---

## 5. Sprint pertama yang disarankan

Sprint pertama sebaiknya tidak langsung mengejar korpus lengkap atau audio. Fokusnya adalah keputusan dan fondasi yang membuat pekerjaan berikutnya tidak sia-sia.

1. Putuskan nama TAMSURA/Bayan.
2. Tentukan sumber korpus dan peninjau.
3. Tentukan sumber murottal dan lisensinya.
4. Lengkapi `.gitignore` dan identitas package.
5. Tambahkan `typecheck`, lint, dan test awal.
6. Tambahkan validasi korpus yang ada saat ini.
7. Perbaiki validasi impor backup.
8. Perbaiki progres dan posisi terakhir baca.
9. Naikkan ukuran tombol dan teks penting.
10. Perbaiki kontras tema terang dan sepia.

Hasil sprint pertama: repository lebih aman, arah produk jelas, dan aplikasi mulai terasa dirancang untuk target penggunanya.

## 6. Yang sengaja ditunda

Agar MVP tidak melebar, fitur berikut ditunda sampai gerbang beta terpenuhi:

- akun dan sinkronisasi cloud;
- komunitas dan komentar publik;
- banyak qari dan panel audio tingkat lanjut;
- tafsir lengkap;
- gamifikasi tambahan;
- panel admin kompleks;
- aplikasi native terpisah;
- fitur sosial dan berbagi yang tidak mendukung tugas inti.

## 7. Risiko utama

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Izin korpus atau audio tidak jelas | Rilis tertunda atau harus mengganti data | Selesaikan Fase 0 sebelum implementasi besar |
| Terjemahan belum ditinjau ahli | Kepercayaan pengguna rusak | Status verifikasi, versi korpus, dan proses koreksi |
| TTS Bahasa Indonesia berbeda antarperangkat | Pengalaman audio tidak konsisten | Deteksi suara, pesan ramah, dan pengujian lintas browser |
| Korpus lengkap membuat aplikasi berat | Pengguna ponsel lama kesulitan | Data per surah, lazy loading, dan anggaran performa |
| Antarmuka terlalu kompleks untuk lansia | Fitur inti sulit ditemukan | Uji tugas nyata dan sederhanakan navigasi |
| Cache PWA basi | Pengguna terjebak versi lama | Cache berversi dan pemberitahuan pembaruan |
| Data lokal hilang | Bookmark dan catatan pengguna hilang | Ekspor/impor aman, pesan error, dan pengingat backup |

## 8. Definisi selesai untuk MVP

TAMSURA dapat disebut MVP bila seluruh pernyataan berikut benar:

- Pengguna dapat membuka 114 surah dan membaca 6.236 ayat beserta terjemahan TAMSURA.
- Teks dan terjemahan berasal dari sumber yang jelas dan telah melalui proses verifikasi.
- Pengguna dapat memutar murottal per surah.
- Pengguna dapat mendengarkan TTS terjemahan dengan kontrol pelan/normal.
- Murottal dan TTS tidak pernah berbunyi bersamaan.
- Pengguna dapat memperbesar huruf Arab dan terjemahan secara terpisah dengan tombol besar.
- Bookmark dan posisi terakhir baca tetap tersimpan setelah aplikasi ditutup.
- Bagian aplikasi yang dijanjikan offline benar-benar bekerja tanpa jaringan.
- Pengguna lansia dalam pengujian dapat menyelesaikan tugas inti tanpa bantuan berarti.
- Test, validasi korpus, type-check, lint, dan build lolos melalui quality gate lokal.

## 9. Keputusan yang perlu dicatat

Gunakan tabel ini atau pindahkan ke `docs/DECISIONS.md` setelah keputusan diambil.

| Keputusan | Pilihan | Penanggung jawab | Tenggat | Status |
|---|---|---|---|---|
| Nama produk akhir |  |  |  | Belum diputuskan |
| Sumber teks Arab |  |  |  | Belum diputuskan |
| Sumber terjemahan TAMSURA |  |  |  | Belum diputuskan |
| Peninjau ahli |  |  |  | Belum diputuskan |
| Sumber dan lisensi murottal |  |  |  | Belum diputuskan |
| Strategi audio offline |  |  |  | Belum diputuskan |
| Lisensi kode dan aset |  |  |  | Belum diputuskan |
| Nasib APK lama di repository |  |  |  | Belum diputuskan |
