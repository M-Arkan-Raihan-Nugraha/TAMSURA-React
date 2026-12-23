import { useEffect, useState } from "react";
import { isSurahAvailable } from "@/data/surahs";
import type { FootnoteEntry } from "@/data/verses";
import type { Verse } from "@/types/quran";

/**
 * Pemuatan korpus beta per surah dari `public/data/corpus/`.
 * Data tidak dibundel ke shell awal; berkas surah dimuat saat dibuka dan
 * kemudian disimpan service worker untuk akses tanpa internet berikutnya.
 */

export interface SurahCorpusFile {
  corpusVersion: string;
  surah: number;
  status: string;
  verificationStatus: string;
  verses: Verse[];
}

export interface SearchIndexFile {
  corpusVersion: string;
  scope: string;
  surahs: number[];
  verses: Array<[number, number, string, string]>;
}

export interface FootnotesFile {
  corpusVersion: string;
  scope: string;
  entries: FootnoteEntry[];
}

const cache = new Map<string, Promise<unknown>>();

function corpusUrl(file: string): string {
  const base = import.meta.env.BASE_URL || "./";
  return `${base.endsWith("/") ? base : `${base}/`}data/corpus/${file}`;
}

function loadJson<T>(file: string): Promise<T> {
  const cached = cache.get(file);
  if (cached) return cached as Promise<T>;
  const promise = fetch(corpusUrl(file)).then(async (response) => {
    if (!response.ok) throw new Error(`Gagal memuat data korpus (${response.status}).`);
    return (await response.json()) as T;
  });
  cache.set(file, promise);
  promise.catch(() => cache.delete(file));
  return promise;
}

export function loadSurahVerses(surah: number): Promise<Verse[]> {
  if (!isSurahAvailable(surah)) return Promise.resolve([]);
  const file = `surah-${String(surah).padStart(3, "0")}.json`;
  return loadJson<SurahCorpusFile>(file).then((data) => {
    if (data.surah !== surah || !Array.isArray(data.verses)) {
      throw new Error("Data surah tidak valid.");
    }
    return data.verses;
  });
}

export async function loadVerse(surah: number, verse: number): Promise<Verse | undefined> {
  const verses = await loadSurahVerses(surah);
  return verses.find((item) => item.number === verse);
}

export function loadSearchIndex(): Promise<SearchIndexFile> {
  return loadJson<SearchIndexFile>("search-index.json");
}

/** Nama cache data korpus; harus sama dengan DATA_CACHE di public/sw.js. */
export const DATA_CACHE_NAME = "tamsura-data-v1";
/** Cache data sebelum penggantian nama TAMSR -> TAMSURA (14 Desember 2026). */
export const LEGACY_DATA_CACHE_NAME = "tamsr-data-v1";

/**
 * Nomor surah yang data korpusnya benar-benar tersimpan di cache
 * perangkat (pernah dibuka/dimuat), untuk status "tersedia tanpa
 * internet" yang jujur. Mengembalikan null bila Cache Storage tidak
 * tersedia sehingga pemanggil tidak mengklaim apa pun.
 */
export async function getCachedSurahNumbers(): Promise<Set<number> | null> {
  if (typeof caches === "undefined") return null;
  try {
    const cache = await caches.open(DATA_CACHE_NAME);
    const keys = [...(await cache.keys())];
    if (await caches.has(LEGACY_DATA_CACHE_NAME)) {
      const legacyCache = await caches.open(LEGACY_DATA_CACHE_NAME);
      keys.push(...(await legacyCache.keys()));
    }
    const numbers = new Set<number>();
    for (const request of keys) {
      const match = new URL(request.url).pathname.match(/surah-(\d{3})\.json$/);
      if (match) numbers.add(Number(match[1]));
    }
    return numbers;
  } catch {
    return null;
  }
}

export interface CorpusManifestSurah {
  number: number;
  legacyName: string;
  verseCount: number;
  status: string;
  emptyTranslations: number;
  file: string | null;
  checksum: string | null;
}

export interface CorpusManifestFile {
  corpusVersion: string;
  surahs: CorpusManifestSurah[];
}

export function loadCorpusManifest(): Promise<CorpusManifestFile> {
  return loadJson<CorpusManifestFile>("manifest.json");
}

export function loadFootnotesIndex(): Promise<FootnoteEntry[]> {
  return loadJson<FootnotesFile>("footnotes.json").then((data) => data.entries);
}

export type LoadState<T> =
  | { status: "loading"; data: null; error: null }
  | { status: "ready"; data: T; error: null }
  | { status: "error"; data: null; error: string };

export function useSurahVerses(surah: number): LoadState<Verse[]> {
  const [result, setResult] = useState<{ surah: number; state: LoadState<Verse[]> } | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadSurahVerses(surah)
      .then((verses) => {
        if (!cancelled) setResult({ surah, state: { status: "ready", data: verses, error: null } });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setResult({
            surah,
            state: {
              status: "error",
              data: null,
              error: error instanceof Error ? error.message : "Gagal memuat surah.",
            },
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [surah]);

  return result?.surah === surah ? result.state : { status: "loading", data: null, error: null };
}

export function useFootnotesIndex(enabled = true): LoadState<FootnoteEntry[]> {
  const [state, setState] = useState<LoadState<FootnoteEntry[]>>({
    status: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    loadFootnotesIndex()
      .then((entries) => {
        if (!cancelled) setState({ status: "ready", data: entries, error: null });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            data: null,
            error: error instanceof Error ? error.message : "Gagal memuat catatan kaki.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return state;
}
