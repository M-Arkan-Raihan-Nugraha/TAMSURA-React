import { createHash } from "node:crypto";

/**
 * Pembersihan deterministik database legacy TAMSURA.
 *
 * Modul ini murni (tanpa I/O) agar dapat diuji dengan fixture kecil.
 * Ia hanya menerapkan pembersihan yang disetujui Kan pada 11 Desember 2026
 * dan gagal keras bila pola sumber berubah dari hasil audit.
 */

export interface LegacySurahMeta {
  number: number;
  name: string;
  arabicName: string;
  verseCount: number;
  revelation: string;
}

export interface LegacyVerseRow {
  rowid: number;
  surah: number;
  surahName: string;
  verse: number;
  arabic: string | null;
  translation: string | null;
  footnoteFk: number | string | null;
}

export interface LegacyFootnoteRow {
  rowid: number;
  id: number;
  number: string | null;
  body: string | null;
}

export interface VerseRef {
  surah: number;
  verse: number;
}

export interface ExpectedAudit {
  metadataSurahs: number;
  metadataVerses: number;
  verseRows: number;
  emptyArabicRows: number;
  emptyTranslationRows: number;
  identicalDuplicates: VerseRef[];
  movedRow: { from: VerseRef; to: VerseRef; surahName: string };
  emptyFootnoteFkRefs: VerseRef[];
  missingFootnoteRefs: Array<VerseRef & { footnoteId: number }>;
  emptyFootnoteEntries: Array<{ id: number; marker: string }>;
  duplicateFootnoteMarkers: Array<{ id: number; marker: string }>;
  structuralCandidates: number;
  betaSurahs: number;
  heldSurahs: number[];
  emptyTranslationRefs: number;
}

export const EXPECTED_AUDIT: ExpectedAudit = {
  metadataSurahs: 114,
  metadataVerses: 6_236,
  verseRows: 6_242,
  emptyArabicRows: 0,
  emptyTranslationRows: 1_833,
  identicalDuplicates: [
    { surah: 1, verse: 5 },
    { surah: 4, verse: 56 },
    { surah: 4, verse: 105 },
    { surah: 7, verse: 33 },
    { surah: 80, verse: 24 },
    { surah: 91, verse: 5 },
  ],
  movedRow: {
    from: { surah: 29, verse: 22 },
    to: { surah: 20, verse: 22 },
    surahName: "Thahaa",
  },
  emptyFootnoteFkRefs: [
    { surah: 6, verse: 109 },
    { surah: 6, verse: 110 },
    { surah: 6, verse: 111 },
    { surah: 23, verse: 1 },
    { surah: 32, verse: 1 },
    { surah: 40, verse: 1 },
    { surah: 40, verse: 27 },
    { surah: 45, verse: 15 },
  ],
  missingFootnoteRefs: [{ surah: 7, verse: 135, footnoteId: 463 }],
  emptyFootnoteEntries: [
    { id: 220, marker: "110" },
    { id: 260, marker: "176" },
  ],
  duplicateFootnoteMarkers: [
    { id: 636, marker: "94" },
    { id: 815, marker: "26" },
    { id: 1071, marker: "36" },
    { id: 1681, marker: "14a" },
  ],
  structuralCandidates: 79,
  betaSurahs: 78,
  heldSurahs: [7],
  emptyTranslationRefs: 1_831,
};

export interface CleanedVerse {
  surah: number;
  verse: number;
  arabic: string;
  translation: string;
  footnoteGroupId: number | null;
  legacyRowid: number;
}

export interface FootnoteNote {
  groupId: number;
  marker: string;
  body: string;
}

export interface SurahAudit {
  surah: number;
  name: string;
  verseCount: number;
  rowsAfterCleaning: number;
  emptyTranslations: number;
  emptyTranslationVerses: number[];
  status: "beta" | "held-footnote" | "incomplete";
}

export interface CleaningResult {
  verses: CleanedVerse[];
  footnoteGroups: Map<number, FootnoteNote[]>;
  surahAudits: SurahAudit[];
  structuralCandidateSurahs: number[];
  betaSurahs: number[];
  heldSurahs: number[];
  incompleteSurahs: number[];
  emptyTranslationRefs: VerseRef[];
  stats: {
    metadataSurahs: number;
    metadataVerses: number;
    sourceVerseRows: number;
    cleanedVerseRefs: number;
    emptyTranslationRows: number;
    emptyTranslationRefs: number;
    structuralCandidateSurahs: number;
    structuralCandidateVerses: number;
    betaSurahs: number;
    betaVerses: number;
    heldSurahs: number;
    incompleteSurahs: number;
    betaFootnoteGroups: number;
    betaFootnoteEntries: number;
    betaEmptyFootnoteEntries: number;
  };
}

const refKey = (ref: VerseRef) => `${ref.surah}:${ref.verse}`;
const sortRefs = (refs: VerseRef[]) => [...refs].sort((a, b) => a.surah - b.surah || a.verse - b.verse);

function assertEqual<T>(actual: T, expected: T, label: string): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Pola sumber berubah dari audit (${label}): ditemukan ${JSON.stringify(actual)}, ` +
        `diharapkan ${JSON.stringify(expected)}. Impor dihentikan; audit ulang diperlukan.`
    );
  }
}

function sameRowContent(a: LegacyVerseRow, b: LegacyVerseRow): boolean {
  return (
    a.surah === b.surah &&
    a.surahName === b.surahName &&
    a.verse === b.verse &&
    a.arabic === b.arabic &&
    a.translation === b.translation &&
    a.footnoteFk === b.footnoteFk
  );
}

export function cleanLegacyCorpus(
  metadata: LegacySurahMeta[],
  rows: LegacyVerseRow[],
  footnotes: LegacyFootnoteRow[],
  expected: ExpectedAudit = EXPECTED_AUDIT
): CleaningResult {
  const metaByNumber = new Map(metadata.map((meta) => [meta.number, meta]));
  assertEqual(metadata.length, expected.metadataSurahs, "jumlah metadata surah");
  assertEqual(
    metadata.reduce((sum, meta) => sum + meta.verseCount, 0),
    expected.metadataVerses,
    "total ayat metadata"
  );
  metadata.forEach((meta, index) => {
    if (meta.number !== index + 1) throw new Error(`Metadata surah tidak urut pada posisi ${index + 1}.`);
    if (!meta.name.trim() || !meta.arabicName.trim() || meta.verseCount <= 0) {
      throw new Error(`Metadata surah ${meta.number} tidak valid.`);
    }
  });

  assertEqual(rows.length, expected.verseRows, "jumlah baris TERJEMAHAN");
  assertEqual(
    rows.filter((row) => !(row.arabic ?? "").trim()).length,
    expected.emptyArabicRows,
    "baris teks Arab kosong"
  );
  const emptyTranslationRows = rows.filter((row) => !(row.translation ?? "").trim()).length;
  assertEqual(emptyTranslationRows, expected.emptyTranslationRows, "baris terjemahan kosong");

  // --- Duplikasi: harus persis pola audit ---
  const byRef = new Map<string, LegacyVerseRow[]>();
  for (const row of rows) {
    const key = refKey({ surah: row.surah, verse: row.verse });
    byRef.set(key, [...(byRef.get(key) ?? []), row]);
  }
  const duplicateRefs = sortRefs(
    [...byRef.entries()]
      .filter(([, group]) => group.length > 1)
      .map(([key]) => {
        const [surah, verse] = key.split(":").map(Number);
        return { surah, verse };
      })
  );
  assertEqual(
    duplicateRefs,
    sortRefs([...expected.identicalDuplicates, expected.movedRow.from]),
    "kelompok duplikasi"
  );
  for (const ref of expected.identicalDuplicates) {
    const group = byRef.get(refKey(ref)) ?? [];
    if (group.length !== 2 || !sameRowContent(group[0], group[1])) {
      throw new Error(`Duplikat ${refKey(ref)} tidak lagi identik persis. Impor dihentikan.`);
    }
  }

  // --- Baris salah surah: Thahaa berlabel 29:22 -> 20:22 ---
  const movedGroup = byRef.get(refKey(expected.movedRow.from)) ?? [];
  const movedRows = movedGroup.filter((row) => row.surahName === expected.movedRow.surahName);
  const stayingRows = movedGroup.filter((row) => row.surahName !== expected.movedRow.surahName);
  if (movedGroup.length !== 2 || movedRows.length !== 1 || stayingRows.length !== 1) {
    throw new Error(`Pola baris salah surah ${refKey(expected.movedRow.from)} berubah. Impor dihentikan.`);
  }
  if (byRef.has(refKey(expected.movedRow.to))) {
    throw new Error(`Ayat tujuan ${refKey(expected.movedRow.to)} ternyata sudah ada. Impor dihentikan.`);
  }

  // --- FOOTNOTE_FK string kosong: persis daftar audit ---
  const emptyFkRefs = sortRefs(
    rows.filter((row) => row.footnoteFk === "").map((row) => ({ surah: row.surah, verse: row.verse }))
  );
  assertEqual(emptyFkRefs, sortRefs(expected.emptyFootnoteFkRefs), "FOOTNOTE_FK string kosong");
  for (const row of rows) {
    if (
      row.footnoteFk !== null &&
      row.footnoteFk !== "" &&
      !(typeof row.footnoteFk === "number" && Number.isInteger(row.footnoteFk))
    ) {
      throw new Error(`FOOTNOTE_FK tidak valid pada baris ${row.rowid}: ${JSON.stringify(row.footnoteFk)}`);
    }
  }

  // --- Footnote: grup, entri kosong, referensi hilang ---
  const footnoteGroups = new Map<number, FootnoteNote[]>();
  const emptyEntries: Array<{ id: number; marker: string }> = [];
  for (const note of [...footnotes].sort((a, b) => a.rowid - b.rowid)) {
    const marker = (note.number ?? "").trim();
    // Nomor legacy dapat berbentuk "83a"; pertahankan apa adanya.
    if (!Number.isInteger(note.id) || !/^\d+[a-z]?$/.test(marker)) {
      throw new Error(`Footnote rowid ${note.rowid} memiliki ID/nomor tidak valid.`);
    }
    const body = note.body ?? "";
    if (!body.trim()) emptyEntries.push({ id: note.id, marker });
    footnoteGroups.set(note.id, [...(footnoteGroups.get(note.id) ?? []), { groupId: note.id, marker, body }]);
  }
  for (const group of footnoteGroups.values()) {
    group.sort((a, b) => {
      const parse = (marker: string) => {
        const match = /^(\d+)([a-z]?)$/.exec(marker);
        return [Number(match?.[1] ?? 0), match?.[2] ?? ""] as const;
      };
      const [aNumber, aSuffix] = parse(a.marker);
      const [bNumber, bSuffix] = parse(b.marker);
      return aNumber - bNumber || aSuffix.localeCompare(bSuffix);
    });
    // Nomor duplikat dalam grup adalah cacat legacy yang dipertahankan apa
    // adanya; pola persisnya diperiksa terhadap audit di bawah.
  }
  const duplicateMarkers: Array<{ id: number; marker: string }> = [];
  for (const [id, group] of footnoteGroups) {
    const counts = new Map<string, number>();
    for (const note of group) counts.set(note.marker, (counts.get(note.marker) ?? 0) + 1);
    for (const [marker, count] of counts) if (count > 1) duplicateMarkers.push({ id, marker });
  }
  assertEqual(
    duplicateMarkers.sort((a, b) => a.id - b.id),
    [...expected.duplicateFootnoteMarkers].sort((a, b) => a.id - b.id),
    "nomor footnote duplikat dalam grup"
  );
  assertEqual(
    emptyEntries.sort((a, b) => a.id - b.id),
    [...expected.emptyFootnoteEntries].sort((a, b) => a.id - b.id),
    "entri footnote kosong"
  );

  const missingRefs = rows
    .filter(
      (row): row is LegacyVerseRow & { footnoteFk: number } =>
        typeof row.footnoteFk === "number" && !footnoteGroups.has(row.footnoteFk)
    )
    .map((row) => ({ surah: row.surah, verse: row.verse, footnoteId: row.footnoteFk }))
    .sort((a, b) => a.surah - b.surah || a.verse - b.verse);
  assertEqual(missingRefs, expected.missingFootnoteRefs, "referensi footnote hilang");

  // --- Terapkan pembersihan yang disetujui ---
  const identicalKeys = new Set(expected.identicalDuplicates.map(refKey));
  const seenIdentical = new Set<string>();
  const cleaned: CleanedVerse[] = [];
  for (const row of [...rows].sort((a, b) => a.rowid - b.rowid)) {
    const key = refKey({ surah: row.surah, verse: row.verse });
    if (identicalKeys.has(key)) {
      if (seenIdentical.has(key)) continue; // buang salinan identik kedua
      seenIdentical.add(key);
    }
    const isMoved = row.rowid === movedRows[0].rowid;
    cleaned.push({
      surah: isMoved ? expected.movedRow.to.surah : row.surah,
      verse: isMoved ? expected.movedRow.to.verse : row.verse,
      arabic: row.arabic ?? "",
      translation: row.translation ?? "",
      footnoteGroupId: typeof row.footnoteFk === "number" ? row.footnoteFk : null,
      legacyRowid: row.rowid,
    });
  }
  cleaned.sort((a, b) => a.surah - b.surah || a.verse - b.verse);

  // --- Setelah pembersihan: tepat satu baris per referensi metadata ---
  assertEqual(cleaned.length, expected.metadataVerses, "referensi ayat setelah pembersihan");
  const cleanedKeys = new Set<string>();
  for (const verse of cleaned) {
    const key = refKey({ surah: verse.surah, verse: verse.verse });
    if (cleanedKeys.has(key)) throw new Error(`Ayat duplikat setelah pembersihan: ${key}.`);
    cleanedKeys.add(key);
    const meta = metaByNumber.get(verse.surah);
    if (!meta || verse.verse < 1 || verse.verse > meta.verseCount) {
      throw new Error(`Referensi ayat di luar metadata: ${key}.`);
    }
    if (!verse.arabic.trim()) throw new Error(`Teks Arab kosong setelah pembersihan: ${key}.`);
  }
  for (const meta of metadata) {
    for (let verse = 1; verse <= meta.verseCount; verse += 1) {
      if (!cleanedKeys.has(`${meta.number}:${verse}`)) {
        throw new Error(`Ayat hilang setelah pembersihan: ${meta.number}:${verse}.`);
      }
    }
  }

  const emptyTranslationRefs = cleaned
    .filter((verse) => !verse.translation.trim())
    .map((verse) => ({ surah: verse.surah, verse: verse.verse }));
  assertEqual(emptyTranslationRefs.length, expected.emptyTranslationRefs, "referensi terjemahan kosong");

  const held = new Set(expected.heldSurahs);
  const surahAudits: SurahAudit[] = metadata.map((meta) => {
    const verses = cleaned.filter((verse) => verse.surah === meta.number);
    const emptyVerses = verses.filter((verse) => !verse.translation.trim()).map((verse) => verse.verse);
    const complete = verses.length === meta.verseCount && emptyVerses.length === 0;
    return {
      surah: meta.number,
      name: meta.name,
      verseCount: meta.verseCount,
      rowsAfterCleaning: verses.length,
      emptyTranslations: emptyVerses.length,
      emptyTranslationVerses: emptyVerses,
      status: complete ? (held.has(meta.number) ? "held-footnote" : "beta") : "incomplete",
    };
  });

  const structuralCandidateSurahs = surahAudits
    .filter((audit) => audit.status !== "incomplete")
    .map((audit) => audit.surah);
  const betaSurahs = surahAudits.filter((audit) => audit.status === "beta").map((audit) => audit.surah);
  const incompleteSurahs = surahAudits
    .filter((audit) => audit.status === "incomplete")
    .map((audit) => audit.surah);
  assertEqual(structuralCandidateSurahs.length, expected.structuralCandidates, "kandidat struktural");
  assertEqual(betaSurahs.length, expected.betaSurahs, "surah siap beta");

  const betaSet = new Set(betaSurahs);
  const betaVerses = cleaned.filter((verse) => betaSet.has(verse.surah));
  const betaGroupIds = new Set(
    betaVerses.map((verse) => verse.footnoteGroupId).filter((id): id is number => id !== null)
  );
  // Entri dihitung per kemunculan pada ayat beta; satu grup dapat dirujuk
  // lebih dari satu ayat, jadi jumlahnya dapat melebihi entri unik per grup.
  let betaFootnoteEntries = 0;
  let betaEmptyFootnoteEntries = 0;
  for (const verse of betaVerses) {
    if (verse.footnoteGroupId === null) continue;
    const group = footnoteGroups.get(verse.footnoteGroupId);
    if (!group) throw new Error(`Grup footnote beta hilang: ${verse.footnoteGroupId}.`);
    betaFootnoteEntries += group.length;
    betaEmptyFootnoteEntries += group.filter((note) => !note.body.trim()).length;
  }

  return {
    verses: cleaned,
    footnoteGroups,
    surahAudits,
    structuralCandidateSurahs,
    betaSurahs,
    heldSurahs: [...expected.heldSurahs],
    incompleteSurahs,
    emptyTranslationRefs,
    stats: {
      metadataSurahs: metadata.length,
      metadataVerses: expected.metadataVerses,
      sourceVerseRows: rows.length,
      cleanedVerseRefs: cleaned.length,
      emptyTranslationRows,
      emptyTranslationRefs: emptyTranslationRefs.length,
      structuralCandidateSurahs: structuralCandidateSurahs.length,
      structuralCandidateVerses: surahAudits
        .filter((audit) => audit.status !== "incomplete")
        .reduce((sum, audit) => sum + audit.verseCount, 0),
      betaSurahs: betaSurahs.length,
      betaVerses: betaVerses.length,
      heldSurahs: expected.heldSurahs.length,
      incompleteSurahs: incompleteSurahs.length,
      betaFootnoteGroups: betaGroupIds.size,
      betaFootnoteEntries,
      betaEmptyFootnoteEntries,
    },
  };
}

/** SHA-256 atas JSON kanonis (kunci terurut) untuk checksum isi. */
export function contentChecksum(value: unknown): string {
  const canonical = (input: unknown): unknown => {
    if (Array.isArray(input)) return input.map(canonical);
    if (input && typeof input === "object") {
      return Object.fromEntries(
        Object.entries(input as Record<string, unknown>)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([key, item]) => [key, canonical(item)])
      );
    }
    return input;
  };
  return createHash("sha256")
    .update(JSON.stringify(canonical(value)), "utf8")
    .digest("hex");
}
