import { CORPUS_STATS, CORPUS_VERSION } from "@/data/corpus-index";

/**
 * Status terjemahan TAMSURA yang ditampilkan aplikasi.
 * Statistik diturunkan dari hasil impor korpus, bukan ditulis manual.
 */
export const TRANSLATION_EDITION = {
  name: "Terjemahan TAMSURA",
  edition: "Korpus lengkap 114 surah — TAMSURA + Kemenag RI",
  version: CORPUS_VERSION,
  provenance:
    "Terjemahan & catatan kaki utama dari database APK TAMSURA (docs/main.apk → assets/Hery.sqlite); teks Arab dan pelengkap kekosongan berasal dari Kemenag RI (eQuran.id v2)",
  updated: "14 Desember 2026",
  tagline:
    "Seluruh 114 surah (6.236 ayat) tersedia lengkap. Terjemahan dan catatan kaki menggunakan naskah TAMSURA dari APK, sementara teks Arab serta ayat/catatan kaki yang kosong di APK dilengkapi dari Kemenag RI dengan keterangan jelas pada tiap ayat.",
  notes:
    "Catatan kaki TAMSURA dipertahankan dalam struktur grupnya: satu ayat dapat menunjuk beberapa catatan bernomor. Catatan kaki yang kosong atau hilang di APK (termasuk 7:135, 3:66, dan 3:142) ditandai belum tersedia di sumber APK TAMSURA.",
  characteristics: [
    `${CORPUS_STATS.betaSurahs} surah (${CORPUS_STATS.betaVerses} ayat) tersedia lengkap 100%.`,
    `${CORPUS_STATS.tamsuraVerses} ayat memakai terjemahan asli TAMSURA dari APK legacy beserta ${CORPUS_STATS.betaFootnoteEntries} catatan kaki.`,
    `${CORPUS_STATS.kemenagFallbackVerses} ayat yang kosong di APK dilengkapi dengan terjemahan Kemenag RI dan diberi label sumber per ayat.`,
    "Seluruh 6.236 ayat memakai teks Arab Mushaf Standar Indonesia (Kemenag RI).",
    "Peninjauan akhir terjemahan tetap menjadi tanggung jawab Kan/keluarga.",
  ],
  sourceRows: [
    {
      label: "Sumber terjemahan utama",
      value: "Database APK TAMSURA (assets/Hery.sqlite) — 4.405 ayat + catatan kaki",
    },
    {
      label: "Pelengkap kekosongan",
      value: "Kemenag RI (eQuran.id v2) — 1.831 ayat dengan keterangan sumber per ayat",
    },
    { label: "Sumber teks Arab", value: "Mushaf Standar Indonesia — Kemenag RI (eQuran.id v2)" },
    { label: "Versi korpus", value: CORPUS_VERSION },
    {
      label: "Status verifikasi",
      value: "Teks Arab valid Kemenag; terjemahan TAMSURA menunggu tinjauan akhir",
    },
    { label: "Lisensi isi", value: "CC BY 4.0 dengan atribusi kepada Arkan (terjemahan TAMSURA)" },
    {
      label: "Audio murottal",
      value:
        "Mishary Rashid Alafasy melalui AlQuran Cloud / Islamic Network; hak cipta rekaman pada qari, bukan CC BY 4.0",
    },
  ],
  stats: {
    surahTersedia: CORPUS_STATS.betaSurahs,
    ayatTersedia: CORPUS_STATS.betaVerses,
    catatanKaki: CORPUS_STATS.betaFootnoteEntries,
  },
} as const;
