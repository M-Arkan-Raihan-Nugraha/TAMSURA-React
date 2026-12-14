# Kebijakan Privasi TAMSURA

Terakhir diperbarui: 11 Desember 2026 (Fase 7, versi beta korpus belum
terverifikasi). Halaman yang sama tampil di aplikasi pada rute `#/privasi`
(`src/pages/PrivacyPage.tsx`). Dokumen ini harus selalu sesuai perilaku
aplikasi nyata; periksa kode sebelum mengubah klaimnya.

## Ringkasnya

TAMSURA tidak memiliki akun, tidak memakai analitik atau pelacakan, dan tidak
mengirim data bacaan pengguna ke server TAMSURA — karena memang tidak ada
server TAMSURA. Hampir semua data tinggal di perangkat pengguna.

Satu-satunya layanan pihak ketiga yang dihubungi aplikasi adalah CDN audio
AlQuran Cloud / Islamic Network, dan itu hanya saat pengguna memutar atau
mengunduh murottal.

## Data yang disimpan di perangkat

- **localStorage** (`tamsura-quran-state-v1`, dengan migrasi dari kunci lama
  `bayan-quran-state-v1`): posisi terakhir baca, ayat tersimpan, catatan
  pribadi, kemajuan dan hari bacaan, sasaran harian, pengaturan tampilan
  dan huruf. Posisi terakhir murottal per surah dan pilihan kecepatan
  dengarkan terjemahan juga disimpan lokal.
- **Cache Storage**: berkas aplikasi dan huruf (precache service worker),
  data surah/pencarian/catatan kaki yang pernah dibuka, dan murottal yang
  diunduh pengguna per surah.

Data ini tidak dikirim ke mana pun oleh aplikasi. Menghapus data situs di
browser menghapusnya; ekspor cadangan tersedia di Pengaturan.

## Yang membutuhkan internet dan terlihat pihak lain

- Kunjungan pertama, membuka surah/pencarian pertama kali, dan memeriksa
  versi baru mengunduh berkas dari hosting statis aplikasi. Penyedia
  hosting dapat melihat alamat IP dan berkas yang diminta dalam catatan
  servernya, seperti kunjungan web biasa.
- Streaming atau mengunduh murottal menghubungi
  `cdn.islamic.network` (AlQuran Cloud / Islamic Network). Penyedia itu
  dapat melihat alamat IP dan surah yang diminta sesuai kebijakan mereka.
  Murottal yang sudah diunduh diputar dari perangkat.
- Dengarkan terjemahan memakai Web Speech API suara bawaan perangkat.
  Aplikasi tidak mengirim teks terjemahan ke server mana pun. Sebagian
  perangkat dapat memakai suara layanan sistem operasinya; itu di luar
  kendali aplikasi.

## Laporan kesalahan teks

Tombol **Laporkan** pada ayat hanya menyusun teks laporan di perangkat
(referensi surah:ayat, versi korpus, jenis kesalahan, penjelasan dan
usulan pengguna). Tidak ada pengiriman otomatis. Pengguna memilih
menyalin laporan atau membuka GitHub Issues terisi awal lalu menekan
tombol kirim di sana. Laporan di GitHub terlihat publik; pengguna
diingatkan untuk tidak menulis data pribadi.

## Cadangan

Ekspor cadangan membuat berkas JSON di perangkat pengguna dan tidak
diunggah ke mana pun. Berkas itu berisi catatan pribadi dan riwayat
bacaan, jadi pengguna bertanggung jawab atas pembagiannya.

## Anak dan data sensitif

Aplikasi tidak meminta nama, alamat, lokasi, kontak, atau data kesehatan,
dan tidak dirancang mengumpulkan data anak.

## Perubahan kebijakan

Bila perilaku aplikasi berubah (akun, analitik, server, layanan pihak
ketiga baru), halaman privasi di aplikasi dan dokumen ini harus
diperbarui sebelum perubahan itu dirilis.
