import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { AudioController, type AudioState } from "@/services/audio";

const AudioContext = createContext<AudioController | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [controller] = useState(() => new AudioController());

  useEffect(() => {
    const onPageHide = () => controller.stopTts();
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, [controller]);

  return <AudioContext.Provider value={controller}>{children}</AudioContext.Provider>;
}

export function useAudioController(): AudioController {
  const controller = useContext(AudioContext);
  if (!controller) throw new Error("useAudioController harus berada di dalam AudioProvider");
  return controller;
}

export function useAudioState(): AudioState {
  const controller = useAudioController();
  return useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
}
