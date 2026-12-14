/** Core domain types for the TAMSURA Qur'an reader. */

export type ThemeMode = "light" | "sepia" | "dark";
export type Revelation = "Makkiyah" | "Madaniyah";
export type ArabicFont = "amiri" | "naskh";

export interface SurahMeta {
  number: number;
  name: string;
  arabicName: string;
  meaning: string;
  verseCount: number;
  revelation: Revelation;
}

/**
 * Catatan kaki legacy TAMSURA. Satu ayat menunjuk satu grup (`groupId`) yang
 * dapat berisi beberapa catatan bernomor; nomor legacy dapat berbentuk "83a"
 * dan dipertahankan apa adanya. `body` kosong berarti entri legacy kosong dan
 * harus ditampilkan sebagai belum tersedia, bukan dikarang.
 */
export interface TranslationNote {
  groupId: number;
  marker: string;
  body: string;
}

export interface Verse {
  surah: number;
  number: number;
  arabic: string;
  /** Terjemahan TAMSURA legacy; penanda catatan kaki berbentuk `-12)` di dalam teks. */
  translation: string;
  footnoteGroupId: number | null;
  notes: TranslationNote[];
  arabicSource: string;
  translationSource: string;
  corpusVersion: string;
  verificationStatus: string;
  checksum: string;
}

export interface SurahContent extends SurahMeta {
  verses: Verse[];
}

export interface Bookmark {
  surah: number;
  verse: number;
  createdAt: number;
}

export interface PersonalNote {
  id: string;
  surah: number;
  verse: number;
  text: string;
  createdAt: number;
  updatedAt: number;
}

export interface LastRead {
  surah: number;
  verse: number;
  updatedAt: number;
}

export interface ReadingPreferences {
  theme: ThemeMode;
  arabicFont: ArabicFont;
  arabicSize: number;
  translationSize: number;
  lineHeight: number;
  showTranslation: boolean;
  showFootnotes: boolean;
  focusMode: boolean;
  dailyTarget: number;
}

export interface DailyLog {
  /** ISO date, e.g. 2026-02-14 */
  date: string;
  verseKeys: string[];
}

export interface PersistedState {
  version: number;
  preferences: ReadingPreferences;
  bookmarks: Bookmark[];
  notes: PersonalNote[];
  lastRead: LastRead | null;
  dailyLog: DailyLog;
  /** Unique keys (`surah:verse`) of every verse opened, all time. */
  readVerses: string[];
  /** ISO dates where at least one verse was read. */
  readingDays: string[];
}

export type PageName =
  | "home"
  | "surah"
  | "reader"
  | "bookmark"
  | "notes"
  | "translation"
  | "settings"
  | "about"
  | "privacy"
  | "notfound";

export interface Route {
  page: PageName;
  surah?: number;
  verse?: number;
  hash: string;
}

export interface SearchHit {
  kind: "surah" | "verse" | "unavailable";
  surah: number;
  verse?: number;
  title: string;
  arabic: string;
  snippet: string;
  /** Status korpus surah tujuan pada beta saat ini. */
  availability?: "beta" | "held-footnote" | "incomplete";
  /**
   * Ketersediaan tanpa internet yang benar-benar diketahui dari cache
   * perangkat: true = data surah tersimpan, false = belum tersimpan,
   * null/undefined = tidak dapat diketahui (jangan diklaim tersedia).
   */
  offline?: boolean | null;
  /** Hasil hanya berupa penjelasan (mis. ayat melebihi jumlah ayat). */
  disabled?: boolean;
}
