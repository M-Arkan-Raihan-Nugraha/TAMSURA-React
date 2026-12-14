# Panduan Pengujian Pengguna TAMSURA (40+ dan Lansia)

Siap pakai untuk beta. Tujuan: membuktikan tugas inti dapat diselesaikan
pengguna sebenarnya tanpa bantuan berarti, dan menemukan titik
kebingungan sebelum rilis.

## Peserta

- Minimal 5–10 penguji usia 40+, termasuk lansia (60+) dan pengguna
  dengan penglihatan terbatas (memakai kacamata baca, huruf ponsel
  diperbesar).
- Campuran pengalaman: yang terbiasa aplikasi Al-Qur'an dan yang jarang
  memakai ponsel untuk membaca.
- Catat untuk tiap peserta: kelompok usia, penglihatan/kacamata, perangkat,
  dan pengalaman aplikasi Al-Qur'an. Jangan catat data pribadi yang tidak
  perlu; gunakan kode peserta (P1, P2, ...).

## Perangkat dan jaringan

Uji sekurang-kurangnya pada:

- [ ] Ponsel Android kelas bawah (RAM kecil, layar kecil)
- [ ] iPhone (Safari)
- [ ] Tablet
- [ ] Desktop (Chrome/Edge)
- [ ] Jaringan lambat (batasi kecepatan atau sinyal lemah)
- [ ] Mode pesawat setelah surah dan murottal pernah dibuka/diunduh
- [ ] Pembaruan versi: banner "Versi baru tersedia" muncul dan tombol
      perbarui bekerja tanpa memotong bacaan/audio
- [ ] Zoom browser 200% dan ukuran huruf sistem besar
- [ ] Pembaca layar (TalkBack/VoiceOver) untuk tugas inti, bila ada peserta
      atau penguji yang dapat melakukannya

## Aturan sesi

1. Jelaskan ini pengujian aplikasi, bukan pengujian peserta. Tidak ada
   jawaban salah.
2. Beri tugas satu per satu dengan kata-kata tugas di bawah. Jangan
   menunjukkan tombolnya.
3. Bantu hanya bila peserta benar-benar buntu lebih dari ±1 menit; catat
   bantuan itu sebagai kegagalan tugas tanpa bantuan.
4. Catat keberhasilan, jumlah ketukan, waktu, kesalahan, dan kutipan
   kebingungan peserta apa adanya.
5. Akhiri dengan pertanyaan terbuka: bagian paling membingungkan, bagian
   paling membantu, dan apakah huruf/tombol cukup besar.

## Tugas nyata

| # | Tugas (bacakan apa adanya) | Berhasil bila |
|---|---|---|
| 1 | "Buka surah Al-Kahf." | Halaman Al-Kahf terbuka |
| 2 | "Perbesar huruf Arabnya, lalu perbesar huruf terjemahannya." | Kedua ukuran berubah dan peserta menyadarinya |
| 3 | "Putar murottal surah ini, lalu jeda, lalu lanjutkan, lalu berhenti." | Murottal berbunyi dan kontrol bekerja |
| 4 | "Dengarkan terjemahan mulai ayat 1 dengan kecepatan Pelan." | TTS berbunyi pelan dan ayat aktif tersorot |
| 5 | "Simpan ayat 10 agar mudah ditemukan lagi." | Ayat tersimpan dan dapat dibuka dari Ayat tersimpan |
| 6 | "Cari ayat Al-Baqarah 255." | Ayat 2:255 terbuka |
| 7 | "Lompat ke ayat 100 di surah ini." (surah panjang) | Ayat tujuan tampil |
| 8 | "Unduh murottal surah pendek ini agar bisa didengar tanpa internet, lalu hapus unduhannya." | Status tersimpan tampil, lalu terhapus |
| 9 | "Tutup aplikasi, buka lagi, dan lanjutkan bacaan terakhir." | Posisi terakhir baca pulih |
| 10 | "Ada terjemahan yang menurutmu keliru di ayat ini. Laporkan." | Dialog laporan terbuka, isi diperiksa, peserta paham laporan belum terkirim sebelum ia memilih |
| 11 | "Matikan internet (mode pesawat), buka surah yang tadi sudah dibuka." | Surah tampil dari cache; surah yang belum pernah dibuka memberi pesan jujur |
| 12 | "Ganti tema menjadi Sepia, lalu kembali ke Terang." | Tema berubah, posisi baca tidak hilang |

## Lembar catat per peserta

Salin tabel ini untuk tiap peserta.

Peserta: P__ · Usia: __ · Perangkat: __ · Jaringan: __ · Tanggal: __

| Tugas | Berhasil tanpa bantuan? (ya/tidak) | Ketukan | Waktu (detik) | Kesalahan / kebingungan (kutip kata peserta) |
|---|---|---:|---:|---|
| 1 Buka Al-Kahf |  |  |  |  |
| 2 Perbesar huruf |  |  |  |  |
| 3 Murottal putar/jeda/lanjut/berhenti |  |  |  |  |
| 4 Dengarkan terjemahan Pelan |  |  |  |  |
| 5 Simpan ayat |  |  |  |  |
| 6 Cari 2:255 |  |  |  |  |
| 7 Lompat ayat |  |  |  |  |
| 8 Unduh lalu hapus murottal |  |  |  |  |
| 9 Tutup dan lanjutkan bacaan |  |  |  |  |
| 10 Laporkan kesalahan |  |  |  |  |
| 11 Mode pesawat |  |  |  |  |
| 12 Ganti tema |  |  |  |  |

Catatan bebas:

- Bagian paling membingungkan:
- Bagian paling membantu:
- Huruf dan tombol cukup besar? (ya/tidak, alasan)
- Suara dengarkan terjemahan tersedia dan jelas? (ya/tidak)

## Kriteria lulus beta pengguna

- Minimal 80% peserta menyelesaikan tugas 1–6 dan 9 tanpa bantuan.
- Tidak ada peserta yang gagal total membuka surah atau melanjutkan bacaan.
- Tidak ada bug kritis: aplikasi macet, audio tumpang tindih, data
  tersimpan hilang, atau klaim tanpa internet yang tidak terbukti.
- Semua titik kebingungan yang muncul pada ≥2 peserta dicatat sebagai
  perbaikan wajib sebelum rilis publik, atau diterima sadar oleh Kan
  dengan alasan tertulis.

## Setelah sesi

1. Ringkas hasil per tugas (keberhasilan, ketukan/waktu median, kebingungan).
2. Kelompokkan temuan: kritis (menghalangi tugas inti), penting
   (memperlambat/membingungkan), kecil (kosmetik).
3. Perbaiki yang kritis, uji ulang tugas terkait pada minimal 2 peserta.
4. Simpan ringkasan (tanpa data pribadi) bersama dokumen rilis.
