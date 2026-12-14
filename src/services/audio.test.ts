import { describe, expect, it, vi } from "vitest";
import {
  AudioController,
  estimateAudioBytes,
  formatBytes,
  formatTime,
  murottalUrl,
  type AudioElementLike,
} from "@/services/audio";

class FakeAudio implements AudioElementLike {
  src = "";
  preload = "";
  currentTime = 0;
  duration = Number.NaN;
  paused = true;
  playResult: Promise<void> = Promise.resolve();
  private listeners = new Map<string, Set<() => void>>();

  play(): Promise<void> {
    this.paused = false;
    return this.playResult;
  }
  pause(): void {
    this.paused = true;
    this.emit("pause");
  }
  load(): void {}
  removeAttribute(): void {
    this.src = "";
  }
  addEventListener(type: string, listener: () => void): void {
    const set = this.listeners.get(type) ?? new Set();
    set.add(listener);
    this.listeners.set(type, set);
  }
  removeEventListener(type: string, listener: () => void): void {
    this.listeners.get(type)?.delete(listener);
  }
  emit(type: string): void {
    for (const listener of this.listeners.get(type) ?? []) listener();
  }
}

class MemoryStorage implements Pick<Storage, "getItem" | "setItem"> {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

function makeController() {
  const audio = new FakeAudio();
  const storage = new MemoryStorage();
  const controller = new AudioController({
    createAudio: () => audio,
    storage,
  });
  return { audio, storage, controller };
}

describe("utilitas audio", () => {
  it("membentuk URL CDN per surah ar.alafasy 128 kbps", () => {
    expect(murottalUrl(1)).toBe("https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/1.mp3");
    expect(murottalUrl(114)).toBe("https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/114.mp3");
  });

  it("memformat waktu termasuk surah lebih dari satu jam", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(3661)).toBe("1:01:01");
  });

  it("memformat dan memperkirakan ukuran unduhan", () => {
    expect(formatBytes(512_000)).toBe("500 KB");
    expect(formatBytes(2_500_000)).toBe("2,4 MB");
    expect(estimateAudioBytes(100)).toBe(1_600_000);
  });
});

describe("AudioController", () => {
  it("memutar murottal, mengikuti status, dan menyimpan posisi", () => {
    const { audio, controller } = makeController();
    controller.playMurottal(1, "Al-Fatihah");
    expect(audio.src).toContain("/1.mp3");
    expect(controller.getSnapshot()).toMatchObject({ kind: "murottal", surah: 1, status: "loading" });

    audio.duration = 45;
    audio.emit("loadedmetadata");
    audio.emit("playing");
    expect(controller.getSnapshot()).toMatchObject({ status: "playing", duration: 45 });

    audio.currentTime = 20;
    audio.emit("timeupdate");
    expect(controller.savedPosition(1)).toBe(20);

    controller.pause();
    expect(audio.paused).toBe(true);
    expect(controller.getSnapshot().status).toBe("paused");
  });

  it("melanjutkan dari posisi tersimpan dan dapat mulai dari awal", () => {
    const { audio, storage, controller } = makeController();
    storage.setItem("tamsura-audio-positions-v1", JSON.stringify({ "18": 120 }));

    controller.playMurottal(18, "Al-Kahfi");
    audio.duration = 600;
    audio.emit("loadedmetadata");
    expect(audio.currentTime).toBe(120);

    controller.playMurottal(18, "Al-Kahfi", { fromStart: true });
    expect(audio.currentTime).toBe(0);
  });

  it("membaca posisi murottal dari kunci lama TAMSR", () => {
    const { audio, storage, controller } = makeController();
    storage.setItem("tamsr-audio-positions-v1", JSON.stringify({ "36": 75 }));
    expect(controller.savedPosition(36)).toBe(75);
    controller.playMurottal(36, "Yasin");
    audio.duration = 300;
    audio.emit("loadedmetadata");
    expect(audio.currentTime).toBe(75);
  });

  it("error murottal dan autoplay diblokir menghasilkan pesan ramah", async () => {
    const { audio, controller } = makeController();
    audio.playResult = Promise.reject(Object.assign(new Error("blocked"), { name: "NotAllowedError" }));
    controller.playMurottal(1, "Al-Fatihah");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(controller.getSnapshot().status).toBe("paused");
    expect(controller.getSnapshot().error).toContain("Putar");

    audio.playResult = Promise.resolve();
    audio.emit("error");
    expect(controller.getSnapshot().status).toBe("error");
    expect(controller.getSnapshot().error).toContain("Coba lagi");
  });

  it("stopAll mengembalikan status berhenti", () => {
    const { controller } = makeController();
    const listener = vi.fn();
    controller.subscribe(listener);
    controller.playMurottal(1, "Al-Fatihah");
    controller.stopAll();
    expect(controller.getSnapshot()).toMatchObject({ status: "idle", kind: null, surah: null });
    expect(listener).toHaveBeenCalled();
  });
});
