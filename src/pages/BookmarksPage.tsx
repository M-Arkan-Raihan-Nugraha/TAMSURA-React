import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BookMarked, BookOpen, Search, Trash2, X } from "lucide-react";
import { SurahStar, EmptyState } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { getSurahMeta, isSurahAvailable } from "@/data/surahs";
import { normalizeLatin, plainTranslation, verseKey } from "@/data/verses";
import { loadSurahVerses } from "@/services/corpus";
import type { Verse } from "@/types/quran";
import { navigate } from "@/hooks/use-hash-route";
import { useQuran } from "@/store/quran-store";
import { relativeTime } from "@/utils/date";

export function BookmarksPage() {
  const { bookmarks, removeBookmark, state } = useQuran();
  const { showToast } = useToast();
  const [query, setQuery] = useState("");
  const [verseMap, setVerseMap] = useState<Record<string, Verse>>({});

  useEffect(() => {
    let cancelled = false;
    const surahs = [...new Set(bookmarks.map((bookmark) => bookmark.surah))].filter(isSurahAvailable);
    Promise.all(surahs.map((surah) => loadSurahVerses(surah).catch(() => [])))
      .then((groups) => {
        if (cancelled) return;
        const map: Record<string, Verse> = {};
        for (const verse of groups.flat()) map[verseKey(verse.surah, verse.number)] = verse;
        setVerseMap(map);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [bookmarks]);

  const filtered = useMemo(() => {
    const normalized = normalizeLatin(query);
    if (!normalized) return bookmarks;
    return bookmarks.filter((bookmark) => {
      const meta = getSurahMeta(bookmark.surah);
      const verse = verseMap[verseKey(bookmark.surah, bookmark.verse)];
      const haystack = normalizeLatin(
        `${meta?.name ?? ""} ${meta?.meaning ?? ""} ${bookmark.surah} ${bookmark.verse} ${plainTranslation(verse?.translation ?? "")}`
      );
      return haystack.includes(normalized);
    });
  }, [bookmarks, query, verseMap]);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[13.5px] font-bold uppercase tracking-[0.2em] text-gold">
            <span className="h-px w-6 bg-gold/50" /> Koleksi pribadi
          </div>
          <h1 className="font-serif text-[28px] font-semibold tracking-tight text-ink sm:text-[32px]">
            Ayat tersimpan
          </h1>
          <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-muted">
            Ayat-ayat yang kamu simpan untuk kembali dibaca. Semuanya tersimpan di perangkat ini di perangkat
            ini.
          </p>
        </div>
        <div className="flex gap-2">
          <span className="rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] font-semibold text-ink">
            {bookmarks.length} tersimpan
          </span>
          {state.lastRead ? (
            <button
              type="button"
              onClick={() => navigate(`/baca/${state.lastRead?.surah}/${state.lastRead?.verse}`)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-[13.5px] font-semibold text-brand-ink transition-opacity hover:opacity-90"
            >
              <BookOpen size={12} /> Lanjutkan
            </button>
          ) : null}
        </div>
      </header>

      {bookmarks.length > 0 ? (
        <div className="relative">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari ayat tersimpan…"
            aria-label="Cari ayat tersimpan"
            className="min-h-12 w-full rounded-xl border border-line bg-surface pl-10 pr-12 text-base text-ink placeholder:text-faint focus:border-gold focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-faint hover:text-ink"
            >
              <X size={14} />
            </button>
          ) : null}
        </div>
      ) : null}

      {bookmarks.length === 0 ? (
        <EmptyState
          icon={<BookMarked size={22} />}
          title="Belum ada ayat yang disimpan"
          description="Ketuk tombol Simpan pada ayat mana pun. Ayat yang menyentuh hatimu dapat ditemukan kembali di sini."
          action={
            <button
              type="button"
              onClick={() => navigate("/surah")}
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink"
            >
              <BookOpen size={13} /> Jelajahi surah
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line py-14 text-center">
          <p className="font-serif text-lg font-semibold text-ink">Tidak ada ayat tersimpan yang cocok</p>
          <p className="mt-1 text-[14px] text-muted">Coba kata kunci lain.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((bookmark) => {
            const meta = getSurahMeta(bookmark.surah);
            const verse = verseMap[verseKey(bookmark.surah, bookmark.verse)];
            return (
              <article
                key={`${bookmark.surah}-${bookmark.verse}`}
                className="group rounded-xl border border-line bg-surface p-4 transition-colors hover:border-gold/40 sm:p-5"
              >
                <div className="flex items-start gap-3.5">
                  <SurahStar number={bookmark.surah} size={38} tone="gold" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/baca/${bookmark.surah}/${bookmark.verse}`)}
                        className="text-[14.5px] font-semibold text-ink hover:text-brand"
                      >
                        {meta?.name ?? `Surah ${bookmark.surah}`} · Ayat {bookmark.verse}
                      </button>
                      <span className="text-[13.5px] text-faint">{meta?.revelation}</span>
                      <span className="ml-auto text-[13.5px] text-faint">
                        {relativeTime(bookmark.createdAt)}
                      </span>
                    </div>
                    {verse ? (
                      <>
                        <p
                          dir="rtl"
                          lang="ar"
                          className="arabic mt-2 line-clamp-1 text-[21px] leading-[1.9] text-ink"
                        >
                          {verse.arabic}
                        </p>
                        <p className="mt-1.5 line-clamp-2 font-serif text-[14.5px] leading-relaxed text-muted">
                          {plainTranslation(verse.translation)}
                        </p>
                      </>
                    ) : (
                      <p className="mt-2 text-[14px] text-muted">
                        {isSurahAvailable(bookmark.surah)
                          ? "Memuat teks ayat dari korpus beta…"
                          : "Surah ini belum tersedia di korpus beta. Simpanan tetap ada."}
                      </p>
                    )}
                    <div className="mt-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/baca/${bookmark.surah}/${bookmark.verse}`)}
                        className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-brand-soft px-4 text-[14.5px] font-semibold text-brand transition-colors hover:bg-brand-soft/70"
                      >
                        Buka ayat <ArrowUpRight size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeBookmark(bookmark.surah, bookmark.verse);
                          showToast("Ayat dihapus dari simpanan.", "info");
                        }}
                        className="touch-target inline-flex items-center gap-1.5 rounded-lg px-4 text-[14.5px] font-medium text-faint transition-colors hover:bg-red-500/10 hover:text-red-700 dark:text-red-400"
                      >
                        <Trash2 size={16} aria-hidden="true" /> Hapus
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
