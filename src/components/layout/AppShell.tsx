import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowUp, WifiOff, X } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { BottomNav } from "@/components/layout/BottomNav";
import { SearchDialog } from "@/components/ui/SearchDialog";
import { AudioBar } from "@/components/audio/AudioBar";
import { UpdateBanner } from "@/components/layout/UpdateBanner";
import { useAudioState } from "@/store/audio-store";
import { useHotkey, useOnlineStatus, useScrolled } from "@/hooks/use-pwa";
import { useQuran } from "@/store/quran-store";
import type { Route } from "@/types/quran";
import { cn } from "@/utils/cn";

export function AppShell({ route, children }: { route: Route; children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const online = useOnlineStatus();
  const scrolled = useScrolled(700);
  const { storageError, dismissStorageError } = useQuran();
  const audio = useAudioState();
  const audioBarVisible = audio.kind !== null && audio.status !== "idle";
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useHotkey("k", openSearch, { meta: true });
  useHotkey("/", openSearch);

  useEffect(() => {
    if (route.page === "reader" && route.verse) return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [route.hash, route.page, route.verse]);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-brand focus:min-h-12 focus:px-5 focus:py-3 focus:text-[15px] focus:font-semibold focus:text-brand-ink"
      >
        Lompat ke konten utama
      </a>

      <Sidebar route={route} />

      <div className="flex min-h-dvh flex-col lg:pl-[266px]">
        <Topbar route={route} onOpenSearch={openSearch} />

        {storageError ? (
          <div className="border-b border-red-300/60 bg-red-50 px-4 py-2 dark:bg-red-950/40 sm:px-6 lg:px-9">
            <div
              role="alert"
              className="mx-auto flex max-w-[1260px] items-center gap-2 text-[14.5px] font-medium leading-relaxed text-red-900 dark:text-red-100"
            >
              <AlertTriangle size={13} className="shrink-0" />
              <span className="flex-1">
                Data tidak dapat disimpan di perangkat ini. Ayat tersimpan, catatan, dan posisi baca mungkin
                hilang setelah halaman ditutup. Periksa ruang penyimpanan atau pengaturan browser.
              </span>
              <button
                type="button"
                onClick={dismissStorageError}
                aria-label="Tutup peringatan penyimpanan"
                className="touch-target flex shrink-0 items-center justify-center rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        <UpdateBanner />

        {!online ? (
          <div className="border-b border-gold/25 bg-gold-soft/70 px-4 py-2 sm:px-6 lg:px-9">
            <div className="mx-auto flex max-w-[1260px] items-center gap-2 text-[14.5px] font-medium leading-relaxed text-ink">
              <WifiOff size={18} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
              <span>
                Kamu sedang tanpa internet. Surah yang pernah dibuka, ayat tersimpan, catatan, dan murottal
                yang sudah diunduh tetap dapat dipakai. Surah yang belum pernah dibuka dan streaming murottal
                butuh internet.
              </span>
            </div>
          </div>
        ) : null}

        <main
          id="main-content"
          tabIndex={-1}
          className={cn(
            "mx-auto w-full max-w-[1260px] flex-1 px-4 pt-6 sm:px-6 lg:px-9 lg:pt-8",
            audioBarVisible ? "pb-72 lg:pb-44" : "pb-32 lg:pb-16"
          )}
        >
          {children}
        </main>

        <footer className="mx-auto hidden w-full max-w-[1260px] flex-wrap items-center justify-between gap-2 px-9 pb-8 text-[13.5px] text-faint lg:flex no-print">
          <span>TAMSURA · Terjemahan Alquran Menurut Sunnah Rasul</span>
          <span>Data tersimpan di perangkatmu, tanpa akun dan tanpa pelacakan</span>
        </footer>
      </div>

      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Kembali ke atas"
        className={cn(
          "no-print touch-target-lg fixed right-4 z-30 flex items-center justify-center rounded-full border border-line bg-surface/95 text-ink shadow-lg backdrop-blur transition-all duration-300 hover:border-gold/60 lg:right-8",
          audioBarVisible ? "bottom-72 lg:bottom-44" : "bottom-24 lg:bottom-8",
          scrolled ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
        )}
      >
        <ArrowUp size={16} />
      </button>

      <AudioBar />
      <BottomNav route={route} />
      <SearchDialog key={searchOpen ? "open" : "closed"} open={searchOpen} onClose={closeSearch} />
    </div>
  );
}
