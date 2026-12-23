# Kebijakan Privasi TAMSURA

Terakhir diperbarui: 23 Desember 2026 (versi beta, 114 surah). Halaman yang
sama tampil di aplikasi pada rute `#/privasi` (`src/pages/PrivacyPage.tsx`).
Dokumen ini harus selalu sesuai perilaku aplikasi nyata; periksa kode sebelum
mengubah klaimnya.

## Ringkasnya

TAMSURA tidak memiliki akun, tidak memakai analitik atau pelacakan, dan tidak
mengirim data bacaan pengguna ke server TAMSURA (karena memang tidak ada
server TAMSURA). Hampir semua data tinggal di perangkat pengguna.

Satu-satunya layanan pihak ketiga yang dihubungi aplikasi adalah CDN audio
AlQuran Cloud / Islamic Network, dan itu hanya saat pengguna memutar atau
mengunduh murottal.

## Data yang disimpan di perangkat

- **localStorage** (`tamsura-quran-state-v1`, dengan migrasi dari kunci lama
  `tamsr-quran-state-v1` dan `bayan-quran-state-v1`): posisi terakhir baca,
  ayat tersimpan, catatan pribadi, kemajuan dan hari bacaan, sasaran harian,
  posisi terakhir murottal per surah, serta pengaturan tampilan dan huruf.
- **Cache Storage**: berkas aplikasi dan huruf (precache service worker),
  data surah/pencarian/catatan kaki yang pernah dibuka (cache berversi
  `tamsura-data-<CORPUS_VERSION>`), dan murottal yang diunduh pengguna per
  surah (`tamsura-audio-v1`).

Data ini tidak dikirim ke mana pun oleh aplikasi. Menghapus data situs di
browser menghapusnya.

## Yang membutuhkan internet dan terlihat pihak lain

- Kunjungan pertama, membuka surah/pencarian pertama kali, dan memeriksa
  versi baru mengunduh berkas dari hosting statis aplikasi. Penyedia
  hosting dapat melihat alamat IP dan berkas yang diminta dalam catatan
  servernya, seperti kunjungan web biasa.
- Streaming atau mengunduh murottal menghubungi
  `cdn.islamic.network` (AlQuran Cloud / Islamic Network). Penyedia itu
  dapat melihat alamat IP dan surah yang diminta sesuai kebijakan mereka.
  Murottal yang sudah diunduh diputar dari perangkat.
- Fitur **Cetak / Simpan PDF** memakai fungsi cetak bawaan browser di
  perangkat pengguna dan tidak mengunggah data ke server mana pun.

## Anak dan data sensitif

Aplikasi tidak meminta nama, alamat, lokasi, kontak, atau data kesehatan,
dan tidak dirancang mengumpulkan data anak.

## Perubahan kebijakan

Bila perilaku aplikasi berubah (akun, analitik, server, layanan pihak
ketiga baru), halaman privasi di aplikasi dan dokumen ini harus
diperbarui sebelum perubahan itu dirilis.
