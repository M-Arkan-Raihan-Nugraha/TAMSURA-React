import { afterEach, describe, expect, it, vi } from "vitest";
import {
  LEGACY_STORAGE_KEY,
  LEGACY_TAMSR_STORAGE_KEY,
  MAX_BACKUP_BYTES,
  STORAGE_KEY,
  createInitialState,
  loadState,
  parseBackup,
  parseBackupResult,
  sanitizeState,
  saveState,
  serializeState,
} from "@/services/storage";
import type { PersistedState } from "@/types/quran";

function validState(): PersistedState {
  const state = createInitialState();
  state.bookmarks = [{ surah: 2, verse: 255, createdAt: 123 }];
  state.notes = [
    {
      id: "2:255:123",
      surah: 2,
      verse: 255,
      text: "Catatan pribadi",
      createdAt: 123,
      updatedAt: 456,
    },
  ];
  state.lastRead = { surah: 2, verse: 255, updatedAt: 456 };
  state.dailyLog = { date: "2026-12-11", verseKeys: ["2:255"] };
  state.readVerses = ["2:255"];
  state.readingDays = ["2026-12-11"];
  return state;
}

function installLocalStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  const localStorage = {
    getItem: vi.fn((key: string) => values.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, value);
    }),
    removeItem: vi.fn((key: string) => {
      values.delete(key);
    }),
  };
  vi.stubGlobal("window", { localStorage });
  return { values, localStorage };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("sanitizeState", () => {
  it("mempertahankan data valid dan membuang referensi rusak", () => {
    const state = validState();
    const sanitized = sanitizeState({
      ...state,
      preferences: { ...state.preferences, theme: "ungu", arabicSize: 999 },
      bookmarks: [...state.bookmarks, { surah: 2, verse: 999, createdAt: 1 }],
      notes: [...state.notes, { id: "rusak", surah: 999, verse: 1, text: "x" }],
      readVerses: ["2:255", "2:999", "bukan-ayat"],
    });

    expect(sanitized.preferences.theme).toBe("light");
    expect(sanitized.preferences.arabicSize).toBe(56);
    expect(sanitized.bookmarks).toEqual(state.bookmarks);
    expect(sanitized.notes).toEqual(state.notes);
    expect(sanitized.readVerses).toEqual(["2:255"]);
  });
});

describe("migrasi storage", () => {
  it("memindahkan kunci lama ke kunci TAMSURA lalu menghapus kunci lama", () => {
    const state = validState();
    const { values } = installLocalStorage({ [LEGACY_STORAGE_KEY]: JSON.stringify(state) });

    expect(loadState()).toEqual(state);
    expect(values.has(STORAGE_KEY)).toBe(true);
    expect(values.has(LEGACY_STORAGE_KEY)).toBe(false);
  });

  it("memindahkan kunci TAMSR ke kunci TAMSURA tanpa kehilangan data", () => {
    const state = validState();
    const { values } = installLocalStorage({
      [LEGACY_TAMSR_STORAGE_KEY]: JSON.stringify(state),
    });

    expect(loadState()).toEqual(state);
    expect(JSON.parse(values.get(STORAGE_KEY) ?? "{}")).toEqual(state);
    expect(values.has(LEGACY_TAMSR_STORAGE_KEY)).toBe(false);
  });

  it("tidak menghapus kunci lama bila penulisan kunci baru gagal", () => {
    const state = validState();
    const { values, localStorage } = installLocalStorage({
      [LEGACY_STORAGE_KEY]: JSON.stringify(state),
    });
    localStorage.setItem.mockImplementation(() => {
      throw new Error("quota");
    });
    vi.spyOn(console, "info").mockImplementation(() => undefined);

    expect(loadState()).toEqual(state);
    expect(values.has(LEGACY_STORAGE_KEY)).toBe(true);
    expect(values.has(STORAGE_KEY)).toBe(false);
  });

  it("saveState melaporkan kegagalan localStorage", () => {
    const { localStorage } = installLocalStorage();
    localStorage.setItem.mockImplementation(() => {
      throw new Error("quota");
    });
    vi.spyOn(console, "info").mockImplementation(() => undefined);

    expect(saveState(validState())).toBe(false);
  });
});

describe("impor backup", () => {
  it("menerima backup TAMSURA dan backup lama sebelum penggantian nama", () => {
    const state = validState();
    expect(parseBackup(serializeState(state))).toEqual(state);
    expect(JSON.parse(serializeState(state)).app).toBe("tamsura");
    expect(
      parseBackup(JSON.stringify({ app: "tamsr", exportedAt: "2026-12-11T00:00:00.000Z", state }))
    ).toEqual(state);
    expect(
      parseBackup(JSON.stringify({ app: "bayan", exportedAt: "2026-12-11T00:00:00.000Z", state }))
    ).toEqual(state);
  });

  it("menolak JSON rusak dan aplikasi lain", () => {
    expect(parseBackupResult("{rusak").ok).toBe(false);
    expect(
      parseBackupResult(
        JSON.stringify({ app: "lain", exportedAt: "2026-12-11T00:00:00.000Z", state: validState() })
      ).ok
    ).toBe(false);
  });

  it.each([
    ["bookmark bukan array", { bookmarks: {} }],
    ["bookmark di luar rentang", { bookmarks: [{ surah: 2, verse: 287, createdAt: 1 }] }],
    [
      "bookmark duplikat",
      {
        bookmarks: [
          { surah: 1, verse: 1, createdAt: 1 },
          { surah: 1, verse: 1, createdAt: 2 },
        ],
      },
    ],
    [
      "catatan tanpa teks",
      { notes: [{ id: "x", surah: 1, verse: 1, text: "", createdAt: 1, updatedAt: 1 }] },
    ],
    [
      "catatan referensi rusak",
      { notes: [{ id: "x", surah: 114, verse: 7, text: "x", createdAt: 1, updatedAt: 1 }] },
    ],
    ["preferensi rusak", { preferences: { ...validState().preferences, dailyTarget: 0 } }],
    ["lastRead rusak", { lastRead: { surah: 1, verse: 8, updatedAt: 1 } }],
    ["readVerses rusak", { readVerses: ["1:8"] }],
    ["tanggal rusak", { readingDays: ["2026-02-30"] }],
    ["field asing", { fieldAsing: true }],
  ])("menolak backup dengan %s", (_label, patch) => {
    const state = { ...validState(), ...patch };
    const raw = JSON.stringify({
      app: "tamsura",
      exportedAt: "2026-12-11T00:00:00.000Z",
      state,
    });
    expect(parseBackupResult(raw).ok).toBe(false);
  });

  it("menolak backup yang melewati batas ukuran", () => {
    const result = parseBackupResult(" ".repeat(MAX_BACKUP_BYTES + 1));
    expect(result).toEqual({
      ok: false,
      error: "Berkas cadangan terlalu besar (maksimal 1 MB).",
    });
  });
});
