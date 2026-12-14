import { describe, expect, it, vi } from "vitest";
import {
  AudioController,
  cleanTtsText,
  estimateAudioBytes,
  formatBytes,
  formatTime,
  murottalUrl,
  pickIndonesianVoice,
  type AudioElementLike,
  type SpeechLike,
  type UtteranceLike,
} from "@/services/audio";
import type { Verse } from "@/types/quran";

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

class FakeSpeech implements SpeechLike {
  spoken: UtteranceLike[] = [];
  cancelCount = 0;
  pauseCount = 0;
  resumeCount = 0;
  voices = [
    { lang: "en-US", name: "English" },
    { lang: "id-ID", name: "Bahasa Indonesia" },
  ];

  speak(utterance: UtteranceLike): void {
    this.spoken.push(utterance);
  }
  cancel(): void {
    this.cancelCount += 1;
  }
  pause(): void {
    this.pauseCount += 1;
  }
  resume(): void {
    this.resumeCount += 1;
  }
  getVoices() {
    return this.voices;
  }
}

function makeVerse(number: number, translation: string): Verse {
  return {
    surah: 112,
    number,
    arabic: "قُلْ",
    translation,
    footnoteGroupId: null,
    notes: [],
    arabicSource: "legacy",
    translationSource: "legacy",
    corpusVersion: "test",
    verificationStatus: "unverified",
    checksum: "x",
  };
}

function makeController() {
  const audio = new FakeAudio();
  const speech = new FakeSpeech();
  const store = new Map<string, string>();
  const controller = new AudioController({
    createAudio: () => audio,
    speech,
    createUtterance: (text) => ({
      text,
      lang: "",
      rate: 1,
      voice: null,
      onend: null,
      onerror: null,
    }),
    storage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => void store.set(key, value),
    },
  });
  return { audio, speech, store, controller };
}

describe("utilitas audio", () => {
  it("membentuk URL CDN per surah ar.alafasy 128 kbps", () => {
    expect(murottalUrl(36)).toBe("https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/36.mp3");
  });

  it("memformat waktu termasuk surah lebih dari satu jam", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(7613)).toBe("2:06:53");
    expect(formatTime(Number.NaN)).toBe("0:00");
  });

  it("memformat dan memperkirakan ukuran unduhan", () => {
    expect(formatBytes(512 * 1024)).toBe("512 KB");
    expect(formatBytes(17_546_526)).toBe("16,7 MB");
    expect(formatBytes(121_804_776)).toBe("116 MB");
    expect(estimateAudioBytes(88.76)).toBe(1_420_160);
    expect(estimateAudioBytes(0)).toBe(0);
  });

  it("membersihkan penanda catatan kaki dan simbol untuk TTS", () => {
    expect(cleanTtsText("Katakanlah -1) Dia Allah {2} Yang Maha Esa *")).toBe(
      "Katakanlah Dia Allah Yang Maha Esa"
    );
    expect(cleanTtsText("Allah -83a) tempat meminta.")).toBe("Allah tempat meminta.");
  });

  it("memilih suara Bahasa Indonesia", () => {
    expect(pickIndonesianVoice([{ lang: "en-US", name: "English" }])).toBeNull();
    expect(
      pickIndonesianVoice([
        { lang: "ms-MY", name: "Melayu" },
        { lang: "id_ID", name: "Google Bahasa Indonesia" },
      ])?.lang
    ).toBe("id_ID");
    expect(pickIndonesianVoice([{ lang: "in-ID", name: "Suara lama" }])?.name).toBe("Suara lama");
  });
});

describe("AudioController", () => {
  it("memutar murottal, mengikuti status, dan menyimpan posisi", async () => {
    const { audio, controller } = makeController();
    controller.playMurottal(112, "Al-Ikhlas");
    expect(controller.getSnapshot()).toMatchObject({
      kind: "murottal",
      surah: 112,
      status: "loading",
    });
    expect(audio.src).toContain("/112.mp3");

    audio.duration = 60;
    audio.emit("loadedmetadata");
    audio.emit("playing");
    expect(controller.getSnapshot()).toMatchObject({ status: "playing", duration: 60 });

    audio.currentTime = 30;
    audio.emit("timeupdate");
    controller.pause();
    expect(controller.getSnapshot().status).toBe("paused");
    expect(controller.savedPosition(112)).toBe(30);

    controller.resume();
    await Promise.resolve();
    audio.emit("playing");
    expect(controller.getSnapshot().status).toBe("playing");
  });

  it("melanjutkan dari posisi tersimpan dan dapat mulai dari awal", () => {
    const { audio, controller, store } = makeController();
    store.set("tamsura-audio-positions-v1", JSON.stringify({ "36": 120 }));
    controller.playMurottal(36, "Ya-Sin");
    audio.duration = 1000;
    audio.emit("loadedmetadata");
    expect(audio.currentTime).toBe(120);

    controller.playMurottal(36, "Ya-Sin", { fromStart: true });
    expect(audio.currentTime).toBe(0);
    expect(controller.savedPosition(36)).toBe(0);
  });

  it("membaca posisi murottal dari kunci lama TAMSR", () => {
    const { controller, store } = makeController();
    store.set("tamsr-audio-positions-v1", JSON.stringify({ "36": 95 }));
    expect(controller.savedPosition(36)).toBe(95);
    expect(store.get("tamsura-audio-positions-v1")).toBe(JSON.stringify({ "36": 95 }));
  });

  it("memulai TTS menghentikan murottal dan sebaliknya", () => {
    const { audio, speech, controller } = makeController();
    const verses = [makeVerse(1, "Katakanlah -1) Dia Allah"), makeVerse(2, "Allah tempat meminta")];

    controller.playMurottal(112, "Al-Ikhlas");
    audio.emit("playing");
    controller.playTts(112, "Al-Ikhlas", verses, 1);
    expect(audio.paused).toBe(true);
    expect(controller.getSnapshot()).toMatchObject({ kind: "tts", verse: 1, status: "playing" });
    expect(speech.spoken[0].text).toBe("Katakanlah Dia Allah");
    expect(speech.spoken[0].lang).toBe("id-ID");
    expect(speech.spoken[0].voice?.lang).toBe("id-ID");

    const cancelsBefore = speech.cancelCount;
    controller.playMurottal(112, "Al-Ikhlas");
    expect(speech.cancelCount).toBeGreaterThan(cancelsBefore);
    expect(controller.getSnapshot().kind).toBe("murottal");
  });

  it("TTS berlanjut ke ayat berikut, jeda/lanjut, dan selesai", () => {
    const { speech, controller } = makeController();
    const verses = [makeVerse(1, "Ayat satu"), makeVerse(2, "Ayat dua")];
    controller.playTts(112, "Al-Ikhlas", verses, 1);
    speech.spoken[0].onend?.();
    expect(controller.getSnapshot()).toMatchObject({ verse: 2, status: "playing" });

    controller.pause();
    expect(speech.pauseCount).toBe(1);
    expect(controller.getSnapshot().status).toBe("paused");
    controller.resume();
    expect(speech.resumeCount).toBe(1);
    expect(controller.getSnapshot().status).toBe("playing");

    speech.spoken[1].onend?.();
    expect(controller.getSnapshot()).toMatchObject({ status: "ended", verse: null });
  });

  it("kecepatan pelan memakai rate 0,8 dan mengulangi ayat saat berubah", () => {
    const { speech, controller } = makeController();
    controller.setTtsRate("pelan");
    controller.playTts(112, "Al-Ikhlas", [makeVerse(1, "Ayat satu")], 1);
    expect(speech.spoken[0].rate).toBe(0.8);
    controller.setTtsRate("normal");
    expect(speech.spoken).toHaveLength(2);
    expect(speech.spoken[1].rate).toBe(1);
  });

  it("error murottal dan autoplay diblokir menghasilkan pesan ramah", async () => {
    const { audio, controller } = makeController();
    controller.playMurottal(36, "Ya-Sin");
    audio.emit("error");
    expect(controller.getSnapshot().status).toBe("error");
    expect(controller.getSnapshot().error).toContain("Coba lagi");

    const blocked = new Error("blocked");
    blocked.name = "NotAllowedError";
    audio.playResult = Promise.reject(blocked);
    controller.retryMurottal();
    await Promise.resolve();
    await Promise.resolve();
    expect(controller.getSnapshot().status).toBe("paused");
    expect(controller.getSnapshot().error).toContain("Ketuk tombol Putar");
  });

  it("TTS tanpa dukungan dan tanpa suara Indonesia ditangani jujur", () => {
    const unsupported = new AudioController({
      createAudio: () => new FakeAudio(),
      speech: null,
      storage: null,
    });
    unsupported.playTts(112, "Al-Ikhlas", [makeVerse(1, "Ayat")], 1);
    expect(unsupported.getSnapshot().status).toBe("error");
    expect(unsupported.getSnapshot().error).toContain("tidak mendukung");

    const { speech, controller } = makeController();
    speech.voices = [{ lang: "en-US", name: "English" }];
    controller.refreshVoices();
    expect(controller.getSnapshot().indonesianVoiceAvailable).toBe(false);
    controller.playTts(112, "Al-Ikhlas", [makeVerse(1, "Ayat")], 1);
    // Tetap mencoba suara bawaan perangkat dengan bahasa id-ID.
    expect(speech.spoken[0].voice).toBeNull();
    expect(speech.spoken[0].lang).toBe("id-ID");
  });

  it("berpindah surah menghentikan TTS tetapi murottal tetap berjalan", () => {
    const { audio, speech, controller } = makeController();
    controller.playTts(112, "Al-Ikhlas", [makeVerse(1, "Ayat")], 1);
    controller.handleNavigation(36);
    expect(speech.cancelCount).toBeGreaterThan(0);
    expect(controller.getSnapshot()).toMatchObject({ status: "idle", kind: null });

    controller.playMurottal(112, "Al-Ikhlas");
    audio.emit("playing");
    controller.handleNavigation(null);
    expect(controller.getSnapshot()).toMatchObject({ kind: "murottal", status: "playing" });
    expect(audio.paused).toBe(false);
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
