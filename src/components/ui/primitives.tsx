import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/utils/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "gold" | "outline" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-brand text-brand-ink hover:opacity-90 shadow-[0_8px_20px_-10px_rgba(12,59,51,0.55)]",
  secondary: "bg-sunken text-ink hover:bg-line/70",
  ghost: "text-muted hover:bg-sunken hover:text-ink",
  gold: "bg-gold text-brand-ink hover:opacity-90",
  outline: "border border-line bg-surface text-ink hover:border-gold/60 hover:bg-sunken/50",
  danger: "bg-red-500/10 text-red-700 hover:bg-red-500/15 dark:text-red-400",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-12 px-4 text-[15px] gap-2 rounded-xl",
  md: "min-h-[52px] px-5 text-base gap-2 rounded-xl",
  lg: "touch-target-lg px-6 text-[17px] gap-2.5 rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex select-none items-center justify-center font-semibold transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({
  label,
  active = false,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        "touch-target inline-flex items-center justify-center rounded-lg text-muted transition-colors hover:bg-sunken hover:text-ink",
        active && "bg-brand-soft text-brand hover:bg-brand-soft",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "brand" | "gold" | "outline" | "success";
  className?: string;
}) {
  const tones = {
    neutral: "bg-sunken text-muted",
    brand: "bg-brand-soft text-brand",
    gold: "bg-gold-soft text-gold",
    outline: "border border-line text-muted",
    success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold uppercase tracking-[0.08em]",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        {eyebrow ? (
          <div className="mb-1.5 text-[13.5px] font-bold uppercase tracking-[0.2em] text-gold">{eyebrow}</div>
        ) : null}
        <h2 className="font-serif text-[22px] font-semibold tracking-tight text-ink sm:text-2xl">{title}</h2>
        {description ? (
          <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)} aria-hidden="true">
      <span className="h-px flex-1 bg-line" />
      <svg width="34" height="12" viewBox="0 0 34 12" fill="none" className="text-gold/70">
        <path d="M17 1l4 5-4 5-4-5 4-5Z" stroke="currentColor" strokeWidth="1" />
        <path d="M0 6h12M22 6h12" stroke="currentColor" strokeWidth="0.8" />
        <circle cx="17" cy="6" r="1.2" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function SurahStar({
  number,
  size = 44,
  tone = "brand",
  className,
}: {
  number: number;
  size?: number;
  tone?: "brand" | "gold" | "light";
  className?: string;
}) {
  const palette = {
    brand: { bg: "var(--c-brand-soft)", stroke: "var(--c-gold)", text: "var(--c-brand)" },
    gold: { bg: "var(--c-gold-soft)", stroke: "var(--c-gold)", text: "var(--c-gold)" },
    light: { bg: "rgba(255,255,255,0.10)", stroke: "#D9B77F", text: "#F6F1E4" },
  }[tone];

  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect
          x="5"
          y="5"
          width="38"
          height="38"
          rx="6"
          fill={palette.bg}
          stroke={palette.stroke}
          strokeWidth="0.9"
          opacity="0.95"
        />
        <rect
          x="5"
          y="5"
          width="38"
          height="38"
          rx="6"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.9"
          opacity="0.65"
          transform="rotate(45 24 24)"
        />
      </svg>
      <span
        className="relative font-sans font-bold tabular-nums"
        style={{ color: palette.text, fontSize: size * 0.3 }}
      >
        {number}
      </span>
    </span>
  );
}

export function ProgressBar({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label={`Kemajuan ${Math.round(clamped)} persen`}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-sunken", className)}
    >
      <div
        className={cn("h-full rounded-full bg-brand transition-[width] duration-500", barClassName)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 96,
  stroke = 7,
  children,
  className,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
  className?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;
  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--c-line)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--c-gold)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-[13.5px] font-semibold text-ink">{label}</div>
        {description ? <p className="mt-0.5 text-[14px] leading-relaxed text-muted">{description}</p> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={`${label}: ${checked ? "aktif" : "nonaktif"}`}
        onClick={() => onChange(!checked)}
        className="touch-target-lg -my-1 flex shrink-0 items-center justify-center rounded-full"
      >
        <span
          aria-hidden="true"
          className={cn(
            "relative h-8 w-14 rounded-full transition-colors duration-200",
            checked ? "bg-brand" : "bg-line"
          )}
        >
          <span
            className={cn(
              "absolute top-1 h-6 w-6 rounded-full shadow-sm transition-transform duration-200",
              checked ? "translate-x-7 bg-brand-ink" : "translate-x-1"
            )}
            style={!checked ? { background: "var(--c-surface)" } : undefined}
          />
        </span>
        <span className="sr-only">{checked ? "Aktif" : "Nonaktif"}</span>
      </button>
    </div>
  );
}

export function FontSizeStepper({
  label,
  value,
  min,
  max,
  unit = "px",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (next: number) => void;
}) {
  const clampValue = (next: number) => Math.min(max, Math.max(min, next));
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-[13.5px] font-semibold text-ink">{label}</span>
        <span
          role="status"
          aria-label={`${label} sekarang ${value} ${unit}`}
          className="rounded-lg bg-sunken px-3 py-1.5 font-mono text-[15px] font-semibold text-ink"
        >
          {value}
          {unit}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          aria-label={`Perkecil ${label}`}
          title={`Perkecil ${label}`}
          onClick={() => onChange(clampValue(value - 1))}
          disabled={value <= min}
          className="touch-target-lg flex shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-gold/60 disabled:opacity-40"
        >
          <Minus size={22} aria-hidden="true" />
        </button>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(event) => onChange(clampValue(Number(event.target.value)))}
          className="min-w-0 flex-1 cursor-pointer"
          aria-valuetext={`${value} ${unit}`}
        />
        <button
          type="button"
          aria-label={`Perbesar ${label}`}
          title={`Perbesar ${label}`}
          onClick={() => onChange(clampValue(value + 1))}
          disabled={value >= max}
          className="touch-target-lg flex shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-gold/60 disabled:opacity-40"
        >
          <Plus size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center",
        className
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        {icon}
      </div>
      <h3 className="font-serif text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-sm text-[14.5px] leading-relaxed text-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
