import { useEffect, useState } from "react";
import {
  applyPwaUpdate,
  dismissPwaUpdate,
  getPwaUpdateState,
  isStandalone,
  promptInstall,
  subscribeInstallability,
  subscribePwaUpdate,
} from "@/services/pwa";
import type { PwaUpdateState } from "@/services/pwa-update";

export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return online;
}

export function useInstallPrompt() {
  const [canInstall, setCanInstall] = useState(false);
  const [standalone] = useState(() => isStandalone());

  useEffect(() => subscribeInstallability(setCanInstall) as unknown as () => void, []);

  return {
    canInstall,
    standalone,
    install: promptInstall,
  };
}

export function useHotkey(key: string, handler: () => void, options?: { meta?: boolean; enabled?: boolean }) {
  const { meta = false, enabled = true } = options ?? {};

  useEffect(() => {
    if (!enabled) return;
    const listener = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if (typing) return;
      const modifier = meta ? event.metaKey || event.ctrlKey : true;
      if (event.key.toLowerCase() === key.toLowerCase() && modifier) {
        event.preventDefault();
        handler();
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [key, handler, meta, enabled]);
}

export function useScrolled(threshold = 12): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

export function usePwaUpdate() {
  const [state, setState] = useState<PwaUpdateState>(() => getPwaUpdateState());
  useEffect(() => subscribePwaUpdate(setState) as unknown as () => void, []);
  return { ...state, apply: applyPwaUpdate, dismiss: dismissPwaUpdate };
}
