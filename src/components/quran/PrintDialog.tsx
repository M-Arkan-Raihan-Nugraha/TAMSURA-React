import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Printer, Search, X } from "lucide-react";
import { Drawer } from "@/components/ui/overlays";
import { useToast } from "@/components/ui/Toast";
import { SURAHS, getSurahMeta } from "@/data/surahs";
import { normalizeLatin, plainTranslation } from "@/data/verses";
import { loadCorpusManifest, loadSurahVerses } from "@/services/corpus";
import {
  DEFAULT_PRINT_OPTIONS,
  getApkSurahNumbers,
  hasPrintableContent,
  resolvePrintSurahs,
  shouldShowPrintBismillah,
  type PrintOptions,
  type PrintScope,
  type PrintableSurah,
} from "@/services/print";
import { useQuran } from "@/store/quran-store";
import { cn } from "@/utils/cn";

function PrintPortal({
  surahs,
  options,
  arabicFont,
}: {
  surahs: PrintableSurah[];
  options: PrintOptions;
  arabicFont: "amiri" | "naskh";
}) {
  if (typeof document === "undefined" || surahs.length === 0) return null;

  let root = document.getElementById("tamsura-print-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "tamsura-print-root";
    document.body.appendChild(root);
  }

  return createPortal(
    <div>
      {surahs.map(({ meta, verses }, surahIndex) => (
        <section
          key={meta.number}
          className={cn("print-surah-section", surahIndex > 0 && "print-surah-break")}
        >
          <header className="print-surah-header">
            <div dir="rtl" lang="ar" className="arabic text-[26pt] leading-[1.6] text-black">
              {meta.arabicName}
            </div>
            <h1 className="font-serif text-[16pt] font-semibold text-black">
              {meta.number}. {meta.name}
            </h1>
            <p className="mt-1 text-[9.5pt] text-neutral-700">
              {meta.meaning} · {meta.verseCount} ayat · {meta.revelation}
            </p>
            {shouldShowPrintBismillah(meta.number) ? (
              <div dir="rtl" lang="ar" className="arabic mt-2.5 text-[18pt] leading-[1.8] text-black">
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </div>
            ) : null}
          </header>

          <div>
            {verses.map((verse) => {
              const showFallbackLabel =
                options.markKemenagFallback && verse.translationSource === "kemenag-ri";
              const notes = options.showFootnotes ? verse.notes : [];
              return (
                <article key={verse.number} className="print-verse-block">
                  {options.showArabic ? (
                    <div
                      dir="rtl"
                      lang="ar"
                      className={cn(
                        "text-right text-[18pt] leading-[2.05] text-black",
                        arabicFont === "naskh" ? "font-naskh" : "font-arabic"
                      )}
                    >
                      {verse.arabic}{" "}
                      <span className="font-sans text-[10pt] font-semibold">({verse.number})</span>
                    </div>
                  ) : null}

                  {options.showTranslation ? (
                    <p
                      className={cn(
                        "font-serif text-[10.5pt] leading-[1.65] text-black",
                        options.showArabic && "mt-1.5"
                      )}
                    >
                      {!options.showArabic ? (
                        <span className="mr-1.5 font-sans text-[9.5pt] font-semibold">{verse.number}.</span>
                      ) : null}
                      {plainTranslation(verse.translation)}
                      {showFallbackLabel ? (
                        <span className="ml-1.5 font-sans text-[8.5pt] italic text-neutral-700">
                          (Kemenag RI)
                        </span>
                      ) : null}
                    </p>
                  ) : null}

                  {notes.length > 0 ? (
                    <div className="print-footnotes space-y-1">
                      {notes.map((note, idx) => (
                        <p
                          key={`${note.groupId}-${note.marker}-${idx}`}
                          className="text-[8.5pt] leading-[1.5] text-neutral-800"
                        >
                          <span className="font-semibold">[{note.marker}]</span>{" "}
                          {note.body.trim()
                            ? note.body
                            : `Catatan kaki nomor ${note.marker} belum tersedia di sumber APK TAMSURA.`}
                        </p>
                      ))}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>,
    root
  );
}

export function PrintDialog({
  open,
  onClose,
  currentSurah,
}: {
  open: boolean;
  onClose: () => void;
  currentSurah?: number;
}) {
  const { preferences } = useQuran();
  const { showToast } = useToast();
  const defaultScope: PrintScope = currentSurah !== undefined ? "current" : "apk";
  const [scope, setScope] = useState<PrintScope>(defaultScope);
  const [options, setOptions] = useState<PrintOptions>(DEFAULT_PRINT_OPTIONS);
  const [selectedSurahs, setSelectedSurahs] = useState<number[]>(() =>
    currentSurah !== undefined ? [currentSurah] : []
  );
  const [filterQuery, setFilterQuery] = useState("");
  const [apkSurahs, setApkSurahs] = useState<number[]>([]);
  const [apkLoaded, setApkLoaded] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);
  const [printData, setPrintData] = useState<PrintableSurah[]>([]);
  const [lastOpenState, setLastOpenState] = useState<{ open: boolean; surah?: number }>({
    open,
    surah: currentSurah,
  });
  const cancelRef = useRef(false);

  // Reset scope default setiap kali dialog dibuka ulang atau surah berganti.
  if (lastOpenState.open !== open || lastOpenState.surah !== currentSurah) {
    setLastOpenState({ open, surah: currentSurah });
    if (open) {
      setScope(defaultScope);
      if (currentSurah !== undefined && selectedSurahs.length === 0) {
        setSelectedSurahs([currentSurah]);
      }
    }
  }

  // Muat daftar surah yang terjemahannya sepenuhnya dari DB APK TAMSURA
  // berdasarkan manifest korpus saat dialog dibuka.
  useEffect(() => {
    if (!open || apkLoaded) return;
    let cancelled = false;
    loadCorpusManifest()
      .then((manifest) => {
        if (!cancelled) {
          setApkSurahs(getApkSurahNumbers(manifest));
          setApkLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApkSurahs([]);
          setApkLoaded(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, apkLoaded]);

  // Bersihkan container cetak setelah dialog print browser ditutup.
  useEffect(() => {
    const onAfterPrint = () => {
      document.body.classList.remove("tamsura-printing");
      setPrintData([]);
    };
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("afterprint", onAfterPrint);
      document.body.classList.remove("tamsura-printing");
    };
  }, []);

  const filteredSurahs = useMemo(() => {
    const normalized = normalizeLatin(filterQuery);
    if (!normalized) return SURAHS;
    return SURAHS.filter((surah) => {
      const haystack = normalizeLatin(`${surah.number} ${surah.name} ${surah.meaning}`);
      return haystack.includes(normalized);
    });
  }, [filterQuery]);

  const targetNumbers = useMemo(
    () => resolvePrintSurahs({ scope, currentSurah, apkSurahs, selectedSurahs }),
    [scope, currentSurah, apkSurahs, selectedSurahs]
  );

  const canSubmit = hasPrintableContent(options) && targetNumbers.length > 0 && !preparing;

  const toggleSurah = (surahNumber: number) => {
    setSelectedSurahs((prev) =>
      prev.includes(surahNumber) ? prev.filter((item) => item !== surahNumber) : [...prev, surahNumber]
    );
  };

  const handleCancelPrepare = () => {
    cancelRef.current = true;
    setPreparing(false);
    setProgress(null);
  };

  const handleClose = () => {
    if (preparing) {
      handleCancelPrepare();
    }
    onClose();
  };

  const handlePrint = async () => {
    if (!canSubmit) return;
    cancelRef.current = false;
    setPreparing(true);
    setProgress({ loaded: 0, total: targetNumbers.length });

    try {
      const loaded: PrintableSurah[] = [];
      for (let i = 0; i < targetNumbers.length; i += 1) {
        if (cancelRef.current) return;
        const number = targetNumbers[i];
        const meta = getSurahMeta(number);
        if (!meta) continue;
        const verses = await loadSurahVerses(number);
        if (cancelRef.current) return;
        loaded.push({ meta, verses });
        setProgress({ loaded: i + 1, total: targetNumbers.length });
      }

      if (cancelRef.current || loaded.length === 0) return;

      setPrintData(loaded);
      document.body.classList.add("tamsura-printing");

      // Tutup panel terlebih dahulu agar body overflow:hidden dilepas sebelum
      // pratinjau cetak browser dibuka dan halaman tetap dapat digulir.
      onClose();
      document.body.style.overflow = "";

      // Tunggu font Arab selesai dimuat dan browser sempat merender portal cetak.
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      await new Promise<void>((resolve) =>
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
      );

      if (cancelRef.current) {
        document.body.classList.remove("tamsura-printing");
        setPrintData([]);
        return;
      }

      setPreparing(false);
      setProgress(null);
      window.print();
    } catch {
      document.body.classList.remove("tamsura-printing");
      document.body.style.overflow = "";
      setPrintData([]);
      setPreparing(false);
      setProgress(null);
      showToast("Gagal menyiapkan data surah untuk dicetak. Periksa koneksi internet.", "error");
    }
  };

  const currentMeta = currentSurah !== undefined ? getSurahMeta(currentSurah) : undefined;
  const scopeOptions: Array<{ id: PrintScope; title: string; subtitle: string }> = [
    ...(currentMeta
      ? [
          {
            id: "current" as const,
            title: `Surah ini (${currentMeta.name})`,
            subtitle: `${currentMeta.verseCount} ayat`,
          },
        ]
      : []),
    {
      id: "apk",
      title: apkLoaded ? `DB APK TAMSURA (${apkSurahs.length} surah)` : "DB APK TAMSURA (memuat…)",
      subtitle: "Surah yang seluruh terjemahannya ada di database APK TAMSURA",
    },
    {
      id: "all",
      title: "Seluruh Al-Qur'an (114 surah)",
      subtitle: "6.236 ayat, tiap surah mulai di halaman baru",
    },
    {
      id: "custom",
      title: "Pilih beberapa surah",
      subtitle:
        selectedSurahs.length > 0
          ? `${selectedSurahs.length} surah dipilih`
          : "Centang surah yang ingin dicetak",
    },
  ];

  const toggleOption = (key: keyof PrintOptions) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <>
      <Drawer
        open={open}
        onClose={handleClose}
        title="Cetak / Simpan PDF"
        description="Format A4 hitam putih yang siap dicetak atau dipilih Simpan sebagai PDF."
        footer={
          preparing && progress ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 text-[14.5px] font-semibold text-ink">
                <span className="inline-flex items-center gap-2">
                  <Loader2 size={18} className="animate-spin text-brand" aria-hidden="true" />
                  Memuat surah {progress.loaded} dari {progress.total}...
                </span>
                <button
                  type="button"
                  onClick={handleCancelPrepare}
                  className="touch-target rounded-lg border border-line px-3 text-[14px] font-semibold text-ink hover:border-red-400"
                >
                  Batal
                </button>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-sunken">
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-200"
                  style={{
                    width: `${progress.total > 0 ? Math.round((progress.loaded / progress.total) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void handlePrint()}
              disabled={!canSubmit}
              className="touch-target-lg flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[15.5px] font-bold text-brand-ink transition-opacity hover:opacity-90 disabled:opacity-45"
            >
              <Printer size={20} aria-hidden="true" />
              Cetak / Simpan PDF{targetNumbers.length > 0 ? ` (${targetNumbers.length} surah)` : ""}
            </button>
          )
        }
      >
        <div className="space-y-5">
          <fieldset>
            <legend className="text-[14.5px] font-semibold text-ink">Cakupan surah</legend>
            <div className="mt-2 grid gap-2">
              {scopeOptions.map((item) => {
                const active = scope === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScope(item.id)}
                    className={cn(
                      "min-h-[56px] rounded-xl border px-3.5 py-2.5 text-left transition-colors",
                      active
                        ? "border-brand bg-brand-soft/60 text-ink"
                        : "border-line bg-canvas/50 text-ink hover:border-gold/50"
                    )}
                  >
                    <div className="text-[15px] font-semibold leading-snug">{item.title}</div>
                    <div className="mt-0.5 text-[13.5px] text-muted">{item.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {scope === "apk" && apkLoaded && apkSurahs.length === 0 ? (
            <p role="alert" className="text-[13.5px] font-medium text-red-700 dark:text-red-400">
              Daftar surah DB APK gagal dimuat. Periksa koneksi internet lalu buka ulang panel ini.
            </p>
          ) : null}

          {targetNumbers.length > 10 ? (
            <p className="rounded-xl border border-gold/30 bg-gold-soft/35 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-muted">
              {targetNumbers.length} surah dipilih. Proses cetak dapat memakan waktu beberapa saat dan
              menghasilkan berkas PDF yang banyak halaman. Gunakan Wi-Fi agar pemuatan data cepat.
            </p>
          ) : null}

          {scope === "custom" ? (
            <div className="rounded-xl border border-line bg-canvas/50 p-3">
              <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2">
                <Search size={16} className="shrink-0 text-gold" aria-hidden="true" />
                <input
                  value={filterQuery}
                  onChange={(event) => setFilterQuery(event.target.value)}
                  placeholder="Cari nama atau nomor surah..."
                  aria-label="Cari surah untuk dicetak"
                  className="min-w-0 flex-1 bg-transparent text-[14.5px] text-ink placeholder:text-faint focus:outline-none"
                />
                {filterQuery ? (
                  <button
                    type="button"
                    onClick={() => setFilterQuery("")}
                    aria-label="Hapus pencarian"
                    className="rounded p-1 text-faint hover:text-ink"
                  >
                    <X size={15} />
                  </button>
                ) : null}
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[13.5px]">
                <span className="text-muted">{selectedSurahs.length} surah dipilih</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSurahs(SURAHS.map((s) => s.number))}
                    className="font-semibold text-brand hover:opacity-75"
                  >
                    Pilih semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSurahs([])}
                    className="font-semibold text-muted hover:text-ink"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>

              <div className="mt-2 max-h-56 space-y-1 overflow-y-auto pr-1">
                {filteredSurahs.map((surah) => {
                  const checked = selectedSurahs.includes(surah.number);
                  return (
                    <label
                      key={surah.number}
                      className={cn(
                        "flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg px-2.5 py-1.5 text-[14.5px] transition-colors",
                        checked ? "bg-brand-soft/60 text-ink" : "hover:bg-sunken/70 text-ink"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSurah(surah.number)}
                        className="h-4 w-4 shrink-0 accent-[var(--c-brand)]"
                      />
                      <span className="min-w-0 flex-1 truncate">
                        <span className="mr-1.5 font-mono text-[13px] text-muted">{surah.number}.</span>
                        {surah.name}
                      </span>
                      <span className="shrink-0 text-[12.5px] text-muted">{surah.verseCount} ayat</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          <fieldset>
            <legend className="text-[14.5px] font-semibold text-ink">Isi yang dicetak</legend>
            <div className="mt-2 space-y-2">
              {(
                [
                  { key: "showArabic", label: "Teks Arab" },
                  { key: "showTranslation", label: "Terjemahan" },
                  { key: "showFootnotes", label: "Catatan kaki" },
                  { key: "markKemenagFallback", label: "Tandai ayat pelengkap (Kemenag RI)" },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-line bg-canvas/40 px-3.5 py-2 text-[14.5px] font-medium text-ink hover:border-gold/50"
                >
                  <input
                    type="checkbox"
                    checked={options[item.key]}
                    onChange={() => toggleOption(item.key)}
                    className="h-4.5 w-4.5 shrink-0 accent-[var(--c-brand)]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
            {!hasPrintableContent(options) ? (
              <p role="alert" className="mt-2 text-[13.5px] font-medium text-red-700 dark:text-red-400">
                Pilih minimal Teks Arab atau Terjemahan untuk dicetak.
              </p>
            ) : null}
          </fieldset>
        </div>
      </Drawer>

      <PrintPortal surahs={printData} options={options} arabicFont={preferences.arabicFont} />
    </>
  );
}
