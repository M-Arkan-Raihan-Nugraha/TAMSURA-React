# Lisensi Isi dan Atribusi TAMSURA

Dokumen ini membedakan lisensi **kode**, **isi asli TAMSURA**, dan **sumber
pihak ketiga**. Lisensi kode berada di [`LICENSE`](LICENSE) (MIT, atas nama
Arkan).

## Isi asli TAMSURA

Terjemahan khas TAMSURA (4.405 ayat) dan catatan kaki TAMSURA (3.515 entri
dalam 2.349 grup) yang berasal dari database APK lama (`docs/main.apk` →
`assets/Hery.sqlite`, penyusun aplikasi Android: Hery) dan dimiliki
Arkan/keluarga/yayasan dilisensikan dengan
[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.id).

Artinya, isi asli tersebut boleh disalin, disebarkan, diubah, dan dipakai
ulang, termasuk untuk tujuan komersial, selama atribusi yang layak diberikan
dan perubahan yang dilakukan ditandai.

Contoh atribusi:

> Terjemahan Alquran Menurut Sunnah Rasul (TAMSURA) oleh Arkan, dilisensikan
> dengan CC BY 4.0. Sumber: https://github.com/M-Arkan-Raihan-Nugraha/TAMSURA-React

Atribusi tidak boleh memberi kesan bahwa Arkan mendukung penggunaan atau
perubahan yang dilakukan pihak lain.

## Teks Arab dan terjemahan pelengkap (Kemenag RI)

Sejak versi korpus `tamsura-kemenag-2026-12-14.1`:

- **Teks Arab** untuk seluruh 6.236 ayat mengacu pada **Mushaf Standar
  Indonesia (Kemenag RI)**.
- **Terjemahan pelengkap** untuk 1.831 ayat yang kosong di database APK lama
  diambil dari **terjemahan resmi Kemenag RI** (melalui API publik
  `eQuran.id` v2) dan diberi label sumber `kemenag-ri` pada data serta
  keterangan `(pengganti kekosongan)` / `(Kemenag RI)` di antarmuka dan hasil
  cetak.

Teks Arab dan terjemahan Kemenag RI tersebut **bukan bagian dari lisensi CC BY
4.0 milik TAMSURA**. Hak dan ketentuan penggunaan teks tersebut tetap
mengikuti ketentuan Kementerian Agama RI dan penyedia API terkait. Penggunaan
ulang dataset di `public/data/corpus/` wajib mempertahankan pemisahan label
`translationSource` (`legacy-apk` vs `kemenag-ri`) dan tidak mengklaim
terjemahan Kemenag RI sebagai terjemahan TAMSURA.

## APK lama

APK lama tetap berada di `docs/main.apk` sebagai arsip legacy dan sumber
database. Isi TAMSURA di dalamnya mengikuti ketentuan CC BY 4.0 di atas sejauh
isi tersebut dimiliki Arkan/keluarga/yayasan. Komponen pihak ketiga yang
mungkin terbundel di dalam APK tetap mengikuti lisensi pemiliknya masing-masing.

## Status korpus

Data di `public/data/corpus/` mencakup 114 surah (6.236 ayat) berstatus
**beta**: peninjauan akhir terjemahan dan catatan kaki (termasuk 3 entri
catatan kaki kosong/hilang pada `7:135`, `3:66`, dan `3:142` serta 4 grup
bernomor duplikat) masih menjadi tanggung jawab Arkan/keluarga.

## Aset dan layanan pihak ketiga

Lisensi MIT dan CC BY 4.0 di atas tidak mengubah hak atas aset pihak ketiga.
Antara lain:

- font Amiri, Scheherazade New, Lora, dan Plus Jakarta Sans di-host lokal
  dari paket Fontsource dan berlisensi SIL Open Font License 1.1; teks
  lisensi lengkap ada di berkas `LICENSE` tiap paket `@fontsource/*`;
- ikon dan aset visual mengikuti lisensi/provenance masing-masing;
- audio murottal Mishary Rashid Alafasy dari AlQuran Cloud / Islamic Network
  tetap menjadi hak qari dan mengikuti syarat penyedia; audio di-streaming
  atau diunduh/cache di perangkat pengguna per surah, tidak di-mirror ke
  repository ini, dan tidak dilisensikan CC BY 4.0;
- dependensi perangkat lunak mengikuti lisensi yang tercantum pada paketnya.

Bila provenance atau lisensi suatu aset belum jelas, aset itu tidak boleh
dianggap terbuka hanya karena repository ini publik.
