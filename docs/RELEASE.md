# Checklist Rilis dan Rollback TAMSURA

Deployment TAMSURA adalah situs statis: hasil `npm run build` berupa folder
`dist/` (HTML kecil + aset JS/CSS/font ber-hash + data korpus JSON +
service worker). Tidak ada server aplikasi dan tidak ada CI; quality gate
dijalankan lokal.

## Pilihan hosting statis (belum dipilih — keputusan Kan)

| Pilihan | Kelebihan | Konsekuensi |
|---|---|---|
| GitHub Pages | Gratis, dekat dengan repository yang sudah publik, HTTPS otomatis | Domain bawaan `*.github.io`; batas ukuran/bandwidth wajar; repository publik |
| Cloudflare Pages | Gratis untuk skala beta, CDN cepat, deploy dari folder/zip atau Git | Perlu akun Cloudflare; perhatikan cache header service worker |
| Netlify / Vercel | Deploy mudah, preview per perubahan, rollback bawaan | Perlu akun; kuota gratis; jangan aktifkan analitik bawaan tanpa memperbarui kebijakan privasi |
| Hosting statis milik sendiri / VPS | Kendali penuh, domain sendiri | Biaya dan perawatan server, HTTPS, dan keamanan menjadi tanggung jawab sendiri |

Apa pun pilihannya: HTTPS wajib (service worker dan instalasi PWA
membutuhkannya), dan domain sebaiknya tetap agar cache serta data lokal
pengguna tidak berpindah origin.

## Deploy ke Vercel (siap pakai lewat `vercel.json`)

Konfigurasi Vercel sudah tersedia di [`vercel.json`](../vercel.json):
- Build command: `npm run build` (`typecheck` + `vite build` + `check:bundle`)
- Output directory: `dist`
- Node.js: mengikuti `.nvmrc` (Node 24)
- Cache header PWA: `sw.js` dan `index.html` disetel `no-cache`, `manifest.webmanifest` memakai `application/manifest+json`, dan aset ber-hash `/assets/*` di-cache `immutable`.

Cara deploy:
1. **Via Git (disarankan):** Hubungkan repository ke dashboard Vercel → pilih framework **Vite** (otomatis terbaca dari `vercel.json`) → klik **Deploy**.
2. **Via CLI:** Jalankan `npx vercel` (untuk preview) atau `npx vercel --prod` (untuk produksi) dari root project.

## Sebelum rilis

- [ ] Gerbang yang relevan di `docs/BETA-AUDIT.md` ditinjau; klaim rilis
      (beta terbatas vs publik) sesuai keadaan korpus dan verifikasi.
- [ ] Versi aplikasi di `package.json` dan versi korpus dicatat; perubahan
      isi korpus menaikkan versi korpus.
- [ ] `npm ci` lalu `npm run quality` lulus penuh di mesin rilis.
- [ ] `npm run build` menghasilkan `dist/`; catat ukuran shell dan precache
      dari pemeriksaan bundle.
- [ ] Simpan salinan `dist/` versi sebelumnya (zip berlabel versi + tanggal)
      sebelum menimpa hosting — ini bahan rollback.
- [ ] Periksa tidak ada berkas rahasia/.env di `dist/` dan tidak ada audio
      murottal yang ikut ter-hosting (audio tetap streaming/cache dari CDN).

## Unggah

- [ ] Unggah **seluruh** isi `dist/` ke hosting, termasuk `data/corpus/`,
      `sw.js`, dan `manifest.webmanifest`. Aplikasi bekerja dari sub-path.
- [ ] Pastikan `sw.js` dan `index.html` tidak di-cache lama oleh hosting/CDN
      (header `Cache-Control: no-cache` untuk keduanya bila hosting
      mengizinkan); aset ber-hash di `assets/` boleh cache jangka panjang.
- [ ] Jangan mengubah nama berkas hasil build secara manual.

## Pemeriksaan pasca-rilis

- [ ] Buka situs dari jendela privat: beranda tampil, tidak ada error console.
- [ ] Buka satu surah beta, cari `2:255`, putar murottal sebentar,
      dengarkan terjemahan satu ayat.
- [ ] Pasang aplikasi (Tambahkan ke layar utama) bila perangkat mendukung.
- [ ] Mode pesawat: aplikasi terbuka, surah yang pernah dibuka tampil,
      surah yang belum pernah dibuka memberi pesan jujur.
- [ ] Pengguna lama melihat banner "Versi baru tersedia" dan dapat menunda
      atau memperbarui tanpa kehilangan data lokal dan posisi baca.
- [ ] Halaman `#/privasi` dan tombol Laporkan per ayat dapat dibuka.
- [ ] Catat versi yang dirilis, tanggal, dan siapa yang mengunggah.

## Rollback

Bila versi baru bermasalah (bug kritis reader/audio/penyimpanan/offline):

1. Unggah kembali salinan `dist/` versi sebelumnya yang disimpan sebelum
   rilis, menimpa seluruh isi hosting. Jangan hanya mengganti sebagian
   berkas, karena aset ber-hash dan daftar precache service worker harus
   konsisten.
2. Service worker versi lama akan terdeteksi sebagai pembaruan; pengguna
   menerima banner versi baru dan memperbarui seperti biasa. Data lokal
   (ayat tersimpan, catatan, posisi baca) dan cache data/audio tidak
   dihapus oleh pergantian shell.
3. Bila service worker versi bermasalah menghalangi pembaruan, naikkan
   versi aplikasi, build ulang dari kode versi sebelumnya, dan unggah
   hasil itu sebagai rilis perbaikan.
4. Umumkan penarikan versi kepada penguji beta, catat penyebabnya, dan
   jangan rilis ulang sebelum bug kritis diperbaiki dan quality gate
   serta pemeriksaan pasca-rilis lulus lagi.

## Catatan skala

- Data korpus beta ±6,3 MB JSON dimuat per surah, bukan sekaligus.
- Streaming murottal memakai bandwidth CDN AlQuran Cloud, bukan hosting
  TAMSURA. Kontak tertulis ke AlQuran Cloud diperlukan sebelum skala publik
  besar (draf: `docs/ALQURAN-CLOUD-CONTACT.md`).
- Tanpa analitik, jumlah pengguna tidak terukur dari aplikasi; gunakan
  catatan hosting seperlunya dan nyatakan di kebijakan privasi bila
  berubah.
