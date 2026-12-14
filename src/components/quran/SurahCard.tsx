import { ArrowUpRight, BookOpen, WifiOff } from "lucide-react";
import { SurahStar } from "@/components/ui/primitives";
import { getSurahCorpusStatus, isSurahAvailable } from "@/data/surahs";
import { navigate } from "@/hooks/use-hash-route";
import type { SurahMeta } from "@/types/quran";
import { cn } from "@/utils/cn";

export function SurahCard({
  surah,
  variant = "default",
  progress,
}: {
  surah: SurahMeta;
  variant?: "default" | "compact";
  progress?: number;
}) {
  const available = isSurahAvailable(surah.number);
  const status = getSurahCorpusStatus(surah.number);
  const statusLabel = available
    ? "Tersedia di beta"
    : status === "held-footnote"
      ? "Menunggu keputusan catatan kaki"
      : "Terjemahan belum lengkap";

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={() => navigate(`/baca/${surah.number}`)}
        className="group flex w-full items-center gap-3.5 rounded-xl border border-line bg-surface px-3.5 py-3 text-left hover-lift hover:border-gold/40"
      >
        <SurahStar number={surah.number} size={36} tone={available ? "brand" : "gold"} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[15px] font-semibold leading-snug text-ink">{surah.name}</span>
            {available ? (
              <span
                className="h-1 w-1 shrink-0 rounded-full bg-emerald-500"
                title="Tersedia di korpus beta"
              />
            ) : null}
          </div>
          <div className="mt-0.5 text-[13.5px] leading-snug text-muted">
            {surah.meaning} · {surah.verseCount} ayat
            <span className="sr-only"> · {statusLabel}</span>
          </div>
        </div>
        <span className="arabic shrink-0 text-[20px] leading-none text-muted transition-colors group-hover:text-gold">
          {surah.arabicName}
        </span>
        <ArrowUpRight
          size={13}
          className="shrink-0 text-faint transition-transform group-hover:-translate-y-0.5"
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => navigate(`/baca/${surah.number}`)}
      className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-line bg-surface p-4 text-left hover-lift hover:border-gold/40 hover:shadow-[0_18px_40px_-28px_rgba(20,45,36,0.45)] sm:p-5"
    >
      <div
        className="pattern-arabesque pointer-events-none absolute -right-8 -top-10 h-32 w-32 opacity-[0.18] transition-opacity group-hover:opacity-[0.28] dark:opacity-[0.08]"
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between">
        <SurahStar number={surah.number} size={40} tone={available ? "brand" : "gold"} />
        <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-line/80 bg-canvas/80 px-2.5 py-1 text-[12.5px] font-semibold uppercase tracking-[0.04em] text-muted">
          {available ? (
            <BookOpen size={9} className="text-emerald-600 dark:text-emerald-400" />
          ) : (
            <WifiOff size={9} className="text-gold" />
          )}
          {statusLabel}
        </span>
      </div>

      <div className="relative mt-4 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-serif text-[18px] font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-brand">
            {surah.name}
          </h3>
          <p className="mt-0.5 text-[14px] leading-snug text-muted">{surah.meaning}</p>
        </div>
        <span className="arabic shrink-0 text-[26px] leading-none text-gold/90">{surah.arabicName}</span>
      </div>

      <div className="relative mt-4 flex items-center justify-between border-t border-line/70 pt-3">
        <span className="whitespace-nowrap text-[13.5px] font-medium uppercase tracking-[0.06em] text-faint">
          {surah.revelation} · {surah.verseCount} ayat
        </span>
        {typeof progress === "number" && progress > 0 ? (
          <span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-brand">
            <span className="h-1 w-8 overflow-hidden rounded-full bg-line">
              <span className="block h-full rounded-full bg-brand" style={{ width: `${progress}%` }} />
            </span>
            {progress}%
          </span>
        ) : (
          <span
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-full border border-line text-faint transition-all group-hover:border-gold/50 group-hover:text-gold"
            )}
          >
            <ArrowUpRight size={12} />
          </span>
        )}
      </div>
    </button>
  );
}

export function UnavailableNotice({ surah }: { surah: SurahMeta }) {
  return (
    <div className="rounded-2xl border border-gold/30 bg-gold-soft/40 p-6 text-center sm:p-10">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-gold">
        <WifiOff size={20} />
      </div>
      <h2 className="font-serif text-xl font-semibold text-ink">
        {surah.name}{" "}
        {getSurahCorpusStatus(surah.number) === "held-footnote"
          ? "ditahan dari beta"
          : "terjemahannya belum lengkap"}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-relaxed text-muted">
        {getSurahCorpusStatus(surah.number) === "held-footnote"
          ? "Terjemahan surah ini terisi penuh di database legacy, tetapi satu grup catatan kaki (ayat 135) hilang dari sumber. Surah ini ditahan dari beta sampai Kan/keluarga memutuskan catatan kaki tersebut; isinya tidak dikarang."
          : "Beta TAMSURA hanya menampilkan surah yang terjemahannya lengkap. Surah ini belum ditampilkan agar kekosongan terjemahan tidak diisi teks umum atau buatan AI."}
      </p>
      <p className="mt-3 text-[13.5px] font-medium text-gold">
        {surah.verseCount} ayat · {surah.revelation} · Juz sesuai mushaf
      </p>
      <button
        type="button"
        onClick={() => navigate("/surah")}
        className="mt-5 touch-target-lg inline-flex items-center rounded-lg bg-brand px-4 text-[14px] font-semibold text-brand-ink"
      >
        Kembali ke daftar surah
      </button>
    </div>
  );
}
