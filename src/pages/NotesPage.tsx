import { useMemo, useState } from "react";
import { BookOpen, Languages, NotebookPen, Pencil, Search, Sparkles, Trash2, X } from "lucide-react";
import { EmptyState, Badge } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlays";
import { useToast } from "@/components/ui/Toast";
import { getSurahMeta } from "@/data/surahs";
import { CORPUS_STATS } from "@/data/corpus-index";
import { normalizeLatin } from "@/data/verses";
import { useFootnotesIndex } from "@/services/corpus";
import { navigate } from "@/hooks/use-hash-route";
import { useQuran } from "@/store/quran-store";
import type { PersonalNote } from "@/types/quran";
import { relativeTime } from "@/utils/date";
import { cn } from "@/utils/cn";

type Tab = "personal" | "edition";

export function NotesPage() {
  const { notes, saveNote, deleteNote } = useQuran();
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>("personal");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<PersonalNote | null>(null);
  const [draft, setDraft] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<PersonalNote | null>(null);

  const filteredNotes = useMemo(() => {
    const normalized = normalizeLatin(query);
    if (!normalized) return notes;
    return notes.filter((note) => {
      const meta = getSurahMeta(note.surah);
      return normalizeLatin(`${note.text} ${meta?.name ?? ""} ${note.surah} ${note.verse}`).includes(
        normalized
      );
    });
  }, [notes, query]);

  const footnotesState = useFootnotesIndex(tab === "edition");
  const allFootnotes = useMemo(
    () => (footnotesState.status === "ready" ? footnotesState.data : []),
    [footnotesState]
  );
  const filteredFootnotes = useMemo(() => {
    const normalized = normalizeLatin(query);
    if (!normalized) return allFootnotes;
    return allFootnotes.filter((note) => {
      const meta = getSurahMeta(note.surah);
      return normalizeLatin(
        `${note.marker} ${note.body} ${meta?.name ?? ""} ${note.surah} ${note.verse}`
      ).includes(normalized);
    });
  }, [allFootnotes, query]);
  const visibleFootnotes = filteredFootnotes.slice(0, 100);

  const openEditor = (note: PersonalNote) => {
    setEditing(note);
    setDraft(note.text);
  };

  const handleSave = () => {
    if (!editing) return;
    saveNote(editing.surah, editing.verse, draft);
    setEditing(null);
    showToast(draft.trim() ? "Catatan diperbarui." : "Catatan dihapus.", draft.trim() ? "success" : "info");
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[13.5px] font-bold uppercase tracking-[0.2em] text-gold">
            <span className="h-px w-6 bg-gold/50" /> Jurnal bacaan
          </div>
          <h1 className="font-serif text-[28px] font-semibold tracking-tight text-ink sm:text-[32px]">
            Catatan
          </h1>
          <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-muted">
            Ruang untuk renungan pribadi dan catatan kaki legacy TAMSURA pada korpus beta (belum
            terverifikasi).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="brand">
            <NotebookPen size={10} /> {notes.length} pribadi
          </Badge>
          <Badge tone="gold">
            <Sparkles size={10} /> {CORPUS_STATS.betaFootnoteEntries} catatan kaki beta
          </Badge>
        </div>
      </header>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex rounded-lg border border-line bg-surface p-1">
          {[
            { id: "personal" as Tab, label: "Catatan saya", icon: NotebookPen },
            { id: "edition" as Tab, label: "Catatan kaki", icon: Languages },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-pressed={tab === id}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-[14.5px] font-semibold transition-colors sm:flex-none",
                tab === id ? "bg-brand text-brand-ink" : "text-muted hover:text-ink"
              )}
            >
              <Icon size={17} aria-hidden="true" className="shrink-0" /> {label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tab === "personal" ? "Cari catatan pribadi…" : "Cari istilah atau ayat…"}
            aria-label="Cari catatan"
            className="min-h-12 w-full rounded-lg border border-line bg-surface pl-10 pr-12 text-base text-ink placeholder:text-faint focus:border-gold focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-ink"
            >
              <X size={13} />
            </button>
          ) : null}
        </div>
      </div>

      {tab === "personal" ? (
        notes.length === 0 ? (
          <EmptyState
            icon={<NotebookPen size={22} />}
            title="Jurnal bacaanmu masih kosong"
            description="Saat membaca, ketuk ikon catatan pada ayat untuk menuliskan renungan, doa, atau hal yang ingin kamu ingat."
            action={
              <button
                type="button"
                onClick={() => navigate("/surah")}
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink"
              >
                <BookOpen size={13} /> Mulai membaca
              </button>
            }
          />
        ) : filteredNotes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line py-14 text-center">
            <p className="font-serif text-lg font-semibold text-ink">Catatan tidak ditemukan</p>
            <p className="mt-1 text-[14px] text-muted">Coba kata kunci lain.</p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filteredNotes.map((note) => {
              const meta = getSurahMeta(note.surah);
              return (
                <article
                  key={note.id}
                  className="group flex flex-col rounded-xl border border-line bg-surface p-4 transition-colors hover:border-gold/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/baca/${note.surah}/${note.verse}`)}
                      className="text-left text-[13.5px] font-semibold text-brand hover:opacity-75"
                    >
                      {meta?.name ?? `Surah ${note.surah}`} · Ayat {note.verse}
                    </button>
                    <span className="shrink-0 text-[13.5px] text-faint">{relativeTime(note.updatedAt)}</span>
                  </div>
                  <p className="mt-2 flex-1 whitespace-pre-line text-[14.5px] leading-relaxed text-ink/90">
                    {note.text.length > 300 ? `${note.text.slice(0, 300)}…` : note.text}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-2.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/baca/${note.surah}/${note.verse}`)}
                      className="inline-flex h-7 items-center gap-1 rounded-md bg-brand-soft px-2 text-[13.5px] font-semibold text-brand"
                    >
                      Buka ayat
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditor(note)}
                      className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[13.5px] font-medium text-muted hover:bg-sunken hover:text-ink"
                    >
                      <Pencil size={10} /> Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(note)}
                      className="ml-auto inline-flex h-7 items-center gap-1 rounded-md px-2 text-[13.5px] font-medium text-faint hover:bg-red-500/10 hover:text-red-700 dark:text-red-400"
                    >
                      <Trash2 size={10} /> Hapus
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/25 bg-gold-soft/35 px-4 py-3">
            <p className="text-[13.5px] leading-relaxed text-ink/85">
              {footnotesState.status === "loading"
                ? "Memuat catatan kaki korpus beta…"
                : footnotesState.status === "error"
                  ? "Catatan kaki gagal dimuat. Periksa koneksi lalu coba lagi."
                  : `${filteredFootnotes.length} catatan kaki korpus beta${filteredFootnotes.length > visibleFootnotes.length ? `; menampilkan ${visibleFootnotes.length} pertama, gunakan pencarian untuk mempersempit` : ""}. Ketuk untuk membaca dalam konteks ayat.`}
            </p>
            <button
              type="button"
              onClick={() => navigate("/terjemahan")}
              className="shrink-0 text-[13.5px] font-semibold text-gold hover:opacity-75"
            >
              Status terjemahan →
            </button>
          </div>
          {visibleFootnotes.map((note) => {
            const meta = getSurahMeta(note.surah);
            return (
              <button
                key={`${note.surah}-${note.verse}-${note.groupId}-${note.marker}`}
                type="button"
                onClick={() => navigate(`/baca/${note.surah}/${note.verse}`)}
                className="flex w-full items-start gap-3 rounded-xl border border-line bg-surface p-4 text-left transition-colors hover:border-gold/40"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gold-soft font-mono text-[13.5px] font-bold text-gold">
                  {note.verse}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-semibold text-ink">Catatan {note.marker}</span>
                    <span className="rounded-full bg-sunken px-1.5 py-0.5 text-[13.5px] font-medium text-muted">
                      {meta?.name} : {note.verse}
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] leading-relaxed text-muted">
                    {note.body.trim() || "Catatan kaki ini belum tersedia di sumber legacy."}
                  </p>
                </div>
              </button>
            );
          })}
          {footnotesState.status === "ready" && filteredFootnotes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line py-14 text-center">
              <p className="font-serif text-lg font-semibold text-ink">Tidak ada catatan yang cocok</p>
              <p className="mt-1 text-[14px] text-muted">Coba istilah lain seperti “takwa” atau “rahmat”.</p>
            </div>
          ) : null}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Ubah catatan"
        description={
          editing ? `${getSurahMeta(editing.surah)?.name ?? "Surah"} · Ayat ${editing.verse}` : undefined
        }
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-9 rounded-lg px-3 text-[14px] font-medium text-muted hover:bg-sunken"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="h-9 rounded-lg bg-brand px-4 text-[14px] font-semibold text-brand-ink"
            >
              Simpan perubahan
            </button>
          </>
        }
      >
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, 1000))}
          rows={6}
          aria-label="Isi catatan"
          className="w-full resize-none rounded-lg border border-line bg-canvas px-3 py-2.5 text-[14.5px] leading-relaxed text-ink focus:border-gold focus:outline-none"
        />
        <div className="mt-1.5 text-right text-[13.5px] text-faint">{draft.length}/1000</div>
      </Modal>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Hapus catatan ini?"
        description="Tindakan ini tidak dapat dibatalkan. Catatan hanya tersimpan di perangkat ini."
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="h-9 rounded-lg px-3 text-[14px] font-medium text-muted hover:bg-sunken"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmDelete) deleteNote(confirmDelete.id);
                setConfirmDelete(null);
                showToast("Catatan dihapus.", "info");
              }}
              className="h-9 rounded-lg bg-red-700 px-4 text-[15px] font-semibold text-white hover:bg-red-800"
            >
              Hapus catatan
            </button>
          </>
        }
      />
    </div>
  );
}
