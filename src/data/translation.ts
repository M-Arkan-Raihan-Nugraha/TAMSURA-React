import { CORPUS_STATS, CORPUS_VERSION } from "@/data/corpus-index";

/**
 * Status terjemahan TAMSURA yang ditampilkan aplikasi.
 * Statistik diturunkan dari hasil impor korpus, bukan ditulis manual.
 */
export const TRANSLATION_EDITION = {
  name: "Terjemahan TAMSURA",
  edition: "Korpus beta — belum terverifikasi",
  version: CORPUS_VERSION,
  provenance:
    "Database APK lama (docs/main.apk → assets/Hery.sqlite) milik Arkan/keluarga/yayasan, dibersihkan secara deterministik sesuai persetujuan Kan",
  updated: "11 Desember 2026",
  tagline:
    "Beta ini menampilkan surah yang terjemahannya lengkap dari database legacy TAMSURA. Surah yang belum lengkap tidak ditampilkan dan kekosongannya tidak diisi terjemahan umum atau buatan AI.",
  notes:
    "Catatan kaki legacy dipertahankan dalam struktur grupnya: satu ayat dapat menunjuk beberapa catatan bernomor. Entri yang kosong di sumber ditandai belum tersedia, bukan dikarang.",
  characteristics: [
    `${CORPUS_STATS.betaSurahs} surah (${CORPUS_STATS.betaVerses} ayat) tampil di beta karena terjemahannya terisi penuh setelah pembersihan deterministik.`,
    "Al-A'raf terisi penuh tetapi ditahan dari beta karena satu grup catatan kaki (ayat 135) hilang dari database legacy.",
    `${CORPUS_STATS.incompleteSurahs} surah belum lengkap; antrean pelengkapannya ${CORPUS_STATS.emptyTranslationRefs} referensi ayat.`,
    "Teks Arab yang tampil adalah teks legacy APK dan belum dicocokkan dengan mushaf standar Indonesia.",
    "Seluruh korpus berstatus belum terverifikasi sampai peninjauan Kan/keluarga selesai.",
  ],
  sourceRows: [
    { label: "Sumber terjemahan", value: "Database APK lama TAMSURA (assets/Hery.sqlite)" },
    { label: "Sumber teks Arab", value: "Teks Arab legacy dari database yang sama" },
    { label: "Versi korpus", value: CORPUS_VERSION },
    { label: "Status verifikasi", value: "Belum terverifikasi — peninjauan Kan/keluarga" },
    { label: "Lisensi isi", value: "CC BY 4.0 dengan atribusi kepada Arkan" },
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
