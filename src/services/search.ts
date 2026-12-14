import { SURAHS, getSurahCorpusStatus, getSurahMeta } from "@/data/surahs";
import { plainTranslation, normalizeArabic, normalizeLatin } from "@/data/verses";
import type { SearchIndexFile } from "@/services/corpus";
import type { SearchHit, SurahMeta } from "@/types/quran";

export interface VerseSearchRecord {
  surah: number;
  verse: number;
  arabic: string;
  translation: string;
  arabicNormalized: string;
  translationNormalized: string;
}

export function buildSearchRecords(index: SearchIndexFile): VerseSearchRecord[] {
  return index.verses.map(([surah, verse, arabic, translation]) => ({
    surah,
    verse,
    arabic,
    translation,
    arabicNormalized: normalizeArabic(arabic),
    translationNormalized: normalizeLatin(plainTranslation(translation)),
  }));
}

export interface SearchOptions {
  /**
   * Nomor surah yang data korpusnya benar-benar tersimpan di cache
   * perangkat. Bila tidak diberikan, status tanpa internet tidak
   * diklaim (offline = null).
   */
  cachedSurahs?: ReadonlySet<number> | null;
}

/* ------------------------------------------------------------------ */
/* Alias nama surah dan transliterasi umum                             */
/* ------------------------------------------------------------------ */

/** Variasi ejaan yang lazim ditulis pengguna Indonesia. */
const MANUAL_ALIASES: Record<number, string[]> = {
  1: ["fatihah", "fatehah", "alfatihah", "pembukaan"],
  2: ["baqarah", "baqara", "bakara", "albaqarah", "sapi betina"],
  3: ["ali imran", "al imran", "aal e imran", "imran"],
  4: ["nisa", "annisa", "an nisa"],
  5: ["maidah", "al maidah", "almaidah"],
  6: ["anam", "al anam"],
  7: ["araf", "al araf"],
  8: ["anfal", "al anfal"],
  9: ["taubah", "tawbah", "at taubah", "baraah"],
  10: ["yunus"],
  11: ["hud", "huud"],
  12: ["yusuf", "yusup"],
  13: ["rad", "ar rad", "arrad"],
  14: ["ibrahim"],
  15: ["hijr", "al hijr"],
  16: ["nahl", "an nahl", "lebah"],
  17: ["isra", "al isra", "bani israil"],
  18: ["kahf", "kahfi", "al kahf", "alkahf", "alkahfi", "goa"],
  19: ["maryam", "mariam"],
  20: ["taha", "thaha", "thoha", "toha", "ta ha"],
  21: ["anbiya", "al anbiya"],
  22: ["hajj", "al hajj", "haji"],
  23: ["muminun", "mukminun", "al muminun"],
  24: ["nur", "an nur", "annur"],
  25: ["furqan", "furqon", "al furqan"],
  26: ["syuara", "shuara", "asy syuara"],
  27: ["naml", "an naml", "semut"],
  28: ["qasas", "qashash", "al qasas"],
  29: ["ankabut", "al ankabut", "laba laba"],
  30: ["rum", "ar rum", "arrum"],
  31: ["luqman", "lukman"],
  32: ["sajdah", "as sajdah", "sujud"],
  33: ["ahzab", "al ahzab"],
  34: ["saba"],
  35: ["fatir", "fathir"],
  36: ["yasin", "yaasin", "yaseen", "ya sin"],
  37: ["saffat", "shaffat", "as saffat"],
  38: ["sad", "shad"],
  39: ["zumar", "az zumar"],
  40: ["gafir", "ghafir", "al mumin", "mumin"],
  41: ["fussilat", "fushilat"],
  42: ["syura", "shura", "asy syura"],
  43: ["zukhruf", "az zukhruf"],
  44: ["dukhan", "ad dukhan"],
  45: ["jasiyah", "jatsiyah", "al jasiyah"],
  46: ["ahqaf", "al ahqaf"],
  47: ["muhammad"],
  48: ["fath", "al fath"],
  49: ["hujurat", "al hujurat"],
  50: ["qaf", "qaaf"],
  51: ["zariyat", "dzariyat", "adz dzariyat"],
  52: ["tur", "thur", "at tur"],
  53: ["najm", "an najm", "bintang"],
  54: ["qamar", "al qamar", "bulan"],
  55: ["rahman", "ar rahman", "arrohman", "rohman"],
  56: ["waqiah", "al waqiah", "waqi ah"],
  57: ["hadid", "al hadid", "besi"],
  58: ["mujadalah", "mujadila", "al mujadalah"],
  59: ["hasyr", "hashr", "al hasyr"],
  60: ["mumtahanah", "al mumtahanah"],
  61: ["saff", "shaff", "as saff"],
  62: ["jumuah", "jumat", "al jumuah"],
  63: ["munafiqun", "munafikun", "al munafiqun"],
  64: ["tagabun", "taghabun", "at tagabun"],
  65: ["talaq", "thalaq", "at talaq"],
  66: ["tahrim", "at tahrim"],
  67: ["mulk", "al mulk", "tabarak"],
  68: ["qalam", "al qalam", "pena"],
  69: ["haqqah", "al haqqah"],
  70: ["maarij", "al maarij"],
  71: ["nuh"],
  72: ["jinn", "jin", "al jinn"],
  73: ["muzzammil", "muzammil", "al muzzammil"],
  74: ["muddassir", "mudatsir", "al muddassir"],
  75: ["qiyamah", "kiamah", "al qiyamah"],
  76: ["insan", "al insan", "ad dahr"],
  77: ["mursalat", "al mursalat"],
  78: ["naba", "an naba", "annaba"],
  79: ["naziat", "an naziat"],
  80: ["abasa"],
  81: ["takwir", "at takwir"],
  82: ["infitar", "al infitar"],
  83: ["mutaffifin", "al mutaffifin", "tatfif"],
  84: ["insyiqaq", "al insyiqaq"],
  85: ["buruj", "al buruj"],
  86: ["tariq", "thariq", "at tariq"],
  87: ["ala", "al ala"],
  88: ["gasyiyah", "ghasyiyah", "al gasyiyah"],
  89: ["fajr", "fajar", "al fajr"],
  90: ["balad", "al balad"],
  91: ["syams", "shams", "asy syams"],
  92: ["lail", "layl", "al lail", "malam"],
  93: ["duha", "dhuha", "ad duha"],
  94: ["insyirah", "syarh", "al insyirah", "alam nasyrah", "nasyrah"],
  95: ["tin", "tiin", "at tin"],
  96: ["alaq", "al alaq", "iqra"],
  97: ["qadr", "qadar", "al qadr", "lailatul qadr"],
  98: ["bayyinah", "bayyinah", "al bayyinah"],
  99: ["zalzalah", "zilzal", "az zalzalah"],
  100: ["adiyat", "al adiyat"],
  101: ["qariah", "al qariah"],
  102: ["takasur", "takatsur", "at takasur"],
  103: ["asr", "ashr", "al asr"],
  104: ["humazah", "al humazah"],
  105: ["fil", "fiil", "al fil", "gajah"],
  106: ["quraisy", "qurais"],
  107: ["maun", "al maun"],
  108: ["kausar", "kautsar", "al kausar"],
  109: ["kafirun", "al kafirun"],
  110: ["nasr", "nashr", "an nasr"],
  111: ["lahab", "masad", "al lahab", "al masad"],
  112: ["ikhlas", "ikhlash", "al ikhlas"],
  113: ["falaq", "al falaq"],
  114: ["nas", "an nas", "annas"],
};

const ARTICLE_PREFIX = /^(al|an|ar|as|asy|at|az|ad) /;

/** Bentuk padat tanpa spasi untuk pencocokan nama/alias. */
function compact(value: string): string {
  return normalizeLatin(value).replace(/\s+/g, "");
}

function surahAliases(surah: SurahMeta): Set<string> {
  const aliases = new Set<string>();
  const name = normalizeLatin(surah.name);
  aliases.add(compact(name));
  const withoutArticle = name.replace(ARTICLE_PREFIX, "");
  aliases.add(compact(withoutArticle));
  aliases.add(compact(`al ${withoutArticle}`));
  // Akhiran -ah/-a dan -i yang sering bertukar dalam transliterasi.
  for (const alias of [...aliases]) {
    if (alias.endsWith("ah")) aliases.add(alias.slice(0, -1));
    if (alias.endsWith("a")) aliases.add(`${alias}h`);
    aliases.add(`${alias}i`);
  }
  for (const manual of MANUAL_ALIASES[surah.number] ?? []) {
    aliases.add(compact(manual));
  }
  return aliases;
}

const ALIAS_INDEX: Array<{ surah: SurahMeta; aliases: Set<string> }> = SURAHS.map((surah) => ({
  surah,
  aliases: surahAliases(surah),
}));

/** Cari surah dari nama/alias persis (bentuk padat). */
export function findSurahByName(name: string): SurahMeta | undefined {
  const target = compact(name);
  if (!target) return undefined;
  return ALIAS_INDEX.find((entry) => entry.aliases.has(target))?.surah;
}

/* ------------------------------------------------------------------ */
/* Parsing referensi: 2:255, Al-Baqarah 255, surah 2 ayat 255, dst.   */
/* ------------------------------------------------------------------ */

export interface VerseReference {
  surah: number;
  verse?: number;
}

function latinDigits(value: string): string {
  return value.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

/**
 * Kenali query referensi. Mengembalikan null bila query bukan referensi
 * (diperlakukan sebagai kata kunci). Nomor surah/ayat di luar rentang
 * tetap dikembalikan agar UI dapat menjelaskan dengan jujur.
 */
export function parseReference(query: string): VerseReference | null {
  const raw = latinDigits(query).trim();
  if (!raw) return null;

  // 2:255, 2 : 255, 2.255, 2/255
  const colon = raw.match(/^(\d{1,3})\s*[:./]\s*(\d{1,3})$/);
  if (colon) return { surah: Number(colon[1]), verse: Number(colon[2]) };

  // Nomor surah saja: 2, 36, 114 (juga di luar rentang, mis. 115)
  if (/^\d{1,3}$/.test(raw)) return { surah: Number(raw) };

  // Dua angka dipisah spasi: 2 255
  const spaced = raw.match(/^(\d{1,3})\s+(\d{1,3})$/);
  if (spaced) return { surah: Number(spaced[1]), verse: Number(spaced[2]) };

  const normalized = normalizeLatin(raw);
  // surah 2 ayat 255 | surat al baqarah ayat 255 | 2 ayat 255
  const withAyat = normalized.match(/^(?:surah |surat )?(.+?) ayat (\d{1,3})$/);
  if (withAyat) {
    const head = withAyat[1].trim();
    const surah = /^\d{1,3}$/.test(head) ? Number(head) : findSurahByName(head)?.number;
    if (surah) return { surah, verse: Number(withAyat[2]) };
    return null;
  }

  // ayat 255 surah 2 | ayat 255 al baqarah
  const ayatFirst = normalized.match(/^ayat (\d{1,3}) (?:surah |surat )?(.+)$/);
  if (ayatFirst) {
    const tail = ayatFirst[2].trim();
    const surah = /^\d{1,3}$/.test(tail) ? Number(tail) : findSurahByName(tail)?.number;
    if (surah) return { surah, verse: Number(ayatFirst[1]) };
    return null;
  }

  // Al-Baqarah 255 | baqarah:255 | yasin 58 | surah 36
  const nameVerse = normalized.match(/^(?:surah |surat )?(.+?)[\s:]+(\d{1,3})$/);
  if (nameVerse) {
    const head = nameVerse[1].trim();
    if (/^\d{1,3}$/.test(head)) {
      return { surah: Number(head), verse: Number(nameVerse[2]) };
    }
    const surah = findSurahByName(head);
    if (surah) return { surah: surah.number, verse: Number(nameVerse[2]) };
    return null;
  }

  // Nama surah saja dengan awalan surah/surat: surah yasin
  const surahOnly = normalized.match(/^(?:surah|surat) (.+)$/);
  if (surahOnly) {
    const surah = findSurahByName(surahOnly[1]);
    if (surah) return { surah: surah.number };
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* Ranking relevansi                                                   */
/* ------------------------------------------------------------------ */

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1 && count < 10) {
    count += 1;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
}

function isWordBoundary(haystack: string, index: number, length: number): boolean {
  const before = index === 0 ? " " : haystack[index - 1];
  const after = index + length >= haystack.length ? " " : haystack[index + length];
  return before === " " && after === " ";
}

/**
 * Skor relevansi satu ayat terhadap query ternormalisasi.
 * Frasa persis > semua kata > sebagian kata; kecocokan kata utuh,
 * di awal teks, dan berulang menaikkan skor. 0 berarti tidak cocok.
 */
export function scoreVerseMatch(haystack: string, query: string): number {
  const terms = query.split(" ").filter(Boolean);
  if (terms.length === 0 || !haystack) return 0;

  let score = 0;
  const phraseIndex = haystack.indexOf(query);
  if (phraseIndex !== -1) {
    score += 100;
    if (phraseIndex === 0) score += 40;
    else if (phraseIndex < 40) score += 20;
    if (isWordBoundary(haystack, phraseIndex, query.length)) score += 25;
    score += Math.min(20, (countOccurrences(haystack, query) - 1) * 5);
    return score;
  }

  if (terms.length === 1) return 0;

  // Jalur banyak kata tidak menghitung frekuensi tiap kata: pada indeks
  // beta nyata (3.963 ayat) itu membuat satu query puluhan milidetik.
  let matched = 0;
  for (const term of terms) {
    const index = haystack.indexOf(term);
    if (index === -1) continue;
    matched += 1;
    score += 12;
    if (isWordBoundary(haystack, index, term.length)) score += 8;
    if (index < 40) score += 4;
  }
  if (matched === 0) return 0;
  if (matched === terms.length) score += 30;
  else score = Math.floor(score * (matched / terms.length));
  return score;
}

function scoreSurahMatch(surah: SurahMeta, query: string, isArabic: boolean): number {
  if (isArabic) {
    const name = normalizeArabic(surah.arabicName);
    if (name === query) return 130;
    if (name.startsWith(query)) return 95;
    if (name.includes(query)) return 65;
    return 0;
  }
  const target = compact(query);
  const entry = ALIAS_INDEX[surah.number - 1];
  if (entry?.aliases.has(target)) return 130;
  for (const alias of entry?.aliases ?? []) {
    if (alias.startsWith(target) && target.length >= 3) return 90;
  }
  const haystack = normalizeLatin(`${surah.name} ${surah.meaning}`);
  if (haystack.includes(query)) return 55;
  const terms = query.split(" ").filter(Boolean);
  if (terms.length > 1 && terms.every((term) => haystack.includes(term))) return 45;
  return 0;
}

/* ------------------------------------------------------------------ */
/* Snippet                                                             */
/* ------------------------------------------------------------------ */

function makeSnippet(text: string, index: number, length = 110): string {
  if (index < 0) return text.slice(0, length) + (text.length > length ? "…" : "");
  const start = Math.max(0, index - 40);
  const end = Math.min(text.length, start + length);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

/**
 * Snippet Arab di sekitar kata yang cocok. Indeks ternormalisasi tidak
 * memetakan langsung ke teks berharakat, jadi dicari kata asli pertama
 * yang bentuk ternormalisasinya memuat kata query pertama.
 */
function arabicSnippet(arabic: string, normalizedQuery: string): string {
  const firstTerm = normalizedQuery.split(" ")[0];
  const words = arabic.split(/\s+/);
  const wordIndex = words.findIndex((word) => normalizeArabic(word).includes(firstTerm));
  if (wordIndex === -1) return makeSnippet(arabic, -1, 90);
  const start = Math.max(0, wordIndex - 4);
  const end = Math.min(words.length, wordIndex + 7);
  return `${start > 0 ? "…" : ""}${words.slice(start, end).join(" ")}${end < words.length ? "…" : ""}`;
}

/* ------------------------------------------------------------------ */
/* Pencarian utama                                                     */
/* ------------------------------------------------------------------ */

interface ScoredHit {
  hit: SearchHit;
  score: number;
}

function availabilityOf(surah: number): SearchHit["availability"] {
  return getSurahCorpusStatus(surah);
}

function offlineOf(surah: number, options?: SearchOptions): boolean | null {
  if (!options?.cachedSurahs) return null;
  if (availabilityOf(surah) !== "beta") return false;
  return options.cachedSurahs.has(surah);
}

function referenceHit(
  reference: VerseReference,
  records: VerseSearchRecord[],
  options?: SearchOptions
): SearchHit {
  const meta = getSurahMeta(reference.surah);
  if (!meta) {
    return {
      kind: "unavailable",
      surah: reference.surah,
      verse: reference.verse,
      title: `Surah ${reference.surah} tidak ada`,
      arabic: "",
      snippet: "Nomor surah berada di antara 1 dan 114.",
      disabled: true,
    };
  }

  const availability = availabilityOf(meta.number);
  const offline = offlineOf(meta.number, options);

  if (reference.verse === undefined) {
    return {
      kind: availability === "beta" ? "surah" : "unavailable",
      surah: meta.number,
      title: `${meta.number}. ${meta.name}`,
      arabic: meta.arabicName,
      snippet:
        availability === "beta"
          ? `${meta.meaning} · ${meta.verseCount} ayat · ${meta.revelation}`
          : availability === "held-footnote"
            ? `${meta.meaning} · ${meta.verseCount} ayat · menunggu keputusan catatan kaki, belum tersedia di beta`
            : `${meta.meaning} · ${meta.verseCount} ayat · terjemahan belum lengkap, belum tersedia di beta`,
      availability,
      offline,
    };
  }

  if (reference.verse < 1 || reference.verse > meta.verseCount) {
    return {
      kind: "unavailable",
      surah: meta.number,
      verse: reference.verse,
      title: `${meta.name} hanya memiliki ${meta.verseCount} ayat`,
      arabic: meta.arabicName,
      snippet: `Ayat ${reference.verse} tidak ada. Tulis nomor ayat antara 1 dan ${meta.verseCount}.`,
      availability,
      offline,
      disabled: true,
    };
  }

  if (availability !== "beta") {
    return {
      kind: "unavailable",
      surah: meta.number,
      verse: reference.verse,
      title: `${meta.name} · Ayat ${reference.verse}`,
      arabic: meta.arabicName,
      snippet:
        availability === "held-footnote"
          ? "Surah ini menunggu keputusan catatan kaki dan belum tersedia di beta."
          : "Terjemahan surah ini belum lengkap dan belum tersedia di beta.",
      availability,
      offline,
    };
  }

  const record = records.find((item) => item.surah === meta.number && item.verse === reference.verse);
  return {
    kind: "verse",
    surah: meta.number,
    verse: reference.verse,
    title: `${meta.name} · Ayat ${reference.verse}`,
    arabic: record?.arabic ?? meta.arabicName,
    snippet: record
      ? makeSnippet(plainTranslation(record.translation), -1)
      : `${meta.meaning} · ayat ${reference.verse} dari ${meta.verseCount}`,
    availability,
    offline,
  };
}

/**
 * Pencarian referensi, metadata 114 surah, dan isi korpus beta
 * (78 surah/3.963 ayat) yang indeksnya sudah dimuat. Surah yang
 * terjemahannya belum lengkap tidak ikut dicari isinya dan statusnya
 * dinyatakan jujur; hasil diurutkan berdasarkan relevansi.
 */
export function searchQuran(
  query: string,
  records: VerseSearchRecord[],
  limit = 8,
  options?: SearchOptions
): SearchHit[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const reference = parseReference(trimmed);
  if (reference) return [referenceHit(reference, records, options)];

  if (trimmed.length < 2) return [];

  const isArabic = /[\u0600-\u06FF]/.test(trimmed);
  const normalized = isArabic ? normalizeArabic(trimmed) : normalizeLatin(trimmed);
  if (!normalized) return [];

  const scored: ScoredHit[] = [];

  for (const surah of SURAHS) {
    const score = scoreSurahMatch(surah, normalized, isArabic);
    if (score === 0) continue;
    const availability = availabilityOf(surah.number);
    scored.push({
      score,
      hit: {
        kind: availability === "beta" ? "surah" : "unavailable",
        surah: surah.number,
        title: `${surah.number}. ${surah.name}`,
        arabic: surah.arabicName,
        snippet:
          availability === "beta"
            ? `${surah.meaning} · ${surah.verseCount} ayat · ${surah.revelation}`
            : availability === "held-footnote"
              ? `${surah.meaning} · ${surah.verseCount} ayat · menunggu keputusan catatan kaki, belum tersedia di beta`
              : `${surah.meaning} · ${surah.verseCount} ayat · terjemahan belum lengkap, belum tersedia di beta`,
        availability,
        offline: offlineOf(surah.number, options),
      },
    });
  }

  // Skor dulu, snippet belakangan: membuat snippet untuk ribuan ayat
  // yang cocok sebelum dipotong ke batas hasil membuat query lambat.
  const verseScores: Array<{ record: VerseSearchRecord; score: number }> = [];
  for (const record of records) {
    const haystack = isArabic ? record.arabicNormalized : record.translationNormalized;
    const score = scoreVerseMatch(haystack, normalized);
    if (score > 0) verseScores.push({ record, score });
  }
  verseScores.sort(
    (a, b) => b.score - a.score || a.record.surah - b.record.surah || a.record.verse - b.record.verse
  );
  for (const { record, score } of verseScores.slice(0, limit)) {
    const meta = getSurahMeta(record.surah);
    const plain = plainTranslation(record.translation);
    const firstTerm = normalized.split(" ")[0];
    const matchIndex = isArabic ? -1 : normalizeLatin(plain).indexOf(firstTerm);
    scored.push({
      score,
      hit: {
        kind: "verse",
        surah: record.surah,
        verse: record.verse,
        title: `${meta?.name ?? "Surah"} · Ayat ${record.verse}`,
        arabic: record.arabic,
        snippet: isArabic ? arabicSnippet(record.arabic, normalized) : makeSnippet(plain, matchIndex),
        availability: "beta",
        offline: offlineOf(record.surah, options),
      },
    });
  }

  scored.sort(
    (a, b) => b.score - a.score || a.hit.surah - b.hit.surah || (a.hit.verse ?? 0) - (b.hit.verse ?? 0)
  );
  return scored.slice(0, limit).map((entry) => entry.hit);
}

/**
 * Bagi teks menjadi bagian cocok/tidak untuk penanda kata yang
 * ditemukan. Mendukung beberapa kata; pencocokan Latin tidak peka
 * huruf besar/kecil. Teks dirender sebagai teks biasa (bukan HTML),
 * jadi aman dari injeksi.
 */
export function highlightParts(text: string, query: string): Array<{ text: string; match: boolean }> {
  const terms = query
    .trim()
    .split(/\s+/)
    .filter((term) => term.length >= 2)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (terms.length === 0) return [{ text, match: false }];
  const pattern = new RegExp(`(${terms.join("|")})`, "ig");
  const lowered = new Set(terms.map((term) => term.replace(/\\/g, "").toLowerCase()));
  return text
    .split(pattern)
    .filter((part) => part.length > 0)
    .map((part) => ({ text: part, match: lowered.has(part.toLowerCase()) }));
}
