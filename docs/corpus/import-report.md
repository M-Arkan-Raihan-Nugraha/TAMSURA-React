# Laporan Impor Korpus Beta TAMSURA

Versi korpus: `tamsura-legacy-2026-12-14.1` · Status: **belum terverifikasi**

Sumber: `docs/main.apk` → `assets/Hery.sqlite` (3735552 byte,
SHA-256 `3627ee07925606e5d50b9ec4dd96b1adfdde5bf60c6361a4fab0aa8fc70f2637`). Database sumber tidak diubah.

## Hasil

- Metadata: 114 surah, 6236 ayat.
- Baris sumber: 6242; setelah pembersihan: 6236 referensi unik.
- Kandidat struktural (terjemahan terisi penuh): **79 surah, 4169 ayat**.
- Siap beta: **78 surah, 3963 ayat**.
- Ditahan: Al-A'raf (7) — grup catatan kaki 7:135 (ID 463) hilang; menunggu keputusan Kan/keluarga.
- Belum lengkap: 35 surah; antrean pelengkapan **1831 referensi** (lihat `ayat-terjemahan-kosong.csv`).
- Catatan kaki beta: 3310 entri dalam 2199 grup, termasuk 2 entri kosong yang ditandai belum tersedia.

## Pembersihan yang diterapkan (disetujui Kan, 11 Desember 2026)

- Buang 6 baris duplikat identik: 1:5, 4:56, 4:105, 7:33, 80:24, 91:5.
- Pindahkan baris Thahaa berlabel 29:22 menjadi 20:22.
- Normalisasi 8 `FOOTNOTE_FK` string kosong menjadi tidak ada catatan kaki.

## Isu terbuka

- Pelengkapan 1.831 referensi terjemahan kosong oleh Kan/keluarga; tidak diisi terjemahan umum/AI.
- Catatan kaki hilang 7:135 -> ID 463; Al-A'raf ditahan dari beta.
- Dua entri catatan kaki kosong di korpus beta (grup 220 nomor 110 pada 3:66; grup 260 nomor 176 pada 3:142) dipertahankan dan ditandai belum tersedia.
- Empat grup catatan kaki memiliki nomor duplikat di sumber legacy (grup 636 nomor 94, grup 815 nomor 26, grup 1071 nomor 36, grup 1681 nomor 14a); urutan legacy dipertahankan dan perlu peninjauan keluarga.
- Teks Arab legacy belum dicocokkan dengan mushaf standar Indonesia; edisi/sumber digital persis belum dicatat.
- Seluruh korpus beta berstatus belum terverifikasi sampai peninjauan Kan/keluarga selesai.

## Berkas keluaran

- `public/data/corpus/manifest.json` (31427 byte)
- `public/data/corpus/surah-XXX.json` per surah beta, total 3689504 byte
- `public/data/corpus/search-index.json` (1988856 byte)
- `public/data/corpus/footnotes.json` (600940 byte)
- `docs/corpus/audit-per-surah.csv`, `docs/corpus/ayat-terjemahan-kosong.csv`, `docs/corpus/import-report.json`
