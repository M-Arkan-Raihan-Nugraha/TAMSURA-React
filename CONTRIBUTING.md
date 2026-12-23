# Panduan Kontribusi TAMSURA

Terima kasih sudah membantu TAMSURA (Terjemahan Alquran Menurut Sunnah Rasul).
Project ini mengutamakan ketepatan teks, kesederhanaan antarmuka untuk
pembaca dari berbagai usia, serta kejujuran status korpus.

## Prinsip penting

- Nama produk dan terjemahannya adalah **TAMSURA saja**.
- Korpus saat ini (`tamsura-kemenag-2026-12-14.1`) berisi **114 surah (6.236
  ayat)**:
  - **Teks Arab**: seluruh 6.236 ayat dari Mushaf Standar Indonesia (Kemenag RI).
  - **Terjemahan utama & catatan kaki**: 4.405 ayat dan 3.515 catatan kaki
    dari database APK legacy (`docs/main.apk` → `assets/Hery.sqlite`).
  - **Pelengkap kekosongan**: 1.831 ayat yang kosong di APK dilengkapi dari
    terjemahan Kemenag RI dengan label sumber per ayat (`kemenag-ri`).
- Perubahan/pelengkapan selanjutnya tidak boleh diisi karangan atau hasil AI.
  Bila terjemahan asli TAMSURA tersedia untuk menggantikan ayat pelengkap
  Kemenag RI, masukkan lewat pipeline impor (`scripts/import-corpus.ts`) dan
  naikkan `CORPUS_VERSION`.
- Keputusan akhir peninjauan teks Arab, terjemahan, dan footnote berada pada
  Arkan/keluarga.
- Jangan menghapus `docs/main.apk`, `docs/ROADMAP.md`, atau
  `docs/DECISIONS.md`.

## Menyiapkan project

Gunakan Node.js `>=22.12.0` (sesuai `engines` pada `package.json`; `.nvmrc`
memakai Node 24).

```bash
npm ci
npm run dev
```

## Quality gate

Sebelum mengajukan perubahan, jalankan:

```bash
npm run quality
```

Perintah itu menjalankan lint, pemeriksaan format, typecheck, unit test,
validasi data korpus, build, dan pemeriksaan ukuran bundle.

Untuk memformat kode:

```bash
npm run format
```

Jangan menonaktifkan aturan lint/test hanya agar perubahan lolos. Bila aturan
memang perlu diubah, jelaskan alasannya di pull request.

Data di `public/data/corpus/` dan `src/data/corpus-index.ts` dibangkitkan oleh
`npm run import:corpus` dari `docs/main.apk` dan
`scripts/corpus/kemenag-cache.json`; jangan edit manual. Setiap perubahan
isi korpus wajib menaikkan `CORPUS_VERSION` agar cache data service worker
pengguna ikut diperbarui.

## Melaporkan kesalahan teks atau terjemahan

Sertakan informasi berikut saat membuka issue:

1. **Referensi persis**: nomor surah dan ayat, misalnya `2:255`.
2. **Jenis masalah**: teks Arab, terjemahan, catatan kaki, metadata, atau
   tampilan.
3. **Teks yang tampil saat ini**: salin bagian yang bermasalah.
4. **Usulan koreksi**: bila ada.
5. **Sumber pembanding**: mushaf, naskah TAMSURA, database legacy, atau rujukan
   lain yang dapat diperiksa.
6. **Alasan**: jelaskan perbedaan makna, ejaan, harakat, tanda waqaf, atau
   penomoran ayat.

Jangan mengubah teks Arab atau terjemahan hanya berdasarkan keluaran AI.

## Perubahan kode

- Buat perubahan sekecil mungkin untuk tujuan yang jelas.
- Tambahkan atau perbarui unit test untuk logika yang berubah.
- Perhatikan target sentuh, ukuran huruf, kontras, dan kesederhanaan tampilan.
- Jangan menambahkan akun, pelacakan, atau pengiriman data pribadi tanpa
  keputusan produk dan pembaruan kebijakan privasi.
- Jangan membundel audio atau aset pihak ketiga tanpa lisensi tertulis yang
  jelas.

## Lisensi kontribusi

Kontribusi kode diajukan di bawah lisensi MIT project. Kontribusi isi asli
TAMSURA yang diterima diajukan di bawah CC BY 4.0 dengan atribusi kepada
Arkan, kecuali dinyatakan lain secara tertulis sebelum kontribusi diterima.
Lihat [`LICENSE`](LICENSE) dan [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md).
