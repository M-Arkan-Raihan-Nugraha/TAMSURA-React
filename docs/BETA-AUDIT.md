# Audit Kesiapan Beta dan Rilis TAMSURA

Tanggal pembaruan audit: 23 Desember 2026 (setelah commit `619bff4` dan
perbaikan cache data service worker).

## Status saat ini

- Korpus `tamsura-kemenag-2026-12-14.1` mencakup **114 surah dan 6.236 ayat**
  (teks Arab dari Kemenag RI, 4.405 ayat terjemahan + 3.515 catatan kaki dari
  APK TAMSURA, dan 1.831 ayat pelengkap dari Kemenag RI dengan keterangan
  sumber per ayat).
- Fitur **TTS terjemahan**, **tombol Laporkan per ayat**, dan **halaman
  Terjemahan terpisah** sudah dihapus atas keputusan produk agar aplikasi
  lebih sederhana.
- Fitur **Cetak / Simpan PDF** (A4 hitam-putih, cakupan Surah ini / DB APK /
  114 surah / pilih beberapa surah) sudah tersedia.
- Service worker kini memberi versi pada cache data korpus
  (`tamsura-data-<CORPUS_VERSION>`) sehingga pembaruan korpus otomatis
  membuang cache lama.
- Hosting **Vercel** sudah terkonfigurasi lewat `vercel.json`.

## Gerbang kesiapan beta & rilis publik

| Gerbang | Status | Bukti / alasan | Penanggung jawab |
|---|---|---|---|
| Kelengkapan korpus 114 surah | **Terpenuhi (hybrid)** | 114 surah/6.236 ayat lengkap; 4.405 ayat TAMSURA + 1.831 ayat pelengkap Kemenag RI berlabel per ayat; teks Arab Kemenag RI | — |
| Peninjauan akhir isi korpus | **Belum** | 3 entri catatan kaki kosong/hilang (`7:135`, `3:66`, `3:142`) dan 4 grup bernomor duplikat perlu peninjauan akhir Arkan/keluarga | Arkan/keluarga |
| Audio murottal | **Teknis siap, perlu uji perangkat** | Satu pengelola audio murottal + unit test; pengujian perangkat nyata untuk unduhan surah besar belum dilakukan | Penguji perangkat |
| Fitur Cetak / Simpan PDF | **Teknis siap, perlu uji perangkat** | Portal A4 hitam-putih, progres & batal, peringatan >10 surah, dan pelepasan scroll lock; belum diuji menyeluruh di HP Android/iOS nyata | Penguji perangkat |
| Aksesibilitas & uji pengguna | **Belum** | Kontras AA dan focus trap teruji unit; pemeriksaan zoom 200%, pembaca layar, dan penguji nyata belum dilakukan | Penguji |
| Offline & pembaruan cache SW | **Terpenuhi lokal** | Shell dan data korpus sama-sama berversi; perlu uji mode pesawat nyata pasca-deploy | Penguji perangkat |
| Lisensi dan atribusi | **Sebagian** | Kode MIT, isi asli TAMSURA CC BY 4.0, pemisahan teks Kemenag RI sudah dicatat di `CONTENT-LICENSE.md`; kontak tertulis AlQuran Cloud sebelum skala publik besar belum dikirim | Arkan |
| Kebijakan privasi | **Terpenuhi** | Halaman `#/privasi` dan `docs/PRIVACY.md` sudah selaras dengan perilaku aplikasi (tanpa TTS/Laporkan/akun/analitik) | — |
| Quality gate lokal | **Terpenuhi lokal** | `npm run quality` (lint, format, typecheck, test, validate:data, build, check:bundle) dijalankan lokal | — |
| Rencana rollback | **Terpenuhi sebagai dokumen** | `docs/RELEASE.md` + deployment Vercel | Arkan |

## Tindak lanjut yang masih terbuka

1. Uji perangkat nyata (Android/iOS, mode pesawat, unduhan murottal, dan
   cetak/PDF multi-surah).
2. Tinjau ulang dan kirim draf kontak AlQuran Cloud
   (`docs/ALQURAN-CLOUD-CONTACT.md`) bila skala pengguna publik membesar.
3. Putuskan tindak lanjut 3 entri catatan kaki kosong/hilang (`7:135`, `3:66`,
   `3:142`) dan 4 grup bernomor duplikat.
4. Putuskan apakah arsip besar (`docs/main.apk`,
   `scripts/corpus/kemenag-cache.json`) tetap disimpan di repository publik.
