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
const KEMENAG_CACHE_PATH = path.join(ROOT, "scripts/corpus/kemenag-cache.json");
const EXPECTED_APK_SHA256 = "69683a3fa2c39a334bdd6de5c866c15ba4d917ac2de8364c816810e29a5e34e2";
const EXPECTED_DB_SHA256 = "3627ee07925606e5d50b9ec4dd96b1adfdde5bf60c6361a4fab0aa8fc70f2637";
export const CORPUS_VERSION = "tamsura-kemenag-2026-12-14.1";
const ARABIC_SOURCE = "kemenag-ri";
const LEGACY_TRANSLATION_SOURCE = "legacy-apk";
const KEMENAG_TRANSLATION_SOURCE = "kemenag-ri";
const VERIFICATION_STATUS = "unverified";

interface KemenagCacheFile {
  source: string;
  surahs: Array<{
    surah: number;
    verses: Array<{
      number: number;
      arabic: string;
      translation: string;
    }>;
  }>;
}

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
  const kemenagCache = JSON.parse(await readFile(KEMENAG_CACHE_PATH, "utf8")) as KemenagCacheFile;
  const kemenagBySurah = new Map(kemenagCache.surahs.map((s) => [s.surah, s.verses]));
  const legacyByRef = new Map(result.verses.map((v) => [`${v.surah}:${v.verse}`, v]));

  const allSurahNumbers = SURAHS.map((s) => s.number);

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
  let tamsuraVerses = 0;
  let kemenagFallbackVerses = 0;
  let totalFootnoteEntries = 0;
  let totalEmptyFootnoteEntries = 0;
  const emittedFootnoteGroups = new Set<number>();

  for (const surahNumber of allSurahNumbers) {
    const meta = SURAHS[surahNumber - 1];
    const kemenagVerses = kemenagBySurah.get(surahNumber);
    if (!kemenagVerses || kemenagVerses.length !== meta.verseCount) {
      throw new Error(`Data Kemenag surah ${surahNumber} tidak lengkap atau tidak ditemukan.`);
    }

    const verses = kemenagVerses.map((kemenagVerse) => {
      const ref = `${surahNumber}:${kemenagVerse.number}`;
      const legacyVerse = legacyByRef.get(ref);
      const hasLegacyTranslation = Boolean(legacyVerse && legacyVerse.translation.trim().length > 0);
      const translation = hasLegacyTranslation ? legacyVerse!.translation : kemenagVerse.translation;
      const translationSource = hasLegacyTranslation ? LEGACY_TRANSLATION_SOURCE : KEMENAG_TRANSLATION_SOURCE;
      if (hasLegacyTranslation) {
        tamsuraVerses += 1;
      } else {
        kemenagFallbackVerses += 1;
      }

      const footnoteGroupId = hasLegacyTranslation ? (legacyVerse?.footnoteGroupId ?? null) : null;
      let notes: Array<{ groupId: number; marker: string; body: string }> = [];
      if (footnoteGroupId !== null) {
        const groupNotes = result.footnoteGroups.get(footnoteGroupId);
        if (groupNotes && groupNotes.length > 0) {
          notes = groupNotes.map((note) => ({
            groupId: note.groupId,
            marker: note.marker,
            body: note.body,
          }));
        } else {
          // Catatan kaki yang hilang di APK legacy (misalnya 7:135 ID 463)
          // dipertahankan sebagai entri kosong agar UI menampilkan keterangan jelas.
          const markerMatch = /-(\d+[a-z]?)\)/.exec(translation);
          notes = [
            {
              groupId: footnoteGroupId,
              marker: markerMatch?.[1] ?? String(footnoteGroupId),
              body: "",
            },
          ];
        }
        emittedFootnoteGroups.add(footnoteGroupId);
        for (const note of notes) {
          totalFootnoteEntries += 1;
          if (!note.body.trim()) totalEmptyFootnoteEntries += 1;
          footnoteIndex.push({ surah: surahNumber, verse: kemenagVerse.number, ...note });
        }
      }

      searchVerses.push([surahNumber, kemenagVerse.number, kemenagVerse.arabic, translation]);
      const core = {
        surah: surahNumber,
        number: kemenagVerse.number,
        arabic: kemenagVerse.arabic,
        translation,
        footnoteGroupId,
        notes,
        arabicSource: ARABIC_SOURCE,
        translationSource,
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
      translationSource: LEGACY_TRANSLATION_SOURCE,
      verses,
    };
    const file = `surah-${String(surahNumber).padStart(3, "0")}.json`;
    const bytes = await writeJson(path.join(corpusDir, file), payload);
    surahFiles.push({ surah: surahNumber, file, bytes, checksum: contentChecksum(payload) });
  }

  const searchBytes = await writeJson(path.join(corpusDir, "search-index.json"), {
    corpusVersion: CORPUS_VERSION,
    scope: "all",
    surahs: allSurahNumbers,
    verses: searchVerses,
  });
  const footnotesBytes = await writeJson(path.join(corpusDir, "footnotes.json"), {
    corpusVersion: CORPUS_VERSION,
    scope: "all",
    entries: footnoteIndex,
  });

  const mergedStats = {
    ...result.stats,
    betaSurahs: allSurahNumbers.length,
    betaVerses: tamsuraVerses + kemenagFallbackVerses,
    tamsuraVerses,
    kemenagFallbackVerses,
    heldSurahs: 0,
    incompleteSurahs: 0,
    betaFootnoteGroups: emittedFootnoteGroups.size,
    betaFootnoteEntries: totalFootnoteEntries,
    betaEmptyFootnoteEntries: totalEmptyFootnoteEntries,
  };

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
        description: "Teks Arab Mushaf Standar Indonesia dari Kemenag RI (diambil melalui API eQuran.id v2).",
      },
      translation: {
        code: LEGACY_TRANSLATION_SOURCE,
        fallbackCode: KEMENAG_TRANSLATION_SOURCE,
        description:
          "Terjemahan & catatan kaki TAMSURA dari database APK lama untuk ayat yang tersedia; kekosongan ayat (1.831 ayat) dilengkapi dari terjemahan Kemenag RI dengan keterangan sumber per ayat.",
      },
    },
    license: {
      content: "CC BY 4.0",
      attribution: "Arkan",
      note: "Terjemahan dan catatan kaki TAMSURA; teks Arab & terjemahan pelengkap mengacu Kemenag RI.",
    },
    verificationStatus: VERIFICATION_STATUS,
    verificationNote:
      "Korpus lengkap 114 surah (6.236 ayat): teks Arab dari Kemenag RI, terjemahan & catatan kaki utama dari APK TAMSURA, dan pelengkap kekosongan dari Kemenag RI dengan keterangan per ayat. Peninjauan akhir tetap menjadi tanggung jawab Kan/keluarga.",
    cleaning: {
      identicalDuplicatesRemoved: EXPECTED_AUDIT.identicalDuplicates,
      movedRow: EXPECTED_AUDIT.movedRow,
      emptyFootnoteFkNormalized: EXPECTED_AUDIT.emptyFootnoteFkRefs,
      missingFootnoteRefs: EXPECTED_AUDIT.missingFootnoteRefs,
      emptyFootnoteEntries: EXPECTED_AUDIT.emptyFootnoteEntries,
      duplicateFootnoteMarkers: EXPECTED_AUDIT.duplicateFootnoteMarkers,
    },
    stats: mergedStats,
    betaSurahs: allSurahNumbers,
    heldSurahs: [] as number[],
    incompleteSurahs: [] as number[],
    surahs: result.surahAudits.map((audit) => ({
      number: audit.surah,
      legacyName: audit.name,
      verseCount: audit.verseCount,
      status: "beta" as const,
      emptyTranslations: audit.emptyTranslations,
      file: `surah-${String(audit.surah).padStart(3, "0")}.json`,
      checksum: surahFiles.find((item) => item.surah === audit.surah)?.checksum ?? null,
    })),
  };
  const manifestBytes = await writeJson(path.join(corpusDir, "manifest.json"), manifest, true);

  // Ringkasan turunan untuk UI: dibangkitkan dari data nyata, bukan daftar manual.
  const statusBySurah = Object.fromEntries(allSurahNumbers.map((surah) => [surah, "beta" as const]));
  const indexTs = `/**
 * DIBANGKITKAN oleh scripts/import-corpus.ts dari database legacy APK + Kemenag RI.
 * Jangan edit manual; jalankan \`npm run import:corpus\` untuk memperbarui.
 */

export const CORPUS_VERSION = ${JSON.stringify(CORPUS_VERSION)};
export const CORPUS_VERIFICATION_STATUS = ${JSON.stringify(VERIFICATION_STATUS)} as const;

export type SurahCorpusStatus = "beta" | "held-footnote" | "incomplete";

export const CORPUS_STATS = ${JSON.stringify(mergedStats, null, 2)} as const;

export const BETA_SURAH_NUMBERS: readonly number[] = ${JSON.stringify(allSurahNumbers)};

export const HELD_SURAH_NUMBERS: readonly number[] = [];

export const SURAH_CORPUS_STATUS: Readonly<Record<number, SurahCorpusStatus>> = ${JSON.stringify(statusBySurah, null, 2)};
`;
  await writeFile(path.join(ROOT, "src/data/corpus-index.ts"), indexTs, "utf8");

  const report = {
    corpusVersion: CORPUS_VERSION,
    source: manifest.generatedFrom,
    kemenagSource: kemenagCache.source,
    cleaning: manifest.cleaning,
    stats: mergedStats,
    structuralCandidateSurahs: result.structuralCandidateSurahs,
    betaSurahs: allSurahNumbers,
    heldSurahs: [] as Array<{ surah: number; reason: string }>,
    incompleteSurahs: [] as number[],
    emptyTranslationRefs: result.emptyTranslationRefs,
    openIssues: [
      `${kemenagFallbackVerses} referensi terjemahan yang kosong di APK legacy dilengkapi dengan terjemahan Kemenag RI dan diberi keterangan sumber per ayat.`,
      "Catatan kaki hilang pada 7:135 (ID 463) serta 2 entri kosong (3:66, 3:142) dipertahankan dengan keterangan belum tersedia di sumber APK TAMSURA.",
      "Empat grup catatan kaki memiliki nomor duplikat di sumber legacy (grup 636 nomor 94, grup 815 nomor 26, grup 1071 nomor 36, grup 1681 nomor 14a); urutan legacy dipertahankan.",
      "Teks Arab seluruh 6.236 ayat menggunakan Mushaf Standar Indonesia (Kemenag RI).",
    ],
    outputBytes: {
      manifest: manifestBytes,
      surahFilesTotal: surahFiles.reduce((sum, item) => sum + item.bytes, 0),
      searchIndex: searchBytes,
      footnotesIndex: footnotesBytes,
    },
  };
  await writeJson(path.join(docsDir, "import-report.json"), report, true);

  const reportMd = `# Laporan Impor Korpus Lengkap TAMSURA + Kemenag RI

Versi korpus: \`${CORPUS_VERSION}\` · Status: **belum terverifikasi**

Sumber:
- Terjemahan & catatan kaki utama: \`docs/main.apk\` → \`assets/Hery.sqlite\` (${dbBytes.length} byte, SHA-256 \`${dbSha}\`).
- Teks Arab & pelengkap terjemahan kosong: Kemenag RI (${kemenagCache.source}).

## Hasil

- Metadata: ${mergedStats.metadataSurahs} surah, ${mergedStats.metadataVerses} ayat.
- Cakupan tersedia: **${mergedStats.betaSurahs} surah, ${mergedStats.betaVerses} ayat** (100% lengkap).
- Terjemahan TAMSURA (APK legacy): **${tamsuraVerses} ayat**.
- Terjemahan Kemenag RI (pengganti kekosongan APK): **${kemenagFallbackVerses} ayat**.
- Catatan kaki APK legacy: ${mergedStats.betaFootnoteEntries} entri dalam ${mergedStats.betaFootnoteGroups} grup, termasuk ${mergedStats.betaEmptyFootnoteEntries} entri kosong/hilang yang ditandai belum tersedia.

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
    `- Lengkap: ${mergedStats.betaSurahs} surah, ${mergedStats.betaVerses} ayat ` +
      `(TAMSURA ${tamsuraVerses}, Kemenag RI ${kemenagFallbackVerses}), ` +
      `${mergedStats.betaFootnoteEntries} catatan kaki (${mergedStats.betaFootnoteGroups} grup)`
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
