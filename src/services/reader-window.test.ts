import { describe, expect, it } from "vitest";
import {
  READER_WINDOW_SIZE,
  ensureVerseInWindow,
  expandWindowDown,
  expandWindowUp,
  initialVerseWindow,
  isVerseRead,
  parseVerseInput,
  pickScrollSpyVerse,
  verseGroupStarts,
} from "@/services/reader-window";

describe("jendela render ayat", () => {
  it("surah pendek dirender utuh, Al-Baqarah hanya jendela awal", () => {
    expect(initialVerseWindow(7)).toEqual({ start: 1, end: 7 });
    const baqarah = initialVerseWindow(286);
    expect(baqarah).toEqual({ start: 1, end: READER_WINDOW_SIZE });
    expect(baqarah.end - baqarah.start + 1).toBeLessThan(286);
  });

  it("jendela awal memuat ayat tautan langsung", () => {
    const window = initialVerseWindow(286, 255);
    expect(window.start).toBeLessThanOrEqual(255);
    expect(window.end).toBeGreaterThanOrEqual(255);
    expect(initialVerseWindow(286, 286).end).toBe(286);
    expect(initialVerseWindow(286, 999).end).toBe(286);
  });

  it("perluasan berhenti di batas surah", () => {
    expect(expandWindowUp({ start: 31, end: 60 }, 286)).toEqual({ start: 1, end: 60 });
    expect(expandWindowUp({ start: 10, end: 40 }, 286).start).toBe(1);
    expect(expandWindowDown({ start: 240, end: 270 }, 286)).toEqual({ start: 240, end: 286 });
  });

  it("ensureVerseInWindow memindah jendela untuk lompat jauh dan diam bila sudah termuat", () => {
    const window = { start: 1, end: 30 };
    expect(ensureVerseInWindow(window, 286, 12)).toBe(window);
    const moved = ensureVerseInWindow(window, 286, 255);
    expect(moved.start).toBeLessThanOrEqual(255);
    expect(moved.end).toBeGreaterThanOrEqual(255);
    expect(moved.end - moved.start + 1).toBe(READER_WINDOW_SIZE);
    expect(ensureVerseInWindow(window, 286, 31)).toEqual({ start: 1, end: 31 });
  });
});

describe("pemilih ayat", () => {
  it("menerima nomor valid termasuk angka Arab-Indic", () => {
    expect(parseVerseInput("255", 286)).toEqual({ ok: true, verse: 255 });
    expect(parseVerseInput(" ٢٥٥ ", 286)).toEqual({ ok: true, verse: 255 });
  });

  it("menolak kosong, bukan angka, nol, dan melebihi total dengan pesan sederhana", () => {
    expect(parseVerseInput("", 286).ok).toBe(false);
    expect(parseVerseInput("abc", 286)).toMatchObject({ ok: false });
    expect(parseVerseInput("0", 286)).toMatchObject({ ok: false });
    const over = parseVerseInput("287", 286);
    expect(over.ok).toBe(false);
    if (!over.ok) expect(over.message).toContain("286");
  });

  it("kelompok lompat hanya untuk surah panjang", () => {
    expect(verseGroupStarts(7)).toEqual([]);
    expect(verseGroupStarts(286)).toEqual([1, 51, 101, 151, 201, 251]);
  });
});

describe("penandaan terbaca dan scroll-spy", () => {
  it("kartu lebih tinggi dari layar tetap dapat terbaca", () => {
    // Kartu 2000px di layar 800px: rasio terlihat maksimum 40% (< 50% lama).
    expect(isVerseRead({ top: -600, bottom: 1400 }, 800)).toBe(true);
    expect(isVerseRead({ top: 100, bottom: 2100 }, 800)).toBe(true);
    // Baru mengintip sedikit di bawah layar: belum terbaca.
    expect(isVerseRead({ top: 750, bottom: 2750 }, 800)).toBe(false);
    expect(isVerseRead({ top: -3000, bottom: -1000 }, 800)).toBe(false);
  });

  it("kartu biasa terbaca pada separuh terlihat", () => {
    expect(isVerseRead({ top: 0, bottom: 400 }, 800)).toBe(true);
    expect(isVerseRead({ top: 700, bottom: 1100 }, 800)).toBe(false);
  });

  it("scroll-spy memilih kartu yang memuat garis baca", () => {
    const cards = [
      { verse: 1, top: -500, bottom: 100 },
      { verse: 2, top: 114, bottom: 700 },
      { verse: 3, top: 714, bottom: 1200 },
    ];
    expect(pickScrollSpyVerse(cards, 800)).toBe(2);
  });

  it("scroll-spy menangani celah dan posisi sebelum kartu pertama", () => {
    const gap = [
      { verse: 5, top: -400, bottom: 300 },
      { verse: 6, top: 500, bottom: 900 },
    ];
    expect(pickScrollSpyVerse(gap, 800)).toBe(5);
    expect(pickScrollSpyVerse([{ verse: 9, top: 600, bottom: 900 }], 800)).toBe(9);
    expect(pickScrollSpyVerse([], 800)).toBeNull();
  });
});
