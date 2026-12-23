import { SURAHS } from "@/data/surahs";
import type { CorpusManifestFile } from "@/services/corpus";
import type { SurahMeta, Verse } from "@/types/quran";

export type PrintScope = "current" | "apk" | "all" | "custom";

export interface PrintOptions {
  showArabic: boolean;
  showTranslation: boolean;
  showFootnotes: boolean;
  markKemenagFallback: boolean;
}

export interface PrintableSurah {
  meta: SurahMeta;
  verses: Verse[];
}

export const DEFAULT_PRINT_OPTIONS: PrintOptions = {
  showArabic: true,
  showTranslation: true,
  showFootnotes: true,
  markKemenagFallback: true,
};

/**
 * Ambil daftar nomor surah yang seluruh terjemahannya tersedia di database
 * APK lama (`emptyTranslations === 0`, termasuk Al-A'raf).
 */
export function getApkSurahNumbers(manifest: CorpusManifestFile): number[] {
  return manifest.surahs
    .filter((entry) => entry.emptyTranslations === 0)
    .map((entry) => entry.number)
    .sort((a, b) => a - b);
}

/** Tentukan daftar nomor surah terurut yang akan dicetak sesuai pilihan cakupan. */
export function resolvePrintSurahs({
  scope,
  currentSurah,
  apkSurahs,
  selectedSurahs,
}: {
  scope: PrintScope;
  currentSurah?: number;
  apkSurahs: readonly number[];
  selectedSurahs: readonly number[];
}): number[] {
  switch (scope) {
    case "current":
      return currentSurah !== undefined ? [currentSurah] : [];
    case "apk":
      return [...apkSurahs].sort((a, b) => a - b);
    case "all":
      return SURAHS.map((surah) => surah.number);
    case "custom":
      return [...new Set(selectedSurahs)]
        .filter((num) => num >= 1 && num <= SURAHS.length)
        .sort((a, b) => a - b);
  }
}

/** Apakah setidaknya satu komponen ayat dipilih untuk dicetak. */
export function hasPrintableContent(options: PrintOptions): boolean {
  return options.showArabic || options.showTranslation;
}

/** Basmalah tampil sebagai pembuka selain Al-Fatihah (sudah ayat 1) dan At-Taubah. */
export function shouldShowPrintBismillah(surahNumber: number): boolean {
  return surahNumber !== 1 && surahNumber !== 9;
}
