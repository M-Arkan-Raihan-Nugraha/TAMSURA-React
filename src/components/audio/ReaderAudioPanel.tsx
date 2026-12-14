import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Headphones,
  Loader2,
  Pause,
  Play,
  Trash2,
  Volume2,
} from "lucide-react";
import {
  AUDIO_PROVIDER_NAME,
  QARI_NAME,
  audioCacheSupported,
  deleteMurottalCache,
  downloadMurottal,
  formatBytes,
  formatTime,
  isMurottalCached,
  probeMurottalSize,
} from "@/services/audio";
import { useAudioController, useAudioState } from "@/store/audio-store";
import type { SurahMeta, Verse } from "@/types/quran";
import { cn } from "@/utils/cn";

const LARGE_DOWNLOAD_BYTES = 50 * 1024 * 1024;

/**
 * Panel audio di halaman surah: Putar Murottal dan Dengarkan Terjemahan
 * dalam satu ketukan, unduhan offline per surah dengan perkiraan ukuran,
 * kecepatan TTS, dan atribusi qari/penyedia.
 */
export function ReaderAudioPanel({
  meta,
  verses,
  startVerse,
}: {
  meta: SurahMeta;
  verses: Verse[];
  startVerse?: number;
}) {
  const controller = useAudioController();
  const audio = useAudioState();
  const [cached, setCached] = useState<boolean | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [sizeEstimate, setSizeEstimate] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmLarge, setConfirmLarge] = useState(false);

  const refreshCache = useCallback(async () => {
    setCached(await isMurottalCached(meta.number));
  }, [meta.number]);

  useEffect(() => {
    let cancelled = false;
    void isMurottalCached(meta.number).then((value) => {
      if (!cancelled) setCached(value);
    });
    void probeMurottalSize(meta.number).then((bytes) => {
      if (!cancelled && bytes > 0) setSizeEstimate(bytes);
    });
    return () => {
      cancelled = true;
    };
  }, [meta.number, refreshCache]);

  const murottalHere = audio.kind === "murottal" && audio.surah === meta.number;
  const ttsHere = audio.kind === "tts" && audio.surah === meta.number;
  const saved = controller.savedPosition(meta.number);
  const sizeText = sizeEstimate > 0 ? `sekitar ${formatBytes(sizeEstimate)}` : null;

  const handleDownload = async () => {
    if (sizeEstimate > LARGE_DOWNLOAD_BYTES && !confirmLarge) {
      setConfirmLarge(true);
      setMessage(
        `Audio surah ini besar (${sizeText}). Unduhan dapat memakai banyak kuota dan ruang perangkat. Ketuk "Tetap unduh" bila yakin, atau gunakan Wi-Fi.`
      );
      return;
    }
    setDownloading(true);
    setMessage(null);
    try {
      await downloadMurottal(meta.number);
      await refreshCache();
      setConfirmLarge(false);
      setMessage(
        `Murottal ${meta.name} tersimpan di perangkat${sizeText ? ` (${sizeText})` : ""} dan dapat diputar tanpa internet.`
      );
    } catch {
      setMessage(
        "Unduhan gagal. Periksa koneksi internet dan ruang penyimpanan perangkat, lalu coba lagi. Streaming tetap dapat digunakan."
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMurottalCache(meta.number);
      await refreshCache();
      setMessage(`Audio tersimpan ${meta.name} dihapus dari perangkat.`);
    } catch {
      setMessage("Audio tersimpan gagal dihapus. Coba lagi sebentar.");
    }
  };

  return (
    <section
      aria-label={`Audio surah ${meta.name}`}
      className="no-print mb-4 rounded-2xl border border-line bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Headphones size={22} aria-hidden="true" className="text-brand" />
        <h2 className="font-serif text-[19px] font-semibold text-ink">Dengarkan</h2>
        <span className="text-[13.5px] text-muted">
          Murottal {QARI_NAME} · {AUDIO_PROVIDER_NAME}
        </span>
      </div>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {murottalHere && (audio.status === "playing" || audio.status === "loading") ? (
          <button
            type="button"
            onClick={() => controller.pause()}
            className="touch-target-lg inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[16px] font-bold text-brand-ink hover:opacity-90"
          >
            {audio.status === "loading" ? (
              <Loader2 size={22} aria-hidden="true" className="animate-spin" />
            ) : (
              <Pause size={22} aria-hidden="true" />
            )}
            {audio.status === "loading" ? "Memuat Murottal…" : "Jeda Murottal"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => controller.playMurottal(meta.number, meta.name)}
            className="touch-target-lg inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[16px] font-bold text-brand-ink hover:opacity-90"
          >
            <Play size={22} aria-hidden="true" />
            {murottalHere && audio.status === "paused"
              ? "Lanjutkan Murottal"
              : saved > 5
                ? `Putar Murottal (lanjut ${formatTime(saved)})`
                : "Putar Murottal"}
          </button>
        )}

        {ttsHere && audio.status === "playing" ? (
          <button
            type="button"
            onClick={() => controller.pause()}
            className="touch-target-lg inline-flex items-center justify-center gap-2 rounded-xl border border-brand/40 bg-brand-soft px-4 text-[16px] font-bold text-brand hover:opacity-90"
          >
            <Pause size={22} aria-hidden="true" /> Jeda Terjemahan
          </button>
        ) : ttsHere && audio.status === "paused" ? (
          <button
            type="button"
            onClick={() => controller.resume()}
            className="touch-target-lg inline-flex items-center justify-center gap-2 rounded-xl border border-brand/40 bg-brand-soft px-4 text-[16px] font-bold text-brand hover:opacity-90"
          >
            <Play size={22} aria-hidden="true" /> Lanjutkan Terjemahan
          </button>
        ) : (
          <button
            type="button"
            onClick={() => controller.playTts(meta.number, meta.name, verses, startVerse)}
            className="touch-target-lg inline-flex items-center justify-center gap-2 rounded-xl border border-brand/40 bg-brand-soft px-4 text-[16px] font-bold text-brand hover:opacity-90"
          >
            <Volume2 size={22} aria-hidden="true" /> Dengarkan Terjemahan
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[14.5px] font-semibold text-ink" id="tts-rate-label">
          Kecepatan terjemahan:
        </span>
        <div role="group" aria-labelledby="tts-rate-label" className="flex gap-2">
          {(["pelan", "normal"] as const).map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => controller.setTtsRate(rate)}
              aria-pressed={audio.ttsRate === rate}
              className={cn(
                "touch-target inline-flex items-center rounded-xl border px-4 text-[15px] font-bold capitalize transition-colors",
                audio.ttsRate === rate
                  ? "border-brand bg-brand text-brand-ink"
                  : "border-line bg-surface text-ink hover:border-gold/50"
              )}
            >
              {rate}
            </button>
          ))}
        </div>
        {saved > 5 && !murottalHere ? (
          <button
            type="button"
            onClick={() => controller.playMurottal(meta.number, meta.name, { fromStart: true })}
            className="touch-target inline-flex items-center rounded-xl px-3 text-[14.5px] font-semibold text-brand hover:bg-brand-soft"
          >
            Putar dari awal
          </button>
        ) : null}
      </div>

      {!audio.ttsSupported ? (
        <p role="alert" className="mt-3 flex items-start gap-2 text-[14.5px] leading-relaxed text-muted">
          <AlertTriangle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-gold" />
          Perangkat atau browser ini tidak mendukung pembacaan terjemahan (TTS). Murottal tetap dapat diputar.
        </p>
      ) : audio.indonesianVoiceAvailable === false ? (
        <p role="status" className="mt-3 flex items-start gap-2 text-[14.5px] leading-relaxed text-muted">
          <AlertTriangle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-gold" />
          Suara Bahasa Indonesia tidak ditemukan di perangkat ini. Terjemahan tetap dicoba dengan suara bawaan
          perangkat, jadi pengucapannya mungkin kurang tepat. Menambah suara Bahasa Indonesia di pengaturan
          perangkat dapat membantu.
        </p>
      ) : null}

      <div className="mt-4 border-t border-line pt-3">
        {cached ? (
          <div className="flex flex-wrap items-center gap-2">
            <p role="status" className="flex items-center gap-2 text-[14.5px] font-semibold text-brand">
              <CheckCircle2 size={20} aria-hidden="true" />
              Tersimpan di perangkat{sizeText ? ` (${sizeText})` : ""} — dapat diputar tanpa internet.
            </p>
            <button
              type="button"
              onClick={() => void handleDelete()}
              className="touch-target inline-flex items-center gap-2 rounded-xl border border-line px-3 text-[14.5px] font-semibold text-ink hover:border-red-400"
            >
              <Trash2 size={18} aria-hidden="true" /> Hapus audio tersimpan
            </button>
          </div>
        ) : audioCacheSupported() ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={downloading}
              className="touch-target-lg inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[15px] font-bold text-ink hover:border-gold/50 disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 size={20} aria-hidden="true" className="animate-spin" />
              ) : (
                <Download size={20} aria-hidden="true" />
              )}
              {downloading
                ? "Mengunduh audio…"
                : confirmLarge
                  ? "Tetap unduh"
                  : `Unduh untuk tanpa internet${sizeText ? ` (${sizeText})` : ""}`}
            </button>
            <span className="text-[13.5px] leading-relaxed text-muted">
              {sizeText
                ? "Ukuran perkiraan dari durasi audio."
                : "Ukuran belum diketahui; akan ditampilkan setelah audio dimuat."}{" "}
              Unduhan hanya tersimpan di perangkat ini.
            </span>
          </div>
        ) : (
          <p className="text-[14.5px] leading-relaxed text-muted">
            Browser ini tidak mendukung penyimpanan audio tanpa internet. Murottal tetap dapat di-streaming
            saat terhubung internet.
          </p>
        )}
        {message ? (
          <p role="status" className="mt-2 text-[14.5px] font-medium leading-relaxed text-ink">
            {message}
          </p>
        ) : null}
      </div>

      <p className="mt-3 text-[13.5px] leading-relaxed text-faint">
        Audio murottal oleh {QARI_NAME} melalui {AUDIO_PROVIDER_NAME}. Hak cipta rekaman tetap pada qari;
        audio tidak termasuk lisensi CC BY 4.0 isi TAMSURA.
      </p>
    </section>
  );
}
