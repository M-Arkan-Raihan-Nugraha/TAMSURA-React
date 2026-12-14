import { cn } from "@/utils/cn";

export function LogoMark({ className, size = 40 }: { className?: string; size?: number }) {
  return (
    <img
      src="./icons/logo-mark.png"
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      className={cn(
        "shrink-0 rounded-xl border border-gold/25 bg-white object-contain p-0.5 shadow-xs",
        className
      )}
    />
  );
}

export function Wordmark({
  compact = false,
  tone = "light",
  className,
}: {
  compact?: boolean;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <LogoMark size={compact ? 38 : 44} className={tone === "light" ? "text-[#1A5C4E]" : "text-[#0F2A23]"} />
      <div className="leading-none">
        <div
          className={cn(
            "font-serif text-[22px] font-semibold tracking-tight",
            tone === "light" ? "text-sidebar-ink" : "text-ink"
          )}
        >
          TAMSURA
        </div>
        <div
          className={cn(
            "mt-1 text-[11px] font-semibold uppercase leading-snug tracking-[0.06em]",
            tone === "light" ? "text-sidebar-muted" : "text-muted"
          )}
        >
          Terjemahan Alquran Menurut Sunnah Rasul
        </div>
      </div>
    </div>
  );
}
