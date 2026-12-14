import { describe, expect, it } from "vitest";
import { calculateSurahProgress, countReadVersesInSurah } from "@/services/progress";

describe("progres surah", () => {
  it("memakai total ayat metadata, bukan ayat contoh yang tersedia", () => {
    // Al-Baqarah memiliki 286 ayat; 20 ayat contoh tidak boleh terlihat 100%.
    const read = Array.from({ length: 20 }, (_, index) => `2:${index + 1}`);
    expect(calculateSurahProgress(read, 2)).toBe(7);
  });

  it("menghitung surah pendek yang benar-benar selesai", () => {
    expect(calculateSurahProgress(["112:1", "112:2", "112:3", "112:4"], 112)).toBe(100);
  });

  it("mengabaikan surah lain dan duplikat", () => {
    const read = ["1:1", "1:1", "1:2", "2:1"];
    expect(countReadVersesInSurah(read, 1)).toBe(2);
    expect(calculateSurahProgress(read, 1)).toBe(29);
  });

  it("mengembalikan nol untuk surah tidak dikenal", () => {
    expect(calculateSurahProgress(["1:1"], 999)).toBe(0);
  });
});
