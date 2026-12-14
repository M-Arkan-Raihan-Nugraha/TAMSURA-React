import { describe, expect, it } from "vitest";
import {
  cleanLegacyCorpus,
  contentChecksum,
  type ExpectedAudit,
  type LegacyFootnoteRow,
  type LegacySurahMeta,
  type LegacyVerseRow,
} from "./legacy";

const metadata: LegacySurahMeta[] = [1, 2, 3, 4].map((number) => ({
  number,
  name: `Surah ${number}`,
  arabicName: "سورة",
  verseCount: 2,
  revelation: "Makkiyah",
}));

const row = (
  partial: Partial<LegacyVerseRow> & Pick<LegacyVerseRow, "rowid" | "surah" | "verse">
): LegacyVerseRow => ({
  surahName: `Surah ${partial.surah}`,
  arabic: "نص",
  translation: "terjemahan",
  footnoteFk: null,
  ...partial,
});

function fixtureRows(): LegacyVerseRow[] {
  return [
    row({ rowid: 1, surah: 1, verse: 1, footnoteFk: 10 }),
    row({ rowid: 2, surah: 1, verse: 2, footnoteFk: 11 }),
    row({ rowid: 3, surah: 1, verse: 2, footnoteFk: 11 }), // duplikat identik
    row({ rowid: 4, surah: 2, verse: 1, footnoteFk: "" }), // FK string kosong
    row({ rowid: 5, surah: 3, verse: 1, surahName: "Thahaa", translation: "ayat Thahaa" }),
    row({ rowid: 6, surah: 3, verse: 1, surahName: "Ankabut", footnoteFk: 999 }),
    row({ rowid: 7, surah: 3, verse: 2 }),
    row({ rowid: 8, surah: 4, verse: 1, footnoteFk: 12 }),
    row({ rowid: 9, surah: 4, verse: 2, translation: "" }),
  ];
}

const footnotes: LegacyFootnoteRow[] = [
  { rowid: 1, id: 10, number: "1", body: "catatan satu" },
  { rowid: 2, id: 10, number: "2a", body: "catatan dua a" },
  { rowid: 3, id: 11, number: "3", body: "" },
  { rowid: 4, id: 12, number: "4", body: "catatan empat" },
  { rowid: 5, id: 12, number: "4", body: "catatan empat lain" },
];

const expected: ExpectedAudit = {
  metadataSurahs: 4,
  metadataVerses: 8,
  verseRows: 9,
  emptyArabicRows: 0,
  emptyTranslationRows: 1,
  identicalDuplicates: [{ surah: 1, verse: 2 }],
  movedRow: { from: { surah: 3, verse: 1 }, to: { surah: 2, verse: 2 }, surahName: "Thahaa" },
  emptyFootnoteFkRefs: [{ surah: 2, verse: 1 }],
  missingFootnoteRefs: [{ surah: 3, verse: 1, footnoteId: 999 }],
  emptyFootnoteEntries: [{ id: 11, marker: "3" }],
  duplicateFootnoteMarkers: [{ id: 12, marker: "4" }],
  structuralCandidates: 3,
  betaSurahs: 2,
  heldSurahs: [3],
  emptyTranslationRefs: 1,
};

describe("cleanLegacyCorpus", () => {
  it("menerapkan pembersihan deterministik dan statistik kandidat beta", () => {
    const result = cleanLegacyCorpus(metadata, fixtureRows(), footnotes, expected);
    expect(result.verses).toHaveLength(8);
    expect(result.betaSurahs).toEqual([1, 2]);
    expect(result.heldSurahs).toEqual([3]);
    expect(result.incompleteSurahs).toEqual([4]);
    expect(result.stats).toMatchObject({
      structuralCandidateSurahs: 3,
      structuralCandidateVerses: 6,
      betaSurahs: 2,
      betaVerses: 4,
      emptyTranslationRefs: 1,
    });
  });

  it("memindahkan baris Thahaa ke ayat tujuan dan mempertahankan baris asal", () => {
    const result = cleanLegacyCorpus(metadata, fixtureRows(), footnotes, expected);
    expect(result.verses.find((verse) => verse.surah === 2 && verse.verse === 2)?.translation).toBe(
      "ayat Thahaa"
    );
    expect(result.verses.find((verse) => verse.surah === 3 && verse.verse === 1)?.footnoteGroupId).toBe(999);
  });

  it("menormalisasi FOOTNOTE_FK string kosong menjadi tidak ada catatan kaki", () => {
    const result = cleanLegacyCorpus(metadata, fixtureRows(), footnotes, expected);
    expect(result.verses.find((verse) => verse.surah === 2 && verse.verse === 1)?.footnoteGroupId).toBeNull();
  });

  it("mempertahankan struktur grup dan nomor footnote legacy", () => {
    const result = cleanLegacyCorpus(metadata, fixtureRows(), footnotes, expected);
    expect(result.footnoteGroups.get(10)?.map((note) => note.marker)).toEqual(["1", "2a"]);
    expect(result.footnoteGroups.get(11)?.[0].body).toBe("");
  });

  it("menolak duplikat yang tidak lagi identik", () => {
    const rows = fixtureRows();
    rows[2] = { ...rows[2], translation: "berbeda" };
    expect(() => cleanLegacyCorpus(metadata, rows, footnotes, expected)).toThrow(/tidak lagi identik/);
  });

  it("menolak pola footnote hilang yang tidak terduga", () => {
    const rows = fixtureRows();
    rows[0] = { ...rows[0], footnoteFk: 12345 };
    expect(() => cleanLegacyCorpus(metadata, rows, footnotes, expected)).toThrow(/Pola sumber berubah/);
  });

  it("menolak ayat hilang setelah pembersihan", () => {
    const rows = fixtureRows().filter((item) => item.rowid !== 7);
    expect(() => cleanLegacyCorpus(metadata, rows, footnotes, { ...expected, verseRows: 8 })).toThrow();
  });
});

describe("contentChecksum", () => {
  it("stabil terhadap urutan kunci", () => {
    expect(contentChecksum({ b: 1, a: [2, 3] })).toBe(contentChecksum({ a: [2, 3], b: 1 }));
    expect(contentChecksum({ a: 1 })).not.toBe(contentChecksum({ a: 2 }));
  });
});
