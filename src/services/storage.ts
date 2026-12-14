import { getSurahMeta } from "@/data/surahs";
import type { Bookmark, LastRead, PersistedState, PersonalNote, ReadingPreferences } from "@/types/quran";

export const STORAGE_KEY = "tamsura-quran-state-v1";
/** Kunci sebelum penggantian nama TAMSR -> TAMSURA (14 Desember 2026). */
export const LEGACY_TAMSR_STORAGE_KEY = "tamsr-quran-state-v1";
export const LEGACY_STORAGE_KEY = "bayan-quran-state-v1";
export const LEGACY_STORAGE_KEYS = [LEGACY_TAMSR_STORAGE_KEY, LEGACY_STORAGE_KEY] as const;
export const STATE_VERSION = 1;
export const MAX_BACKUP_BYTES = 1_000_000;

const MAX_BOOKMARKS = 6_236;
const MAX_NOTES = 10_000;
const MAX_NOTE_TEXT_LENGTH = 10_000;
const MAX_NOTE_ID_LENGTH = 200;
const MAX_READING_DAYS = 3_650;

export const DEFAULT_PREFERENCES: ReadingPreferences = {
  theme: "light",
  arabicFont: "amiri",
  arabicSize: 32,
  translationSize: 16,
  lineHeight: 1.9,
  showTranslation: true,
  showFootnotes: true,
  focusMode: false,
  dailyTarget: 10,
};

export function isoDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createInitialState(): PersistedState {
  return {
    version: STATE_VERSION,
    preferences: { ...DEFAULT_PREFERENCES },
    bookmarks: [],
    notes: [],
    lastRead: null,
    dailyLog: { date: isoDate(), verseKeys: [] },
    readVerses: [],
    readingDays: [],
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function isTimestamp(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function isValidVerseReference(surah: unknown, verse: unknown): boolean {
  if (!isInteger(surah) || !isInteger(verse)) return false;
  const meta = getSurahMeta(surah);
  return Boolean(meta && verse >= 1 && verse <= meta.verseCount);
}

function parseVerseKey(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /^([1-9]\d*):([1-9]\d*)$/.exec(value);
  if (!match) return null;
  const surah = Number(match[1]);
  const verse = Number(match[2]);
  return isValidVerseReference(surah, verse) ? `${surah}:${verse}` : null;
}

function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function sanitizePreferences(value: unknown): ReadingPreferences {
  const prefs = isObject(value) ? value : {};
  const preferences: ReadingPreferences = { ...DEFAULT_PREFERENCES };

  if (prefs.theme === "light" || prefs.theme === "sepia" || prefs.theme === "dark") {
    preferences.theme = prefs.theme;
  }
  if (prefs.arabicFont === "amiri" || prefs.arabicFont === "naskh") {
    preferences.arabicFont = prefs.arabicFont;
  }
  if (typeof prefs.arabicSize === "number" && Number.isFinite(prefs.arabicSize)) {
    preferences.arabicSize = clamp(prefs.arabicSize, 24, 56);
  }
  if (typeof prefs.translationSize === "number" && Number.isFinite(prefs.translationSize)) {
    preferences.translationSize = clamp(prefs.translationSize, 13, 24);
  }
  if (typeof prefs.lineHeight === "number" && Number.isFinite(prefs.lineHeight)) {
    preferences.lineHeight = clamp(prefs.lineHeight, 1.5, 2.6);
  }
  if (typeof prefs.dailyTarget === "number" && Number.isFinite(prefs.dailyTarget)) {
    preferences.dailyTarget = Math.round(clamp(prefs.dailyTarget, 1, 50));
  }
  if (typeof prefs.showTranslation === "boolean") preferences.showTranslation = prefs.showTranslation;
  if (typeof prefs.showFootnotes === "boolean") preferences.showFootnotes = prefs.showFootnotes;
  if (typeof prefs.focusMode === "boolean") preferences.focusMode = prefs.focusMode;

  return preferences;
}

function sanitizeBookmarks(value: unknown): Bookmark[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const bookmarks: Bookmark[] = [];
  for (const item of value.slice(0, MAX_BOOKMARKS)) {
    if (!isObject(item) || !isValidVerseReference(item.surah, item.verse)) continue;
    const surah = item.surah as number;
    const verse = item.verse as number;
    const key = `${surah}:${verse}`;
    if (seen.has(key)) continue;
    seen.add(key);
    bookmarks.push({ surah, verse, createdAt: isTimestamp(item.createdAt) ? item.createdAt : 0 });
  }
  return bookmarks;
}

function sanitizeNotes(value: unknown): PersonalNote[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const notes: PersonalNote[] = [];
  for (const item of value.slice(0, MAX_NOTES)) {
    if (
      !isObject(item) ||
      typeof item.id !== "string" ||
      item.id.length === 0 ||
      item.id.length > MAX_NOTE_ID_LENGTH ||
      seen.has(item.id) ||
      !isValidVerseReference(item.surah, item.verse) ||
      typeof item.text !== "string" ||
      item.text.trim().length === 0 ||
      item.text.length > MAX_NOTE_TEXT_LENGTH
    ) {
      continue;
    }
    seen.add(item.id);
    notes.push({
      id: item.id,
      surah: item.surah as number,
      verse: item.verse as number,
      text: item.text,
      createdAt: isTimestamp(item.createdAt) ? item.createdAt : 0,
      updatedAt: isTimestamp(item.updatedAt) ? item.updatedAt : 0,
    });
  }
  return notes;
}

function sanitizeLastRead(value: unknown): LastRead | null {
  if (!isObject(value) || !isValidVerseReference(value.surah, value.verse)) return null;
  return {
    surah: value.surah as number,
    verse: value.verse as number,
    updatedAt: isTimestamp(value.updatedAt) ? value.updatedAt : 0,
  };
}

function sanitizeVerseKeys(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const keys = new Set<string>();
  for (const item of value.slice(0, MAX_BOOKMARKS)) {
    const key = parseVerseKey(item);
    if (key) keys.add(key);
  }
  return [...keys];
}

function sanitizeReadingDays(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const days = new Set<string>();
  for (const item of value.slice(0, MAX_READING_DAYS)) {
    if (isValidIsoDate(item)) days.add(item);
  }
  return [...days].sort();
}

/** Defensive sanitisation for data already on the device. */
export function sanitizeState(value: unknown): PersistedState {
  const base = createInitialState();
  if (!isObject(value)) return base;

  const dailyLog = isObject(value.dailyLog)
    ? {
        date: isValidIsoDate(value.dailyLog.date) ? value.dailyLog.date : base.dailyLog.date,
        verseKeys: sanitizeVerseKeys(value.dailyLog.verseKeys),
      }
    : base.dailyLog;

  return {
    version: STATE_VERSION,
    preferences: sanitizePreferences(value.preferences),
    bookmarks: sanitizeBookmarks(value.bookmarks),
    notes: sanitizeNotes(value.notes),
    lastRead: sanitizeLastRead(value.lastRead),
    dailyLog,
    readVerses: sanitizeVerseKeys(value.readVerses),
    readingDays: sanitizeReadingDays(value.readingDays),
  };
}

function readStoredState(raw: string | null): PersistedState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isObject(parsed) ? sanitizeState(parsed) : null;
  } catch {
    return null;
  }
}

/**
 * Reads the TAMSURA storage key and migrates pre-rename keys (TAMSR, then Bayan) once.
 * The legacy key is removed only after the migrated state is written safely.
 */
export function loadState(): PersistedState {
  const base = createInitialState();
  if (typeof window === "undefined") return base;

  try {
    const current = readStoredState(window.localStorage.getItem(STORAGE_KEY));
    if (current) return current;

    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      const legacy = readStoredState(window.localStorage.getItem(legacyKey));
      if (legacy) {
        if (saveState(legacy)) {
          try {
            window.localStorage.removeItem(legacyKey);
          } catch {
            // Migrated data is already safe under the new key.
          }
        }
        return legacy;
      }
    }
  } catch {
    return base;
  }

  return base;
}

export function saveState(state: PersistedState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.info("[tamsura] Preferensi tidak dapat disimpan:", error);
    return false;
  }
}

export function clearStoredState(): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    for (const legacyKey of LEGACY_STORAGE_KEYS) window.localStorage.removeItem(legacyKey);
    return true;
  } catch {
    return false;
  }
}

export function serializeState(state: PersistedState): string {
  return JSON.stringify({ app: "tamsura", exportedAt: new Date().toISOString(), state }, null, 2);
}

export function downloadBackup(state: PersistedState): void {
  const blob = new Blob([serializeState(state)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `tamsura-backup-${isoDate()}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export type BackupParseResult = { ok: true; state: PersistedState } | { ok: false; error: string };

function hasOnlyKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(value).every((key) => allowed.includes(key));
}

function validatePreferences(value: unknown): value is ReadingPreferences {
  if (!isObject(value)) return false;
  const keys = [
    "theme",
    "arabicFont",
    "arabicSize",
    "translationSize",
    "lineHeight",
    "showTranslation",
    "showFootnotes",
    "focusMode",
    "dailyTarget",
  ] as const;
  return (
    hasOnlyKeys(value, keys) &&
    keys.every((key) => key in value) &&
    (value.theme === "light" || value.theme === "sepia" || value.theme === "dark") &&
    (value.arabicFont === "amiri" || value.arabicFont === "naskh") &&
    typeof value.arabicSize === "number" &&
    Number.isFinite(value.arabicSize) &&
    value.arabicSize >= 24 &&
    value.arabicSize <= 56 &&
    typeof value.translationSize === "number" &&
    Number.isFinite(value.translationSize) &&
    value.translationSize >= 13 &&
    value.translationSize <= 24 &&
    typeof value.lineHeight === "number" &&
    Number.isFinite(value.lineHeight) &&
    value.lineHeight >= 1.5 &&
    value.lineHeight <= 2.6 &&
    typeof value.showTranslation === "boolean" &&
    typeof value.showFootnotes === "boolean" &&
    typeof value.focusMode === "boolean" &&
    isInteger(value.dailyTarget) &&
    value.dailyTarget >= 1 &&
    value.dailyTarget <= 50
  );
}

function validateBookmarks(value: unknown): value is Bookmark[] {
  if (!Array.isArray(value) || value.length > MAX_BOOKMARKS) return false;
  const seen = new Set<string>();
  return value.every((item) => {
    if (
      !isObject(item) ||
      !hasOnlyKeys(item, ["surah", "verse", "createdAt"]) ||
      !isValidVerseReference(item.surah, item.verse) ||
      !isTimestamp(item.createdAt)
    ) {
      return false;
    }
    const key = `${item.surah}:${item.verse}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function validateNotes(value: unknown): value is PersonalNote[] {
  if (!Array.isArray(value) || value.length > MAX_NOTES) return false;
  const seen = new Set<string>();
  return value.every((item) => {
    if (
      !isObject(item) ||
      !hasOnlyKeys(item, ["id", "surah", "verse", "text", "createdAt", "updatedAt"]) ||
      typeof item.id !== "string" ||
      item.id.length === 0 ||
      item.id.length > MAX_NOTE_ID_LENGTH ||
      seen.has(item.id) ||
      !isValidVerseReference(item.surah, item.verse) ||
      typeof item.text !== "string" ||
      item.text.trim().length === 0 ||
      item.text.length > MAX_NOTE_TEXT_LENGTH ||
      !isTimestamp(item.createdAt) ||
      !isTimestamp(item.updatedAt)
    ) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}

function validateVerseKeys(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length > MAX_BOOKMARKS) return false;
  const seen = new Set<string>();
  return value.every((item) => {
    const key = parseVerseKey(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function validateReadingDays(value: unknown): value is string[] {
  if (!Array.isArray(value) || value.length > MAX_READING_DAYS) return false;
  const seen = new Set<string>();
  return value.every((item) => {
    if (!isValidIsoDate(item) || seen.has(item)) return false;
    seen.add(item);
    return true;
  });
}

function validateState(value: unknown): value is PersistedState {
  if (!isObject(value)) return false;
  const keys = [
    "version",
    "preferences",
    "bookmarks",
    "notes",
    "lastRead",
    "dailyLog",
    "readVerses",
    "readingDays",
  ] as const;
  if (!hasOnlyKeys(value, keys) || !keys.every((key) => key in value)) return false;
  if (value.version !== STATE_VERSION || !validatePreferences(value.preferences)) return false;
  if (!validateBookmarks(value.bookmarks) || !validateNotes(value.notes)) return false;

  const lastReadValid =
    value.lastRead === null ||
    (isObject(value.lastRead) &&
      hasOnlyKeys(value.lastRead, ["surah", "verse", "updatedAt"]) &&
      isValidVerseReference(value.lastRead.surah, value.lastRead.verse) &&
      isTimestamp(value.lastRead.updatedAt));
  if (!lastReadValid) return false;

  if (
    !isObject(value.dailyLog) ||
    !hasOnlyKeys(value.dailyLog, ["date", "verseKeys"]) ||
    !isValidIsoDate(value.dailyLog.date) ||
    !validateVerseKeys(value.dailyLog.verseKeys)
  ) {
    return false;
  }

  return validateVerseKeys(value.readVerses) && validateReadingDays(value.readingDays);
}

/**
 * Strict backup import. Unlike local-state loading, malformed user-supplied
 * files are rejected as a whole so they cannot partially replace good data.
 * Backups exported before the renames (`app: "tamsr"` or `app: "bayan"`) remain accepted.
 */
export function parseBackupResult(raw: string): BackupParseResult {
  if (new TextEncoder().encode(raw).byteLength > MAX_BACKUP_BYTES) {
    return { ok: false, error: "Berkas cadangan terlalu besar (maksimal 1 MB)." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Berkas cadangan bukan JSON yang valid." };
  }

  if (!isObject(parsed)) {
    return { ok: false, error: "Berkas cadangan tidak dikenali." };
  }

  let candidate: unknown = parsed;
  if ("app" in parsed || "state" in parsed || "exportedAt" in parsed) {
    if (
      !hasOnlyKeys(parsed, ["app", "exportedAt", "state"]) ||
      (parsed.app !== "tamsura" && parsed.app !== "tamsr" && parsed.app !== "bayan") ||
      typeof parsed.exportedAt !== "string" ||
      Number.isNaN(Date.parse(parsed.exportedAt))
    ) {
      return { ok: false, error: "Berkas cadangan bukan cadangan TAMSURA yang valid." };
    }
    candidate = parsed.state;
  }

  if (!validateState(candidate)) {
    return {
      ok: false,
      error: "Isi cadangan tidak valid. Periksa bookmark, catatan, dan referensi ayatnya.",
    };
  }

  return { ok: true, state: candidate };
}

export function parseBackup(raw: string): PersistedState | null {
  const result = parseBackupResult(raw);
  return result.ok ? result.state : null;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
