import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Focus,
  Languages,
  Minus,
  Plus,
  Share2,
  SlidersHorizontal,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { VerseCard } from "@/components/quran/VerseCard";
import { VerseJumpPicker } from "@/components/quran/VerseJumpPicker";
import {
  ensureVerseInWindow,
  expandWindowDown,
  expandWindowUp,
  initialVerseWindow,
  pickScrollSpyVerse,
  type VerseWindow,
} from "@/services/reader-window";
import { UnavailableNotice } from "@/components/quran/SurahCard";
import { ReadingSettings } from "@/components/quran/ReadingSettings";
import { Drawer } from "@/components/ui/overlays";
import { Badge, OrnamentDivider, ProgressRing, SurahStar } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/Toast";
import { CORPUS_STATS } from "@/data/corpus-index";
import { getSurahMeta, isSurahAvailable } from "@/data/surahs";
import { getSuggestedNext, getSuggestedPrevious, type FootnoteEntry } from "@/data/verses";
import { useSurahVerses } from "@/services/corpus";
import { navigate } from "@/hooks/use-hash-route";
import { useQuran } from "@/store/quran-store";
import { ReaderAudioPanel } from "@/components/audio/ReaderAudioPanel";
import { useAudioController, useAudioState } from "@/store/audio-store";
import { cn } from "@/utils/cn";

export function ReaderPage({ surahNumber, verseNumber }: { surahNumber: number; verseNumber?: number }) {
  const meta = getSurahMeta(surahNumber);
  const available = isSurahAvailable(surahNumber);
  const loaded = useSurahVerses(surahNumber);
  const verses = useMemo(() => (loaded.status === "ready" ? loaded.data : []), [loaded]);
  const content = available && loaded.status === "ready" ? { verses } : null;
  const { preferences, setPreference, state, bookmarks, notes, markRead, setLastRead, surahProgress } =
    useQuran();
  const { showToast } = useToast();
  const audioController = useAudioController();
  const audio = useAudioState();
  const speakingVerse =
    audio.kind === "tts" && audio.surah === surahNumber && audio.status !== "ended" ? audio.verse : null;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const lastReadRef = useRef<number | null>(null);
  const totalVerses = meta?.verseCount ?? 0;

  // Fase 6: hanya jendela ayat di sekitar posisi baca yang dirender
  // (Al-Baqarah 286 kartu -> 30 kartu awal), diperluas saat menggulir
  // mendekati tepi atau lewat tombol "Tampilkan ayat ...".
  const [verseWindow, setVerseWindow] = useState<VerseWindow>(() =>
    initialVerseWindow(totalVerses, verseNumber)
  );
  const [spyVerse, setSpyVerse] = useState<number | undefined>(undefined);
  const currentVerse = speakingVerse ?? spyVerse ?? verseNumber;
  const userScrolledRef = useRef(false);
  const anchorRef = useRef<{ verse: number; top: number } | null>(null);
  const pendingScrollRef = useRef<{ verse: number; block: ScrollLogicalPosition } | null>(null);
  const expandAdjustRef = useRef<{ verse: number; top: number } | null>(null);
  const handledLinkRef = useRef<string | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);

  const visibleVerses = useMemo(
    () => verses.filter((verse) => verse.number >= verseWindow.start && verse.number <= verseWindow.end),
    [verses, verseWindow]
  );

  const scrollToVerseElement = useCallback((verse: number, block: ScrollLogicalPosition) => {
    const element = document.getElementById(`ayat-${verse}`);
    if (!element) return false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block });
    anchorRef.current = { verse, top: element.getBoundingClientRect().top };
    return true;
  }, []);

  const revealVerse = useCallback(
    (verse: number, block: ScrollLogicalPosition = "start") => {
      setVerseWindow((current) => ensureVerseInWindow(current, totalVerses, verse));
      if (!scrollToVerseElement(verse, block)) {
        pendingScrollRef.current = { verse, block };
      }
    },
    [scrollToVerseElement, totalVerses]
  );

  // Setelah jendela berubah, selesaikan guliran tertunda (lompat jauh /
  // tautan langsung / sorotan TTS) dan jaga posisi saat memperluas ke atas.
  useLayoutEffect(() => {
    if (expandAdjustRef.current) {
      const { verse, top } = expandAdjustRef.current;
      expandAdjustRef.current = null;
      const element = document.getElementById(`ayat-${verse}`);
      if (element) window.scrollBy(0, element.getBoundingClientRect().top - top);
    }
    const pending = pendingScrollRef.current;
    if (pending && loaded.status === "ready") {
      const frame = window.requestAnimationFrame(() => {
        if (scrollToVerseElement(pending.verse, pending.block)) {
          pendingScrollRef.current = null;
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [verseWindow, loaded.status, scrollToVerseElement]);

  // Ganti surah: jendela dan status gulir mulai dari awal.
  const [windowSurah, setWindowSurah] = useState(surahNumber);
  if (windowSurah !== surahNumber) {
    setWindowSurah(surahNumber);
    setSpyVerse(undefined);
    setVerseWindow(initialVerseWindow(totalVerses, verseNumber));
  }
  useEffect(() => {
    userScrolledRef.current = false;
    handledLinkRef.current = null;
    anchorRef.current = null;
  }, [surahNumber]);

  // Opening a surah (including a direct verse link) must not move the saved
  // reading position. lastRead changes only from scroll-spy after the user
  // actually scrolls, a jump action, or the explicit "mark" action.
  useEffect(() => {
    lastReadRef.current = state.lastRead?.surah === surahNumber ? state.lastRead.verse : null;
    // state.lastRead is intentionally read once per surah navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surahNumber]);

  // Tautan langsung ke ayat bekerja setelah data surah dimuat.
  useEffect(() => {
    if (!verseNumber || loaded.status !== "ready") return;
    const key = `${surahNumber}:${verseNumber}`;
    if (handledLinkRef.current === key) return;
    handledLinkRef.current = key;
    revealVerse(verseNumber);
  }, [surahNumber, verseNumber, loaded.status, revealVerse]);

  // Scroll-spy: ayat yang memuat garis baca. Hanya setelah pengguna
  // benar-benar menggulir, agar membuka tautan/TTS tidak memindah posisi.
  useEffect(() => {
    const markUserScroll = () => {
      userScrolledRef.current = true;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
        userScrolledRef.current = true;
      }
    };
    let timer = 0;
    const onScroll = () => {
      if (!userScrolledRef.current || timer) return;
      timer = window.setTimeout(() => {
        timer = 0;
        const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-ayat]")).map((card) => {
          const rect = card.getBoundingClientRect();
          return { verse: Number(card.dataset.ayat), top: rect.top, bottom: rect.bottom };
        });
        const next = pickScrollSpyVerse(cards, window.innerHeight);
        if (next) {
          const card = cards.find((item) => item.verse === next);
          if (card) anchorRef.current = { verse: next, top: card.top };
          setSpyVerse(next);
          if (next !== lastReadRef.current) {
            lastReadRef.current = next;
            setLastRead(surahNumber, next);
          }
        }
      }, 200);
    };
    window.addEventListener("wheel", markUserScroll, { passive: true });
    window.addEventListener("touchmove", markUserScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", markUserScroll);
      window.removeEventListener("touchmove", markUserScroll);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      if (timer) window.clearTimeout(timer);
    };
  }, [surahNumber, setLastRead]);

  // Perluas jendela saat mendekati tepi atas/bawah daftar ayat.
  const expandUp = useCallback(() => {
    setVerseWindow((current) => {
      if (current.start <= 1) return current;
      const first = document.getElementById(`ayat-${current.start}`);
      if (first) {
        expandAdjustRef.current = {
          verse: current.start,
          top: first.getBoundingClientRect().top,
        };
      }
      return expandWindowUp(current, totalVerses);
    });
  }, [totalVerses]);

  const expandDown = useCallback(() => {
    setVerseWindow((current) =>
      current.end >= totalVerses ? current : expandWindowDown(current, totalVerses)
    );
  }, [totalVerses]);

  useEffect(() => {
    if (loaded.status !== "ready" || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target === topSentinelRef.current) expandUp();
          if (entry.target === bottomSentinelRef.current) expandDown();
        }
      },
      { rootMargin: "800px 0px" }
    );
    if (topSentinelRef.current) observer.observe(topSentinelRef.current);
    if (bottomSentinelRef.current) observer.observe(bottomSentinelRef.current);
    return () => observer.disconnect();
  }, [loaded.status, verseWindow, expandUp, expandDown]);

  // Ikuti ayat yang sedang dibacakan TTS, termasuk di luar jendela render.
  useEffect(() => {
    if (speakingVerse === null) return;
    const frame = window.requestAnimationFrame(() => revealVerse(speakingVerse, "center"));
    return () => window.cancelAnimationFrame(frame);
  }, [speakingVerse, revealVerse]);

  // Pertahankan posisi baca saat ukuran huruf/tema/tampilan berubah:
  // kembalikan ayat jangkar ke offset layar yang sama.
  const layoutPrefsRef = useRef<string | null>(null);
  const layoutPrefsKey = [
    preferences.arabicSize,
    preferences.translationSize,
    preferences.lineHeight,
    preferences.showTranslation,
    preferences.showFootnotes,
    preferences.focusMode,
    preferences.theme,
    preferences.arabicFont,
  ].join("|");
  useEffect(() => {
    if (layoutPrefsRef.current === null) {
      layoutPrefsRef.current = layoutPrefsKey;
      return;
    }
    if (layoutPrefsRef.current === layoutPrefsKey) return;
    layoutPrefsRef.current = layoutPrefsKey;
    const anchor = anchorRef.current;
    if (!anchor || !userScrolledRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      const element = document.getElementById(`ayat-${anchor.verse}`);
      if (!element) return;
      const delta = element.getBoundingClientRect().top - anchor.top;
      if (Math.abs(delta) > 1) window.scrollBy(0, delta);
      anchorRef.current = { verse: anchor.verse, top: element.getBoundingClientRect().top };
    });
    return () => window.cancelAnimationFrame(frame);
  }, [layoutPrefsKey]);

  const jumpToVerse = useCallback(
    (ayah: number) => {
      lastReadRef.current = ayah;
      setSpyVerse(ayah);
      setLastRead(surahNumber, ayah);
      revealVerse(ayah);
    },
    [revealVerse, setLastRead, surahNumber]
  );

  const handleListen = useCallback(
    (verseNumber: number) => {
      audioController.playTts(surahNumber, meta?.name ?? "Surah", verses, verseNumber);
    },
    [audioController, meta?.name, surahNumber, verses]
  );

  const progress = surahProgress(surahNumber);
  const footnotes = useMemo<FootnoteEntry[]>(
    () =>
      verses.flatMap((verse) =>
        verse.notes.map((note) => ({ surah: verse.surah, verse: verse.number, ...note }))
      ),
    [verses]
  );
  const surahBookmarks = bookmarks.filter((bookmark) => bookmark.surah === surahNumber);
  const surahNotes = notes.filter((note) => note.surah === surahNumber);
  const previous = getSuggestedPrevious(surahNumber);
  const next = getSuggestedNext(surahNumber);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Tautan bacaan disalin.");
    } catch {
      showToast("Tidak dapat menyalin tautan.", "error");
    }
  };

  const markCurrent = () => {
    const target = currentVerse ?? verseNumber ?? content?.verses[0]?.number ?? 1;
    setLastRead(surahNumber, target);
    markRead(surahNumber, target);
    showToast(`Ditandai sebagai bacaan terakhir: ${meta?.name ?? "surah"} ${target}.`, "info");
  };

  if (!meta) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-10 text-center">
        <h1 className="font-serif text-2xl font-semibold text-ink">Surah tidak ditemukan</h1>
        <p className="mt-2 text-[14.5px] text-muted">Nomor surah harus berada di antara 1 dan 114.</p>
        <button
          type="button"
          onClick={() => navigate("/surah")}
          className="mt-5 rounded-lg bg-brand px-4 py-2 text-[14px] font-semibold text-brand-ink"
        >
          Kembali ke daftar surah
        </button>
      </div>
    );
  }

  const topBar = (
    <div className="no-print mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <button
        type="button"
        onClick={() => navigate("/surah")}
        className="touch-target inline-flex items-center gap-1.5 rounded-lg px-2 text-[15px] font-semibold text-muted transition-colors hover:text-ink"
      >
        <ChevronLeft size={14} /> Semua surah
      </button>
      <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center">
        <button
          type="button"
          onClick={markCurrent}
          className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-2 text-[14.5px] font-semibold text-ink transition-colors hover:border-gold/50 sm:px-3"
        >
          <BookmarkCheck size={12} className="text-gold" />
          <span className="hidden sm:inline">Tandai terakhir dibaca</span>
          <span className="sm:hidden">Tandai</span>
        </button>
        <button
          type="button"
          onClick={handleShare}
          aria-label="Salin tautan bacaan"
          className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-2 text-[14.5px] font-semibold text-ink transition-colors hover:border-gold/50 sm:px-3"
        >
          <Share2 size={17} aria-hidden="true" className="shrink-0" />
          <span className="whitespace-nowrap">
            Salin<span className="hidden sm:inline"> tautan</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Pengaturan tampilan"
          className="touch-target inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-2 text-[14.5px] font-semibold text-ink transition-colors hover:border-gold/50 sm:px-3"
        >
          <SlidersHorizontal size={17} aria-hidden="true" className="shrink-0" />
          <span className="whitespace-nowrap">
            <span className="sm:hidden">Tampilan</span>
            <span className="hidden sm:inline">Atur tampilan</span>
          </span>
        </button>
      </div>
    </div>
  );

  if (available && loaded.status !== "ready") {
    return (
      <div>
        {topBar}
        <div role="status" className="rounded-2xl border border-line bg-surface p-10 text-center">
          <h1 className="font-serif text-2xl font-semibold text-ink">
            {loaded.status === "error" ? "Surah gagal dimuat" : `Memuat ${meta.name}…`}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-[14.5px] leading-relaxed text-muted">
            {loaded.status === "error"
              ? "Data surah beta tidak dapat dimuat. Periksa koneksi internet, lalu coba lagi. Surah yang pernah dibuka tetap dapat dibaca tanpa internet."
              : "Data ayat surah ini dimuat terpisah agar aplikasi tetap ringan."}
          </p>
          {loaded.status === "error" ? (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="touch-target-lg mt-5 inline-flex items-center rounded-lg bg-brand px-5 text-[15px] font-semibold text-brand-ink"
            >
              Coba lagi
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div>
        {topBar}
        <div className="relative mb-4 overflow-hidden rounded-2xl border border-line bg-surface px-5 py-8 text-center">
          <div
            className="pattern-arabesque pointer-events-none absolute inset-0 opacity-[0.18]"
            aria-hidden="true"
          />
          <div className="relative">
            <div className="flex justify-center">
              <SurahStar number={meta.number} size={48} tone="gold" />
            </div>
            <div className="arabic mt-3 text-[42px] leading-tight text-ink">{meta.arabicName}</div>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-ink">{meta.name}</h1>
            <p className="mt-1 text-[14px] text-muted">
              {meta.meaning} · {meta.verseCount} ayat · {meta.revelation}
            </p>
          </div>
        </div>
        <UnavailableNotice surah={meta} />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { surah: 1, label: "Al-Fatihah" },
            { surah: 36, label: "Ya-Sin" },
            { surah: 112, label: "Al-Ikhlas" },
          ].map((item) => (
            <button
              key={item.surah}
              type="button"
              onClick={() => navigate(`/baca/${item.surah}`)}
              className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-left text-[14px] font-semibold text-ink transition-colors hover:border-gold/40"
            >
              {item.label}
              <ArrowRight size={13} className="text-gold" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  const footnoteCount = footnotes.length;

  return (
    <div className={cn("mx-auto", preferences.focusMode ? "max-w-3xl" : "max-w-none")}>
      {topBar}

      <header className="relative mb-4 overflow-hidden rounded-2xl border border-line bg-surface">
        <div
          className="pattern-arabesque pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-[0.22] dark:opacity-10"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-surface via-surface/95 to-surface/40"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 p-4 sm:p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <SurahStar number={meta.number} size={48} tone="brand" className="hidden sm:inline-flex" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="gold">Surah ke-{meta.number}</Badge>
                <Badge tone="outline">{meta.revelation}</Badge>
                <Badge tone="brand">{content.verses.length} ayat · beta</Badge>
              </div>
              <h1 className="mt-2.5 font-serif text-[28px] font-semibold leading-none tracking-tight text-ink sm:text-[30px]">
                {meta.name}
              </h1>
              <p className="mt-1.5 text-[14px] text-muted">
                {meta.meaning} · {meta.revelation} · total {meta.verseCount} ayat
              </p>
            </div>
          </div>
          <div className="flex items-end justify-between gap-4 md:flex-col md:items-end">
            <div className="arabic text-[32px] leading-none text-gold sm:text-[46px]">{meta.arabicName}</div>
            <button
              type="button"
              onClick={() => jumpToVerse(verseNumber ?? content.verses[0].number)}
              className="touch-target-lg inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand px-5 text-[16px] font-bold text-brand-ink transition-opacity hover:opacity-90"
            >
              <BookOpen size={12} />
              {verseNumber ? `Ayat ${verseNumber}` : "Mulai membaca"}
            </button>
          </div>
        </div>
      </header>

      {content.verses[0]?.number === 1 && surahNumber !== 1 ? (
        <div className="mb-4 text-center">
          <p
            dir="rtl"
            lang="ar"
            className="arabic mx-auto max-w-lg text-[clamp(21px,4vw,27px)] leading-[2] text-ink"
          >
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </p>
          <p className="mt-0.5 text-[13.5px] text-muted">
            Dengan nama Allah, Yang Maha Pengasih, lagi Maha Penyayang
          </p>
          <OrnamentDivider className="mx-auto mt-3 max-w-[220px]" />
        </div>
      ) : null}

      <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-gold/30 bg-gold-soft/40 px-3.5 py-3">
        <WifiOff size={14} className="mt-0.5 shrink-0 text-gold" />
        <p className="text-[13.5px] leading-relaxed text-ink/85">
          <span className="font-semibold">Korpus lengkap ({CORPUS_STATS.betaSurahs} surah):</span> teks Arab
          mengacu pada Mushaf Standar Indonesia (Kemenag RI). Terjemahan dan catatan kaki utama berasal dari
          APK TAMSURA, sedangkan ayat yang kosong di APK dilengkapi dari Kemenag RI dengan keterangan pada
          tiap ayat.
        </p>
      </div>

      <ReaderAudioPanel key={meta.number} meta={meta} verses={content.verses} startVerse={verseNumber} />

      <div className="no-print sticky top-[72px] z-20 mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface/95 px-3 py-2 shadow-sm backdrop-blur-md lg:top-[80px]">
        <div className="flex items-center gap-1.5">
          <span className="px-1 text-[14.5px] font-semibold text-ink">Huruf Arab</span>
          <button
            type="button"
            onClick={() => setPreference("arabicSize", Math.max(24, preferences.arabicSize - 2))}
            disabled={preferences.arabicSize <= 24}
            aria-label="Perkecil huruf Arab"
            className="touch-target-lg flex items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-gold/50 disabled:opacity-40"
          >
            <Minus size={20} aria-hidden="true" />
          </button>
          <span
            role="status"
            aria-label={`Ukuran huruf Arab ${preferences.arabicSize}`}
            className="min-w-10 text-center font-mono text-[15px] font-bold text-ink"
          >
            {preferences.arabicSize}
          </span>
          <button
            type="button"
            onClick={() => setPreference("arabicSize", Math.min(56, preferences.arabicSize + 2))}
            disabled={preferences.arabicSize >= 56}
            aria-label="Perbesar huruf Arab"
            className="touch-target-lg flex items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-gold/50 disabled:opacity-40"
          >
            <Plus size={20} aria-hidden="true" />
          </button>
        </div>

        <span className="h-5 w-px bg-line" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setPreference("showTranslation", !preferences.showTranslation)}
          aria-pressed={preferences.showTranslation}
          className={cn(
            "touch-target inline-flex items-center gap-2 rounded-xl px-3 text-[14.5px] font-semibold transition-colors",
            preferences.showTranslation ? "bg-brand-soft text-brand" : "text-muted hover:bg-sunken"
          )}
        >
          <Languages size={18} aria-hidden="true" /> Terjemahan
        </button>
        <button
          type="button"
          onClick={() => setPreference("showFootnotes", !preferences.showFootnotes)}
          aria-pressed={preferences.showFootnotes}
          className={cn(
            "touch-target inline-flex items-center gap-2 rounded-xl px-3 text-[14.5px] font-semibold transition-colors",
            preferences.showFootnotes ? "bg-gold-soft text-gold" : "text-muted hover:bg-sunken"
          )}
        >
          <Sparkles size={18} aria-hidden="true" /> Catatan kaki
        </button>
        <button
          type="button"
          onClick={() => setPreference("focusMode", !preferences.focusMode)}
          aria-pressed={preferences.focusMode}
          className={cn(
            "touch-target inline-flex items-center gap-2 rounded-xl px-3 text-[14.5px] font-semibold transition-colors",
            preferences.focusMode ? "bg-brand-soft text-brand" : "text-muted hover:bg-sunken"
          )}
        >
          <Focus size={18} aria-hidden="true" /> Tampilan sederhana
        </button>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="touch-target ml-auto inline-flex items-center gap-2 rounded-xl px-3 text-[14.5px] font-semibold text-ink transition-colors hover:bg-sunken"
          aria-label="Buka panel tampilan lengkap"
        >
          <SlidersHorizontal size={18} aria-hidden="true" /> Atur
        </button>
        <span className="hidden items-center gap-1.5 text-[13.5px] text-faint sm:flex">
          <span className="h-1 w-1 rounded-full bg-gold" />
          {progress}% surah terbaca
        </span>
      </div>

      <div className={cn("grid gap-5", !preferences.focusMode && "xl:grid-cols-[minmax(0,1fr)_288px]")}>
        <div className="min-w-0 space-y-3.5">
          <VerseJumpPicker totalVerses={meta.verseCount} currentVerse={currentVerse} onJump={jumpToVerse} />

          {verseWindow.start > 1 ? (
            <>
              <div ref={topSentinelRef} aria-hidden="true" />
              <button
                type="button"
                onClick={expandUp}
                className="touch-target-lg flex w-full items-center justify-center rounded-xl border border-line bg-surface px-4 text-[15.5px] font-bold text-ink transition-colors hover:border-gold/50"
              >
                Tampilkan ayat sebelumnya ({Math.max(1, verseWindow.start - 30)}–{verseWindow.start - 1})
              </button>
            </>
          ) : null}

          <p role="status" className="text-center text-[13.5px] font-medium text-muted">
            Menampilkan ayat {verseWindow.start}–{verseWindow.end} dari {meta.verseCount} ayat
          </p>

          {visibleVerses.map((verse) => (
            <VerseCard
              key={verse.number}
              verse={verse}
              surahName={meta.name}
              showTranslation={preferences.showTranslation}
              showFootnotes={preferences.showFootnotes}
              focusMode={preferences.focusMode}
              isSpeaking={speakingVerse === verse.number}
              onListen={handleListen}
            />
          ))}

          {verseWindow.end < meta.verseCount ? (
            <>
              <button
                type="button"
                onClick={expandDown}
                className="touch-target-lg flex w-full items-center justify-center rounded-xl border border-line bg-surface px-4 text-[15.5px] font-bold text-ink transition-colors hover:border-gold/50"
              >
                Tampilkan ayat berikutnya ({verseWindow.end + 1}–
                {Math.min(meta.verseCount, verseWindow.end + 30)})
              </button>
              <div ref={bottomSentinelRef} aria-hidden="true" />
            </>
          ) : null}

          <div className="no-print mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[13.5px] font-bold uppercase tracking-[0.16em] text-faint">
                Lanjut jelajah
              </span>
              <span className="text-[13.5px] text-muted">{content.verses.length} ayat dalam surah ini</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {previous ? (
                <button
                  type="button"
                  onClick={() => navigate(`/baca/${previous}`)}
                  className="group flex min-h-14 items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-left transition-colors hover:border-gold/40"
                >
                  <ArrowLeft
                    size={14}
                    className="text-faint transition-transform group-hover:-translate-x-0.5"
                  />
                  <div className="min-w-0">
                    <div className="text-[13.5px] uppercase tracking-[0.1em] text-faint">Sebelumnya</div>
                    <div className="truncate text-[14px] font-semibold text-ink">
                      {getSurahMeta(previous)?.name}
                    </div>
                  </div>
                </button>
              ) : (
                <div />
              )}
              {next ? (
                <button
                  type="button"
                  onClick={() => navigate(`/baca/${next}`)}
                  className="group flex min-h-14 items-center justify-end gap-3 rounded-xl border border-line px-3 py-2.5 text-right transition-colors hover:border-gold/40"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] uppercase tracking-[0.1em] text-faint">Berikutnya</div>
                    <div className="truncate text-[14px] font-semibold text-ink">
                      {getSurahMeta(next)?.name}
                    </div>
                  </div>
                  <ArrowRight
                    size={14}
                    className="text-faint transition-transform group-hover:translate-x-0.5"
                  />
                </button>
              ) : null}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
              <button
                type="button"
                onClick={() => navigate("/surah")}
                className="touch-target inline-flex items-center gap-1 rounded-lg px-2 text-[14.5px] font-semibold text-muted hover:text-ink"
              >
                <ChevronLeft size={12} /> Indeks surah
              </button>
              <button
                type="button"
                onClick={markCurrent}
                className="touch-target rounded-lg px-2 text-[14.5px] font-semibold text-brand hover:opacity-75"
              >
                Simpan posisi baca →
              </button>
            </div>
          </div>
        </div>

        {!preferences.focusMode ? (
          <aside className="no-print space-y-3.5 xl:sticky xl:top-[152px] xl:h-fit">
            <div className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-bold uppercase tracking-[0.14em] text-faint">
                  Kemajuan bacaan surah
                </span>
                <Badge tone="brand">{meta.revelation}</Badge>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <ProgressRing value={progress} size={72} stroke={5.5}>
                  <span className="font-mono text-[14px] font-bold leading-none text-ink">{progress}%</span>
                </ProgressRing>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-ink">
                    {state.readVerses.filter((key) => key.startsWith(`${surahNumber}:`)).length} /{" "}
                    {meta.verseCount} ayat
                  </div>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
                    Kemajuan bacaan dihitung terhadap total ayat surah menurut metadata mushaf.
                  </p>
                </div>
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg bg-canvas/70 px-2 py-1.5">
                  <div className="font-mono text-[13.5px] font-bold text-ink">{surahBookmarks.length}</div>
                  <div className="text-[13.5px] text-muted">ayat tersimpan</div>
                </div>
                <div className="rounded-lg bg-canvas/70 px-2 py-1.5">
                  <div className="font-mono text-[13.5px] font-bold text-ink">{surahNotes.length}</div>
                  <div className="text-[13.5px] text-muted">catatan</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[13.5px] font-bold uppercase tracking-[0.14em] text-faint">
                  <Sparkles size={11} className="text-gold" /> Catatan kaki TAMSURA
                </span>
                <span className="font-mono text-[13.5px] text-gold">{footnoteCount}</span>
              </div>
              {footnotes.length > 0 ? (
                <div className="mt-3 space-y-2">
                  {footnotes.slice(0, 4).map((note) => (
                    <button
                      key={`${note.surah}-${note.verse}-${note.groupId}-${note.marker}`}
                      type="button"
                      onClick={() => jumpToVerse(note.verse)}
                      className="group min-h-12 w-full rounded-lg border border-transparent px-2 py-2 text-left transition-colors hover:border-line hover:bg-canvas/70"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-semibold text-ink group-hover:text-brand">
                          Catatan {note.marker}
                        </span>
                        <span className="shrink-0 font-mono text-[13.5px] text-gold">:{note.verse}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[13.5px] leading-relaxed text-muted">
                        {note.body.trim() || "Belum tersedia di sumber legacy."}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
                  Surah ini tidak memiliki catatan kaki pada korpus beta.
                </p>
              )}
              <button
                type="button"
                onClick={() => navigate("/terjemahan")}
                className="touch-target mt-2 rounded-lg px-2 text-[14.5px] font-semibold text-brand hover:opacity-75"
              >
                Prinsip terjemahan →
              </button>
            </div>

            {surahBookmarks.length > 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-4">
                <span className="text-[13.5px] font-bold uppercase tracking-[0.14em] text-faint">
                  Ayat tersimpan di surah ini
                </span>
                <div className="mt-2.5 space-y-1">
                  {surahBookmarks.map((bookmark) => (
                    <button
                      key={`${bookmark.surah}-${bookmark.verse}`}
                      type="button"
                      onClick={() => jumpToVerse(bookmark.verse)}
                      className="flex min-h-12 w-full items-center justify-between rounded-lg px-2 py-2 text-left transition-colors hover:bg-canvas"
                    >
                      <span className="text-[13.5px] font-medium text-ink">Ayat {bookmark.verse}</span>
                      <ChevronRight size={12} className="text-faint" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="rounded-2xl border border-gold/25 bg-gold-soft/35 p-4">
              <div className="flex items-center gap-1.5 text-[13.5px] font-bold uppercase tracking-[0.14em] text-gold">
                <Check size={11} /> Privasi baca
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
                Posisi terakhir, ayat tersimpan, catatan, dan kemajuan bacaan tersimpan di perangkat ini.
                Tidak ada akun atau pengiriman data.
              </p>
            </div>
          </aside>
        ) : null}
      </div>

      <Drawer
        open={settingsOpen}
        onClose={closeSettings}
        title="Kenyamanan membaca"
        eyebrow={`${meta.name} · ${meta.arabicName}`}
        description="Preferensi diterapkan langsung dan tersimpan otomatis."
        footer={
          <p className="text-center text-[13.5px] leading-relaxed text-muted">
            Ukuran Arab & terjemahan diatur terpisah · font{" "}
            {preferences.arabicFont === "amiri" ? "Amiri" : "Scheherazade New"}
          </p>
        }
      >
        <ReadingSettings />
      </Drawer>
    </div>
  );
}
