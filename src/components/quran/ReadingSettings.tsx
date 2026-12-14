import { Coffee, Moon, Settings2, Sun, Type } from "lucide-react";
import { FontSizeStepper, Toggle } from "@/components/ui/primitives";
import { useQuran } from "@/store/quran-store";
import { navigate } from "@/hooks/use-hash-route";
import type { ThemeMode } from "@/types/quran";
import { cn } from "@/utils/cn";

const THEMES: Array<{ id: ThemeMode; label: string; icon: typeof Sun; hint: string }> = [
  { id: "light", label: "Terang", icon: Sun, hint: "Bersih" },
  { id: "sepia", label: "Sepia", icon: Coffee, hint: "Hangat" },
  { id: "dark", label: "Gelap", icon: Moon, hint: "Tenang" },
];

export function ThemePicker({ columns = 3 }: { columns?: number }) {
  const { preferences, setTheme } = useQuran();
  return (
    <div className={cn("grid gap-2", columns === 3 ? "grid-cols-3" : "grid-cols-1")}>
      {THEMES.map(({ id, label, icon: Icon, hint }) => {
        const active = preferences.theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-pressed={active}
            className={cn(
              "group flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition-all",
              active
                ? "border-brand bg-brand-soft/60 shadow-[inset_0_0_0_1px_var(--c-brand)]"
                : "border-line bg-canvas hover:border-gold/50"
            )}
          >
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg",
                active ? "bg-brand text-brand-ink" : "bg-sunken text-muted"
              )}
            >
              <Icon size={15} />
            </span>
            <span>
              <span className="block text-[14px] font-semibold text-ink">{label}</span>
              <span className="text-[13.5px] text-faint">{hint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function ReadingSettings({ compact = false }: { compact?: boolean }) {
  const { preferences, setPreference } = useQuran();

  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-2.5 text-[13.5px] font-bold uppercase tracking-[0.16em] text-faint">Tema baca</h3>
        <ThemePicker />
      </section>

      <section className="space-y-5 rounded-xl border border-line bg-canvas/50 p-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-[13.5px] font-bold uppercase tracking-[0.16em] text-faint">
            <Type size={13} className="text-gold" />
            Tipografi
          </h3>
          <span className="font-mono text-[13.5px] text-faint">
            {preferences.arabicFont === "amiri" ? "Amiri" : "Scheherazade"}
          </span>
        </div>

        <FontSizeStepper
          label="Ukuran huruf Arab"
          value={preferences.arabicSize}
          min={24}
          max={56}
          onChange={(value) => setPreference("arabicSize", value)}
        />
        <FontSizeStepper
          label="Ukuran terjemahan"
          value={preferences.translationSize}
          min={13}
          max={24}
          onChange={(value) => setPreference("translationSize", value)}
        />

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[15px] font-semibold text-ink">Jenis huruf Arab</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: "amiri" as const, label: "Amiri", className: "font-arabic", preview: "الرحمن" },
              { id: "naskh" as const, label: "Naskh", className: "font-naskh", preview: "الرحمن" },
            ].map((font) => (
              <button
                key={font.id}
                type="button"
                onClick={() => setPreference("arabicFont", font.id)}
                aria-pressed={preferences.arabicFont === font.id}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors",
                  preferences.arabicFont === font.id
                    ? "border-brand bg-brand-soft/60"
                    : "border-line bg-surface hover:border-gold/40"
                )}
              >
                <span className="text-[14px] font-semibold text-ink">{font.label}</span>
                <span
                  className={cn(
                    font.className,
                    "text-[18px] leading-none text-muted",
                    font.id === "naskh" && "text-[20px]"
                  )}
                >
                  {font.preview}
                </span>
              </button>
            ))}
          </div>
        </div>

        {!compact ? (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[15px] font-semibold text-ink">Jarak antarbaris</span>
              <span
                role="status"
                aria-label={`Jarak antarbaris ${preferences.lineHeight.toFixed(1)} kali`}
                className="rounded-lg bg-sunken px-3 py-1.5 font-mono text-[15px] font-semibold text-ink"
              >
                {preferences.lineHeight.toFixed(1)}×
              </span>
            </div>
            <input
              type="range"
              min={1.6}
              max={2.4}
              step={0.1}
              value={preferences.lineHeight}
              aria-label="Jarak antarbaris"
              aria-valuetext={`${preferences.lineHeight.toFixed(1)} kali`}
              onChange={(event) => setPreference("lineHeight", Number(event.target.value))}
              className="w-full cursor-pointer"
            />
          </div>
        ) : null}
      </section>

      <section className="space-y-3.5">
        <h3 className="text-[13.5px] font-bold uppercase tracking-[0.16em] text-faint">Tampilan ayat</h3>
        <Toggle
          label="Tampilkan terjemahan"
          description="Sembunyikan bila hanya ingin membaca teks Arab."
          checked={preferences.showTranslation}
          onChange={(value) => setPreference("showTranslation", value)}
        />
        <Toggle
          label="Catatan kaki"
          description="Tampilkan catatan kaki legacy TAMSURA pada ayat yang memilikinya."
          checked={preferences.showFootnotes}
          onChange={(value) => setPreference("showFootnotes", value)}
        />
        {!compact ? (
          <Toggle
            label="Tampilan sederhana"
            description="Sembunyikan panel samping dan hiasan saat membaca."
            checked={preferences.focusMode}
            onChange={(value) => setPreference("focusMode", value)}
          />
        ) : null}
      </section>

      <button
        type="button"
        onClick={() => navigate("/pengaturan")}
        className="flex w-full items-center justify-between rounded-xl border border-line bg-canvas/60 px-3.5 py-3 text-left transition-colors hover:border-gold/50"
      >
        <span className="flex items-center gap-2.5">
          <Settings2 size={15} className="text-gold" />
          <span>
            <span className="block text-[14px] font-semibold text-ink">Pengaturan lengkap</span>
            <span className="text-[13.5px] text-muted">Sasaran bacaan harian, data, dan pengaturan lain</span>
          </span>
        </span>
        <span className="text-faint">→</span>
      </button>
    </div>
  );
}
