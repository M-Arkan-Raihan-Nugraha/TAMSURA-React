/**
 * Validasi korpus beta hasil impor (public/data/corpus/) terhadap metadata
 * aplikasi dan ringkasan turunan di src/data/corpus-index.ts.
 * Gagal bila korpus rusak, checksum tidak cocok, atau statistik tidak sinkron.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  BETA_SURAH_NUMBERS,
  CORPUS_STATS,
  CORPUS_VERSION,
  HELD_SURAH_NUMBERS,
  SURAH_CORPUS_STATUS,
} from "../src/data/corpus-index";
import { SURAHS, getSurahMeta } from "../src/data/surahs";
import { TRANSLATION_EDITION } from "../src/data/translation";
import { contentChecksum } from "./corpus/legacy";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORPUS_DIR = path.join(ROOT, "public/data/corpus");
const errors: string[] = [];
const fail = (message: string) => errors.push(message);

interface VerseJson {
  surah: number;
  number: number;
  arabic: string;
  translation: string;
  footnoteGroupId: number | null;
  notes: Array<{ groupId: number; marker: string; body: string }>;
  arabicSource: string;
  translationSource: string;
  corpusVersion: string;
  verificationStatus: string;
  checksum: string;
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(path.join(CORPUS_DIR, file), "utf8")) as T;
}

// Metadata aplikasi: 114 surah, 6.236 ayat, urut.
if (SURAHS.length !== 114) fail(`Metadata harus 114 surah, ditemukan ${SURAHS.length}.`);
let metadataTotal = 0;
SURAHS.forEach((surah, index) => {
  if (surah.number !== index + 1) fail(`Metadata urutan ${index + 1} bernomor ${surah.number}.`);
  if (!surah.name.trim() || !surah.arabicName.trim() || !surah.meaning.trim()) {
    fail(`Metadata surah ${surah.number} memiliki nama/arti kosong.`);
  }
  metadataTotal += surah.verseCount;
});
if (metadataTotal !== 6_236) fail(`Total ayat metadata harus 6.236, ditemukan ${metadataTotal}.`);

const manifest = await readJson<{
  corpusVersion: string;
  verificationStatus: string;
  stats: Record<string, number>;
  betaSurahs: number[];
  heldSurahs: number[];
  incompleteSurahs: number[];
  surahs: Array<{
    number: number;
    verseCount: number;
    status: string;
    emptyTranslations: number;
    file: string | null;
    checksum: string | null;
  }>;
}>("manifest.json");

if (manifest.corpusVersion !== CORPUS_VERSION) fail("Versi korpus manifest tidak sama dengan corpus-index.");
if (manifest.verificationStatus !== "unverified") fail("Status verifikasi manifest harus unverified.");
if (JSON.stringify(manifest.betaSurahs) !== JSON.stringify([...BETA_SURAH_NUMBERS])) {
  fail("Daftar surah beta manifest tidak sama dengan corpus-index.");
}
if (JSON.stringify(manifest.heldSurahs) !== JSON.stringify([...HELD_SURAH_NUMBERS])) {
  fail("Daftar surah ditahan manifest tidak sama dengan corpus-index.");
}
for (const [key, value] of Object.entries(CORPUS_STATS)) {
  if (manifest.stats[key] !== value) fail(`Statistik manifest ${key}: ${manifest.stats[key]} != ${value}.`);
}
if (manifest.surahs.length !== 114)
  fail(`Manifest harus memuat 114 surah, ditemukan ${manifest.surahs.length}.`);
for (const entry of manifest.surahs) {
  const meta = getSurahMeta(entry.number);
  if (!meta || meta.verseCount !== entry.verseCount)
    fail(`Manifest surah ${entry.number} tidak cocok metadata.`);
  if (SURAH_CORPUS_STATUS[entry.number] !== entry.status) {
    fail(`Status surah ${entry.number} tidak sama antara manifest dan corpus-index.`);
  }
  if (entry.status === "beta" && !entry.file) fail(`Surah beta ${entry.number} tanpa berkas data.`);
  if (entry.status !== "beta" && entry.file)
    fail(`Surah non-beta ${entry.number} tidak boleh punya berkas data.`);
}

// Berkas per surah: tepat surah beta, tidak ada berkas liar (termasuk surah ditahan).
const files = (await readdir(CORPUS_DIR)).sort();
const expectedFiles = [
  ...BETA_SURAH_NUMBERS.map((surah) => `surah-${String(surah).padStart(3, "0")}.json`),
  "manifest.json",
  "search-index.json",
  "footnotes.json",
].sort();
if (JSON.stringify(files) !== JSON.stringify(expectedFiles)) {
  fail(`Berkas korpus tidak sesuai daftar beta. Ditemukan: ${files.join(", ")}`);
}

let betaVerses = 0;
let footnoteEntries = 0;
let emptyFootnoteEntries = 0;
const footnoteGroups = new Set<number>();
const seenRefs = new Set<string>();
const searchExpectation: Array<[number, number, string, string]> = [];
const footnoteExpectation: Array<{
  surah: number;
  verse: number;
  groupId: number;
  marker: string;
  body: string;
}> = [];

for (const surahNumber of BETA_SURAH_NUMBERS) {
  const meta = getSurahMeta(surahNumber);
  const file = `surah-${String(surahNumber).padStart(3, "0")}.json`;
  const data = await readJson<{
    corpusVersion: string;
    surah: number;
    status: string;
    verificationStatus: string;
    verses: VerseJson[];
  }>(file);
  if (data.surah !== surahNumber || data.status !== "beta") fail(`Berkas ${file} identitas tidak valid.`);
  if (data.corpusVersion !== CORPUS_VERSION) fail(`Berkas ${file} versi korpus tidak cocok.`);
  if (data.verificationStatus !== "unverified") fail(`Berkas ${file} status verifikasi harus unverified.`);
  const manifestEntry = manifest.surahs.find((entry) => entry.number === surahNumber);
  if (manifestEntry?.checksum !== contentChecksum(data))
    fail(`Checksum berkas ${file} tidak cocok manifest.`);
  if (!meta || data.verses.length !== meta.verseCount) {
    fail(`Surah beta ${surahNumber} harus ${meta?.verseCount} ayat, ditemukan ${data.verses.length}.`);
    continue;
  }
  data.verses.forEach((verse, index) => {
    const ref = `${verse.surah}:${verse.number}`;
    if (verse.surah !== surahNumber || verse.number !== index + 1)
      fail(`Ayat tidak urut: ${ref} di ${file}.`);
    if (seenRefs.has(ref)) fail(`Ayat duplikat: ${ref}.`);
    seenRefs.add(ref);
    if (!verse.arabic.trim()) fail(`Teks Arab kosong: ${ref}.`);
    if (!verse.translation.trim()) fail(`Terjemahan kosong di korpus beta: ${ref}.`);
    if (!verse.arabicSource || !verse.translationSource) fail(`Sumber ayat kosong: ${ref}.`);
    if (verse.corpusVersion !== CORPUS_VERSION || verse.verificationStatus !== "unverified") {
      fail(`Versi/status ayat tidak cocok: ${ref}.`);
    }
    const { checksum, ...core } = verse;
    if (checksum !== contentChecksum(core)) fail(`Checksum ayat tidak cocok: ${ref}.`);
    if (verse.footnoteGroupId === null && verse.notes.length > 0) {
      fail(`Ayat ${ref} punya catatan tanpa grup.`);
    }
    if (verse.footnoteGroupId !== null) {
      footnoteGroups.add(verse.footnoteGroupId);
      if (verse.notes.length === 0) fail(`Grup catatan kaki ayat ${ref} kosong/hilang.`);
    }
    for (const note of verse.notes) {
      if (note.groupId !== verse.footnoteGroupId) fail(`Catatan ayat ${ref} grup tidak cocok.`);
      if (!/^\d+[a-z]?$/.test(note.marker)) fail(`Nomor catatan tidak valid: ${ref} marker ${note.marker}.`);
      footnoteEntries += 1;
      if (!note.body.trim()) emptyFootnoteEntries += 1;
      footnoteExpectation.push({ surah: verse.surah, verse: verse.number, ...note });
    }
    searchExpectation.push([verse.surah, verse.number, verse.arabic, verse.translation]);
    betaVerses += 1;
  });
}

if (betaVerses !== CORPUS_STATS.betaVerses)
  fail(`Ayat beta ${betaVerses} != statistik ${CORPUS_STATS.betaVerses}.`);
if (footnoteEntries !== CORPUS_STATS.betaFootnoteEntries) {
  fail(`Catatan kaki beta ${footnoteEntries} != statistik ${CORPUS_STATS.betaFootnoteEntries}.`);
}
if (footnoteGroups.size !== CORPUS_STATS.betaFootnoteGroups) {
  fail(`Grup catatan kaki ${footnoteGroups.size} != statistik ${CORPUS_STATS.betaFootnoteGroups}.`);
}
if (emptyFootnoteEntries !== CORPUS_STATS.betaEmptyFootnoteEntries) {
  fail(`Entri catatan kosong ${emptyFootnoteEntries} != statistik ${CORPUS_STATS.betaEmptyFootnoteEntries}.`);
}
if (
  CORPUS_STATS.betaSurahs + CORPUS_STATS.heldSurahs + CORPUS_STATS.incompleteSurahs !== 114 ||
  CORPUS_STATS.structuralCandidateSurahs !== CORPUS_STATS.betaSurahs + CORPUS_STATS.heldSurahs
) {
  fail("Statistik surah beta/ditahan/belum lengkap tidak konsisten.");
}
if (
  TRANSLATION_EDITION.stats.surahTersedia !== CORPUS_STATS.betaSurahs ||
  TRANSLATION_EDITION.stats.ayatTersedia !== CORPUS_STATS.betaVerses ||
  TRANSLATION_EDITION.stats.catatanKaki !== CORPUS_STATS.betaFootnoteEntries
) {
  fail("Statistik TRANSLATION_EDITION tidak sama dengan korpus beta.");
}

const searchIndex = await readJson<{ corpusVersion: string; surahs: number[]; verses: unknown[] }>(
  "search-index.json"
);
if (searchIndex.corpusVersion !== CORPUS_VERSION) fail("Versi indeks pencarian tidak cocok.");
if (JSON.stringify(searchIndex.surahs) !== JSON.stringify([...BETA_SURAH_NUMBERS])) {
  fail("Cakupan indeks pencarian bukan tepat surah beta.");
}
if (JSON.stringify(searchIndex.verses) !== JSON.stringify(searchExpectation)) {
  fail("Isi indeks pencarian tidak sama dengan data per surah.");
}

const footnotesIndex = await readJson<{ corpusVersion: string; entries: unknown[] }>("footnotes.json");
if (footnotesIndex.corpusVersion !== CORPUS_VERSION) fail("Versi indeks catatan kaki tidak cocok.");
if (JSON.stringify(footnotesIndex.entries) !== JSON.stringify(footnoteExpectation)) {
  fail("Isi indeks catatan kaki tidak sama dengan data per surah.");
}

console.log("Validasi korpus TAMSURA");
console.log(`- Metadata: 114 surah, ${metadataTotal} ayat`);
console.log(
  `- Korpus beta ${CORPUS_VERSION}: ${CORPUS_STATS.betaSurahs} surah, ${betaVerses} ayat, ` +
    `${footnoteEntries} catatan kaki (${footnoteGroups.size} grup, ${emptyFootnoteEntries} entri kosong)`
);
console.log(
  `- Kandidat struktural: ${CORPUS_STATS.structuralCandidateSurahs} surah; ditahan: ${HELD_SURAH_NUMBERS.join(", ")}; ` +
    `belum lengkap: ${CORPUS_STATS.incompleteSurahs} surah; antrean kosong: ${CORPUS_STATS.emptyTranslationRefs}`
);
console.log(
  "- Peringatan: korpus beta belum terverifikasi; teks Arab legacy belum dicocokkan mushaf standar Indonesia."
);

if (errors.length > 0) {
  console.error(`\nValidasi gagal dengan ${errors.length} kesalahan:`);
  for (const error of errors.slice(0, 50)) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("- Hasil: lulus untuk korpus beta saat ini.");
}
