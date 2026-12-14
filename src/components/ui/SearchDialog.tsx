import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowUpRight, BookOpen, CornerDownLeft, Search, Sparkles, WifiOff, X } from "lucide-react";
import { CORPUS_STATS } from "@/data/corpus-index";
import { getCachedSurahNumbers, loadSearchIndex } from "@/services/corpus";
import { buildSearchRecords, highlightParts, searchQuran, type VerseSearchRecord } from "@/services/search";
import { useOverlayBehaviour } from "@/components/ui/use-overlay";
import { SURAHS } from "@/data/surahs";
import { navigate } from "@/hooks/use-hash-route";
import { cn } from "@/utils/cn";

const SUGGESTIONS = [
  { label: "Al-Fatihah", surah: 1 },
  { label: "Al-Kahf", surah: 18 },
  { label: "Ya-Sin", surah: 36 },
  { label: "Al-Mulk", surah: 67 },
  { label: "Ad-Duha", surah: 93 },
];

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useOverlayBehaviour(open, onClose);
  const titleId = useId();

  const [records, setRecords] = useState<VerseSearchRecord[]>([]);
  const [indexState, setIndexState] = useState<"loading" | "ready" | "error">("loading");
  const [cachedSurahs, setCachedSurahs] = useState<ReadonlySet<number> | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getCachedSurahNumbers().then((cached) => {
      if (!cancelled) setCachedSurahs(cached);
    });
    loadSearchIndex()
      .then((index) => {
        if (cancelled) return;
        setRecords(buildSearchRecords(index));
        setIndexState("ready");
      })
      .catch(() => {
        if (!cancelled) setIndexState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const results = useMemo(
    () => searchQuran(query, records, 9, { cachedSurahs }),
    [query, records, cachedSurahs]
  );
  const showSuggestions = query.trim().length < 2 && !/^\d$/.test(query.trim());

  const updateQuery = (value: string) => {
    setQuery(value);
    setActive(0);
  };

  if (!open) return null;

  const openHit = (hit: (typeof results)[number]) => {
    if (hit.disabled) return;
    navigate(hit.verse !== undefined ? `/baca/${hit.surah}/${hit.verse}` : `/baca/${hit.surah}`);
    onClose();
  };

  const openSurah = (number: number) => {
    navigate(`/baca/${number}`);
    onClose();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => Math.min(results.length - 1, current + 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(0, current - 1));
    }
    if (event.key === "Enter") {
      const hit = results[active];
      if (hit) openHit(hit);
      else if (query.trim()) {
        const surah = SURAHS.find((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()));
        if (surah) openSurah(surah.number);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[8vh] sm:pt-[12vh]">
      <div
        className="animate-fade-in absolute inset-0 bg-[#06120e]/55 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-sheet-in relative max-h-[86dvh] w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        onKeyDown={onKeyDown}
      >
        <h2 id={titleId} className="sr-only">
          Pencarian Al-Qur&apos;an
        </h2>
        <div className="flex items-center gap-2 border-b border-line px-3 py-2 sm:px-4">
          <Search size={18} className="shrink-0 text-gold" />
          <input
            ref={inputRef}
            data-autofocus
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder="Cari surah atau ayat…"
            aria-label="Kata kunci pencarian"
            className="min-h-12 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-faint focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => updateQuery("")}
              aria-label="Bersihkan pencarian"
              className="touch-target flex shrink-0 items-center justify-center rounded-lg text-faint hover:bg-sunken hover:text-ink"
            >
              <X size={20} aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            className="touch-target shrink-0 rounded-lg px-3 text-[15px] font-semibold text-ink hover:bg-sunken"
          >
            Tutup
          </button>
        </div>

        <div className="no-scrollbar max-h-[58vh] overflow-y-auto p-2">
          {showSuggestions ? (
            <div className="p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[13.5px] font-bold uppercase tracking-[0.14em] text-faint">
                <Sparkles size={12} className="text-gold" />
                Mulai dari surah favorit
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((item) => (
                  <button
                    key={item.surah}
                    type="button"
                    onClick={() => openSurah(item.surah)}
                    className="touch-target rounded-full border border-line bg-canvas px-4 text-[15px] font-semibold text-ink transition-colors hover:border-gold/50 hover:bg-gold-soft/50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="mt-5 rounded-xl border border-line bg-canvas/60 p-3.5 text-[14px] leading-relaxed text-muted">
                <span className="font-semibold text-ink">Pencarian korpus beta.</span> Indeks mencakup nama
                114 surah dan isi {CORPUS_STATS.betaSurahs} surah beta yang terjemahannya lengkap. Surah yang
                belum lengkap belum ikut dicari isinya. Untuk ayat tertentu, tulis misalnya{" "}
                <span className="font-semibold text-ink">2:255</span> atau{" "}
                <span className="font-semibold text-ink">Al-Baqarah 255</span>.
              </div>
            </div>
          ) : indexState === "loading" ? (
            <div className="px-4 py-10 text-center" role="status">
              <p className="text-[15px] font-semibold text-ink">Memuat indeks pencarian beta…</p>
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="font-serif text-[15px] font-semibold text-ink">Belum ada hasil untuk “{query}”</p>
              <p className="mx-auto mt-1.5 max-w-sm text-[14px] leading-relaxed text-muted">
                Coba kata lain atau nama surah. Pencarian isi hanya mencakup {CORPUS_STATS.betaSurahs} surah
                beta; surah yang terjemahannya belum lengkap belum ikut dicari.
              </p>
            </div>
          ) : (
            <div>
              <div
                role="status"
                className="px-3 pb-1 pt-2 text-[13.5px] font-bold uppercase tracking-[0.14em] text-faint"
              >
                {results.length} hasil ditemukan
              </div>
              {results.map((hit, index) => (
                <button
                  key={`${hit.kind}-${hit.surah}-${hit.verse ?? "s"}`}
                  type="button"
                  aria-disabled={hit.disabled || undefined}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => openHit(hit)}
                  className={cn(
                    "flex min-h-14 w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors",
                    index === active ? "bg-brand-soft/80" : "hover:bg-sunken"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      hit.kind === "surah" ? "bg-brand text-brand-ink" : "bg-gold-soft text-gold"
                    )}
                  >
                    {hit.kind === "surah" ? (
                      <BookOpen size={14} />
                    ) : (
                      <span className="font-mono text-[13.5px] font-bold">{hit.verse}</span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[14.5px] font-semibold text-ink">{hit.title}</span>
                      <span className="ml-auto shrink-0 text-faint">
                        <ArrowUpRight size={13} />
                      </span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[14px] leading-relaxed text-muted">
                      {highlightParts(hit.snippet, query).map((part, partIndex) =>
                        part.match ? (
                          <mark
                            key={partIndex}
                            className="rounded-sm bg-gold-soft px-0.5 font-semibold text-ink"
                          >
                            {part.text}
                          </mark>
                        ) : (
                          <span key={partIndex}>{part.text}</span>
                        )
                      )}
                    </span>
                    {hit.offline === true ? (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[12.5px] font-bold text-brand">
                        <WifiOff size={12} aria-hidden="true" /> Tersedia tanpa internet
                      </span>
                    ) : hit.offline === false && hit.availability === "beta" ? (
                      <span className="mt-1 inline-flex items-center rounded-full bg-sunken px-2 py-0.5 text-[12.5px] font-semibold text-muted">
                        Perlu internet pertama kali dibuka
                      </span>
                    ) : null}
                  </span>
                  {hit.arabic ? (
                    <span className="arabic mt-0.5 hidden max-w-[92px] truncate text-[16px] text-ink sm:block">
                      {hit.arabic}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="hidden items-center justify-between gap-3 border-t border-line bg-canvas/60 px-4 py-2.5 text-[13.5px] text-faint sm:flex">
          <span className="flex items-center gap-1.5">
            <span className="rounded border border-line px-1 py-0.5">↑</span>
            <span className="rounded border border-line px-1 py-0.5">↓</span>
            pilih hasil
          </span>
          <span className="flex items-center gap-1.5">
            <CornerDownLeft size={11} /> buka
          </span>
          <span className="hidden sm:inline">
            {indexState === "loading"
              ? "Memuat indeks beta…"
              : indexState === "error"
                ? "Indeks beta gagal dimuat"
                : `Korpus beta ${CORPUS_STATS.betaSurahs} surah · belum terverifikasi`}
          </span>
        </div>
      </div>
    </div>
  );
}
