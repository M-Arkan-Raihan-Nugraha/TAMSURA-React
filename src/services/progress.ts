import { getSurahMeta } from "@/data/surahs";

/**
 * Percentage of a surah read, always against the surah's full ayah count from
 * metadata — never against only the verses currently bundled locally.
 */
export function calculateSurahProgress(readVerses: readonly string[], surah: number): number {
  const total = getSurahMeta(surah)?.verseCount ?? 0;
  if (total === 0) return 0;
  const prefix = `${surah}:`;
  const read = new Set(readVerses.filter((key) => key.startsWith(prefix))).size;
  return Math.min(100, Math.round((read / total) * 100));
}

export function countReadVersesInSurah(readVerses: readonly string[], surah: number): number {
  const prefix = `${surah}:`;
  return new Set(readVerses.filter((key) => key.startsWith(prefix))).size;
}
