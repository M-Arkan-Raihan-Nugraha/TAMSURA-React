import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/utils/cn";

type ToastTone = "success" | "info" | "error";
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const ICONS = {
  success: CheckCircle2,
  info: Info,
  error: AlertCircle,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((message: string, tone: ToastTone = "success") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
  }, []);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((toast) => window.setTimeout(() => remove(toast.id), 2800));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [toasts, remove]);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-8">
        {toasts.map((toast) => {
          const Icon = ICONS[toast.tone];
          return (
            <div
              key={toast.id}
              role="status"
              aria-live="polite"
              className={cn(
                "animate-toast-in pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur",
                "border-line bg-surface/95 text-ink"
              )}
            >
              <Icon
                size={16}
                className={cn(
                  toast.tone === "success" && "text-emerald-600 dark:text-emerald-400",
                  toast.tone === "info" && "text-gold",
                  toast.tone === "error" && "text-red-700 dark:text-red-400"
                )}
              />
              <p className="text-[15px] font-medium leading-relaxed">{toast.message}</p>
              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => remove(toast.id)}
                className="touch-target -mr-2 flex shrink-0 items-center justify-center rounded-lg text-faint transition-colors hover:bg-sunken hover:text-ink"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast harus dipakai di dalam <ToastProvider>");
  return context;
}
