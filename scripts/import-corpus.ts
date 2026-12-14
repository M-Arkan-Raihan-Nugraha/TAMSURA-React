/**
 * Impor korpus beta TAMSURA dari database legacy di dalam APK lama.
 *
 * Sumber : docs/main.apk -> assets/Hery.sqlite (tidak pernah diubah)
 * Keluaran:
 *   public/data/corpus/manifest.json       metadata 114 surah + status + statistik
 *   public/data/corpus/surah-XXX.json      ayat per surah beta (dimuat saat dibutuhkan)
 *   public/data/corpus/search-index.json   indeks pencarian korpus beta (dimuat saat pencarian)
 *   public/data/corpus/footnotes.json      indeks catatan kaki korpus beta (dimuat saat dibutuhkan)
 *   src/data/corpus-index.ts               ringkasan turunan untuk UI (dibangkitkan, jangan edit manual)
 *   docs/corpus/import-report.json|.md     laporan audit impor
 *   docs/corpus/audit-per-surah.csv        status 114 surah
 *   docs/corpus/ayat-terjemahan-kosong.csv antrean pelengkapan 1.831 referensi
 *
 * Jalankan: npm run import:corpus
 * Script gagal keras bila checksum sumber atau pola audit berubah.
 */
import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";
import { SURAHS } from "../src/data/surahs";
import {
  EXPECTED_AUDIT,
  cleanLegacyCorpus,
  contentChecksum,
  type LegacyFootnoteRow,
  type LegacySurahMeta,
  type LegacyVerseRow,
} from "./corpus/legacy";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APK_PATH = path.join(ROOT, "docs/main.apk");
const EXPECTED_APK_SHA256 = "69683a3fa2c39a334bdd6de5c866c15ba4d917ac2de8364c816810e29a5e34e2";
const EXPECTED_DB_SHA256 = "3627ee07925606e5d50b9ec4dd96b1adfdde5bf60c6361a4fab0aa8fc70f2637";
export const CORPUS_VERSION = "tamsura-legacy-2026-12-14.1";
const ARABIC_SOURCE = "legacy-apk";
const TRANSLATION_SOURCE = "legacy-apk";
const VERIFICATION_STATUS = "unverified";

const sha256 = (data: Buffer) => createHash("sha256").update(data).digest("hex");

/** Pembaca ZIP minimal (APK) tanpa dependensi: cari entri lewat central directory. */
function extractZipEntry(zip: Buffer, entryName: string): Buffer {
  let eocd = -1;
  for (let i = zip.length - 22; i >= 0; i -= 1) {
    if (zip.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("APK tidak valid: end of central directory tidak ditemukan.");
  const entries = zip.readUInt16LE(eocd + 10);
  let offset = zip.readUInt32LE(eocd + 16);
  for (let i = 0; i < entries; i += 1) {
    if (zip.readUInt32LE(offset) !== 0x02014b50) throw new Error("APK tidak valid: central directory rusak.");
    const method = zip.readUInt16LE(offset + 10);
    const compressedSize = zip.readUInt32LE(offset + 20);
    const nameLength = zip.readUInt16LE(offset + 28);
    const extraLength = zip.readUInt16LE(offset + 30);
    const commentLength = zip.readUInt16LE(offset + 32);
    const localOffset = zip.readUInt32LE(offset + 42);
    const name = zip.subarray(offset + 46, offset + 46 + nameLength).toString("utf8");
    if (name === entryName) {
      if (zip.readUInt32LE(localOffset) !== 0x04034b50)
        throw new Error("APK tidak valid: local header rusak.");
      const localNameLength = zip.readUInt16LE(localOffset + 26);
      const localExtraLength = zip.readUInt16LE(localOffset + 28);
      const dataStart = localOffset + 30 + localNameLength + localExtraLength;
      const compressed = zip.subarray(dataStart, dataStart + compressedSize);
      if (method === 0) return Buffer.from(compressed);
      if (method === 8) return inflateRawSync(compressed);
      throw new Error(`Metode kompresi ZIP tidak didukung: ${method}.`);
    }
    offset += 46 + nameLength + extraLength + commentLength;
  }
  throw new Error(`Entri ${entryName} tidak ditemukan di dalam APK.`);
}

async function writeJson(file: string, value: unknown, pretty = false): Promise<number> {
  const text = `${JSON.stringify(value, null, pretty ? 2 : undefined)}\n`;
  await writeFile(file, text, "utf8");
  return Buffer.byteLength(text);
}

const csvCell = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

async function main(): Promise<void> {
  const apk = await readFile(APK_PATH);
  const apkSha = sha256(apk);
  if (apkSha !== EXPECTED_APK_SHA256) {
    throw new Error(`Checksum APK berubah: ${apkSha}. Impor dihentikan; audit ulang diperlukan.`);
  }
  const dbBytes = extractZipEntry(apk, "assets/Hery.sqlite");
  const dbSha = sha256(dbBytes);
  if (dbSha !== EXPECTED_DB_SHA256) {
    throw new Error(`Checksum database legacy berubah: ${dbSha}. Impor dihentikan; audit ulang diperlukan.`);
  }

  // Salinan sementara di luar repository hanya untuk dibaca; dihapus setelah impor.
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "tamsura-legacy-"));
  const tempDbPath = path.join(tempDir, "Hery.sqlite");
  await writeFile(tempDbPath, dbBytes);
  const db = new DatabaseSync(tempDbPath, { readOnly: true });
  const metadata = (
    db
      .prepare(
        "SELECT NO_SURAT AS number, NAMA_SURAT AS name, BHS_ARAB AS arabicName, " +
          "JUMLAH_AYAT AS verseCount, TEMPAT_TURUNB AS revelation FROM DAFTAR_SURAT ORDER BY NO_SURAT"
      )
      .all() as unknown as LegacySurahMeta[]
  ).map((meta) => ({ ...meta, name: meta.name.trim() }));
  const rows = db
    .prepare(
      "SELECT rowid, NO_SURAT AS surah, NAMA_SURAT AS surahName, NO_AYAT AS verse, AYAT AS arabic, " +
        "TERJEMAHAN AS translation, FOOTNOTE_FK AS footnoteFk FROM TERJEMAHAN ORDER BY rowid"
    )
    .all() as unknown as LegacyVerseRow[];
  const footnotes = db
    .prepare("SELECT rowid, ID AS id, NUMBER AS number, FOOTNOTE AS body FROM FOOTNOTE ORDER BY rowid")
    .all() as unknown as LegacyFootnoteRow[];
  db.close();
  await rm(tempDir, { recursive: true, force: true });

  // Jumlah ayat metadata legacy harus sama dengan metadata aplikasi.
  for (const meta of metadata) {
    const appMeta = SURAHS[meta.number - 1];
    if (!appMeta || appMeta.verseCount !== meta.verseCount) {
      throw new Error(
        `Jumlah ayat surah ${meta.number} berbeda: legacy ${meta.verseCount}, aplikasi ${appMeta?.verseCount}.`
      );
    }
  }

  const result = cleanLegacyCorpus(metadata, rows, footnotes, EXPECTED_AUDIT);
  const betaSet = new Set(result.betaSurahs);

  const corpusDir = path.join(ROOT, "public/data/corpus");
  const docsDir = path.join(ROOT, "docs/corpus");
  await rm(corpusDir, { recursive: true, force: true });
  await mkdir(corpusDir, { recursive: true });
  await mkdir(docsDir, { recursive: true });

  const surahFiles: Array<{ surah: number; file: string; bytes: number; checksum: string }> = [];
  const footnoteIndex: Array<{
    surah: number;
    verse: number;
    groupId: number;
    marker: string;
    body: string;
  }> = [];
  const searchVerses: Array<[number, number, string, string]> = [];

  for (const surahNumber of result.betaSurahs) {
    const verses = result.verses
      .filter((verse) => verse.surah === surahNumber)
      .map((verse) => {
        const notes = verse.footnoteGroupId
          ? (result.footnoteGroups.get(verse.footnoteGroupId) ?? []).map((note) => ({
              groupId: note.groupId,
              marker: note.marker,
              body: note.body,
            }))
          : [];
        for (const note of notes) {
          footnoteIndex.push({ surah: verse.surah, verse: verse.verse, ...note });
        }
        searchVerses.push([verse.surah, verse.verse, verse.arabic, verse.translation]);
        const core = {
          surah: verse.surah,
          number: verse.verse,
          arabic: verse.arabic,
          translation: verse.translation,
          footnoteGroupId: verse.footnoteGroupId,
          notes,
          arabicSource: ARABIC_SOURCE,
          translationSource: TRANSLATION_SOURCE,
          corpusVersion: CORPUS_VERSION,
          verificationStatus: VERIFICATION_STATUS,
        };
        return { ...core, checksum: contentChecksum(core) };
      });
    const payload = {
      corpusVersion: CORPUS_VERSION,
      surah: surahNumber,
      status: "beta",
      verificationStatus: VERIFICATION_STATUS,
      arabicSource: ARABIC_SOURCE,
      translationSource: TRANSLATION_SOURCE,
      verses,
    };
    const file = `surah-${String(surahNumber).padStart(3, "0")}.json`;
    const bytes = await writeJson(path.join(corpusDir, file), payload);
    surahFiles.push({ surah: surahNumber, file, bytes, checksum: contentChecksum(payload) });
  }

  const searchBytes = await writeJson(path.join(corpusDir, "search-index.json"), {
    corpusVersion: CORPUS_VERSION,
    scope: "beta",
    surahs: result.betaSurahs,
    verses: searchVerses,
  });
  const footnotesBytes = await writeJson(path.join(corpusDir, "footnotes.json"), {
    corpusVersion: CORPUS_VERSION,
    scope: "beta",
    entries: footnoteIndex,
  });

  const manifest = {
    corpusVersion: CORPUS_VERSION,
    generatedFrom: {
      apk: "docs/main.apk",
      apkSha256: apkSha,
      database: "assets/Hery.sqlite",
      databaseSha256: dbSha,
      databaseBytes: dbBytes.length,
    },
    sources: {
      arabic: {
        code: ARABIC_SOURCE,
        description:
          "Teks Arab legacy dari database APK lama; belum dicocokkan dengan mushaf standar Indonesia.",
      },
      translation: {
        code: TRANSLATION_SOURCE,
        description: "Terjemahan TAMSURA dari database APK lama milik Arkan/keluarga/yayasan.",
      },
    },
    license: {
      content: "CC BY 4.0",
      attribution: "Arkan",
      note: "Terjemahan dan catatan kaki TAMSURA; atribusi kepada Arkan.",
    },
    verificationStatus: VERIFICATION_STATUS,
    verificationNote:
      "Korpus beta belum terverifikasi. Peninjauan teks Arab, terjemahan, dan catatan kaki menjadi tanggung jawab Kan/keluarga.",
    cleaning: {
      identicalDuplicatesRemoved: EXPECTED_AUDIT.identicalDuplicates,
      movedRow: EXPECTED_AUDIT.movedRow,
      emptyFootnoteFkNormalized: EXPECTED_AUDIT.emptyFootnoteFkRefs,
      missingFootnoteRefs: EXPECTED_AUDIT.missingFootnoteRefs,
      emptyFootnoteEntries: EXPECTED_AUDIT.emptyFootnoteEntries,
      duplicateFootnoteMarkers: EXPECTED_AUDIT.duplicateFootnoteMarkers,
    },
    stats: result.stats,
    betaSurahs: result.betaSurahs,
    heldSurahs: result.heldSurahs,
    incompleteSurahs: result.incompleteSurahs,
    surahs: result.surahAudits.map((audit) => ({
      number: audit.surah,
      legacyName: audit.name,
      verseCount: audit.verseCount,
      status: audit.status,
      emptyTranslations: audit.emptyTranslations,
      file: betaSet.has(audit.surah) ? `surah-${String(audit.surah).padStart(3, "0")}.json` : null,
      checksum: surahFiles.find((item) => item.surah === audit.surah)?.checksum ?? null,
    })),
  };
  const manifestBytes = await writeJson(path.join(corpusDir, "manifest.json"), manifest, true);

  // Ringkasan turunan untuk UI: dibangkitkan dari data nyata, bukan daftar manual.
  const statusBySurah = Object.fromEntries(result.surahAudits.map((audit) => [audit.surah, audit.status]));
  const indexTs = `/**
 * DIBANGKITKAN oleh scripts/import-corpus.ts dari database legacy APK.
 * Jangan edit manual; jalankan \`npm run import:corpus\` untuk memperbarui.
 */

export const CORPUS_VERSION = ${JSON.stringify(CORPUS_VERSION)};
export const CORPUS_VERIFICATION_STATUS = ${JSON.stringify(VERIFICATION_STATUS)} as const;

export type SurahCorpusStatus = "beta" | "held-footnote" | "incomplete";

export const CORPUS_STATS = ${JSON.stringify(result.stats, null, 2)} as const;

export const BETA_SURAH_NUMBERS: readonly number[] = ${JSON.stringify(result.betaSurahs)};

export const HELD_SURAH_NUMBERS: readonly number[] = ${JSON.stringify(result.heldSurahs)};

export const SURAH_CORPUS_STATUS: Readonly<Record<number, SurahCorpusStatus>> = ${JSON.stringify(statusBySurah, null, 2)};
`;
  await writeFile(path.join(ROOT, "src/data/corpus-index.ts"), indexTs, "utf8");

  const report = {
    corpusVersion: CORPUS_VERSION,
    source: manifest.generatedFrom,
    cleaning: manifest.cleaning,
    stats: result.stats,
    structuralCandidateSurahs: result.structuralCandidateSurahs,
    betaSurahs: result.betaSurahs,
    heldSurahs: result.heldSurahs.map((surah) => ({
      surah,
      reason:
        "Grup catatan kaki 7:135 (ID 463) hilang dari database legacy; surah ditahan dari beta sampai keputusan Kan/keluarga.",
    })),
    incompleteSurahs: result.incompleteSurahs,
    emptyTranslationRefs: result.emptyTranslationRefs,
    openIssues: [
      "Pelengkapan 1.831 referensi terjemahan kosong oleh Kan/keluarga; tidak diisi terjemahan umum/AI.",
      "Catatan kaki hilang 7:135 -> ID 463; Al-A'raf ditahan dari beta.",
      "Dua entri catatan kaki kosong di korpus beta (grup 220 nomor 110 pada 3:66; grup 260 nomor 176 pada 3:142) dipertahankan dan ditandai belum tersedia.",
      "Empat grup catatan kaki memiliki nomor duplikat di sumber legacy (grup 636 nomor 94, grup 815 nomor 26, grup 1071 nomor 36, grup 1681 nomor 14a); urutan legacy dipertahankan dan perlu peninjauan keluarga.",
      "Teks Arab legacy belum dicocokkan dengan mushaf standar Indonesia; edisi/sumber digital persis belum dicatat.",
      "Seluruh korpus beta berstatus belum terverifikasi sampai peninjauan Kan/keluarga selesai.",
    ],
    outputBytes: {
      manifest: manifestBytes,
      surahFilesTotal: surahFiles.reduce((sum, item) => sum + item.bytes, 0),
      searchIndex: searchBytes,
      footnotesIndex: footnotesBytes,
    },
  };
  await writeJson(path.join(docsDir, "import-report.json"), report, true);

  const reportMd = `# Laporan Impor Korpus Beta TAMSURA

Versi korpus: \`${CORPUS_VERSION}\` · Status: **belum terverifikasi**

Sumber: \`docs/main.apk\` → \`assets/Hery.sqlite\` (${dbBytes.length} byte,
SHA-256 \`${dbSha}\`). Database sumber tidak diubah.

## Hasil

- Metadata: ${result.stats.metadataSurahs} surah, ${result.stats.metadataVerses} ayat.
- Baris sumber: ${result.stats.sourceVerseRows}; setelah pembersihan: ${result.stats.cleanedVerseRefs} referensi unik.
- Kandidat struktural (terjemahan terisi penuh): **${result.stats.structuralCandidateSurahs} surah, ${result.stats.structuralCandidateVerses} ayat**.
- Siap beta: **${result.stats.betaSurahs} surah, ${result.stats.betaVerses} ayat**.
- Ditahan: Al-A'raf (7) — grup catatan kaki 7:135 (ID 463) hilang; menunggu keputusan Kan/keluarga.
- Belum lengkap: ${result.stats.incompleteSurahs} surah; antrean pelengkapan **${result.stats.emptyTranslationRefs} referensi** (lihat \`ayat-terjemahan-kosong.csv\`).
- Catatan kaki beta: ${result.stats.betaFootnoteEntries} entri dalam ${result.stats.betaFootnoteGroups} grup, termasuk ${result.stats.betaEmptyFootnoteEntries} entri kosong yang ditandai belum tersedia.

## Pembersihan yang diterapkan (disetujui Kan, 11 Desember 2026)

- Buang 6 baris duplikat identik: 1:5, 4:56, 4:105, 7:33, 80:24, 91:5.
- Pindahkan baris Thahaa berlabel 29:22 menjadi 20:22.
- Normalisasi 8 \`FOOTNOTE_FK\` string kosong menjadi tidak ada catatan kaki.

## Isu terbuka

${report.openIssues.map((issue) => `- ${issue}`).join("\n")}

## Berkas keluaran

- \`public/data/corpus/manifest.json\` (${manifestBytes} byte)
- \`public/data/corpus/surah-XXX.json\` per surah beta, total ${report.outputBytes.surahFilesTotal} byte
- \`public/data/corpus/search-index.json\` (${searchBytes} byte)
- \`public/data/corpus/footnotes.json\` (${footnotesBytes} byte)
- \`docs/corpus/audit-per-surah.csv\`, \`docs/corpus/ayat-terjemahan-kosong.csv\`, \`docs/corpus/import-report.json\`
`;
  await writeFile(path.join(docsDir, "import-report.md"), reportMd, "utf8");

  const auditCsv = [
    "surah,nama_legacy,ayat_metadata,baris_setelah_pembersihan,terjemahan_kosong,status",
    ...result.surahAudits.map((audit) =>
      [
        audit.surah,
        csvCell(audit.name),
        audit.verseCount,
        audit.rowsAfterCleaning,
        audit.emptyTranslations,
        audit.status,
      ].join(",")
    ),
  ].join("\n");
  await writeFile(path.join(docsDir, "audit-per-surah.csv"), `${auditCsv}\n`, "utf8");

  const emptyCsv = [
    "surah,ayat,referensi",
    ...result.emptyTranslationRefs.map((ref) => `${ref.surah},${ref.verse},${ref.surah}:${ref.verse}`),
  ].join("\n");
  await writeFile(path.join(docsDir, "ayat-terjemahan-kosong.csv"), `${emptyCsv}\n`, "utf8");

  console.log(`Impor korpus ${CORPUS_VERSION} selesai.`);
  console.log(
    `- Beta: ${result.stats.betaSurahs} surah, ${result.stats.betaVerses} ayat, ` +
      `${result.stats.betaFootnoteEntries} catatan kaki (${result.stats.betaFootnoteGroups} grup)`
  );
  console.log(
    `- Kandidat struktural: ${result.stats.structuralCandidateSurahs} surah; ditahan: ${result.heldSurahs.join(", ")}; ` +
      `belum lengkap: ${result.stats.incompleteSurahs} surah; antrean kosong: ${result.stats.emptyTranslationRefs}`
  );
  console.log(
    `- Ukuran: data per surah ${report.outputBytes.surahFilesTotal} byte, indeks pencarian ${searchBytes} byte, ` +
      `indeks catatan kaki ${footnotesBytes} byte, manifest ${manifestBytes} byte`
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
