import { cn } from "@/utils/cn";

export function LogoMark({ className, size = 40 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect width="48" height="48" rx="14" fill="currentColor" />
      <g stroke="#D9B77F" strokeWidth="1.1" opacity="0.92">
        <rect x="10.5" y="10.5" width="27" height="27" rx="3" />
        <rect x="10.5" y="10.5" width="27" height="27" rx="3" transform="rotate(45 24 24)" />
      </g>
      <path d="M28.6 18.8a6.6 6.6 0 1 0 0 10.4 6.9 6.9 0 0 1-1.5-5.2 6.9 6.9 0 0 1 1.5-5.2Z" fill="#F6F1E4" />
      <path
        d="M17.2 30.6h13.6M20.4 26.6c0-2.1 1.6-3.8 3.6-3.8s3.6 1.7 3.6 3.8"
        stroke="#D9B77F"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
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
            "mt-1 whitespace-nowrap text-[11.5px] font-semibold uppercase tracking-[0.1em]",
            tone === "light" ? "text-sidebar-muted" : "text-muted"
          )}
        >
          Alquran Menurut Sunnah Rasul
        </div>
      </div>
    </div>
  );
}
