# Audit Kesiapan Beta dan Rilis TAMSURA (Fase 7)

Tanggal audit: 11 Desember 2026. Commit terakhir yang sudah di-push:
`ee2dbe8` (Fase 6). Audit ini menilai gerbang di `docs/ROADMAP.md` Fase 7
dengan bukti keadaan saat ini. **Kesimpulan: gerbang beta dan gerbang
rilis publik belum terpenuhi.** Yang dapat disiapkan teknis sudah
disiapkan; sisanya menunggu Kan/keluarga dan penguji nyata.

## Gerbang beta

| Gerbang | Status | Bukti / alasan | Penanggung jawab |
|---|---|---|---|
| Korpus lengkap dan terverifikasi | **Belum** | Beta 78 surah/3.963 ayat belum terverifikasi; 1.831 referensi terjemahan kosong (35 surah); Al-A'raf ditahan karena grup catatan kaki 7:135 (ID 463) hilang; teks Arab legacy belum dicocokkan mushaf standar Indonesia | Kan/keluarga |
| Audio MVP bekerja dan tidak tumpang tindih | **Teknis siap, belum terbukti di perangkat** | Satu pengelola audio, 75+ unit test Fase 4, uji HEAD CDN; pengujian browser/perangkat nyata (termasuk unduhan tanpa internet dan TTS Android/iOS) belum dilakukan | Penguji perangkat |
| Aksesibilitas dasar lolos pemeriksaan manual | **Belum** | Target sentuh 48/56 px, kontras AA teruji programatis, focus trap teruji unit; pemeriksaan manual perangkat, zoom 200%, pembaca layar, dan pengguna lansia belum dilakukan | Penguji 40+/lansia |
| Tidak ada bug kritis reader, audio, penyimpanan, offline | **Belum dapat diklaim** | Quality gate lokal dan simulasi service worker lulus; belum ada pengujian perangkat nyata dan mode pesawat | Penguji perangkat |
| Cara mudah melaporkan kesalahan teks/terjemahan | **Terpenuhi (Fase 7)** | Tombol **Laporkan** per ayat menyusun laporan terstruktur (surah:ayat, versi korpus, jenis kesalahan); pengguna memeriksa isi lalu menyalin atau membuka GitHub Issues terisi awal. Tidak ada pengiriman diam-diam; konsekuensi publik GitHub dijelaskan di dialog | — |

## Gerbang rilis publik

| Gerbang | Status | Bukti / alasan | Penanggung jawab |
|---|---|---|---|
| Lisensi dan atribusi lengkap | **Sebagian** | Kode MIT, isi CC BY 4.0 atribusi Arkan, font OFL 1.1, atribusi qari/AlQuran Cloud tampil; kontak tertulis AlQuran Cloud sebelum skala publik besar belum dilakukan | Kan |
| Peninjau ahli menyetujui versi korpus | **Belum** | Korpus berstatus belum terverifikasi; peninjauan Kan/keluarga belum selesai | Kan/keluarga |
| Kebijakan privasi tersedia dan sesuai perilaku | **Terpenuhi (Fase 7)** | Halaman `#/privasi` di aplikasi + `docs/PRIVACY.md`, ditulis dari pemeriksaan kode: tanpa akun/analitik, data lokal, CDN audio pihak ketiga dinyatakan | — |
| Quality gate lokal, test, validasi, build rilis lolos | **Terpenuhi lokal** | `npm run quality` dijalankan tiap fase; hasil Fase 7 dicatat di laporan pengerjaan | — |
| Rencana rollback | **Terpenuhi sebagai dokumen (Fase 7)** | `docs/RELEASE.md`: checklist rilis deployment statis dan cara kembali ke versi sebelumnya. Belum pernah dipraktikkan di hosting nyata | Kan (hosting) |
| Nama dan klaim konsisten | **Sebagian** | UI/README/manifest memakai TAMSURA dan status beta jujur; materi promosi belum ada dan belum boleh mengklaim lengkap/final | Kan |

## Yang sudah disiapkan teknis di Fase 7

- Laporan kesalahan per ayat (salin / GitHub Issues terisi awal).
- Kebijakan privasi di aplikasi dan repo.
- Panduan pengujian pengguna 40+/lansia: `docs/USER-TESTING.md`.
- Checklist rilis dan rollback: `docs/RELEASE.md`.
- Draf kontak tertulis AlQuran Cloud (belum dikirim):
  `docs/ALQURAN-CLOUD-CONTACT.md`.

## Keputusan yang dibutuhkan Kan

1. **Hosting dan domain** untuk beta (pilihan di `docs/RELEASE.md`).
2. **Penguji beta**: rekrut 5–10 pengguna 40+, termasuk lansia dan
   penglihatan terbatas, beserta perangkatnya.
3. **Tanggal beta** dan batasnya (beta tertutup 78 surah belum
   terverifikasi, atau menunggu verifikasi).
4. **Kontak AlQuran Cloud**: setujui dan kirim draf, tentukan alamat
   pengirim dan skala penggunaan yang dinyatakan.
5. **Keputusan catatan kaki 7:135** agar Al-A'raf dapat masuk beta,
   plus peninjauan 2 entri kosong dan 4 grup bernomor duplikat.
6. **Tenggat pelengkapan korpus** 1.831 referensi dan verifikasi
   Kan/keluarga, termasuk pencocokan mushaf standar Indonesia.
