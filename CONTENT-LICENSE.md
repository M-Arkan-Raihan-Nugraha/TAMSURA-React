# Lisensi Isi dan Atribusi TAMSURA

Dokumen ini membedakan lisensi **kode** dari lisensi **isi**. Lisensi kode
berada di [`LICENSE`](LICENSE) (MIT, atas nama Arkan).

## Isi TAMSURA

Terjemahan TAMSURA, catatan kaki TAMSURA, dan database TAMSURA yang dimiliki
Arkan/keluarga/yayasan dilisensikan dengan
[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.id).

Artinya, isi tersebut boleh disalin, disebarkan, diubah, dan dipakai ulang,
termasuk untuk tujuan komersial, selama atribusi yang layak diberikan dan
perubahan yang dilakukan ditandai.

Contoh atribusi:

> Terjemahan Alquran Menurut Sunnah Rasul (TAMSURA) oleh Arkan, dilisensikan
> dengan CC BY 4.0. Sumber: https://github.com/M-Arkan-Raihan-Nugraha/TAMSURA-React

Atribusi tidak boleh memberi kesan bahwa Arkan mendukung penggunaan atau
perubahan yang dilakukan pihak lain.

## APK lama

APK lama tetap berada di `docs/main.apk` sebagai arsip legacy dan sumber
database. Isi TAMSURA di dalamnya mengikuti ketentuan CC BY 4.0 di atas sejauh
isi tersebut dimiliki Arkan/keluarga/yayasan. Komponen pihak ketiga yang
mungkin terbundel di dalam APK tetap mengikuti lisensi pemiliknya masing-masing.

## Korpus beta

Data di `public/data/corpus/` adalah hasil impor deterministik dari database
APK legacy (`docs/main.apk` → `assets/Hery.sqlite`): 78 surah yang
terjemahannya lengkap, berstatus **belum terverifikasi**. Jangan mengutipnya
sebagai terjemahan TAMSURA final sebelum peninjauan Kan/keluarga selesai.

Surah yang terjemahannya belum lengkap tidak ditampilkan di beta dan
kekosongannya tidak diisi terjemahan umum atau buatan AI. Teks Arab yang
tampil adalah teks legacy dan belum dicocokkan dengan mushaf standar
Indonesia.

## Aset dan layanan pihak ketiga

Lisensi MIT dan CC BY 4.0 di atas tidak mengubah hak atas aset pihak ketiga.
Antara lain:

- font Amiri, Scheherazade New, Lora, dan Plus Jakarta Sans di-host lokal
  dari paket Fontsource dan berlisensi SIL Open Font License 1.1; teks
  lisensi lengkap ada di berkas `LICENSE` tiap paket `@fontsource/*`;
- ikon, gambar, dan aset visual mengikuti lisensi/provenance masing-masing;
- audio murottal Mishary Rashid Alafasy dari AlQuran Cloud / Islamic Network
  tetap menjadi hak qari dan mengikuti syarat penyedia; audio di-streaming
  atau diunduh/cache di perangkat pengguna per surah, tidak di-mirror ke
  repository ini, dan tidak dilisensikan CC BY 4.0;
- dependensi perangkat lunak mengikuti lisensi yang tercantum pada paketnya.

Bila provenance atau lisensi suatu aset belum jelas, aset itu tidak boleh
dianggap terbuka hanya karena repository ini publik.
