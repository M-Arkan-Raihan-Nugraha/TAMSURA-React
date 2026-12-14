import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  ChevronRight,
  Flame,
  Languages,
  NotebookPen,
  Play,
  Sparkles,
  Target,
} from "lucide-react";
import { Badge, ProgressRing, SectionHeading, SurahStar } from "@/components/ui/primitives";
import { SurahCard } from "@/components/quran/SurahCard";
import { useToast } from "@/components/ui/Toast";
import { CORPUS_STATS } from "@/data/corpus-index";
import { FEATURED_SURAH_NUMBERS, getSurahMeta } from "@/data/surahs";
import { getDailyVerseRef, plainTranslation } from "@/data/verses";
import { loadVerse } from "@/services/corpus";
import type { Verse } from "@/types/quran";
import { navigate } from "@/hooks/use-hash-route";
import { useQuran } from "@/store/quran-store";
import { formatGregorian, formatHijri, greeting, relativeTime } from "@/utils/date";

export function HomePage() {
  const { state, preferences, bookmarks, notes, dailyCount, streak, isBookmarked, toggleBookmark } =
    useQuran();
  const { showToast } = useToast();
  const dailyRef = useMemo(() => getDailyVerseRef(), []);
  const [dailyVerse, setDailyVerse] = useState<Verse | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadVerse(dailyRef.surah, dailyRef.verse)
      .then((verse) => {
        if (!cancelled) setDailyVerse(verse ?? null);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [dailyRef]);

  const continueSurah = state.lastRead?.surah ?? 1;
  const continueVerse = state.lastRead?.verse ?? 1;
  const meta = getSurahMeta(continueSurah) ?? getSurahMeta(1)!;
  const progress = Math.min(
    100,
    Math.round(
      (state.readVerses.filter((key) => key.startsWith(`${continueSurah}:`)).length / meta.verseCount) * 100
    )
  );
  const targetPercent = Math.min(100, Math.round((dailyCount / preferences.dailyTarget) * 100));
  const savedDaily = isBookmarked(dailyRef.surah, dailyRef.verse);
  const dailyMeta = getSurahMeta(dailyRef.surah);

  return (
    <div className="space-y-6 lg:space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[13.5px] font-bold uppercase tracking-[0.2em] text-gold">
            <span className="h-px w-6 bg-gold/50" />
            {greeting()}, sahabat
          </div>
          <h1 className="max-w-2xl font-serif text-[27px] font-semibold leading-[1.2] tracking-tight text-ink sm:text-[32px]">
            Tenangkan hati, mulai dari satu ayat.
          </h1>
          <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-muted">
            TAMSURA (Terjemahan Alquran Menurut Sunnah Rasul) untuk pembaca 40+ dan lansia. Beta ini
            menampilkan {CORPUS_STATS.betaSurahs} surah yang terjemahannya lengkap dari database legacy;
            statusnya masih belum terverifikasi.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden rounded-xl border border-line bg-surface/70 px-3.5 py-2 sm:block lg:hidden">
            <div className="text-[13.5px] font-semibold leading-none text-ink">{formatHijri()} H</div>
            <div className="mt-1 text-[13.5px] leading-none text-muted">{formatGregorian()}</div>
          </div>
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl bg-sidebar text-sidebar-ink shadow-[0_24px_50px_-32px_rgba(8,34,28,0.8)] lg:col-span-7">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border border-white/[0.06]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-16 right-10 h-56 w-56 opacity-[0.12]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 200 200" fill="none" stroke="#D9B77F" strokeWidth="1">
              <path d="M100 12c44 30 66 58 66 92 0 36-30 68-66 84-36-16-66-48-66-84 0-34 22-62 66-92Z" />
              <path d="M100 34c30 22 46 44 46 70 0 28-22 52-46 64-24-12-46-36-46-64 0-26 16-48 46-70Z" />
              <circle cx="100" cy="104" r="22" />
            </svg>
          </div>
          <div className="pattern-dots absolute inset-0 text-white/[0.045]" aria-hidden="true" />

          <div className="relative flex h-full flex-col p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[13.5px] font-semibold uppercase tracking-[0.14em] text-sidebar-muted">
                <BookOpen size={10} className="text-[#E5C795]" />
                {state.lastRead ? "Terakhir dibaca" : "Mulai bacaan"}
              </span>
              <span className="text-[13.5px] text-sidebar-muted">
                {state.lastRead ? relativeTime(state.lastRead.updatedAt) : "Bismillah"}
              </span>
            </div>

            <div className="mt-5 flex flex-1 items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <SurahStar number={meta.number} size={38} tone="light" />
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium uppercase tracking-[0.16em] text-[#E5C795]">
                      Surah {meta.number} · {meta.revelation}
                    </div>
                    <h2 className="mt-0.5 truncate font-serif text-[23px] font-semibold text-white">
                      {meta.name}
                    </h2>
                  </div>
                </div>
                <p className="mt-2 max-w-[280px] text-[14px] leading-relaxed text-sidebar-muted">
                  {state.lastRead
                    ? `Lanjutkan dari ayat ${continueVerse} dari total ${meta.verseCount} ayat.`
                    : `${meta.meaning} · ${meta.verseCount} ayat. Mulai perjalananmu dari sini.`}
                </p>
              </div>
              <div className="arabic hidden shrink-0 text-right text-[34px] leading-tight text-[#E9CB99] sm:block">
                {meta.arabicName}
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-[13.5px] text-sidebar-muted">
                <span>Kemajuan bacaan surah</span>
                <span className="font-mono text-[#E5C795]">{progress}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#D9B77F] transition-[width] duration-700"
                  style={{ width: `${Math.max(progress, 2)}%` }}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/baca/${continueSurah}/${continueVerse}`)}
                  className="touch-target-lg inline-flex items-center gap-2 rounded-xl bg-[#F6F1E4] px-5 text-[16px] font-bold text-sidebar transition-opacity hover:opacity-90"
                >
                  <Play size={18} aria-hidden="true" className="fill-sidebar" />
                  {state.lastRead ? "Lanjutkan membaca" : "Buka Al-Fatihah"}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/surah")}
                  className="touch-target-lg inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-white/[0.08]"
                >
                  Jelajahi surah
                  <ArrowRight size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-[13.5px] font-bold uppercase tracking-[0.16em] text-gold">
                  <Target size={11} /> Bacaan hari ini
                </div>
                <h3 className="mt-1.5 font-serif text-[17px] font-semibold text-ink">
                  {dailyCount >= preferences.dailyTarget ? "Sudah tercapai hari ini" : "Sedikit demi sedikit"}
                </h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
                  {dailyCount >= preferences.dailyTarget
                    ? "Alhamdulillah. Lanjutkan jika hatimu masih lapang."
                    : `${Math.max(0, preferences.dailyTarget - dailyCount)} ayat lagi dari sasaran bacaan hari ini.`}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-[13.5px] text-muted">
                  <Flame size={14} aria-hidden="true" className="text-gold" />
                  {streak > 0 ? `Sudah membaca ${streak} hari berturut-turut.` : "Mulai bacaan hari ini."}
                </p>
              </div>
              <ProgressRing value={targetPercent} size={78} stroke={6}>
                <span className="font-mono text-[15px] font-bold leading-none text-ink">{dailyCount}</span>
                <span className="mt-0.5 text-[13.5px] text-faint">dari {preferences.dailyTarget}</span>
              </ProgressRing>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/baca/${continueSurah}/${continueVerse}`)}
              className="touch-target-lg mt-3.5 flex w-full items-center justify-between rounded-xl border border-line bg-canvas/60 px-4 py-2 text-[15px] font-semibold text-ink transition-colors hover:border-gold/50"
            >
              <span>Lanjutkan ayat</span>
              <ChevronRight size={13} className="text-gold" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigate("/bookmark")}
              className="group rounded-xl border border-line bg-surface p-3.5 text-left transition-colors hover:border-gold/40"
            >
              <BookMarked size={16} className="text-gold" />
              <div className="mt-2.5 font-serif text-[19px] font-semibold leading-none text-ink">
                {bookmarks.length}
              </div>
              <div className="mt-1 text-[13.5px] text-muted">Ayat tersimpan</div>
            </button>
            <button
              type="button"
              onClick={() => navigate("/catatan")}
              className="group rounded-xl border border-line bg-surface p-3.5 text-left transition-colors hover:border-gold/40"
            >
              <NotebookPen size={16} className="text-brand" />
              <div className="mt-2.5 font-serif text-[19px] font-semibold leading-none text-ink">
                {notes.length}
              </div>
              <div className="mt-1 text-[13.5px] text-muted">Catatan pribadi</div>
            </button>
            <div className="col-span-2 flex items-center gap-2.5 rounded-xl border border-line/70 bg-sunken/50 px-3.5 py-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-surface text-brand">
                <Languages size={12} />
              </span>
              <p className="text-[13.5px] leading-snug text-muted">
                <span className="font-semibold text-ink">{CORPUS_STATS.betaSurahs} surah beta</span> ·{" "}
                {CORPUS_STATS.betaVerses} ayat terjemahan lengkap
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-5 lg:col-span-2 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-gold" />
              <span className="text-[13.5px] font-bold uppercase tracking-[0.16em] text-gold">
                Ayat hari ini
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                toggleBookmark(dailyRef.surah, dailyRef.verse);
                showToast(
                  savedDaily ? "Ayat dihapus dari simpanan." : "Ayat hari ini disimpan.",
                  savedDaily ? "info" : "success"
                );
              }}
              aria-pressed={savedDaily}
              aria-label={savedDaily ? "Hapus ayat dari simpanan hari ini" : "Simpan ayat hari ini"}
              className={`touch-target inline-flex items-center gap-2 rounded-xl border px-3 text-[14.5px] font-semibold transition-colors ${
                savedDaily
                  ? "border-gold/40 bg-gold-soft text-gold"
                  : "border-line text-faint hover:border-gold/40 hover:text-gold"
              }`}
            >
              <BookMarked size={18} aria-hidden="true" /> {savedDaily ? "Tersimpan" : "Simpan"}
            </button>
          </div>

          <p dir="rtl" lang="ar" className="arabic mt-4 text-[clamp(24px,4vw,32px)] leading-[2] text-ink">
            {dailyVerse?.arabic ?? "…"}
          </p>
          <div className="mt-4 flex gap-3">
            <span className="mt-1 h-8 w-[2px] shrink-0 rounded-full bg-gold/50" />
            <div>
              <p className="font-serif text-[13.5px] leading-[1.85] text-ink/90">
                {dailyVerse
                  ? plainTranslation(dailyVerse.translation)
                  : "Memuat ayat hari ini dari korpus beta…"}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/baca/${dailyRef.surah}/${dailyRef.verse}`)}
                className="touch-target mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 text-[15px] font-semibold text-brand transition-opacity hover:opacity-75"
              >
                {dailyMeta?.name} · Ayat {dailyRef.verse}
                <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-gold/25 bg-gold-soft/35 p-5 sm:p-6">
          <div className="pointer-events-none absolute -bottom-10 -right-8 text-gold/10" aria-hidden="true">
            <svg width="160" height="160" viewBox="0 0 100 100" fill="none" stroke="currentColor">
              <rect x="12" y="12" width="76" height="76" />
              <rect x="12" y="12" width="76" height="76" transform="rotate(45 50 50)" />
            </svg>
          </div>
          <Badge tone="gold">Status korpus</Badge>
          <h3 className="mt-3 font-serif text-[19px] font-semibold leading-snug text-ink">
            Menuju terjemahan TAMSURA yang terverifikasi.
          </h3>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            Database APK legacy adalah sumber utama TAMSURA. Beta menampilkan surah yang terjemahannya lengkap
            setelah pembersihan deterministik; peninjauan Kan/keluarga masih berjalan dan kekosongan tidak
            diisi terjemahan umum atau buatan AI.
          </p>
          <ul className="mt-4 space-y-2">
            {[
              "Catatan kaki legacy bernomor",
              "Surah belum lengkap tidak ditampilkan",
              "Status belum terverifikasi dinyatakan terbuka",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-[13.5px] text-ink/80">
                <span className="h-1 w-1 rounded-full bg-gold" />
                {item}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => navigate("/terjemahan")}
            className="touch-target mt-3 inline-flex items-center gap-1.5 rounded-lg px-2 text-[15px] font-semibold text-gold hover:opacity-80"
          >
            Lihat status terjemahan <ArrowRight size={12} />
          </button>
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="Pilihan redaksi"
          title="Surah untuk menemani harimu"
          description="Surah pilihan yang tersedia lengkap pada korpus beta."
          action={
            <button
              type="button"
              onClick={() => navigate("/surah")}
              className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-[15px] font-semibold text-ink transition-colors hover:border-gold/50"
            >
              Semua 114 surah <ChevronRight size={13} />
            </button>
          }
        />
        <div className="mt-4 grid gap-3 min-[520px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {FEATURED_SURAH_NUMBERS.map((number) => {
            const surah = getSurahMeta(number);
            if (!surah) return null;
            const read = state.readVerses.filter((key) => key.startsWith(`${number}:`)).length;
            return (
              <SurahCard
                key={number}
                surah={surah}
                progress={Math.min(100, Math.round((read / surah.verseCount) * 100))}
              />
            );
          })}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-surface px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <BookMarked size={16} />
          </div>
          <div>
            <div className="text-[14px] font-semibold text-ink">Datamu tetap milikmu.</div>
            <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted">
              Ayat tersimpan, catatan, dan terakhir dibaca disimpan di perangkat ini — tidak ada akun, tidak
              ada pelacakan.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate("/pengaturan")}
          className="touch-target shrink-0 rounded-lg px-3 text-[15px] font-semibold text-brand transition-opacity hover:opacity-75"
        >
          Kelola data →
        </button>
      </section>
    </div>
  );
}
