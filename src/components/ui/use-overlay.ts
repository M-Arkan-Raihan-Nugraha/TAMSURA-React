import { useEffect, useRef } from "react";
import { focusableElements, nextFocusIndex } from "@/components/ui/focus-trap";

/**
 * Perilaku dialog/drawer yang aksesibel:
 * - mengunci gulir halaman;
 * - memindahkan fokus ke elemen [data-autofocus], elemen fokus pertama,
 *   atau wadah dialog;
 * - menahan Tab/Shift+Tab di dalam dialog (focus trap);
 * - menutup dengan Escape;
 * - mengembalikan fokus ke elemen pemicu saat dialog ditutup.
 *
 * Pasang ref yang dikembalikan pada elemen dialog.
 */
export function useOverlayBehaviour(open: boolean, onClose: () => void, shouldRestoreFocus?: () => boolean) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const restoreRef = useRef(shouldRestoreFocus);
  useEffect(() => {
    restoreRef.current = shouldRestoreFocus;
  });

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const container = containerRef.current;
    const initial =
      container?.querySelector<HTMLElement>("[data-autofocus]") ??
      (container ? focusableElements(container)[0] : undefined) ??
      container;
    initial?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !containerRef.current) return;
      const items = focusableElements(containerRef.current);
      if (items.length === 0) {
        event.preventDefault();
        containerRef.current.focus();
        return;
      }
      const current = items.indexOf(document.activeElement as HTMLElement);
      const next = nextFocusIndex(current, items.length, event.shiftKey);
      // Selalu kelola Tab sendiri agar fokus tidak pernah keluar dialog,
      // termasuk bila fokus awal berada pada wadah dialog.
      event.preventDefault();
      items[next]?.focus();
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown, true);
      if ((!restoreRef.current || restoreRef.current()) && previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  return containerRef;
}
