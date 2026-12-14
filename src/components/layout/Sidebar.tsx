import {
  BookMarked,
  BookOpen,
  ChevronRight,
  Info,
  Languages,
  LayoutDashboard,
  NotebookPen,
  Settings,
  WifiOff,
} from "lucide-react";
import { Wordmark } from "@/components/ui/Logo";
import { getSurahMeta } from "@/data/surahs";
import { navigate } from "@/hooks/use-hash-route";
import { useOnlineStatus } from "@/hooks/use-pwa";
import { useQuran } from "@/store/quran-store";
import type { Route } from "@/types/quran";
import { cn } from "@/utils/cn";

interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  match: string[];
  badge?: "bookmarks" | "notes";
}

const GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Jelajahi",
    items: [
      { label: "Beranda", path: "/", icon: LayoutDashboard, match: ["home"] },
      { label: "Al-Qur'an", path: "/surah", icon: BookOpen, match: ["surah", "reader"] },
      { label: "Terjemahan TAMSURA", path: "/terjemahan", icon: Languages, match: ["translation"] },
    ],
  },
  {
    title: "Koleksi",
    items: [
      {
        label: "Ayat tersimpan",
        path: "/bookmark",
        icon: BookMarked,
        match: ["bookmark"],
        badge: "bookmarks",
      },
      { label: "Catatan", path: "/catatan", icon: NotebookPen, match: ["notes"], badge: "notes" },
    ],
  },
  {
    title: "Lainnya",
    items: [
      { label: "Pengaturan", path: "/pengaturan", icon: Settings, match: ["settings"] },
      { label: "Tentang TAMSURA", path: "/tentang", icon: Info, match: ["about"] },
    ],
  },
];

export function Sidebar({ route }: { route: Route }) {
  const { bookmarks, notes, state } = useQuran();
  const online = useOnlineStatus();
  const counts = { bookmarks: bookmarks.length, notes: notes.length };

  return (
    <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[266px] flex-col border-r border-white/[0.06] bg-sidebar text-sidebar-ink lg:flex">
      <div className="relative overflow-hidden px-6 pb-6 pt-7">
        <div
          className="pointer-events-none absolute -right-10 top-0 h-36 w-36 opacity-[0.07]"
          aria-hidden="true"
        >
          <svg viewBox="0 0 100 100" fill="none" stroke="currentColor">
            <rect x="10" y="10" width="80" height="80" />
            <rect x="10" y="10" width="80" height="80" transform="rotate(45 50 50)" />
            <circle cx="50" cy="50" r="28" />
          </svg>
        </div>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="relative rounded-lg focus-visible:outline-gold"
          aria-label="TAMSURA, kembali ke beranda"
        >
          <Wordmark tone="light" />
        </button>
        <div className="mt-5 h-px w-full bg-white/[0.08]" />
        <div className="mt-4 flex items-center justify-between">
          <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-sidebar-muted">
            Terjemahan khusus
          </span>
          <span className="rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 font-mono text-[13px] font-semibold text-[#E5C795]">
            v1.0
          </span>
        </div>
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-4 pb-4" aria-label="Navigasi utama">
        {GROUPS.map((group) => (
          <div key={group.title} className="mb-5">
            <div className="mb-2 px-3 text-[13px] font-bold uppercase tracking-[0.18em] text-sidebar-muted">
              {group.title}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.match.includes(route.page);
                const Icon = item.icon;
                const badge = item.badge ? counts[item.badge] : 0;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => navigate(item.path)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex min-h-[52px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[15px] font-medium transition-all duration-200",
                      active
                        ? "bg-white/[0.09] text-white"
                        : "text-sidebar-muted hover:bg-white/[0.05] hover:text-white"
                    )}
                  >
                    {active ? (
                      <span
                        className="absolute inset-y-2 left-0 w-[2.5px] rounded-r-full bg-gold"
                        aria-hidden="true"
                      />
                    ) : null}
                    <Icon
                      size={16.5}
                      strokeWidth={active ? 2 : 1.7}
                      className={cn(
                        "shrink-0",
                        active ? "text-[#E9CB99]" : "text-sidebar-muted group-hover:text-white"
                      )}
                    />
                    <span className="flex-1">{item.label}</span>
                    {badge > 0 ? (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 font-mono text-[13px] font-semibold",
                          active ? "bg-gold/20 text-[#F0D6A9]" : "bg-white/[0.08] text-sidebar-muted"
                        )}
                      >
                        {badge}
                      </span>
                    ) : (
                      <ChevronRight
                        size={13}
                        className={cn(
                          "opacity-0 transition-opacity",
                          active ? "text-[#E9CB99] opacity-60" : "group-hover:opacity-50"
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-4 pb-5">
        <div className="rounded-xl border border-white/[0.09] bg-white/[0.04] p-3.5">
          <div className="flex items-start gap-2.5">
            <span
              className={cn(
                "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                online ? "bg-emerald-400/10 text-emerald-300" : "bg-gold/10 text-[#E9CB99]"
              )}
            >
              {online ? <BookOpen size={12} /> : <WifiOff size={12} />}
            </span>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-white">
                {online ? "Siap dibaca tanpa internet" : "Tanpa internet"}
              </div>
              <p className="mt-0.5 text-[13px] leading-relaxed text-sidebar-muted">
                {online
                  ? "78 surah beta tersedia; surah yang pernah dibuka tersimpan di perangkat."
                  : "Bacaan dari perangkat tetap tersedia. Data tidak dikirim ke mana pun."}
              </p>
            </div>
          </div>
          {state.lastRead ? (
            <button
              type="button"
              onClick={() => navigate(`/baca/${state.lastRead?.surah}/${state.lastRead?.verse}`)}
              className="touch-target-lg mt-3 flex w-full items-center justify-between gap-2 rounded-lg bg-black/20 px-3 py-2 text-[14.5px] font-semibold text-sidebar-ink transition-colors hover:bg-black/30"
            >
              <span className="truncate">
                Lanjut: {getSurahMeta(state.lastRead.surah)?.name ?? `Surah ${state.lastRead.surah}`} ·{" "}
                {state.lastRead.verse}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          ) : null}
        </div>
        <div className="mt-4 flex items-center justify-between px-1 text-[13px] text-sidebar-muted">
          <span>Korpus beta · belum terverifikasi</span>
          <span className="font-mono">1447 H</span>
        </div>
      </div>
    </aside>
  );
}
