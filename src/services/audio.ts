import { plainTranslation } from "@/data/verses";
import type { Verse } from "@/types/quran";

/**
 * Fase 4 — satu pengelola audio sebagai sumber kebenaran status.
 *
 * Murottal per surah di-streaming dari CDN AlQuran Cloud / Islamic Network
 * (qari Mishary Rashid Alafasy, edisi `ar.alafasy`, 128 kbps — satu-satunya
 * bitrate surah yang tersedia untuk edisi ini). Audio tidak di-mirror ke
 * repository; unduhan offline disimpan di Cache Storage perangkat pengguna
 * atas permintaan pengguna.
 *
 * CDN tidak mengirim header CORS, jadi unduhan memakai mode `no-cors`
 * (respons opaque) dan ukuran pasti tidak dapat dibaca dari header. Ukuran
 * ditampilkan sebagai perkiraan dari durasi × bitrate.
 *
 * TTS memakai Web Speech API (`id-ID`). Memulai murottal menghentikan TTS
 * dan sebaliknya; keduanya tidak pernah berbunyi bersamaan.
 */

export const QARI_NAME = "Mishary Rashid Alafasy";
export const AUDIO_EDITION = "ar.alafasy";
export const AUDIO_BITRATE_KBPS = 128;
export const AUDIO_CACHE_NAME = "tamsura-audio-v1";
export const AUDIO_PROVIDER_NAME = "AlQuran Cloud / Islamic Network";

const POSITION_KEY = "tamsura-audio-positions-v1";
const RATE_KEY = "tamsura-tts-rate-v1";
const SIZE_KEY = "tamsura-audio-sizes-v1";
/** Kunci sebelum penggantian nama TAMSR -> TAMSURA (14 Desember 2026). */
const LEGACY_POSITION_KEY = "tamsr-audio-positions-v1";
const LEGACY_RATE_KEY = "tamsr-tts-rate-v1";
const LEGACY_SIZE_KEY = "tamsr-audio-sizes-v1";
export const LEGACY_AUDIO_CACHE_NAME = "tamsr-audio-v1";

export function murottalUrl(surah: number): string {
  return `https://cdn.islamic.network/quran/audio-surah/${AUDIO_BITRATE_KBPS}/${AUDIO_EDITION}/${surah}.mp3`;
}

export type AudioKind = "murottal" | "tts";
export type AudioStatus = "idle" | "loading" | "playing" | "paused" | "ended" | "error";
export type TtsRate = "pelan" | "normal";

export const TTS_RATES: Record<TtsRate, number> = { pelan: 0.8, normal: 1 };

export interface AudioState {
  status: AudioStatus;
  kind: AudioKind | null;
  surah: number | null;
  surahName: string | null;
  /** Ayat yang sedang dibacakan TTS. */
  verse: number | null;
  /** Posisi murottal (detik). */
  currentTime: number;
  /** Durasi murottal (detik); 0 bila belum diketahui. */
  duration: number;
  /** Pesan error ramah dalam Bahasa Indonesia, atau null. */
  error: string | null;
  ttsRate: TtsRate;
  /** true/false bila sudah diperiksa; null bila belum diketahui. */
  indonesianVoiceAvailable: boolean | null;
  ttsSupported: boolean;
}

const INITIAL_STATE: AudioState = {
  status: "idle",
  kind: null,
  surah: null,
  surahName: null,
  verse: null,
  currentTime: 0,
  duration: 0,
  error: null,
  ttsRate: "normal",
  indonesianVoiceAvailable: null,
  ttsSupported: true,
};

/* ------------------------------------------------------------------ */
/* Utilitas murni (diuji unit)                                         */
/* ------------------------------------------------------------------ */

/** Format detik menjadi `m:ss` atau `j:mm:ss` untuk surah panjang. */
export function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const seconds = Math.floor(totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  const mm = hours > 0 ? String(minutes).padStart(2, "0") : String(minutes);
  const ss = String(rest).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Format byte menjadi ukuran yang mudah dibaca lansia (KB/MB, koma desimal). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  const mb = bytes / (1024 * 1024);
  const text = mb >= 100 ? String(Math.round(mb)) : mb.toFixed(1).replace(".", ",");
  return `${text} MB`;
}

/**
 * Perkiraan ukuran berkas murottal dari durasi. CDN tanpa CORS membuat
 * Content-Length tidak terbaca dari browser, jadi angka ini perkiraan
 * (128 kbps = 16.000 byte/detik) dan harus dilabeli "sekitar".
 */
export function estimateAudioBytes(durationSeconds: number): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  return Math.round(durationSeconds * ((AUDIO_BITRATE_KBPS * 1000) / 8));
}

/**
 * Bersihkan terjemahan untuk dibacakan TTS: buang penanda catatan kaki
 * legacy, kurung kurawal, dan simbol yang tidak perlu diucapkan.
 */
export function cleanTtsText(translation: string): string {
  return plainTranslation(translation)
    .replace(/[{}[\]*#_~^|\\/<>=+]/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export interface VoiceLike {
  lang: string;
  name: string;
  default?: boolean;
}

/** Pilih suara Bahasa Indonesia terbaik dari daftar suara perangkat. */
export function pickIndonesianVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  const normalized = voices.map((voice) => ({
    voice,
    lang: voice.lang.toLowerCase().replace("_", "-"),
    name: voice.name.toLowerCase(),
  }));
  const exact = normalized.find((item) => item.lang === "id-id");
  if (exact) return exact.voice;
  const indonesian = normalized.find(
    (item) =>
      item.lang.startsWith("id") ||
      item.lang.startsWith("in-") ||
      item.name.includes("indonesia") ||
      item.name.includes("bahasa")
  );
  return indonesian?.voice ?? null;
}

/* ------------------------------------------------------------------ */
/* Antarmuka perangkat yang dapat di-mock pada unit test               */
/* ------------------------------------------------------------------ */

export interface AudioElementLike {
  src: string;
  preload: string;
  currentTime: number;
  duration: number;
  paused: boolean;
  play(): Promise<void>;
  pause(): void;
  load(): void;
  removeAttribute(name: string): void;
  addEventListener(type: string, listener: () => void): void;
  removeEventListener(type: string, listener: () => void): void;
}

export interface UtteranceLike {
  text: string;
  lang: string;
  rate: number;
  voice: VoiceLike | null;
  onend: (() => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
}

export interface SpeechLike {
  speak(utterance: UtteranceLike): void;
  cancel(): void;
  pause(): void;
  resume(): void;
  getVoices(): VoiceLike[];
  addEventListener?(type: string, listener: () => void): void;
  removeEventListener?(type: string, listener: () => void): void;
}

export interface AudioControllerDeps {
  createAudio?: () => AudioElementLike;
  speech?: SpeechLike | null;
  createUtterance?: (text: string) => UtteranceLike;
  storage?: Pick<Storage, "getItem" | "setItem"> | null;
}

function defaultStorage(): Pick<Storage, "getItem" | "setItem"> | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Baca kunci baru; bila kosong, salin nilai kunci lama TAMSR ke kunci baru. */
function getItemWithLegacy(
  storage: Pick<Storage, "getItem" | "setItem"> | null,
  key: string,
  legacyKey: string
): string | null {
  try {
    const current = storage?.getItem(key);
    if (current !== null && current !== undefined) return current;
    const legacy = storage?.getItem(legacyKey);
    if (legacy !== null && legacy !== undefined) {
      try {
        storage?.setItem(key, legacy);
      } catch {
        // Nilai lama tetap terbaca walau penyalinan gagal.
      }
      return legacy;
    }
    return null;
  } catch {
    return null;
  }
}

function readJsonRecord(
  storage: Pick<Storage, "getItem" | "setItem"> | null,
  key: string,
  legacyKey?: string
): Record<string, number> {
  try {
    const raw = legacyKey ? getItemWithLegacy(storage, key, legacyKey) : storage?.getItem(key);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    const record: Record<string, number> = {};
    for (const [name, value] of Object.entries(parsed)) {
      if (typeof value === "number" && Number.isFinite(value) && value >= 0) record[name] = value;
    }
    return record;
  } catch {
    return {};
  }
}

interface TtsQueue {
  surah: number;
  surahName: string;
  verses: Verse[];
  index: number;
}

export class AudioController {
  private state: AudioState;
  private readonly listeners = new Set<() => void>();
  private readonly deps: Required<Pick<AudioControllerDeps, "createAudio" | "createUtterance">> &
    AudioControllerDeps;
  private audio: AudioElementLike | null = null;
  private audioSurah: number | null = null;
  private pendingSeek: number | null = null;
  private ttsQueue: TtsQueue | null = null;
  private ttsGeneration = 0;
  private lastSavedPosition = 0;
  private disposed = false;

  constructor(deps: AudioControllerDeps = {}) {
    this.deps = {
      createAudio:
        deps.createAudio ??
        (() => {
          const element = new Audio();
          element.preload = "metadata";
          return element as unknown as AudioElementLike;
        }),
      createUtterance:
        deps.createUtterance ??
        ((text: string) => new SpeechSynthesisUtterance(text) as unknown as UtteranceLike),
      speech:
        deps.speech !== undefined
          ? deps.speech
          : typeof window !== "undefined" && "speechSynthesis" in window
            ? (window.speechSynthesis as unknown as SpeechLike)
            : null,
      storage: deps.storage !== undefined ? deps.storage : defaultStorage(),
    };

    const savedRate = getItemWithLegacy(this.deps.storage ?? null, RATE_KEY, LEGACY_RATE_KEY);
    this.state = {
      ...INITIAL_STATE,
      ttsRate: savedRate === "pelan" ? "pelan" : "normal",
      ttsSupported: this.deps.speech !== null,
    };
    this.refreshVoices();
    this.deps.speech?.addEventListener?.("voiceschanged", this.handleVoicesChanged);
  }

  /* ------------------------------ state ------------------------------ */

  getSnapshot = (): AudioState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private setState(patch: Partial<AudioState>): void {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener();
  }

  dispose(): void {
    this.disposed = true;
    this.deps.speech?.removeEventListener?.("voiceschanged", this.handleVoicesChanged);
    this.stopAll();
    this.listeners.clear();
  }

  /* ------------------------------ suara TTS ------------------------------ */

  private handleVoicesChanged = (): void => this.refreshVoices();

  refreshVoices(): void {
    if (!this.deps.speech) {
      this.setState({ ttsSupported: false, indonesianVoiceAvailable: false });
      return;
    }
    const voices = this.deps.speech.getVoices();
    // Daftar kosong biasanya berarti suara belum dimuat browser; tunggu
    // peristiwa voiceschanged sebelum menyimpulkan tidak tersedia.
    if (voices.length === 0) return;
    this.setState({
      ttsSupported: true,
      indonesianVoiceAvailable: pickIndonesianVoice(voices) !== null,
    });
  }

  setTtsRate(rate: TtsRate): void {
    try {
      this.deps.storage?.setItem(RATE_KEY, rate);
    } catch {
      // Preferensi kecepatan gagal disimpan tidak boleh mengganggu audio.
    }
    const wasSpeaking = this.state.kind === "tts" && this.state.status === "playing";
    this.setState({ ttsRate: rate });
    // Kecepatan utterance yang sedang berjalan tidak dapat diubah di semua
    // browser; ulangi ayat saat ini dengan kecepatan baru.
    if (wasSpeaking && this.ttsQueue) this.speakCurrentVerse();
  }

  /* ------------------------------ posisi murottal ------------------------------ */

  savedPosition(surah: number): number {
    return readJsonRecord(this.deps.storage ?? null, POSITION_KEY, LEGACY_POSITION_KEY)[String(surah)] ?? 0;
  }

  private savePosition(surah: number, seconds: number): void {
    const record = readJsonRecord(this.deps.storage ?? null, POSITION_KEY, LEGACY_POSITION_KEY);
    if (seconds < 5) delete record[String(surah)];
    else record[String(surah)] = Math.floor(seconds);
    try {
      this.deps.storage?.setItem(POSITION_KEY, JSON.stringify(record));
    } catch {
      // Penyimpanan penuh/diblokir: posisi terakhir hanya kemudahan.
    }
  }

  clearSavedPosition(surah: number): void {
    this.savePosition(surah, 0);
    if (this.state.kind === "murottal" && this.state.surah === surah) {
      this.setState({ currentTime: this.state.currentTime });
    }
  }

  /* ------------------------------ murottal ------------------------------ */

  private ensureAudio(): AudioElementLike {
    if (this.audio) return this.audio;
    const audio = this.deps.createAudio();
    audio.addEventListener("loadedmetadata", this.handleLoadedMetadata);
    audio.addEventListener("timeupdate", this.handleTimeUpdate);
    audio.addEventListener("playing", this.handlePlaying);
    audio.addEventListener("waiting", this.handleWaiting);
    audio.addEventListener("pause", this.handlePauseEvent);
    audio.addEventListener("ended", this.handleEnded);
    audio.addEventListener("error", this.handleAudioError);
    audio.addEventListener("stalled", this.handleStalled);
    this.audio = audio;
    return audio;
  }

  private handleLoadedMetadata = (): void => {
    if (!this.audio || this.state.kind !== "murottal") return;
    const duration = Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
    if (this.pendingSeek !== null && duration > 0) {
      const target = Math.min(this.pendingSeek, Math.max(0, duration - 5));
      if (target > 0) this.audio.currentTime = target;
      this.pendingSeek = null;
    }
    this.setState({ duration, currentTime: this.audio.currentTime });
    if (this.state.surah !== null && duration > 0) {
      rememberAudioSize(this.deps.storage ?? null, this.state.surah, estimateAudioBytes(duration));
    }
  };

  private handleTimeUpdate = (): void => {
    if (!this.audio || this.state.kind !== "murottal") return;
    const currentTime = this.audio.currentTime;
    this.setState({
      currentTime,
      duration: Number.isFinite(this.audio.duration) ? this.audio.duration : this.state.duration,
    });
    if (
      this.state.surah !== null &&
      this.state.status === "playing" &&
      Math.abs(currentTime - this.lastSavedPosition) >= 5
    ) {
      this.lastSavedPosition = currentTime;
      this.savePosition(this.state.surah, currentTime);
    }
  };

  private handlePlaying = (): void => {
    if (this.state.kind === "murottal") this.setState({ status: "playing", error: null });
  };

  private handleWaiting = (): void => {
    if (this.state.kind === "murottal" && this.state.status === "playing") {
      this.setState({ status: "loading" });
    }
  };

  private handlePauseEvent = (): void => {
    if (this.state.kind === "murottal" && this.state.status === "playing") {
      this.setState({ status: "paused" });
    }
  };

  private handleEnded = (): void => {
    if (this.state.kind !== "murottal" || this.state.surah === null) return;
    this.savePosition(this.state.surah, 0);
    this.setState({ status: "ended", currentTime: this.state.duration, error: null });
  };

  private handleAudioError = (): void => {
    if (this.state.kind !== "murottal") return;
    this.setState({
      status: "error",
      error:
        "Murottal gagal dimuat. Periksa koneksi internet, lalu ketuk Coba lagi. Surah yang sudah diunduh tetap dapat diputar tanpa internet.",
    });
  };

  private handleStalled = (): void => {
    if (this.state.kind === "murottal" && this.state.status === "playing") {
      this.setState({ status: "loading" });
    }
  };

  /**
   * Putar murottal surah. `fromStart` mengabaikan posisi tersimpan;
   * tanpa itu pemutaran dilanjutkan dari posisi terakhir bila ada.
   */
  playMurottal(surah: number, surahName: string, options: { fromStart?: boolean } = {}): void {
    this.stopTts();
    const audio = this.ensureAudio();
    const sameSurah = this.audioSurah === surah && this.state.kind === "murottal";

    if (!sameSurah) {
      if (this.audioSurah !== null && this.state.kind === "murottal") {
        this.savePosition(this.audioSurah, audio.currentTime);
      }
      this.audioSurah = surah;
      this.pendingSeek = options.fromStart ? 0 : this.savedPosition(surah);
      audio.src = murottalUrl(surah);
      audio.load();
      this.setState({
        kind: "murottal",
        surah,
        surahName,
        verse: null,
        status: "loading",
        currentTime: this.pendingSeek ?? 0,
        duration: 0,
        error: null,
      });
    } else if (options.fromStart) {
      audio.currentTime = 0;
      this.savePosition(surah, 0);
      this.setState({ status: "loading", currentTime: 0, error: null });
    } else {
      this.setState({ status: "loading", error: null });
    }

    this.lastSavedPosition = audio.currentTime;
    audio.play().catch((error: unknown) => {
      if (this.disposed || this.state.kind !== "murottal" || this.state.surah !== surah) return;
      const name = error instanceof Error ? error.name : "";
      if (name === "NotAllowedError") {
        this.setState({
          status: "paused",
          error: "Browser menahan pemutaran otomatis. Ketuk tombol Putar untuk mulai mendengarkan.",
        });
      } else if (name === "AbortError") {
        // Pemutaran dibatalkan karena ganti surah/berhenti; bukan error pengguna.
        if (this.state.status === "loading") this.setState({ status: "paused" });
      } else {
        this.setState({
          status: "error",
          error:
            "Murottal gagal diputar. Periksa koneksi internet, lalu ketuk Coba lagi. Surah yang sudah diunduh tetap dapat diputar tanpa internet.",
        });
      }
    });
  }

  retryMurottal(): void {
    if (this.state.kind !== "murottal" || this.state.surah === null || !this.state.surahName) return;
    const { surah, surahName } = this.state;
    this.audioSurah = null;
    this.playMurottal(surah, surahName);
  }

  /* ------------------------------ TTS ------------------------------ */

  playTts(surah: number, surahName: string, verses: Verse[], startVerse?: number): void {
    if (!this.deps.speech) {
      this.setState({
        kind: "tts",
        surah,
        surahName,
        verse: startVerse ?? verses[0]?.number ?? null,
        status: "error",
        error:
          "Perangkat atau browser ini tidak mendukung pembacaan terjemahan (TTS). Kamu tetap dapat membaca terjemahan dan memutar murottal.",
      });
      return;
    }
    this.stopMurottal();
    const startIndex = Math.max(
      0,
      verses.findIndex((verse) => verse.number === (startVerse ?? verses[0]?.number))
    );
    this.ttsQueue = { surah, surahName, verses, index: startIndex };
    this.refreshVoices();
    this.speakCurrentVerse();
  }

  private speakCurrentVerse(): void {
    const speech = this.deps.speech;
    const queue = this.ttsQueue;
    if (!speech || !queue) return;
    const verse = queue.verses[queue.index];
    if (!verse) {
      this.ttsQueue = null;
      this.setState({ status: "ended", verse: null, error: null });
      return;
    }

    const generation = ++this.ttsGeneration;
    speech.cancel();
    const utterance = this.deps.createUtterance(cleanTtsText(verse.translation));
    utterance.lang = "id-ID";
    utterance.rate = TTS_RATES[this.state.ttsRate];
    const voice = pickIndonesianVoice(speech.getVoices());
    if (voice) utterance.voice = voice;

    utterance.onend = () => {
      if (generation !== this.ttsGeneration || !this.ttsQueue) return;
      this.ttsQueue.index += 1;
      this.speakCurrentVerse();
    };
    utterance.onerror = (event) => {
      if (generation !== this.ttsGeneration) return;
      // "interrupted"/"canceled" muncul saat kita sendiri menghentikan TTS.
      if (event.error === "interrupted" || event.error === "canceled") return;
      this.setState({
        status: "error",
        error:
          "Pembacaan terjemahan berhenti karena kesalahan suara perangkat. Ketuk Dengarkan Terjemahan untuk mencoba lagi.",
      });
    };

    this.setState({
      kind: "tts",
      surah: queue.surah,
      surahName: queue.surahName,
      verse: verse.number,
      status: "playing",
      currentTime: 0,
      duration: 0,
      error: null,
      indonesianVoiceAvailable:
        speech.getVoices().length > 0 ? voice !== null : this.state.indonesianVoiceAvailable,
    });
    speech.speak(utterance);
  }

  /* ------------------------------ kontrol bersama ------------------------------ */

  pause(): void {
    if (this.state.kind === "murottal" && this.audio) {
      this.audio.pause();
      if (this.state.surah !== null) this.savePosition(this.state.surah, this.audio.currentTime);
      this.setState({ status: "paused" });
    } else if (this.state.kind === "tts" && this.deps.speech) {
      this.deps.speech.pause();
      this.setState({ status: "paused" });
    }
  }

  resume(): void {
    if (this.state.kind === "murottal" && this.state.surah !== null && this.state.surahName) {
      this.playMurottal(this.state.surah, this.state.surahName);
    } else if (this.state.kind === "tts" && this.deps.speech) {
      this.deps.speech.resume();
      this.setState({ status: "playing", error: null });
    }
  }

  /** Berhenti total dan sembunyikan kontrol bawah. */
  stopAll(): void {
    this.stopMurottal();
    this.stopTts();
    this.setState({
      ...INITIAL_STATE,
      ttsRate: this.state.ttsRate,
      ttsSupported: this.state.ttsSupported,
      indonesianVoiceAvailable: this.state.indonesianVoiceAvailable,
    });
  }

  stopMurottal(): void {
    if (this.audio && this.state.kind === "murottal") {
      if (this.state.surah !== null) this.savePosition(this.state.surah, this.audio.currentTime);
      this.audio.pause();
    }
  }

  stopTts(): void {
    this.ttsGeneration += 1;
    this.ttsQueue = null;
    this.deps.speech?.cancel();
    if (this.state.kind === "tts") {
      this.setState({ status: "idle", kind: null, verse: null, error: null });
    }
  }

  /** Panggil saat pengguna berpindah halaman/surah: TTS berhenti, murottal lanjut. */
  handleNavigation(currentReaderSurah: number | null): void {
    if (this.state.kind === "tts" && this.state.surah !== currentReaderSurah) {
      this.stopTts();
      this.setState({ status: "idle", kind: null, surah: null, surahName: null, verse: null });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Unduhan offline per surah (Cache Storage)                           */
/* ------------------------------------------------------------------ */

export function audioCacheSupported(): boolean {
  return typeof caches !== "undefined";
}

export async function isMurottalCached(surah: number): Promise<boolean> {
  if (!audioCacheSupported()) return false;
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    if ((await cache.match(murottalUrl(surah))) !== undefined) return true;
    // Unduhan sebelum penggantian nama: salin dari cache lama TAMSR.
    if (await caches.has(LEGACY_AUDIO_CACHE_NAME)) {
      const legacyCache = await caches.open(LEGACY_AUDIO_CACHE_NAME);
      const legacy = await legacyCache.match(murottalUrl(surah));
      if (legacy) {
        await cache.put(murottalUrl(surah), legacy.clone());
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Unduh murottal satu surah ke perangkat. CDN tanpa CORS: permintaan
 * `no-cors` menghasilkan respons opaque yang tetap dapat disimpan dan
 * diputar service worker, tetapi progres/ukuran pasti tidak terbaca.
 */
export async function downloadMurottal(surah: number): Promise<void> {
  if (!audioCacheSupported()) {
    throw new Error("Browser ini tidak mendukung penyimpanan audio tanpa internet.");
  }
  const cache = await caches.open(AUDIO_CACHE_NAME);
  await cache.add(new Request(murottalUrl(surah), { mode: "no-cors" }));
  if ((await cache.match(murottalUrl(surah))) === undefined) {
    throw new Error("Unduhan selesai tetapi audio tidak tersimpan. Ruang perangkat mungkin penuh.");
  }
}

export async function deleteMurottalCache(surah: number): Promise<boolean> {
  if (!audioCacheSupported()) return false;
  const cache = await caches.open(AUDIO_CACHE_NAME);
  const deleted = await cache.delete(murottalUrl(surah));
  if (await caches.has(LEGACY_AUDIO_CACHE_NAME)) {
    const legacyCache = await caches.open(LEGACY_AUDIO_CACHE_NAME);
    return (await legacyCache.delete(murottalUrl(surah))) || deleted;
  }
  return deleted;
}

function rememberAudioSize(
  storage: Pick<Storage, "getItem" | "setItem"> | null,
  surah: number,
  bytes: number
): void {
  if (bytes <= 0) return;
  const record = readJsonRecord(storage, SIZE_KEY, LEGACY_SIZE_KEY);
  record[String(surah)] = bytes;
  try {
    storage?.setItem(SIZE_KEY, JSON.stringify(record));
  } catch {
    // Abaikan: perkiraan ukuran hanya informasi.
  }
}

export function rememberedAudioSize(surah: number): number {
  return readJsonRecord(defaultStorage(), SIZE_KEY, LEGACY_SIZE_KEY)[String(surah)] ?? 0;
}

/**
 * Ketahui perkiraan ukuran sebelum unduh dengan memuat metadata audio
 * (durasi × bitrate). Gagal/diam bila jaringan tidak memungkinkan.
 */
export function probeMurottalSize(surah: number, timeoutMs = 15000): Promise<number> {
  const remembered = rememberedAudioSize(surah);
  if (remembered > 0) return Promise.resolve(remembered);
  if (typeof Audio === "undefined") return Promise.resolve(0);
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = "metadata";
    const timer = window.setTimeout(() => finish(0), timeoutMs);
    const finish = (bytes: number) => {
      window.clearTimeout(timer);
      audio.removeAttribute("src");
      audio.load();
      resolve(bytes);
    };
    audio.addEventListener("loadedmetadata", () => {
      const bytes = estimateAudioBytes(audio.duration);
      rememberAudioSize(defaultStorage(), surah, bytes);
      finish(bytes);
    });
    audio.addEventListener("error", () => finish(0));
    audio.src = murottalUrl(surah);
  });
}
