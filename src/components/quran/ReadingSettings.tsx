import { Coffee, Moon, Sun } from "lucide-react";
import { useQuran } from "@/store/quran-store";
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
