# Panduan Kontribusi TAMSURA

Terima kasih sudah membantu TAMSURA (Terjemahan Alquran Menurut Sunnah Rasul).
Project ini mengutamakan ketepatan teks, keterbacaan untuk pengguna 40+ dan
lansia, serta kejujuran status korpus.

## Prinsip penting

- Nama produk dan terjemahannya adalah **TAMSURA saja**.
- Database APK legacy di `docs/main.apk` adalah sumber utama terjemahan TAMSURA.
- Korpus beta saat ini berisi 78 surah lengkap dari database legacy dan
  berstatus **belum terverifikasi**, bukan TAMSURA final. Al-A'raf ditahan
  karena catatan kaki 7:135 hilang; 35 surah belum lengkap.
- Kekosongan terjemahan tidak boleh diisi teks umum, karangan, atau hasil AI
  lalu disebut TAMSURA.
- Beta hanya memakai surah yang terjemahannya lengkap; status verifikasi
  dinyatakan terbuka sampai peninjauan Kan/keluarga selesai.
- Keputusan akhir peninjauan teks Arab, terjemahan, dan footnote berada pada
  Kan/keluarga.
- Jangan menghapus `docs/main.apk`, `docs/ROADMAP.md`, atau
  `docs/DECISIONS.md`.

## Menyiapkan project

Gunakan Node.js sesuai `.nvmrc` (Node 24; rentang yang didukung ada di
`engines` pada `package.json`).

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
`npm run import:corpus` dari `docs/main.apk`; jangan edit manual. Perubahan
teks harus masuk lewat sumber legacy/pelengkapan yang disetujui Kan/keluarga,
lalu impor ulang dan sertakan laporan perbedaan di `docs/corpus/`.

## Melaporkan kesalahan teks atau terjemahan

Laporan yang baik membantu peninjau memeriksa sumber tanpa menebak-nebak.
Sertakan:

1. **Referensi persis**: nomor surah dan ayat, misalnya `2:255`.
2. **Jenis masalah**: teks Arab, terjemahan, catatan kaki, metadata, atau
   tampilan.
3. **Teks yang tampil saat ini**: salin bagian yang bermasalah.
4. **Usulan koreksi**: bila ada.
5. **Sumber pembanding**: mushaf, naskah TAMSURA, database legacy, atau rujukan
   lain yang dapat diperiksa. Cantumkan edisi/halaman bila relevan.
6. **Alasan**: jelaskan perbedaan makna, ejaan, harakat, tanda waqaf, atau
   penomoran ayat.
7. **Tangkapan layar**: opsional, terutama untuk masalah tampilan.

Jangan mengubah teks Arab atau terjemahan hanya berdasarkan hasil pencarian
internet atau keluaran AI. Koreksi isi harus dapat ditelusuri ke sumber dan
disetujui peninjau.

## Perubahan kode

- Buat perubahan sekecil mungkin untuk tujuan yang jelas.
- Tambahkan atau perbarui unit test untuk logika yang berubah.
- Perhatikan target sentuh, ukuran huruf, kontras, dan label tombol untuk
  pengguna 40+ dan lansia.
- Jangan menambahkan akun, pelacakan, atau pengiriman data pribadi tanpa
  keputusan produk dan pembaruan kebijakan privasi.
- Jangan membundel audio atau aset pihak ketiga tanpa lisensi tertulis yang
  jelas.

## Lisensi kontribusi

Kontribusi kode diajukan di bawah lisensi MIT project. Kontribusi isi TAMSURA
yang diterima diajukan di bawah CC BY 4.0 dengan atribusi kepada Arkan,
kecuali dinyatakan lain secara tertulis sebelum kontribusi diterima. Lihat
[`LICENSE`](LICENSE) dan [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md).
