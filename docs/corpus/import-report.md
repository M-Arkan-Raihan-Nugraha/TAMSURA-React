# Laporan Impor Korpus Lengkap TAMSURA + Kemenag RI

Versi korpus: `tamsura-kemenag-2026-12-14.1` · Status: **belum terverifikasi**

Sumber:
- Terjemahan & catatan kaki utama: `docs/main.apk` → `assets/Hery.sqlite` (3735552 byte, SHA-256 `3627ee07925606e5d50b9ec4dd96b1adfdde5bf60c6361a4fab0aa8fc70f2637`).
- Teks Arab & pelengkap terjemahan kosong: Kemenag RI (equran.id/api/v2/surat (Kemenag RI)).

## Hasil

- Metadata: 114 surah, 6236 ayat.
- Cakupan tersedia: **114 surah, 6236 ayat** (100% lengkap).
- Terjemahan TAMSURA (APK legacy): **4405 ayat**.
- Terjemahan Kemenag RI (pengganti kekosongan APK): **1831 ayat**.
- Catatan kaki APK legacy: 3515 entri dalam 2349 grup, termasuk 3 entri kosong/hilang yang ditandai belum tersedia.

## Pembersihan yang diterapkan (disetujui Kan, 11 Desember 2026)

- Buang 6 baris duplikat identik: 1:5, 4:56, 4:105, 7:33, 80:24, 91:5.
- Pindahkan baris Thahaa berlabel 29:22 menjadi 20:22.
- Normalisasi 8 `FOOTNOTE_FK` string kosong menjadi tidak ada catatan kaki.

## Isu terbuka

- 1831 referensi terjemahan yang kosong di APK legacy dilengkapi dengan terjemahan Kemenag RI dan diberi keterangan sumber per ayat.
- Catatan kaki hilang pada 7:135 (ID 463) serta 2 entri kosong (3:66, 3:142) dipertahankan dengan keterangan belum tersedia di sumber APK TAMSURA.
- Empat grup catatan kaki memiliki nomor duplikat di sumber legacy (grup 636 nomor 94, grup 815 nomor 26, grup 1071 nomor 36, grup 1681 nomor 14a); urutan legacy dipertahankan.
- Teks Arab seluruh 6.236 ayat menggunakan Mushaf Standar Indonesia (Kemenag RI).

## Berkas keluaran

- `public/data/corpus/manifest.json` (34230 byte)
- `public/data/corpus/surah-XXX.json` per surah beta, total 5624521 byte
- `public/data/corpus/search-index.json` (3216066 byte)
- `public/data/corpus/footnotes.json` (634669 byte)
- `docs/corpus/audit-per-surah.csv`, `docs/corpus/ayat-terjemahan-kosong.csv`, `docs/corpus/import-report.json`
