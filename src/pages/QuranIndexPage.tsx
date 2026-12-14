import { useMemo, useState } from "react";
import { BookOpen, Search, SlidersHorizontal, Wifi, X } from "lucide-react";
import { SurahCard } from "@/components/quran/SurahCard";
import { Badge } from "@/components/ui/primitives";
import { CORPUS_STATS } from "@/data/corpus-index";
import { SURAHS, isSurahAvailable } from "@/data/surahs";
import { normalizeLatin } from "@/data/verses";
import { navigate } from "@/hooks/use-hash-route";
import { useQuran } from "@/store/quran-store";
import { cn } from "@/utils/cn";

type Filter = "all" | "Makkiyah" | "Madaniyah" | "offline";

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "Semua" },
  { id: "offline", label: "Tersedia di beta" },
  { id: "Makkiyah", label: "Makkiyah" },
  { id: "Madaniyah", label: "Madaniyah" },
];

export function QuranIndexPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const { state } = useQuran();

  const results = useMemo(() => {
    const normalized = normalizeLatin(query);
    return SURAHS.filter((surah) => {
      if (filter === "Makkiyah" && surah.revelation !== "Makkiyah") return false;
      if (filter === "Madaniyah" && surah.revelation !== "Madaniyah") return false;
      if (filter === "offline" && !isSurahAvailable(surah.number)) return false;
      if (!normalized) return true;
      const haystack = normalizeLatin(
        `${surah.number} ${surah.name} ${surah.meaning} ${surah.arabicName} ${surah.revelation}`
      );
      return haystack.includes(normalized);
    });
  }, [query, filter]);

  const nextRead = state.lastRead;

  return (
    <div className="space-y-5 lg:space-y-6">
      <header>
        <div className="mb-2 flex items-center gap-2 text-[13.5px] font-bold uppercase tracking-[0.2em] text-gold">
          <span className="h-px w-6 bg-gold/50" />
          Mushaf digital
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-tight text-ink sm:text-[32px]">
              Al-Qur'an
            </h1>
            <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-muted">
              Daftar 114 surah tersedia. {CORPUS_STATS.betaSurahs} surah yang terjemahannya lengkap dapat
              dibaca di beta (belum terverifikasi); surah lain ditandai terjemahannya belum lengkap.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="brand">
              <BookOpen size={10} /> {SURAHS.length} surah
            </Badge>
            <Badge tone="success">
              <Wifi size={10} /> {CORPUS_STATS.betaSurahs} surah beta
            </Badge>
            <Badge tone="outline">{CORPUS_STATS.betaVerses} ayat beta</Badge>
          </div>
        </div>
      </header>

      {nextRead ? (
        <button
          type="button"
          onClick={() => navigate(`/baca/${nextRead.surah}/${nextRead.verse}`)}
          className="group flex w-full flex-wrap items-center gap-3 rounded-xl border border-gold/30 bg-gold-soft/35 px-4 py-3 text-left transition-colors hover:border-gold/60"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-gold">
            <BookOpen size={14} />
          </span>
          <span className="text-[14px] font-semibold text-ink">Lanjutkan bacaan terakhir</span>
          <span className="text-[13.5px] text-muted">
            Surah {nextRead.surah} · Ayat {nextRead.verse}
          </span>
          <span className="ml-auto text-[13.5px] font-semibold text-gold transition-transform group-hover:translate-x-0.5">
            Buka →
          </span>
        </button>
      ) : null}

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {[36, 18, 1, 67, 93, 112].map((number) => {
          const surah = SURAHS.find((item) => item.number === number);
          if (!surah) return null;
          return <SurahCard key={number} surah={surah} variant="compact" />;
        })}
      </div>

      <div className="sticky top-[72px] z-20 -mx-4 border-y border-line bg-canvas/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:top-[80px] lg:mx-0 lg:rounded-xl lg:border lg:px-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama surah atau nomor…"
              aria-label="Filter surah"
              className="min-h-[52px] w-full rounded-lg border border-line bg-surface pl-10 pr-12 text-base text-ink placeholder:text-faint focus:border-gold focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus filter"
                className="touch-target absolute right-1 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-lg text-faint hover:text-ink"
              >
                <X size={14} />
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Saring daftar surah">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
                className={cn(
                  "shrink-0 rounded-lg px-3.5 py-2 text-[14.5px] font-semibold transition-colors",
                  filter === item.id ? "bg-brand text-brand-ink" : "text-muted hover:bg-sunken hover:text-ink"
                )}
              >
                {item.label}
              </button>
            ))}
            <span className="ml-1 hidden items-center gap-1 text-[13.5px] text-faint md:flex">
              <SlidersHorizontal size={11} /> {results.length} hasil
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-3 min-[520px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4">
        {results.map((surah) => (
          <SurahCard key={surah.number} surah={surah} />
        ))}
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface/60 py-14 text-center">
          <p className="font-serif text-lg font-semibold text-ink">Surah tidak ditemukan</p>
          <p className="mx-auto mt-1.5 max-w-sm text-[14px] leading-relaxed text-muted">
            Coba kata kunci lain atau ubah filter. Pencarian ayat lengkap tersedia melalui tombol pencarian di
            bilah atas.
          </p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-sunken/40 px-4 py-3 text-[13.5px] text-muted">
        <span>
          Metadata 114 surah tersedia. Korpus beta berisi {CORPUS_STATS.betaSurahs} surah lengkap dan belum
          terverifikasi; {CORPUS_STATS.incompleteSurahs} surah belum lengkap dan Al-A'raf ditahan menunggu
          keputusan catatan kaki.
        </span>
        <button
          type="button"
          onClick={() => navigate("/terjemahan")}
          className="font-semibold text-brand hover:opacity-75"
        >
          Status terjemahan TAMSURA →
        </button>
      </div>
    </div>
  );
}
