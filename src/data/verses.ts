import { BETA_SURAH_NUMBERS } from "@/data/corpus-index";

/** Utilitas korpus beta. Isi ayat dimuat per surah lewat services/corpus. */

export interface FootnoteEntry {
  surah: number;
  verse: number;
  groupId: number;
  marker: string;
  body: string;
}

export function verseKey(surah: number, verse: number): string {
  return `${surah}:${verse}`;
}

export function getSuggestedNext(surah: number): number | undefined {
  return BETA_SURAH_NUMBERS.find((candidate) => candidate > surah);
}

export function getSuggestedPrevious(surah: number): number | undefined {
  return [...BETA_SURAH_NUMBERS].reverse().find((candidate) => candidate < surah);
}

/** Pilihan "ayat hari ini", stabil pada hari kalender yang sama; semua di beta. */
export const DAILY_POOL: Array<{ surah: number; verse: number }> = [
  { surah: 94, verse: 5 },
  { surah: 94, verse: 6 },
  { surah: 103, verse: 3 },
  { surah: 2, verse: 286 },
  { surah: 93, verse: 5 },
  { surah: 67, verse: 2 },
  { surah: 112, verse: 1 },
  { surah: 99, verse: 7 },
  { surah: 97, verse: 3 },
  { surah: 36, verse: 58 },
  { surah: 18, verse: 10 },
  { surah: 1, verse: 5 },
];

export function getDailyVerseRef(date = new Date()): { surah: number; verse: number } {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return DAILY_POOL[dayOfYear % DAILY_POOL.length];
}

const ARABIC_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08E1\u08E3-\u08FF]/g;

export function normalizeArabic(input: string): string {
  return input
    .replace(/ﷲ/g, "الله")
    .replace(ARABIC_DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ء/g, "")
    .replace(/ـ/g, "")
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeLatin(input: string): string {
  return input
    .toLocaleLowerCase("id-ID")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’'`´]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Menghapus penanda catatan kaki legacy (`-12)`, `-83a)`) untuk tampilan ringkas/salinan. */
export function plainTranslation(translation: string): string {
  return translation
    .replace(/\{\d+\}/g, "")
    .replace(/\s*-\d+[a-z]?\)/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}
