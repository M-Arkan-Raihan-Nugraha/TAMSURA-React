import { useId, useState } from "react";
import { CornerDownRight } from "lucide-react";
import { parseVerseInput, verseGroupStarts } from "@/services/reader-window";
import { cn } from "@/utils/cn";

/**
 * Pemilih ayat ringkas (Fase 6) menggantikan ratusan tombol lompat:
 * masukan nomor ayat besar + tombol Lompat, ditambah tombol kelompok
 * (1, 51, 101, ...) untuk surah panjang. Semua target sentuh >= 48px
 * dan aksi utama 56px sesuai Fase 2.
 */
export function VerseJumpPicker({
  totalVerses,
  currentVerse,
  onJump,
}: {
  totalVerses: number;
  currentVerse?: number;
  onJump: (verse: number) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();
  const groups = verseGroupStarts(totalVerses);

  const submit = () => {
    const result = parseVerseInput(value, totalVerses);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError(null);
    setValue("");
    onJump(result.verse);
  };

  return (
    <section aria-label="Lompat ke ayat" className="no-print rounded-2xl border border-line bg-surface p-4">
      <label htmlFor={inputId} className="text-[15px] font-bold text-ink">
        Lompat ke ayat
        <span className="ml-2 font-normal text-muted">
          surah ini {totalVerses} ayat
          {currentVerse ? ` · sekarang ayat ${currentVerse}` : ""}
        </span>
      </label>
      <div className="mt-2.5 flex flex-wrap items-stretch gap-2">
        <input
          id={inputId}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") submit();
          }}
          inputMode="numeric"
          autoComplete="off"
          placeholder={`1–${totalVerses}`}
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          className="touch-target-lg min-w-0 flex-1 rounded-xl border border-line bg-canvas px-4 text-[18px] font-semibold text-ink placeholder:text-faint focus:border-gold focus:outline-none sm:max-w-44"
        />
        <button
          type="button"
          onClick={submit}
          className="touch-target-lg inline-flex items-center gap-2 rounded-xl bg-brand px-6 text-[16px] font-bold text-brand-ink transition-opacity hover:opacity-90"
        >
          <CornerDownRight size={20} aria-hidden="true" />
          Lompat
        </button>
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-2 text-[14.5px] font-medium text-red-700 dark:text-red-400"
        >
          {error}
        </p>
      ) : null}
      {groups.length > 0 ? (
        <div className="mt-3">
          <span className="text-[13.5px] font-semibold text-muted">Atau mulai dari kelompok ayat:</span>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {groups.map((start) => (
              <button
                key={start}
                type="button"
                onClick={() => onJump(start)}
                aria-label={`Lompat ke ayat ${start}`}
                className={cn(
                  "touch-target rounded-lg border px-3.5 font-mono text-[15px] font-semibold transition-colors",
                  currentVerse !== undefined && currentVerse >= start && currentVerse < start + 50
                    ? "border-brand bg-brand text-brand-ink"
                    : "border-line text-muted hover:border-gold/50 hover:text-ink"
                )}
              >
                {start}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
