import { memo, useEffect, useRef, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  Copy,
  NotebookPen,
  Pencil,
  Quote,
  Sparkles,
  Trash2,
  Volume2,
  Flag,
} from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { ReportDialog } from "@/components/quran/ReportDialog";
import { plainTranslation } from "@/data/verses";
import { isVerseRead } from "@/services/reader-window";
import { useQuran } from "@/store/quran-store";
import type { Verse } from "@/types/quran";
import { cn } from "@/utils/cn";

const ACTION =
  "touch-target-lg flex min-w-0 items-center justify-center gap-2 rounded-xl border border-line bg-canvas/60 px-2 text-[15px] font-semibold text-ink transition-colors hover:border-gold/50 hover:bg-sunken";

/**
 * Badan terjemahan. Penanda catatan kaki legacy (`-12)`) tetap ada di data
 * untuk ketertelusuran, tetapi ditampilkan sebagai ringkasan di bawah ayat
 * agar angka Latin tidak mengganggu bacaan.
 */
function TranslationBody({ text }: { text: string }) {
  return <p className="text-pretty font-serif leading-[1.85] text-ink/90">{plainTranslation(text)}</p>;
}

export const VerseCard = memo(function VerseCard({
  verse,
  surahName,
  showTranslation,
  showFootnotes,
  focusMode,
  isSpeaking,
  onListen,
}: {
  verse: Verse;
  surahName: string;
  showTranslation: boolean;
  showFootnotes: boolean;
  focusMode?: boolean;
  /** Terjemahan ayat ini sedang dibacakan TTS. */
  isSpeaking?: boolean;
  /** Mulai Dengarkan Terjemahan dari ayat ini. */
  onListen?: (verseNumber: number) => void;
}) {
  const { preferences, isBookmarked, toggleBookmark, getNote, saveNote, markRead, setLastRead } = useQuran();
  const { showToast } = useToast();
  const cardRef = useRef<HTMLElement | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const saved = isBookmarked(verse.surah, verse.number);
  const personal = getNote(verse.surah, verse.number);
  const notes = verse.notes;
  const readRef = useRef(false);

  useEffect(() => {
    const element = cardRef.current;
    if (!element || readRef.current) return;
    if (typeof IntersectionObserver === "undefined") {
      markRead(verse.surah, verse.number);
      readRef.current = true;
      return;
    }
    // Ambang bertingkat + isVerseRead: kartu lebih tinggi dari layar
    // tidak pernah mencapai rasio terlihat 50%, jadi penandaan memakai
    // tinggi terlihat absolut (separuh kartu atau 40% layar).
    const observer = new IntersectionObserver(
      (entries) => {
        const read = entries.some(
          (entry) => entry.isIntersecting && isVerseRead(entry.boundingClientRect, window.innerHeight)
        );
        if (read && !readRef.current) {
          readRef.current = true;
          markRead(verse.surah, verse.number);
          observer.disconnect();
        }
      },
      { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.75, 1] }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [markRead, verse.surah, verse.number]);

  const handleBookmark = () => {
    toggleBookmark(verse.surah, verse.number);
    showToast(saved ? "Ayat dihapus dari simpanan." : "Ayat disimpan.", saved ? "info" : "success");
  };

  const handleCopy = async () => {
    const sourceLabel =
      verse.translationSource === "kemenag-ri"
        ? "Terjemahan Kemenag RI (pengganti kekosongan TAMSURA)"
        : "Terjemahan TAMSURA · Isi CC BY 4.0, atribusi Arkan";
    const payload = `${verse.arabic}\n\n${plainTranslation(verse.translation)}\n\n— ${surahName} ${verse.number} · ${sourceLabel}`;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      showToast("Arab dan terjemahan tersalin.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Perangkat menolak akses clipboard.", "error");
    }
  };

  const handleSaveNote = () => {
    saveNote(verse.surah, verse.number, draft);
    setEditingNote(false);
    showToast(
      draft.trim() ? "Catatan pribadi disimpan." : "Catatan dihapus.",
      draft.trim() ? "success" : "info"
    );
  };

  return (
    <article
      ref={cardRef}
      id={`ayat-${verse.number}`}
      data-ayat={verse.number}
      aria-current={isSpeaking ? "true" : undefined}
      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 420px" }}
      className={cn(
        "group relative scroll-mt-32 overflow-hidden rounded-2xl border border-line/80 bg-surface transition-colors duration-300 hover:border-gold/35",
        "px-4 py-4 sm:px-7 sm:py-6",
        isSpeaking && "border-brand shadow-[0_0_0_3px] shadow-brand/30"
      )}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-canvas font-mono text-[15px] font-bold text-muted"
          aria-label={`Ayat ${verse.number}`}
        >
          {verse.number}
        </span>
        {isSpeaking ? (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-[13.5px] font-bold text-brand"
          >
            <Volume2 size={16} aria-hidden="true" /> Sedang dibacakan
          </span>
        ) : null}
      </div>

      <div
        className={cn(
          "arabic-sheet relative rounded-xl px-1 text-ink sm:px-2",
          preferences.arabicFont === "naskh" ? "font-naskh" : "font-arabic"
        )}
        style={{
          fontSize: `${preferences.arabicSize}px`,
          lineHeight: Math.max(2.05, preferences.lineHeight + 0.2),
        }}
      >
        {verse.arabic}{" "}
        <span
          aria-hidden="true"
          className="mx-1 inline-flex h-7 w-7 -translate-y-0.5 items-center justify-center rounded-full border border-gold/35 bg-gold-soft/60 align-middle font-sans text-[13.5px] font-semibold text-gold"
        >
          {verse.number}
        </span>
      </div>

      {showTranslation ? (
        <div className="mt-4 border-t border-dashed border-line pt-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-[13.5px] font-bold uppercase tracking-[0.12em]",
                verse.translationSource === "kemenag-ri" ? "text-brand" : "text-gold"
              )}
            >
              <span
                className={cn(
                  "h-1 w-1 rounded-full",
                  verse.translationSource === "kemenag-ri" ? "bg-brand" : "bg-gold"
                )}
              />
              {verse.translationSource === "kemenag-ri"
                ? "Terjemahan Kemenag RI (pengganti kekosongan TAMSURA)"
                : "Terjemahan TAMSURA"}
            </span>
            {personal ? (
              <span className="ml-auto inline-flex items-center gap-1 text-[13.5px] text-brand">
                <NotebookPen size={10} /> catatan pribadi
              </span>
            ) : null}
          </div>

          <div style={{ fontSize: `${preferences.translationSize}px` }}>
            <TranslationBody text={verse.translation} />
          </div>

          {showFootnotes && notes.length > 0 ? (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setNotesOpen((open) => !open)}
                aria-expanded={notesOpen}
                className="flex min-h-14 w-full items-center gap-2 rounded-xl border border-gold/25 bg-gold-soft/25 px-3 py-2 text-left transition-colors hover:border-gold/45 hover:bg-gold-soft/40"
              >
                <Sparkles size={18} aria-hidden="true" className="shrink-0 text-gold" />
                <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-ink">
                  <span className="font-semibold text-gold">{notes.length} catatan kaki:</span> nomor{" "}
                  {notes.map((note) => note.marker).join(", ")}
                </span>
                <ChevronDown
                  size={20}
                  aria-hidden="true"
                  className={cn("shrink-0 text-gold transition-transform", notesOpen && "rotate-180")}
                />
              </button>

              {notesOpen ? (
                <div className="mt-2 space-y-2 rounded-xl border border-gold/25 bg-gold-soft/30 p-3.5">
                  {notes.map((note, index) => (
                    <div key={`${note.groupId}-${note.marker}-${index}`} className="flex gap-2.5">
                      <span className="mt-0.5 flex min-h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-gold/15 px-1 font-mono text-[13.5px] font-bold text-gold">
                        {note.marker}
                      </span>
                      <p className="text-[13.5px] leading-relaxed text-muted">
                        {note.body.trim()
                          ? note.body
                          : `Catatan kaki nomor ${note.marker} belum tersedia di sumber APK TAMSURA.`}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {personal && !editingNote ? (
            <div className="mt-3.5 rounded-xl border border-brand/20 bg-brand-soft/30 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[13.5px] font-bold uppercase tracking-[0.12em] text-brand">
                  <NotebookPen size={11} /> Catatan pribadiku
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(personal.text);
                    setEditingNote(true);
                  }}
                  className="touch-target inline-flex items-center gap-1.5 rounded-lg px-3 text-[14px] font-semibold text-brand transition-colors hover:bg-brand-soft/60"
                  aria-label={`Ubah catatan ayat ${verse.number}`}
                >
                  <Pencil size={16} aria-hidden="true" /> Ubah
                </button>
              </div>
              <p className="mt-1.5 whitespace-pre-line text-[14px] leading-relaxed text-ink/85">
                {personal.text}
              </p>
            </div>
          ) : null}

          {editingNote ? (
            <div className="mt-3.5 rounded-xl border border-line bg-canvas/70 p-3">
              <label
                htmlFor={`note-${verse.surah}-${verse.number}`}
                className="mb-1.5 flex items-center gap-1.5 text-[13.5px] font-semibold uppercase tracking-[0.1em] text-muted"
              >
                <NotebookPen size={11} className="text-gold" />
                Catatan untuk {surahName} {verse.number}
              </label>
              <textarea
                id={`note-${verse.surah}-${verse.number}`}
                value={draft}
                onChange={(event) => setDraft(event.target.value.slice(0, 1000))}
                rows={3}
                placeholder="Tulis renungan, doa, atau hal yang ingin kamu ingat…"
                className="w-full resize-none rounded-lg border border-line bg-surface px-3 py-3 text-base leading-relaxed text-ink placeholder:text-faint focus:border-gold focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13.5px] text-faint">
                  {draft.length}/1000 · tersimpan di perangkat ini
                </span>
                <div className="flex items-center gap-1.5">
                  {personal ? (
                    <button
                      type="button"
                      onClick={() => {
                        saveNote(verse.surah, verse.number, "");
                        setDraft("");
                        setEditingNote(false);
                        showToast("Catatan dihapus.", "info");
                      }}
                      className="touch-target inline-flex items-center gap-1.5 rounded-lg px-3 text-[14.5px] font-semibold text-red-700 dark:text-red-400 transition-colors hover:bg-red-500/10"
                    >
                      <Trash2 size={12} /> Hapus
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setEditingNote(false)}
                    className="touch-target rounded-lg px-4 text-[14.5px] font-semibold text-muted transition-colors hover:bg-sunken"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    className="touch-target-lg rounded-lg bg-brand px-5 text-[15px] font-semibold text-brand-ink transition-opacity hover:opacity-90"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <div
        className="mt-5 grid grid-cols-2 gap-2 border-t border-line pt-4 sm:grid-cols-3"
        role="group"
        aria-label={`Aksi untuk ayat ${verse.number}`}
      >
        {onListen ? (
          <button
            type="button"
            onClick={() => onListen(verse.number)}
            aria-label={`Dengarkan terjemahan mulai ayat ${verse.number}`}
            aria-pressed={isSpeaking || undefined}
            className={cn(ACTION, isSpeaking && "border-brand/50 bg-brand-soft text-brand")}
          >
            <Volume2 size={20} aria-hidden="true" />
            Dengarkan
          </button>
        ) : null}
        <button
          type="button"
          onClick={handleBookmark}
          aria-pressed={saved}
          aria-label={saved ? `Hapus ayat ${verse.number} dari simpanan` : `Simpan ayat ${verse.number}`}
          className={cn(ACTION, saved && "border-gold/50 bg-gold-soft/50 text-gold")}
        >
          {saved ? <BookmarkCheck size={20} aria-hidden="true" /> : <Bookmark size={20} aria-hidden="true" />}
          {saved ? "Tersimpan" : "Simpan"}
        </button>
        <button
          type="button"
          onClick={() => {
            setDraft(personal?.text ?? "");
            setEditingNote(true);
          }}
          aria-label={`Tulis catatan untuk ayat ${verse.number}`}
          className={cn(ACTION, personal && "border-brand/40 bg-brand-soft/50 text-brand")}
        >
          <NotebookPen size={20} aria-hidden="true" />
          Catatan
        </button>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Salin ayat ${verse.number} dan terjemahannya`}
          className={ACTION}
        >
          {copied ? (
            <Check size={20} aria-hidden="true" className="text-emerald-700 dark:text-emerald-400" />
          ) : (
            <Copy size={20} aria-hidden="true" />
          )}
          {copied ? "Tersalin" : "Salin"}
        </button>
        <button
          type="button"
          onClick={() => {
            setLastRead(verse.surah, verse.number);
            markRead(verse.surah, verse.number);
            showToast(`Ditandai: ${surahName} ayat ${verse.number}.`, "info");
          }}
          aria-label={`Tandai ayat ${verse.number} sebagai terakhir dibaca`}
          className={ACTION}
        >
          <Quote size={20} aria-hidden="true" />
          Tandai
        </button>
        <button
          type="button"
          onClick={() => setReportOpen(true)}
          aria-label={`Laporkan kesalahan teks atau terjemahan ayat ${verse.number}`}
          className={ACTION}
        >
          <Flag size={20} aria-hidden="true" />
          Laporkan
        </button>
      </div>
      <ReportDialog
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        surah={verse.surah}
        surahName={surahName}
        verse={verse.number}
      />

      {focusMode ? null : (
        <div className="mt-4 flex items-center justify-between text-[13.5px] uppercase tracking-[0.1em] text-faint">
          <span>
            {surahName} · {verse.number}
          </span>
          <span className="hidden sm:inline">beta · belum terverifikasi</span>
        </div>
      )}
    </article>
  );
});
