# Product Requirements Document (PRD): TAMSURA
**Terjemahan Alquran Menurut Sunnah Rasul** — Remake Web Aplikasi (React)

## 1. Ringkasan Produk
TAMSURA (*Terjemahan Alquran Menurut Sunnah Rasul*) adalah aplikasi web berbasis React yang meneruskan aplikasi Al-Qur'an dan terjemahan khusus dari APK Android lama. Aplikasi ini dirancang agar ringan, mudah dibuka langsung di peramban tanpa instalasi APK, serta nyaman digunakan oleh pengguna usia **40 tahun ke atas hingga lansia**.

### Prinsip Desain
- **Sederhana & Terfokus:** Prioritas pada keterbacaan ayat, terjemahan TAMSURA, dan kontrol audio utama tanpa elemen dekoratif berlebihan.
- **Ramah Mata & Sentuhan:** Huruf besar, kontras tinggi, jarak baris lega, dan tombol berukuran besar dengan label yang jelas.
- **Bebas Bentrok Suara:** Pemutaran murottal surat dan pembacaan *Text-to-Speech* (TTS) terjemahan saling terkoordinasi agar tidak tumpang tindih.

---

## 2. Target Pengguna
1. **Dewasa Usia 40–59 Tahun:** Membaca ayat dan terjemahan TAMSURA untuk tadabbur harian, mencari surat dengan cepat, serta mendengarkan murottal atau TTS terjemahan saat santai atau beraktivitas.
2. **Lansia (Usia 60+ Tahun):** Mengandalkan ukuran teks besar, kontras yang tidak menyilaukan, tombol aksi yang jelas, dan fitur *lanjut baca* agar tidak perlu mencari ulang posisi terakhir.

---

## 3. Ruang Lingkup Fitur (MVP)

### 3.1 Navigasi & Membaca Surat
- **Daftar Surat:** Menampilkan nomor surat, nama Arab, nama Latin/Indonesia, arti nama, dan jumlah ayat, dilengkapi pencarian/filter sederhana.
- **Halaman Baca Surat:** Menampilkan ayat Arab berharakat (`dir="rtl"`, `lang="ar"`), nomor ayat yang jelas, teks terjemahan TAMSURA, serta catatan/rujukan tambahan yang bisa ditampilkan atau disembunyikan.
- **Lanjut Baca Otomatis:** Menyimpan surat dan nomor ayat terakhir di penyimpanan lokal (`localStorage` / IndexedDB) agar pengguna bisa melanjutkan bacaan dengan satu ketukan.
- **Penanda Halaman/Ayat (Bookmark):** Menyimpan ayat pilihan secara lokal untuk dibuka kembali.

### 3.2 Aksesibilitas Usia 40+ & Lansia
- **Kontrol Ukuran Huruf Terpisah:** Tombol `+` dan `-` berukuran besar untuk mengatur ukuran huruf Arab dan ukuran teks terjemahan secara mandiri.
- **Tema Warna Nyaman:** Pilihan **Terang**, **Krem/Sepia**, dan **Gelap** dengan kontras tinggi untuk mengurangi kelelahan mata.
- **Pengaturan Ringkas:** Opsi tampilan dan preferensi baca dikelompokkan secara rapi tanpa istilah teknis yang membingungkan.

### 3.3 Pemutaran Murottal Surat
- **Putar Murottal per Surat:** Tombol **Putar Murottal** yang jelas di halaman surat dan bar kontrol bawah.
- **Kontrol Dasar:** `Play`, `Pause`, dan `Stop`, disertai informasi surat yang sedang diputar.
- **Koordinasi Audio:** Menjalankan murottal surat otomatis menghentikan TTS terjemahan yang sedang aktif.

### 3.4 Text-to-Speech (TTS) Terjemahan TAMSURA
- **Mendengarkan Terjemahan:** Tombol **Dengarkan Terjemahan** pada ayat tertentu atau berurutan mulai dari ayat terpilih menggunakan Web Speech API (`id-ID`).
- **Kontrol Kecepatan & Status:** Tombol `Play`, `Pause/Resume`, `Stop`, serta pilihan kecepatan baca sederhana (**Pelan**, **Normal**).
- **Sorotan Ayat Aktif:** Menandai ayat yang terjemahannya sedang dibacakan agar mudah diikuti secara visual.
- **Penanganan Keterbatasan Perangkat:** Menampilkan informasi yang jelas dan ramah jika peramban atau perangkat tidak memiliki suara Bahasa Indonesia (`id-ID`) atau tidak mendukung TTS.

---

## 4. Kebutuhan Non-Fungsional & Teknis
- **Stack Utama:** React + TypeScript + Tailwind CSS.
- **Penyimpanan Lokal & Offline:** Data surat dan terjemahan TAMSURA serta preferensi pengguna disimpan/di-cache secara lokal (`localStorage` / IndexedDB dan dukungan PWA) agar tetap dapat diakses saat koneksi tidak stabil.
- **Ergonomi Sentuh:** Ukuran target sentuh tombol minimal `48px x 48px` (anjuran `56px` untuk tombol utama seperti *Putar*, *Jeda*, dan *Lanjut Baca*) dengan jarak antar tombol yang cukup.
- **Tipografi Arab:** Menggunakan font Arab yang mendukung harakat penuh dengan *line-height* lega sehingga tanda baca tidak bertabrakan.

---

## 5. Di Luar Cakupan Fase Awal (Out of Scope)
- Registrasi akun, login cloud, dan sinkronisasi lintas perangkat.
- Fitur komunitas, komentar publik, atau catatan berlapis yang kompleks.
- Panel kontrol audio tingkat lanjut (equalizer, pengulangan ayat berpola rumit, atau daftar pilihan qari bertingkat di layar utama).

---

## 6. Kriteria Keberhasilan
- Pengguna usia 40+ dan lansia dapat membuka surat, menyesuaikan ukuran huruf, serta memutar murottal surat atau TTS terjemahan dalam maksimal 3 ketukan.
- Tidak terjadi pemutaran bersamaan antara murottal surat dan TTS terjemahan.
- Posisi baca terakhir dan preferensi tampilan tetap tersimpan setelah peramban ditutup dan dibuka kembali.