import { AlertTriangle, Loader2, Pause, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { QARI_NAME, formatTime } from "@/services/audio";
import { useAudioController, useAudioState } from "@/store/audio-store";
import { cn } from "@/utils/cn";

/**
 * Kontrol bawah yang tetap terlihat selama murottal/TTS aktif, termasuk
 * saat pengguna berpindah halaman. Tombol utama 56px, label teks jelas,
 * status diumumkan pembaca layar.
 */
export function AudioBar() {
  const controller = useAudioController();
  const audio = useAudioState();

  if (audio.kind === null || audio.status === "idle") return null;

  const isMurottal = audio.kind === "murottal";
  const title = isMurottal
    ? `Murottal ${audio.surahName ?? ""}`
    : `Terjemahan ${audio.surahName ?? ""}${audio.verse ? ` ayat ${audio.verse}` : ""}`;
  const subtitle = isMurottal ? `Qari ${QARI_NAME}` : "Dibacakan suara perangkat";
  const statusText =
    audio.status === "loading"
      ? "Memuat audio…"
      : audio.status === "playing"
        ? "Sedang diputar"
        : audio.status === "paused"
          ? "Jeda"
          : audio.status === "ended"
            ? "Selesai"
            : "Terjadi masalah";
  const progress =
    isMurottal && audio.duration > 0 ? Math.min(100, (audio.currentTime / audio.duration) * 100) : 0;

  return (
    <div
      className="no-print fixed inset-x-0 bottom-16 z-40 px-3 pb-2 lg:bottom-0 lg:left-[266px] lg:px-9 lg:pb-4"
      role="region"
      aria-label="Kontrol audio"
    >
      <div className="mx-auto max-w-[1260px] rounded-2xl border border-line bg-surface/97 shadow-xl backdrop-blur-md">
        {isMurottal && audio.duration > 0 ? (
          <div
            className="h-1.5 overflow-hidden rounded-t-2xl bg-sunken"
            role="progressbar"
            aria-label="Kemajuan murottal"
            aria-valuemin={0}
            aria-valuemax={Math.round(audio.duration)}
            aria-valuenow={Math.round(audio.currentTime)}
            aria-valuetext={`${formatTime(audio.currentTime)} dari ${formatTime(audio.duration)}`}
          >
            <div
              className="h-full bg-brand transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:px-4">
          <Volume2 size={22} aria-hidden="true" className="shrink-0 text-brand" />
          <div className="min-w-0 flex-1 basis-40">
            <p className="truncate text-[15.5px] font-bold leading-tight text-ink">{title}</p>
            <p className="truncate text-[13.5px] leading-tight text-muted">
              {subtitle}
              {isMurottal && audio.duration > 0
                ? ` · ${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`
                : ""}
            </p>
            <p role="status" className="text-[13.5px] font-semibold leading-tight text-brand">
              {statusText}
            </p>
          </div>

          {audio.status === "error" ? (
            <button
              type="button"
              onClick={() => (isMurottal ? controller.retryMurottal() : controller.stopAll())}
              className="touch-target-lg inline-flex items-center gap-2 rounded-xl bg-brand px-4 text-[15px] font-bold text-brand-ink hover:opacity-90"
            >
              <RotateCcw size={20} aria-hidden="true" /> {isMurottal ? "Coba lagi" : "Tutup"}
            </button>
          ) : audio.status === "playing" || audio.status === "loading" ? (
            <button
              type="button"
              onClick={() => controller.pause()}
              aria-label={isMurottal ? "Jeda murottal" : "Jeda pembacaan terjemahan"}
              className="touch-target-lg inline-flex items-center gap-2 rounded-xl bg-brand px-4 text-[15px] font-bold text-brand-ink hover:opacity-90"
            >
              {audio.status === "loading" ? (
                <Loader2 size={20} aria-hidden="true" className="animate-spin" />
              ) : (
                <Pause size={20} aria-hidden="true" />
              )}
              Jeda
            </button>
          ) : (
            <button
              type="button"
              onClick={() => controller.resume()}
              aria-label={isMurottal ? "Putar murottal" : "Lanjutkan pembacaan terjemahan"}
              className="touch-target-lg inline-flex items-center gap-2 rounded-xl bg-brand px-4 text-[15px] font-bold text-brand-ink hover:opacity-90"
            >
              <Play size={20} aria-hidden="true" /> Putar
            </button>
          )}
          <button
            type="button"
            onClick={() => controller.stopAll()}
            aria-label="Berhenti dan tutup kontrol audio"
            className="touch-target-lg inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[15px] font-bold text-ink hover:border-gold/50"
          >
            <Square size={18} aria-hidden="true" /> Berhenti
          </button>
        </div>
        {audio.error ? (
          <p
            role="alert"
            className={cn(
              "mx-3 mb-3 flex items-start gap-2 rounded-xl border border-red-300/60 bg-red-50 px-3 py-2.5",
              "text-[14.5px] font-medium leading-relaxed text-red-900 dark:bg-red-950/40 dark:text-red-100 sm:mx-4"
            )}
          >
            <AlertTriangle size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
            {audio.error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
