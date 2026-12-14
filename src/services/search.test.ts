import { describe, expect, it } from "vitest";
import { normalizeArabic, normalizeLatin, plainTranslation } from "@/data/verses";
import {
  buildSearchRecords,
  findSurahByName,
  highlightParts,
  parseReference,
  scoreVerseMatch,
  searchQuran,
} from "@/services/search";

const records = buildSearchRecords({
  corpusVersion: "test",
  scope: "beta",
  surahs: [94, 112],
  verses: [
    [94, 5, "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", "Sungguh bersama kesulitan ada kemudahan -1)"],
    [112, 1, "قُلْ هُوَ اللَّهُ أَحَدٌ", "Katakanlah Dialah Allah Yang Maha Esa"],
  ],
});

describe("normalisasi", () => {
  it("menghapus harakat dan menyamakan variasi huruf Arab", () => {
    expect(normalizeArabic("بِسْمِ ٱللَّهِ")).toBe("بسم الله");
    expect(normalizeArabic("إياك")).toBe("اياك");
  });

  it("menormalisasi Latin Indonesia, tanda baca, dan diakritik", () => {
    expect(normalizeLatin("Al-Fātiḥah, Pembukaan!")).toBe("al fatihah pembukaan");
    expect(normalizeLatin("  Ar-Ra'd  ")).toBe("ar rad");
  });

  it("menghapus penanda catatan kaki legacy dari tampilan ringkas", () => {
    expect(plainTranslation("teks -12) dan -83a) selesai")).toBe("teks dan selesai");
  });
});

describe("searchQuran", () => {
  it("menemukan surah dari nama dan nomor", () => {
    expect(searchQuran("Al-Ikhlas", records)[0]).toMatchObject({ kind: "surah", surah: 112 });
    expect(searchQuran("112", records)[0]).toMatchObject({ kind: "surah", surah: 112 });
  });

  it("menemukan ayat beta dari terjemahan", () => {
    const hits = searchQuran("kesulitan ada kemudahan", records);
    expect(hits.some((hit) => hit.kind === "verse" && hit.surah === 94)).toBe(true);
  });

  it("menemukan ayat Arab tanpa harakat", () => {
    const hits = searchQuran("قل هو الله احد", records);
    expect(hits.some((hit) => hit.kind === "verse" && hit.surah === 112 && hit.verse === 1)).toBe(true);
  });

  it("mengembalikan kosong untuk query terlalu pendek", () => {
    expect(searchQuran("a", records)).toEqual([]);
    expect(searchQuran("  ", records)).toEqual([]);
  });
});

describe("highlightParts", () => {
  it("menandai kecocokan tanpa peduli huruf besar/kecil", () => {
    expect(highlightParts("Rahmat dan rahmat", "rahmat")).toEqual([
      { text: "Rahmat", match: true },
      { text: " dan ", match: false },
      { text: "rahmat", match: true },
    ]);
  });
});

describe("parseReference", () => {
  it("mengenali bentuk referensi umum", () => {
    expect(parseReference("2:255")).toEqual({ surah: 2, verse: 255 });
    expect(parseReference("2 : 255")).toEqual({ surah: 2, verse: 255 });
    expect(parseReference("2.255")).toEqual({ surah: 2, verse: 255 });
    expect(parseReference("2 255")).toEqual({ surah: 2, verse: 255 });
    expect(parseReference("٢:٢٥٥")).toEqual({ surah: 2, verse: 255 });
    expect(parseReference("Al-Baqarah 255")).toEqual({ surah: 2, verse: 255 });
    expect(parseReference("baqarah:255")).toEqual({ surah: 2, verse: 255 });
    expect(parseReference("surah 2 ayat 255")).toEqual({ surah: 2, verse: 255 });
    expect(parseReference("surat yasin ayat 58")).toEqual({ surah: 36, verse: 58 });
    expect(parseReference("ayat 58 surah 36")).toEqual({ surah: 36, verse: 58 });
    expect(parseReference("36")).toEqual({ surah: 36 });
    expect(parseReference("surah yasin")).toEqual({ surah: 36 });
  });

  it("bukan referensi untuk kata kunci biasa", () => {
    expect(parseReference("kesulitan ada kemudahan")).toBeNull();
    expect(parseReference("rahmat allah")).toBeNull();
    expect(parseReference("")).toBeNull();
  });
});

describe("alias nama surah", () => {
  it("mengenali variasi transliterasi umum", () => {
    expect(findSurahByName("Baqarah")?.number).toBe(2);
    expect(findSurahByName("Al-Kahfi")?.number).toBe(18);
    expect(findSurahByName("kahf")?.number).toBe(18);
    expect(findSurahByName("Yasin")?.number).toBe(36);
    expect(findSurahByName("ya sin")?.number).toBe(36);
    expect(findSurahByName("thoha")?.number).toBe(20);
    expect(findSurahByName("arrohman")?.number).toBe(55);
    expect(findSurahByName("ikhlash")?.number).toBe(112);
  });
});

describe("referensi ke surah belum tersedia", () => {
  it("menyatakan status jujur, bukan hasil kosong", () => {
    const incomplete = searchQuran("4:1", records);
    expect(incomplete).toHaveLength(1);
    expect(incomplete[0]).toMatchObject({ kind: "unavailable", surah: 4, verse: 1 });
    expect(incomplete[0].snippet).toContain("belum lengkap");

    const held = searchQuran("7:135", records);
    expect(held[0]).toMatchObject({ kind: "unavailable", surah: 7 });
    expect(held[0].snippet).toContain("catatan kaki");
  });

  it("menjelaskan ayat melebihi jumlah ayat dan surah tidak ada", () => {
    const over = searchQuran("2:287", records);
    expect(over[0].disabled).toBe(true);
    expect(over[0].title).toContain("286");
    expect(searchQuran("115", records)[0].disabled).toBe(true);
  });

  it("referensi beta membuka ayat yang benar", () => {
    const hits = searchQuran("Al-Ikhlas 1", records);
    expect(hits[0]).toMatchObject({ kind: "verse", surah: 112, verse: 1 });
    expect(searchQuran("2", records)[0]).toMatchObject({ kind: "surah", surah: 2 });
  });
});

describe("ranking relevansi", () => {
  const ranked = buildSearchRecords({
    corpusVersion: "test",
    scope: "beta",
    surahs: [2, 36, 94],
    verses: [
      [36, 1, "يس", "Sebuah kisah tentang rahmat yang luas sekali"],
      [94, 5, "فإن مع العسر يسرا", "Rahmat Allah sangat luas"],
      [2, 255, "الله لا إله إلا هو", "Allah, tidak ada tuhan selain Dia"],
      [2, 256, "لا إكراه في الدين", "Tidak ada paksaan dalam agama"],
    ],
  });

  it("frasa di awal ayat mengalahkan kecocokan di tengah", () => {
    const hits = searchQuran("rahmat", ranked);
    const verses = hits.filter((hit) => hit.kind === "verse");
    expect(verses[0]).toMatchObject({ surah: 94, verse: 5 });
  });

  it("frasa persis mengalahkan kata terpisah", () => {
    expect(scoreVerseMatch("tidak ada paksaan dalam agama", "tidak ada paksaan")).toBeGreaterThan(
      scoreVerseMatch("tidak akan ada lagi paksaan", "tidak ada paksaan")
    );
    const hits = searchQuran("tidak ada", ranked);
    // Ayat 256 memuat frasa persis di awal teks, jadi peringkatnya di atas 255.
    expect(hits.find((hit) => hit.kind === "verse")).toMatchObject({ surah: 2, verse: 256 });
  });

  it("semua kata ditemukan walau tidak berurutan sebagai frasa", () => {
    const hits = searchQuran("paksaan agama", ranked);
    expect(hits.some((hit) => hit.surah === 2 && hit.verse === 256)).toBe(true);
  });
});

describe("normalisasi Arab lanjutan", () => {
  it("menyamakan hamzah, ta marbuta, ya/alif maqsura, dan tatweel", () => {
    expect(normalizeArabic("ٱلرَّحْمَٰنِ")).toBe("الرحمن");
    expect(normalizeArabic("مدرسةٌ")).toBe("مدرسه");
    expect(normalizeArabic("علىٰ")).toBe("علي");
    expect(normalizeArabic("اللـــه")).toBe("الله");
    expect(normalizeArabic("سؤال")).toBe("سوال");
    expect(normalizeArabic("ﷲ")).toBe("الله");
  });

  it("mencari Arab tanpa harakat dengan variasi huruf", () => {
    const hits = searchQuran("فان مع العسر يسرا", records);
    expect(hits.some((hit) => hit.surah === 94 && hit.verse === 5)).toBe(true);
  });
});

describe("status tanpa internet", () => {
  it("hanya mengklaim tersedia bila surah ada di cache", () => {
    const cached = searchQuran("kesulitan", records, 8, { cachedSurahs: new Set([94]) });
    expect(cached.find((hit) => hit.surah === 94)?.offline).toBe(true);
    const notCached = searchQuran("kesulitan", records, 8, { cachedSurahs: new Set() });
    expect(notCached.find((hit) => hit.surah === 94)?.offline).toBe(false);
    const unknown = searchQuran("kesulitan", records);
    expect(unknown.find((hit) => hit.surah === 94)?.offline).toBeNull();
  });
});

describe("highlightParts banyak kata", () => {
  it("menandai tiap kata query", () => {
    const parts = highlightParts("Rahmat dan kasih sayang", "rahmat sayang");
    expect(parts.filter((part) => part.match).map((part) => part.text)).toEqual(["Rahmat", "sayang"]);
  });
});
