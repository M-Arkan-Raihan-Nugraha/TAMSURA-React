import { describe, expect, it } from "vitest";
import type { CorpusManifestFile } from "@/services/corpus";
import {
  DEFAULT_PRINT_OPTIONS,
  getApkSurahNumbers,
  hasPrintableContent,
  resolvePrintSurahs,
  shouldShowPrintBismillah,
} from "@/services/print";

describe("print helpers", () => {
  it("mengambil surah DB APK dari manifest berdasarkan emptyTranslations === 0", () => {
    const manifest: CorpusManifestFile = {
      corpusVersion: "test",
      surahs: [
        {
          number: 7,
          legacyName: "Al-A'raf",
          verseCount: 206,
          status: "beta",
          emptyTranslations: 0,
          file: "surah-007.json",
          checksum: "a",
        },
        {
          number: 4,
          legacyName: "An-Nisa",
          verseCount: 176,
          status: "beta",
          emptyTranslations: 164,
          file: "surah-004.json",
          checksum: "b",
        },
        {
          number: 1,
          legacyName: "Al-Fatihah",
          verseCount: 7,
          status: "beta",
          emptyTranslations: 0,
          file: "surah-001.json",
          checksum: "c",
        },
      ],
    };
    expect(getApkSurahNumbers(manifest)).toEqual([1, 7]);
  });

  it("menentukan daftar surah untuk setiap cakupan cetak", () => {
    expect(
      resolvePrintSurahs({ scope: "current", currentSurah: 36, apkSurahs: [1, 2], selectedSurahs: [] })
    ).toEqual([36]);
    expect(resolvePrintSurahs({ scope: "apk", apkSurahs: [3, 1, 2], selectedSurahs: [] })).toEqual([1, 2, 3]);
    expect(resolvePrintSurahs({ scope: "all", apkSurahs: [], selectedSurahs: [] })).toHaveLength(114);
    expect(
      resolvePrintSurahs({ scope: "custom", apkSurahs: [], selectedSurahs: [112, 1, 112, 999, 0, 36] })
    ).toEqual([1, 36, 112]);
  });

  it("memvalidasi isi cetak dan aturan basmalah", () => {
    expect(hasPrintableContent(DEFAULT_PRINT_OPTIONS)).toBe(true);
    expect(
      hasPrintableContent({
        showArabic: false,
        showTranslation: false,
        showFootnotes: true,
        markKemenagFallback: false,
      })
    ).toBe(false);
    expect(shouldShowPrintBismillah(1)).toBe(false);
    expect(shouldShowPrintBismillah(9)).toBe(false);
    expect(shouldShowPrintBismillah(2)).toBe(true);
    expect(shouldShowPrintBismillah(114)).toBe(true);
  });
});
