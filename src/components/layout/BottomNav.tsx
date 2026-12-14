import { BookMarked, BookOpen, Home, NotebookPen, Settings } from "lucide-react";
import { navigate } from "@/hooks/use-hash-route";
import { useQuran } from "@/store/quran-store";
import type { Route } from "@/types/quran";
import { cn } from "@/utils/cn";

const ITEMS = [
  { label: "Beranda", path: "/", icon: Home, match: ["home"] },
  { label: "Qur'an", path: "/surah", icon: BookOpen, match: ["surah", "reader"] },
  { label: "Tersimpan", path: "/bookmark", icon: BookMarked, match: ["bookmark"] },
  { label: "Catatan", path: "/catatan", icon: NotebookPen, match: ["notes"] },
  { label: "Pengaturan", path: "/pengaturan", icon: Settings, match: ["settings"] },
];

export function BottomNav({ route }: { route: Route }) {
  const { bookmarks } = useQuran();

  return (
    <nav
      aria-label="Navigasi bawah"
      className="no-print safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-lg lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {ITEMS.map((item) => {
          const active = item.match.includes(route.page);
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              aria-current={active ? "page" : undefined}
              className="group relative flex h-[68px] flex-col items-center justify-center gap-1 px-0.5 py-1.5"
            >
              {active ? (
                <span className="absolute top-0 h-[2px] w-7 rounded-b-full bg-gold" aria-hidden="true" />
              ) : null}
              <span className="relative">
                <Icon
                  size={22}
                  aria-hidden="true"
                  strokeWidth={active ? 2.2 : 1.7}
                  className={cn(
                    "transition-colors",
                    active ? "text-brand" : "text-faint group-hover:text-muted"
                  )}
                />
                {item.path === "/bookmark" && bookmarks.length > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-gold"
                  />
                ) : null}
              </span>
              <span
                className={cn(
                  "max-w-full whitespace-nowrap text-center text-[13.5px] font-medium leading-tight tracking-tight transition-colors",
                  active ? "font-semibold text-brand" : "text-faint"
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
