# Panduan Pengujian Pengguna TAMSURA

Siap pakai untuk uji beta. Tujuan: membuktikan tugas inti dapat diselesaikan
pengguna sebenarnya tanpa bantuan berarti, dan menemukan titik kebingungan
sebelum rilis.

## Peserta

- Minimal 5–10 penguji dengan latar usia dan pengalaman berbeda, termasuk
  pembaca yang memakai kacamata baca atau ukuran huruf ponsel diperbesar.
- Catat untuk tiap peserta: kelompok usia, perangkat, dan pengalaman
  aplikasi Al-Qur'an. Gunakan kode peserta (P1, P2, ...).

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
- [ ] Cetak / Simpan PDF (1 surah pendek, 1 surah panjang, dan DB APK)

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
| 2 | "Buka Pengaturan, perbesar huruf Arab dan huruf terjemahan, lalu kembali membaca." | Kedua ukuran berubah dan terlihat saat kembali membaca |
| 3 | "Putar murottal surah ini, lalu jeda, lalu lanjutkan, lalu berhenti." | Murottal berbunyi dan kontrol bekerja |
| 4 | "Simpan ayat 10 agar mudah ditemukan lagi." | Ayat tersimpan dan dapat dibuka dari Ayat tersimpan |
| 5 | "Cari ayat Al-Baqarah 255." | Ayat 2:255 terbuka tanpa outline mengganggu |
| 6 | "Lompat ke ayat 100 di surah ini." (surah panjang) | Ayat tujuan tampil |
| 7 | "Unduh murottal surah pendek ini agar bisa didengar tanpa internet, lalu hapus unduhannya." | Status tersimpan tampil, lalu terhapus |
| 8 | "Tutup aplikasi, buka lagi, dan lanjutkan bacaan terakhir." | Posisi terakhir baca pulih |
| 9 | "Cetak atau simpan surah ini sebagai PDF." | Dialog cetak terbuka, halaman tetap bisa di-scroll, dan pratinjau A4 hitam-putih tampil rapi |
| 10 | "Matikan internet (mode pesawat), buka surah yang tadi sudah dibuka." | Surah tampil dari cache; surah yang belum pernah dibuka memberi pesan jujur |
| 11 | "Ganti tema menjadi Sepia di Pengaturan, lalu kembali ke Terang." | Tema berubah, posisi baca tidak hilang |

## Lembar catat per peserta

Salin tabel ini untuk tiap peserta.

Peserta: P__ · Usia: __ · Perangkat: __ · Jaringan: __ · Tanggal: __

| Tugas | Berhasil tanpa bantuan? (ya/tidak) | Ketukan | Waktu (detik) | Kesalahan / kebingungan (kutip kata peserta) |
|---|---|---:|---:|---|
| 1 Buka Al-Kahf |  |  |  |  |
| 2 Perbesar huruf di Pengaturan |  |  |  |  |
| 3 Murottal putar/jeda/lanjut/berhenti |  |  |  |  |
| 4 Simpan ayat |  |  |  |  |
| 5 Cari 2:255 |  |  |  |  |
| 6 Lompat ayat |  |  |  |  |
| 7 Unduh lalu hapus murottal |  |  |  |  |
| 8 Tutup dan lanjutkan bacaan |  |  |  |  |
| 9 Cetak / Simpan PDF |  |  |  |  |
| 10 Mode pesawat |  |  |  |  |
| 11 Ganti tema |  |  |  |  |

Catatan bebas:

- Bagian paling membingungkan:
- Bagian paling membantu:
- Huruf dan tombol cukup besar? (ya/tidak, alasan)
- Hasil cetak / PDF terbaca rapi dan tidak terpotong? (ya/tidak)

## Kriteria lulus beta pengguna

- Minimal 80% peserta menyelesaikan tugas 1–6 dan 8 tanpa bantuan.
- Tidak ada peserta yang gagal total membuka surah atau melanjutkan bacaan.
- Tidak ada bug kritis: aplikasi macet, scroll terkunci, data tersimpan
  hilang, atau klaim tanpa internet yang tidak terbukti.
- Semua titik kebingungan yang muncul pada ≥2 peserta dicatat sebagai
  perbaikan wajib sebelum rilis publik.

## Setelah sesi

1. Ringkas hasil per tugas (keberhasilan, ketukan/waktu median, kebingungan).
2. Kelompokkan temuan: kritis (menghalangi tugas inti), penting
   (memperlambat/membingungkan), kecil (kosmetik).
3. Perbaiki yang kritis, uji ulang tugas terkait pada minimal 2 peserta.
4. Simpan ringkasan (tanpa data pribadi) bersama dokumen rilis.
