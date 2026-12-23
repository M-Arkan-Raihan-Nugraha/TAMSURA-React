# Keputusan Fase 0 TAMSURA

Dokumen ini mencatat keputusan produk, data, audio, dan lisensi yang harus jelas sebelum korpus lengkap dan audio MVP dibangun.

Status per 11 Desember 2026: **keputusan inti Fase 0 selesai**. Identitas, sumber korpus, batas beta, standar teks Arab, strategi dan sumber audio, qari pertama, kepemilikan, lisensi, atribusi, peninjau, serta penempatan APK lama sudah diputuskan Kan. Tenggat pelengkapan korpus dan kontak tertulis ke AlQuran Cloud sebelum skala publik besar masih menjadi tindak lanjut.

## Temuan pemeriksaan awal

Pemeriksaan dilakukan terhadap repository dan APK lama `docs/main.apk` pada 11 Desember 2026.

### Identitas

- PRD dan nama repository memakai **TAMSR — Terjemahan Alquran Menurut Sunnah Rasul** (nama pada saat pemeriksaan awal).
- Aplikasi React saat ini memakai nama **Bayan** di judul, manifest, logo, halaman, nama edisi, dan kunci penyimpanan.
- Package APK lama adalah `com.quran.holy.terjemahan`.
- Di dalam APK terdapat database `assets/Hery.sqlite`.

### Database APK lama

Database lama memiliki tiga tabel:

- `DAFTAR_SURAT`
- `TERJEMAHAN`
- `FOOTNOTE`

Hasil pemeriksaan agregat:

- Metadata mencakup 114 surah dan total 6.236 ayat.
- Tabel `TERJEMAHAN` memiliki 6.242 baris.
- Teks Arab terisi pada seluruh baris.
- Terjemahan terisi pada 4.409 baris dan kosong pada 1.833 baris.
- Terdapat 7 kelompok duplikasi surah/ayat.
- Terdapat 7 surah yang jumlah barisnya tidak cocok dengan metadata.
- Tabel `FOOTNOTE` memiliki 3.504 baris, tetapi hanya 2.349 ID unik.
- Ada 9 referensi footnote dari tabel terjemahan yang tidak ditemukan di tabel footnote.
- Kekosongan terjemahan terkonsentrasi pada sejumlah surah, antara lain An-Nisa, Al-Ma'idah, Al-Anfal, At-Taubah, Yunus, Hud, Yusuf, Ar-Ra'd, Ibrahim, Al-Hijr, Al-Hajj, An-Nur, Ar-Rum, Al-Ahzab, dan banyak surah pada rentang Muhammad sampai At-Tahrim.

Artinya, database APK lama adalah sumber legacy yang sangat penting, tetapi **belum dapat langsung dijadikan korpus final** tanpa pembersihan, pelengkapan, dan verifikasi.

### Perbedaan terjemahan React saat ini

Terjemahan 146 ayat pada aplikasi React saat ini bergaya komunikatif umum dan diberi nama Edisi Bayan. Gaya itu berbeda nyata dari terjemahan khas TAMSURA di database APK lama.

Karena itu perlu diputuskan apakah project ini:

1. remake setia aplikasi TAMSURA lama;
2. produk baru Bayan yang terinspirasi TAMSURA; atau
3. kombinasi dengan batas yang dijelaskan secara eksplisit.

Keputusan ini menentukan sumber teks, nama produk, proses verifikasi, dan janji kepada pengguna.

---

## Keputusan 1 — Nama dan identitas produk

### Pilihan

A. **TAMSURA sebagai nama produk dan terjemahan; Bayan dihapus dari antarmuka.**

- Paling jelas bila tujuan project adalah remake APK lama.
- Menghindari kesan ada dua edisi terjemahan.
- Membutuhkan penggantian branding React yang sekarang dominan Bayan.

B. **TAMSURA sebagai nama produk; Bayan sebagai nama edisi/tampilan.**

- Mempertahankan sebagian branding yang sudah dibuat.
- Tetap berisiko membingungkan karena Bayan saat ini juga dipakai sebagai nama terjemahan.
- Hanya masuk akal bila Bayan memang merek resmi yang ingin dipertahankan.

C. **Bayan sebagai nama produk baru; TAMSURA hanya disebut sebagai asal inspirasi.**

- Cocok bila terjemahan akan ditulis ulang sebagai edisi baru.
- Bukan lagi remake setia TAMSURA.
- Membutuhkan penerjemah, peninjau, dan pertanggungjawaban edisi baru.

### Rekomendasi awal

Pilihan **A**, kecuali pemilik project memang memiliki rencana merek Bayan yang disengaja. PRD, repository, APK, dan nilai khas project semuanya berpusat pada TAMSURA.

- Keputusan: **Pilihan A — TAMSURA sebagai nama produk dan terjemahan; Bayan dihapus dari antarmuka.**
- Diputuskan oleh: Kan
- Tanggal: 11 Desember 2026
- Alasan: Project diarahkan sebagai TAMSURA saja, bukan produk atau edisi Bayan.

Konsekuensi implementasi:

- Seluruh teks antarmuka, judul halaman, manifest PWA, logo, metadata, dan nama edisi diganti menjadi TAMSURA.
- Kunci penyimpanan `bayan-quran-state-v1` perlu dimigrasikan dengan aman agar data pengguna lama tidak hilang.
- Nama file backup dan teks salinan ayat diganti menjadi TAMSURA.
- Istilah “Edisi Bayan” tidak dipakai lagi.

---

## Keputusan 2 — Sumber korpus utama

### Pilihan

A. **Database APK lama sebagai sumber legacy utama, lalu dibersihkan dan dilengkapi dari sumber TAMSURA yang sah.**

- Mempertahankan karakter terjemahan TAMSURA.
- Membutuhkan pekerjaan pembersihan duplikasi, footnote, dan 1.833 terjemahan kosong.
- Kekosongan tidak boleh diisi dengan karangan atau terjemahan umum tanpa persetujuan editorial.

B. **Naskah/sumber TAMSURA resmi di luar APK sebagai sumber utama; database APK hanya pembanding.**

- Terbaik bila naskah resmi yang lebih lengkap tersedia.
- Membutuhkan akses, izin, dan proses digitalisasi/verifikasi.

C. **Terjemahan baru Edisi Bayan sebagai sumber utama.**

- Berarti membuat edisi baru, bukan memigrasi TAMSURA.
- Membutuhkan penerjemah dan peninjau ahli untuk seluruh korpus.

### Rekomendasi awal

Pilihan **B bila naskah resmi tersedia**, selain itu **A** dengan status korpus legacy yang belum lengkap. Pilihan C hanya bila keputusan identitas memang berubah menjadi produk Bayan.

- Keputusan: **Pilihan A — database APK lama menjadi sumber legacy utama.**
- Diputuskan oleh: Kan
- Tanggal: 11 Desember 2026
- Sumber persis: `docs/main.apk` → `assets/Hery.sqlite`
- Pemilik sumber: Kan/keluarga/yayasan, berdasarkan keterangan Kan pada 11 Desember 2026
- Izin penggunaan: penggunaan untuk project TAMSURA berada dalam lingkup pemilik; nama pemegang hak persis dan bentuk atribusi masih perlu dicatat sebelum rilis publik
- Penanggung jawab verifikasi: Kan/keluarga

Konsekuensi implementasi:

- Database APK diperlakukan sebagai sumber mentah legacy, bukan korpus final.
- Proses impor harus membersihkan duplikasi, memperbaiki relasi footnote, dan melaporkan seluruh kekosongan.
- Terjemahan yang kosong tidak boleh diisi dengan teks umum atau buatan AI lalu disebut TAMSURA.
- Hasil pemeriksaan awal menunjukkan 73 surah bersih dan terjemahannya penuh, 35 surah memiliki kekosongan, dan 10 surah seluruh terjemahannya kosong.

---

## Keputusan 3 — Cara melengkapi terjemahan yang kosong

Pertanyaan yang harus dijawab:

- Apakah ada naskah cetak/digital TAMSURA yang lengkap?
- Siapa yang berhak melengkapi atau menyunting bagian yang kosong?
- Apakah bagian kosong memang belum diterjemahkan pada edisi lama, atau hilang karena proses pembuatan APK?
- Apakah pengguna boleh melihat status “terjemahan belum tersedia” selama masa beta?
- Apakah terjemahan pembanding boleh ditampilkan sementara dengan label yang sangat jelas?

### Rekomendasi awal

Jangan mengisi kekosongan dengan teks buatan AI atau terjemahan umum lalu menyebutnya TAMSURA. Selama sumber resmi belum tersedia, tampilkan status belum tersedia secara jujur atau batasi rilis pada surah yang lengkap dan terverifikasi.

- Keputusan: **Beta hanya memakai surah yang terjemahannya lengkap.**
- Diputuskan oleh: Kan
- Tanggal: 11 Desember 2026
- Penanggung jawab pelengkapan: Kan/keluarga
- Tenggat: _belum dicatat_

Konsekuensi implementasi:

- Surah yang terjemahannya belum lengkap tidak dimasukkan ke beta sebagai surah TAMSURA yang siap dibaca.
- Kekosongan tidak diisi dengan terjemahan umum atau buatan AI.
- Pencarian sumber resmi untuk melengkapi 1.833 terjemahan kosong tetap berjalan.
- Rilis publik yang mengklaim TAMSURA lengkap menunggu seluruh korpus selesai dan terverifikasi.

---

## Keputusan 4 — Standar teks Arab

Pertanyaan yang harus dijawab:

- Apakah teks Arab dari database APK dipertahankan apa adanya?
- Apakah teks Arab diganti/dicocokkan dengan mushaf standar Indonesia?
- Standar rasm, harakat, tanda waqaf, dan penomoran ayat apa yang dipakai?
- Siapa yang memverifikasi perbedaan teks Arab?

### Rekomendasi awal

Gunakan mushaf standar yang jelas sebagai acuan verifikasi, simpan teks legacy sebagai pembanding, dan catat setiap perbedaan sebelum teks final diterbitkan.

- Keputusan: **Teks Arab dicocokkan dengan mushaf standar Indonesia.**
- Diputuskan oleh: Kan
- Tanggal: 11 Desember 2026
- Standar mushaf: mushaf standar Indonesia; edisi/sumber digital persisnya dicatat saat pipeline korpus dibuat
- Peninjau: Kan/keluarga

Konsekuensi implementasi:

- Teks Arab legacy dari database APK disimpan sebagai pembanding.
- Perbedaan rasm, harakat, tanda waqaf, dan penomoran ayat dilaporkan, bukan diubah diam-diam.
- Teks final harus dapat ditelusuri ke sumber mushaf dan versi korpus.

---

## Keputusan 5 — Sumber dan lisensi murottal

Pertanyaan yang harus dijawab:

- Qari siapa yang dipakai pada MVP?
- Audio berasal dari rekaman sendiri, penyedia berlisensi, atau sumber terbuka?
- Apakah audio boleh di-streaming, di-cache, diunduh, dan didistribusikan ulang?
- Format dan ukuran file per surah apa yang tersedia?
- Apakah audio per ayat tersedia atau hanya per surah?
- Siapa yang menanggung biaya bandwidth/penyimpanan?

### Rekomendasi awal

Mulai dengan satu qari dan audio per surah dari sumber yang izinnya tertulis jelas. Jangan mengambil audio dari situs pihak ketiga hanya karena file-nya dapat diakses publik.

- Keputusan: **Murottal per surah dapat di-streaming dan diunduh/cache per surah untuk offline.**
- Diputuskan oleh: Kan
- Tanggal: 11 Desember 2026
- Qari: **Mishary Rashid Alafasy** (`ar.alafasy`), murottal
- Penyedia/sumber: **AlQuran Cloud / Islamic Network untuk beta/MVP**
- Lisensi: mengikuti syarat AlQuran Cloud; hak cipta recitation tetap pada qari, penggunaan streaming/embed/download untuk personal dan edukasi, serta kontak tertulis diperlukan sebelum mirror penuh atau aplikasi berskala besar
- Strategi offline: unduh/cache pilihan pengguna per surah, dengan ukuran file dan status unduhan yang jelas

Konsekuensi implementasi:

- MVP memakai satu qari terlebih dahulu.
- Murottal dan TTS dikelola satu pengelola audio dan tidak boleh berbunyi bersamaan.
- Pengguna dapat menghapus audio yang sudah diunduh untuk menghemat penyimpanan.

### Hasil penelusuran sumber audio pada 11 Desember 2026

1. **AlQuran Cloud / Islamic Network**
   - API dan CDN audio gratis tanpa akun atau API key.
   - Syaratnya mengizinkan streaming, embed, dan download recitation untuk penggunaan personal dan edukasi; hak cipta tetap pada qari.
   - Pengembang diminta melakukan cache audio dan menghubungi penyedia untuk mirror penuh atau aplikasi besar.
   - Jika dipakai dalam produk komersial, qari dapat meminta audio dihapus.
   - Cocok untuk beta/MVP nonkomersial, tetapi perlu kontak tertulis sebelum mirror atau skala publik besar.
   - Sumber: https://alquran.cloud/terms-and-conditions dan https://alquran.cloud/cdn

2. **Quran Foundation / Quran.com**
   - Ketentuan pengembangnya paling rinci.
   - Streaming dan unduhan offline atas permintaan pengguna diizinkan dengan syarat file berada di penyimpanan privat aplikasi, qari dan Quran Foundation dicantumkan, file tidak di-rehost atau didistribusikan sebagai data, dan kewajiban Content Sync dipenuhi bila berlaku.
   - Aplikasi komersial diizinkan dalam batas ketentuan, tetapi konten tidak boleh dijual, disublisensikan, atau didistribusikan ulang sebagai dataset/paket.
   - Lebih kompleks karena membutuhkan akun pengembang, backend/kredensial untuk Content API, kebijakan privasi, dan kepatuhan sinkronisasi.
   - Sumber: https://api-docs.quran.com/legal/developer-terms/ dan https://api-docs.quran.com/docs/tutorials/faq/

3. **Wikimedia Commons — Aaqib Azeez**
   - Banyak rekaman dirilis sebagai CC0 sehingga paling bebas untuk disalin, diubah, dan didistribusikan.
   - Koleksi belum terbukti mencakup seluruh 114 surah dalam satu gaya yang konsisten dan masih aktif diperbaiki.
   - Kualitas, tajwid, dan kelengkapan harus ditinjau Kan/keluarga sebelum dijadikan qari utama.
   - Sumber: https://commons.wikimedia.org/wiki/Category:Recitations_of_the_Qur%27an_by_Aaqib_Azeez

4. **EveryAyah, MP3Quran, dan mirror sejenis**
   - Audio mudah diakses, tetapi lisensi rekaman yang jelas tidak ditemukan.
   - Tidak direkomendasikan sebagai sumber utama hanya karena file-nya tersedia publik.

Rekomendasi awal: **AlQuran Cloud / Islamic Network untuk beta/MVP**, dengan satu qari, atribusi jelas, cache/unduhan atas permintaan pengguna, dan kontak tertulis sebelum mirror atau rilis publik berskala besar. Quran Foundation menjadi alternatif bila TAMSURA membutuhkan jalur komersial dan sanggup memenuhi kewajiban teknisnya.

---

## Keputusan 6 — Lisensi dan distribusi aset

Aset yang perlu diputuskan:

- kode aplikasi React;
- teks Arab;
- terjemahan dan footnote TAMSURA;
- database `Hery.sqlite`;
- APK lama;
- font;
- ikon dan gambar arabesque;
- audio murottal.

Pertanyaan penting:

- Apakah repository tetap publik?
- Apakah APK lama boleh diunduh publik dari repository?
- Apakah database legacy boleh disalin dan dimodifikasi?
- Atribusi apa yang wajib ditampilkan?

### Rekomendasi awal

Pisahkan lisensi kode dari lisensi isi. Repository publik tidak otomatis berarti teks terjemahan, database, APK, dan audio boleh dipakai ulang oleh orang lain.

- Kepemilikan: **Terjemahan TAMSURA, database APK, dan APK lama adalah milik Kan/keluarga/yayasan**, berdasarkan keterangan Kan pada 11 Desember 2026.
- Nama pemegang hak untuk atribusi publik: **Arkan**
- Keputusan distribusi: **Semua terbuka untuk publik.**
- Diputuskan oleh: Kan
- Tanggal: 11 Desember 2026
- Lisensi kode: **MIT** — bebas dipakai, disalin, diubah, dan didistribusikan dengan mempertahankan pemberitahuan hak cipta dan lisensi.
- Lisensi isi: **Creative Commons Attribution 4.0 International (CC BY 4.0)** untuk terjemahan, footnote, dan database TAMSURA yang dimiliki Kan/keluarga/yayasan — bebas dipakai dan diubah, termasuk komersial, dengan atribusi yang layak.
- Nasib APK lama: **tetap berada di repository publik** pada `docs/main.apk`.
- Ukuran APK lama: 2.402.830 byte.
- SHA-256 APK lama: `69683a3fa2c39a334bdd6de5c866c15ba4d917ac2de8364c816810e29a5e34e2`

Catatan: aset pihak ketiga seperti font dan audio murottal tetap mengikuti lisensi pemiliknya masing-masing dan tidak otomatis menjadi terbuka hanya karena project TAMSURA dibuka untuk publik.

---

## Keputusan 7 — Batas rilis pertama

### Pilihan

A. **Beta terbatas pada surah yang lengkap dan terverifikasi.**

- Lebih cepat diuji.
- Harus jujur bahwa korpus belum lengkap.

B. **Menunggu 114 surah lengkap sebelum beta publik.**

- Janji produk lebih kuat.
- Bergantung pada pelengkapan dan verifikasi korpus.

C. **Rilis pembaca Arab lengkap dengan terjemahan sebagian berlabel jelas.**

- Pengguna tetap dapat membaca seluruh Al-Qur’an.
- Pengalaman terjemahan tidak merata dan harus dijelaskan dengan sangat jelas.

### Rekomendasi awal

Pilihan **A untuk beta tertutup**, lalu **B untuk rilis publik** yang mengklaim TAMSURA lengkap.

- Keputusan: **Pilihan A untuk beta — hanya surah yang lengkap dan terverifikasi.**
- Diputuskan oleh: Kan
- Tanggal: 11 Desember 2026
- Target beta: surah lengkap dari database legacy setelah dibersihkan dan diverifikasi
- Target rilis publik: menunggu korpus TAMSURA lengkap dan terverifikasi

---

## Urutan pengambilan keputusan

1. Nama dan identitas produk.
2. Sumber korpus utama.
3. Cara melengkapi terjemahan kosong.
4. Standar teks Arab dan peninjau.
5. Sumber serta lisensi murottal.
6. Lisensi kode, isi, dan APK lama.
7. Batas beta dan rilis publik.

Keputusan 1 dan 2 adalah gerbang utama. Tanpa keduanya, pekerjaan korpus dan branding berisiko harus diulang.

---

## Ringkasan keputusan final Fase 0

Diputuskan Kan pada 11 Desember 2026:

1. Nama produk dan terjemahan adalah **TAMSR saja**; Bayan dihapus dari antarmuka. (Nama ini kemudian diganti menjadi **TAMSURA** pada 14 Desember 2026; lihat bagian terakhir dokumen ini.)
2. Database APK lama (`assets/Hery.sqlite`) menjadi **sumber legacy utama**.
3. Beta hanya memakai **surah yang terjemahannya lengkap**; kekosongan tidak diisi terjemahan umum atau buatan AI.
4. Teks Arab dicocokkan dengan **mushaf standar Indonesia**; teks legacy menjadi pembanding dan perbedaan dicatat.
5. Murottal per surah dapat **di-streaming dan diunduh/cache per surah** untuk offline.
6. Sumber audio beta/MVP adalah **AlQuran Cloud / Islamic Network** dengan qari **Mishary Rashid Alafasy**.
7. Terjemahan, database, dan APK lama adalah milik Kan/keluarga/yayasan; atribusi publik atas nama **Arkan**.
8. Project terbuka untuk publik: **kode MIT** dan **isi TAMSURA CC BY 4.0**; aset pihak ketiga mengikuti lisensinya masing-masing.
9. Peninjauan, verifikasi, dan pelengkapan korpus menjadi tanggung jawab **Kan/keluarga**.
10. APK lama **tetap di repository publik** pada `docs/main.apk`.

Tindak lanjut yang belum diputuskan:

- tenggat pelengkapan 1.833 terjemahan kosong;
- kontak tertulis ke AlQuran Cloud sebelum mirror atau rilis publik berskala besar;
- target tanggal beta.

---

## Keputusan penggantian nama — TAMSR menjadi TAMSURA

Diputuskan Kan pada 14 Desember 2026: seluruh penggunaan nama produk dan
terjemahan **TAMSR** diganti menjadi **TAMSURA**. TAMSR adalah nama lama;
rujukan kepadanya yang masih ada di kode dan dokumen hanya untuk
kompatibilitas data pengguna (kunci penyimpanan, cadangan, dan cache lama),
URL repository GitHub yang belum diganti namanya, dan catatan sejarah
keputusan ini.

Frasa "Terjemahan Alquran Menurut Sunnah Rasul" dipertahankan sebagai nama
asal terjemahan dan keterangan asal-usul produk, bukan sebagai kepanjangan
huruf demi huruf dari TAMSURA. Tidak ada kepanjangan baru yang dikarang.

Kompatibilitas yang dijaga:

- Data bacaan lama pada kunci `tamsr-quran-state-v1` (dan yang lebih lama
  `bayan-quran-state-v1`) dimigrasikan ke `tamsura-quran-state-v1`; kunci
  lama hanya dihapus setelah penulisan baru berhasil.
- Cadangan lama `app: "tamsr"` dan `app: "bayan"` tetap diterima saat impor;
  cadangan baru memakai `app: "tamsura"`.
- Posisi murottal, kecepatan TTS, dan perkiraan ukuran audio lama dibaca
  dari kunci `tamsr-*` lalu disalin ke kunci `tamsura-*`.
- Cache data korpus dan audio lama (`tamsr-data-v1`, `tamsr-audio-v1`)
  disalin ke cache `tamsura-*` saat service worker baru aktif, agar surah
  dan murottal tersimpan pengguna tidak hilang.
- Versi korpus menjadi `tamsura-legacy-2026-12-14.1`. Isi ayat tidak
  berubah; checksum per ayat berubah karena versi korpus termasuk dalam
  payload yang di-hash.
- APK legacy `docs/main.apk` dan isi database tidak diubah.

Repository GitHub juga diganti namanya oleh Kan pada 14 Desember 2026 dari
`M-Arkan-Raihan-Nugraha/TAMSR-React` menjadi
`M-Arkan-Raihan-Nugraha/TAMSURA-React`; tautan laporan kesalahan dan
atribusi lisensi kini menunjuk ke alamat baru. Yang belum diganti hanya nama
folder lokal project.

---

## Addendum keputusan 14–23 Desember 2026

Keputusan lanjutan yang ditetapkan Arkan setelah rilis fondasi awal:

1. **Korpus lengkap 114 surah (`tamsura-kemenag-2026-12-14.1`)**
   - Teks Arab seluruh 6.236 ayat diambil dari Mushaf Standar Indonesia
     (Kemenag RI melalui `eQuran.id` v2) dan di-cache di
     `scripts/corpus/kemenag-cache.json`.
   - Terjemahan utama (4.405 ayat) dan catatan kaki (3.515 entri) tetap dari
     database APK legacy (`docs/main.apk` → `assets/Hery.sqlite`).
   - 1.831 ayat yang kosong di APK dilengkapi dari terjemahan Kemenag RI
     dengan label sumber per ayat (`translationSource: "kemenag-ri"`).
   - Al-A'raf (7) ikut tersedia; catatan kaki `7:135` (ID 463), `3:66`, dan
     `3:142` yang kosong/hilang diberi keterangan belum tersedia di sumber APK.
2. **Penyederhanaan aplikasi**
   - Menghapus fitur TTS terjemahan, halaman Terjemahan terpisah, tombol
     Laporkan per ayat, kontrol inline halaman baca, dan modal Preferensi baca
     (seluruh pengaturan tampilan dipusatkan di halaman Pengaturan).
   - Menghapus frasa "belum terverifikasi", "40+ dan lansia", dan em dash di
     tampilan antarmuka; catatan kaki ditampilkan langsung tanpa dropdown.
3. **Logo, PWA, Vercel, dan Cetak / Simpan PDF**
   - Ikon PWA dan `LogoMark` dibangkitkan dari `docs/brand/logo.png`.
   - Hosting diarahkan ke Vercel melalui `vercel.json`.
   - Menambahkan fitur Cetak / Simpan PDF A4 hitam-putih berbasis
     `window.print()` dengan pilihan cakupan: Surah ini, DB APK (dinamis dari
     manifest), Seluruh Al-Qur'an (114 surah), dan pilih beberapa surah.
4. **Versi cache data korpus**
   - Cache data service worker diubah menjadi `tamsura-data-<CORPUS_VERSION>`
     agar perubahan korpus otomatis membersihkan cache lama pada pengguna.
