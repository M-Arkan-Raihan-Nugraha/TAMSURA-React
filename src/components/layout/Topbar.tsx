import { useCallback, useState } from "react";
import { Coffee, Moon, Search, Settings2, SlidersHorizontal, Sun } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { Drawer } from "@/components/ui/overlays";
import { ReadingSettings } from "@/components/quran/ReadingSettings";
import { IconButton } from "@/components/ui/primitives";
import { navigate, titleForRoute } from "@/hooks/use-hash-route";
import { useQuran } from "@/store/quran-store";
import type { Route, ThemeMode } from "@/types/quran";
import { formatHijri } from "@/utils/date";
import { cn } from "@/utils/cn";

const THEME_ICONS: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
  { id: "light", label: "Tema terang", icon: Sun },
  { id: "sepia", label: "Tema sepia", icon: Coffee },
  { id: "dark", label: "Tema gelap", icon: Moon },
];

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function Topbar({ route, onOpenSearch }: { route: Route; onOpenSearch: () => void }) {
  const { preferences, setTheme } = useQuran();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const now = new Date();
  const title =
    route.page === "reader" && route.surah
      ? `Surah ${route.surah}`
      : route.page === "home"
        ? "Ruang baca"
        : titleForRoute(route);

  return (
    <>
      <header className="glass sticky top-0 z-30 border-b border-line/80 no-print">
        <div className="mx-auto flex min-h-[72px] w-full max-w-[1260px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2 sm:px-6 lg:min-h-[80px] lg:px-9">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 lg:hidden"
            aria-label="TAMSURA, ke beranda"
          >
            <LogoMark size={34} className="text-sidebar" />
            <span className="font-serif text-[18px] font-semibold tracking-tight text-ink">TAMSURA</span>
          </button>

          <div className="hidden min-w-0 lg:block">
            <div className="text-[13.5px] font-semibold uppercase tracking-[0.16em] text-faint">
              TAMSURA&nbsp;&nbsp;/&nbsp;&nbsp;{title}
            </div>
            <div className="mt-0.5 flex items-baseline gap-2.5">
              <h1 className="truncate font-serif text-[17px] font-semibold leading-tight text-ink">
                {title}
              </h1>
              <span className="hidden truncate text-[13.5px] text-muted xl:inline">
                {dateFormatter.format(now)}
              </span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-1 rounded-lg border border-line bg-surface/70 px-1 py-1 md:flex">
              {THEME_ICONS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTheme(id)}
                  aria-label={label}
                  title={label}
                  aria-pressed={preferences.theme === id}
                  className={cn(
                    "touch-target flex items-center justify-center rounded-md transition-colors",
                    preferences.theme === id
                      ? "bg-brand-soft text-brand shadow-sm"
                      : "text-faint hover:text-ink"
                  )}
                >
                  <Icon size={19} aria-hidden="true" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenSearch}
              className="flex min-h-[52px] items-center gap-2 rounded-lg border border-line bg-surface/80 px-3 text-muted transition-colors hover:border-gold/50 hover:text-ink md:w-[220px] xl:w-[260px]"
              aria-label="Cari surah atau ayat"
            >
              <Search size={14.5} className="shrink-0" />
              <span className="hidden flex-1 truncate text-left text-[15px] font-medium text-ink md:block">
                Cari surah atau ayat…
              </span>
              <kbd className="hidden rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[13.5px] text-faint lg:block">
                ⌘K
              </kbd>
            </button>

            <IconButton
              label="Atur ukuran huruf dan tampilan baca"
              onClick={() => setSettingsOpen(true)}
              className="border border-line bg-surface/80"
            >
              <SlidersHorizontal size={21} aria-hidden="true" />
            </IconButton>

            <span className="hidden h-5 w-px bg-line lg:block" aria-hidden="true" />
            <div className="hidden text-right lg:block">
              <div className="text-[13.5px] font-semibold uppercase tracking-[0.12em] text-gold">
                {formatHijri(now)} H
              </div>
              <div className="text-[13.5px] text-muted">
                {dateFormatter.format(now).replace(/^\w+, /, "")}
              </div>
            </div>
          </div>
        </div>
      </header>

      <Drawer
        open={settingsOpen}
        onClose={closeSettings}
        title="Kenyamanan membaca"
        eyebrow="Preferensi baca"
        description="Semua perubahan tersimpan otomatis di perangkat ini."
        footer={
          <button
            type="button"
            onClick={() => {
              closeSettings();
              navigate("/pengaturan");
            }}
            className="touch-target-lg flex w-full items-center justify-center gap-2 rounded-lg border border-line text-[15px] font-semibold text-ink transition-colors hover:border-gold/50"
          >
            <Settings2 size={14} /> Buka pengaturan lengkap
          </button>
        }
      >
        <ReadingSettings />
      </Drawer>
    </>
  );
}
