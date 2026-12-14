import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_PREFERENCES,
  createInitialState,
  downloadBackup,
  isoDate,
  loadState,
  saveState,
} from "@/services/storage";
import { verseKey } from "@/data/verses";
import { calculateSurahProgress } from "@/services/progress";
import type { Bookmark, PersistedState, PersonalNote, ReadingPreferences, ThemeMode } from "@/types/quran";

type Action =
  | { type: "pref"; key: keyof ReadingPreferences; value: ReadingPreferences[keyof ReadingPreferences] }
  | { type: "toggle-bookmark"; surah: number; verse: number }
  | { type: "remove-bookmark"; surah: number; verse: number }
  | { type: "save-note"; surah: number; verse: number; text: string }
  | { type: "delete-note"; id: string }
  | { type: "read"; surah: number; verse: number }
  | { type: "last-read"; surah: number; verse: number }
  | { type: "hydrate"; state: PersistedState }
  | { type: "reset" };

function reducer(state: PersistedState, action: Action): PersistedState {
  switch (action.type) {
    case "pref":
      return {
        ...state,
        preferences: { ...state.preferences, [action.key]: action.value },
      };

    case "toggle-bookmark": {
      const exists = state.bookmarks.some(
        (bookmark) => bookmark.surah === action.surah && bookmark.verse === action.verse
      );
      return {
        ...state,
        bookmarks: exists
          ? state.bookmarks.filter(
              (bookmark) => !(bookmark.surah === action.surah && bookmark.verse === action.verse)
            )
          : [{ surah: action.surah, verse: action.verse, createdAt: Date.now() }, ...state.bookmarks],
      };
    }

    case "remove-bookmark":
      return {
        ...state,
        bookmarks: state.bookmarks.filter(
          (bookmark) => !(bookmark.surah === action.surah && bookmark.verse === action.verse)
        ),
      };

    case "save-note": {
      const existing = state.notes.find((note) => note.surah === action.surah && note.verse === action.verse);
      const text = action.text.trim();
      if (!text) {
        return {
          ...state,
          notes: state.notes.filter((note) => note.id !== existing?.id),
        };
      }
      if (existing) {
        return {
          ...state,
          notes: state.notes.map((note) =>
            note.id === existing.id ? { ...note, text, updatedAt: Date.now() } : note
          ),
        };
      }
      const newNote: PersonalNote = {
        id: `${action.surah}:${action.verse}:${Date.now()}`,
        surah: action.surah,
        verse: action.verse,
        text,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      return { ...state, notes: [newNote, ...state.notes] };
    }

    case "delete-note":
      return { ...state, notes: state.notes.filter((note) => note.id !== action.id) };

    case "read": {
      const today = isoDate();
      const key = verseKey(action.surah, action.verse);
      const dailyLog =
        state.dailyLog.date === today
          ? {
              date: today,
              verseKeys: state.dailyLog.verseKeys.includes(key)
                ? state.dailyLog.verseKeys
                : [...state.dailyLog.verseKeys, key],
            }
          : { date: today, verseKeys: [key] };

      return {
        ...state,
        dailyLog,
        readVerses: state.readVerses.includes(key) ? state.readVerses : [...state.readVerses, key],
        readingDays: state.readingDays.includes(today)
          ? state.readingDays
          : [...state.readingDays, today].slice(-730),
        // Catatan: posisi "terakhir dibaca" dikelola reader (scroll-spy + navigasi
        // eksplisit), bukan oleh penandaan kemajuan bacaan ayat yang terlihat di layar.
      };
    }

    case "last-read":
      return {
        ...state,
        lastRead: { surah: action.surah, verse: action.verse, updatedAt: Date.now() },
      };

    case "hydrate":
      return action.state;

    case "reset":
      return createInitialState();

    default:
      return state;
  }
}

export interface QuranStore {
  state: PersistedState;
  preferences: ReadingPreferences;
  bookmarks: Bookmark[];
  notes: PersonalNote[];
  setPreference: <K extends keyof ReadingPreferences>(key: K, value: ReadingPreferences[K]) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleBookmark: (surah: number, verse: number) => void;
  removeBookmark: (surah: number, verse: number) => void;
  isBookmarked: (surah: number, verse: number) => boolean;
  getNote: (surah: number, verse: number) => PersonalNote | undefined;
  saveNote: (surah: number, verse: number, text: string) => void;
  deleteNote: (id: string) => void;
  markRead: (surah: number, verse: number) => void;
  setLastRead: (surah: number, verse: number) => void;
  exportBackup: () => void;
  importBackup: (state: PersistedState) => void;
  resetAll: () => void;
  dailyCount: number;
  streak: number;
  surahProgress: (surah: number) => number;
  storageError: boolean;
  dismissStorageError: () => void;
}

const QuranContext = createContext<QuranStore | null>(null);

function computeStreak(days: string[]): number {
  if (days.length === 0) return 0;
  const set = new Set(days);
  const today = new Date();
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!set.has(isoDate(cursor))) {
    cursor = new Date(cursor.getTime() - 86_400_000);
  }
  let streak = 0;
  while (set.has(isoDate(cursor)) && streak < 3650) {
    streak += 1;
    cursor = new Date(cursor.getTime() - 86_400_000);
  }
  return streak;
}

export function QuranProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [storageError, setStorageError] = useState(false);
  const storageErrorDismissed = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = saveState(state);
      if (saved) {
        storageErrorDismissed.current = false;
        setStorageError(false);
      } else if (!storageErrorDismissed.current) {
        setStorageError(true);
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [state]);

  const dismissStorageError = useCallback(() => {
    storageErrorDismissed.current = true;
    setStorageError(false);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = state.preferences.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", state.preferences.theme === "dark" ? "#0A1512" : "#0C3B33");
    }
  }, [state.preferences.theme]);

  const setPreference = useCallback(
    <K extends keyof ReadingPreferences>(key: K, value: ReadingPreferences[K]) => {
      dispatch({ type: "pref", key, value });
    },
    []
  );

  const setTheme = useCallback((theme: ThemeMode) => {
    dispatch({ type: "pref", key: "theme", value: theme });
  }, []);

  const toggleBookmark = useCallback((surah: number, verse: number) => {
    dispatch({ type: "toggle-bookmark", surah, verse });
  }, []);

  const removeBookmark = useCallback((surah: number, verse: number) => {
    dispatch({ type: "remove-bookmark", surah, verse });
  }, []);

  const isBookmarked = useCallback(
    (surah: number, verse: number) =>
      state.bookmarks.some((bookmark) => bookmark.surah === surah && bookmark.verse === verse),
    [state.bookmarks]
  );

  const getNote = useCallback(
    (surah: number, verse: number) =>
      state.notes.find((note) => note.surah === surah && note.verse === verse),
    [state.notes]
  );

  const saveNote = useCallback((surah: number, verse: number, text: string) => {
    dispatch({ type: "save-note", surah, verse, text });
  }, []);

  const deleteNote = useCallback((id: string) => {
    dispatch({ type: "delete-note", id });
  }, []);

  const markRead = useCallback((surah: number, verse: number) => {
    dispatch({ type: "read", surah, verse });
  }, []);

  const setLastRead = useCallback((surah: number, verse: number) => {
    dispatch({ type: "last-read", surah, verse });
  }, []);

  const exportBackup = useCallback(() => downloadBackup(state), [state]);

  const importBackup = useCallback((next: PersistedState) => {
    dispatch({ type: "hydrate", state: next });
  }, []);

  const resetAll = useCallback(() => {
    dispatch({ type: "reset" });
  }, []);

  const dailyCount = state.dailyLog.date === isoDate() ? state.dailyLog.verseKeys.length : 0;

  const streak = useMemo(() => computeStreak(state.readingDays), [state.readingDays]);

  const surahProgress = useCallback(
    (surah: number) => calculateSurahProgress(state.readVerses, surah),
    [state.readVerses]
  );

  const value = useMemo<QuranStore>(
    () => ({
      state,
      preferences: state.preferences,
      bookmarks: [...state.bookmarks].sort((a, b) => b.createdAt - a.createdAt),
      notes: [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt),
      setPreference,
      setTheme,
      toggleBookmark,
      removeBookmark,
      isBookmarked,
      getNote,
      saveNote,
      deleteNote,
      markRead,
      setLastRead,
      exportBackup,
      importBackup,
      resetAll,
      dailyCount,
      streak,
      surahProgress,
      storageError,
      dismissStorageError,
    }),
    [
      state,
      setPreference,
      setTheme,
      toggleBookmark,
      removeBookmark,
      isBookmarked,
      getNote,
      saveNote,
      deleteNote,
      markRead,
      setLastRead,
      exportBackup,
      importBackup,
      resetAll,
      dailyCount,
      streak,
      surahProgress,
      storageError,
      dismissStorageError,
    ]
  );

  return <QuranContext.Provider value={value}>{children}</QuranContext.Provider>;
}

export function useQuran(): QuranStore {
  const context = useContext(QuranContext);
  if (!context) throw new Error("useQuran harus dipakai di dalam <QuranProvider>");
  return context;
}

export { DEFAULT_PREFERENCES };
