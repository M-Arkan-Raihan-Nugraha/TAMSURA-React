import { useEffect, useState } from "react";
import { getSurahMeta } from "@/data/surahs";
import type { PageName, Route } from "@/types/quran";

const PAGE_MAP: Record<string, PageName> = {
  "": "home",
  surah: "surah",
  baca: "reader",
  bookmark: "bookmark",
  catatan: "notes",
  terjemahan: "translation",
  pengaturan: "settings",
  tentang: "about",
  privasi: "privacy",
};

function parseCanonicalPositiveInteger(segment: string | undefined): number | null {
  if (!segment || !/^[1-9]\d*$/.test(segment)) return null;
  const value = Number(segment);
  return Number.isSafeInteger(value) ? value : null;
}

export function parseHash(hash: string): Route {
  if (hash.includes("?")) return { page: "notfound", hash };
  const clean = hash.replace(/^#\/?/, "");
  const segments = clean === "" ? [] : clean.split("/");
  if (segments.some((segment) => segment === "")) return { page: "notfound", hash };

  const page = PAGE_MAP[segments[0] ?? ""];
  if (!page) return { page: "notfound", hash };

  if (page === "reader") {
    if (segments.length < 2 || segments.length > 3) return { page: "notfound", hash };
    const surah = parseCanonicalPositiveInteger(segments[1]);
    const meta = surah === null ? undefined : getSurahMeta(surah);
    if (!meta) return { page: "notfound", hash };

    let verse: number | undefined;
    if (segments.length === 3) {
      const parsedVerse = parseCanonicalPositiveInteger(segments[2]);
      if (parsedVerse === null || parsedVerse > meta.verseCount) {
        return { page: "notfound", hash };
      }
      verse = parsedVerse;
    }

    return { page, surah: meta.number, verse, hash };
  }

  if (segments.length > 1) return { page: "notfound", hash };
  return { page, hash };
}

export function navigate(path: string): void {
  const next = path.startsWith("#") ? path : `#${path.startsWith("/") ? path : `/${path}`}`;
  if (window.location.hash === next) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  window.location.hash = next;
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() =>
    parseHash(typeof window === "undefined" ? "" : window.location.hash)
  );

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    if (!window.location.hash) {
      window.history.replaceState(null, "", "#/");
    }
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}

const TITLES: Record<PageName, string> = {
  home: "Beranda",
  surah: "Al-Qur'an",
  reader: "Baca",
  bookmark: "Bookmark",
  notes: "Catatan",
  translation: "Terjemahan TAMSURA",
  settings: "Pengaturan",
  about: "Tentang TAMSURA",
  privacy: "Privasi",
  notfound: "Tidak ditemukan",
};

export function titleForRoute(route: Route): string {
  if (route.page === "reader" && route.surah) return `Surah ${route.surah}`;
  return TITLES[route.page];
}
