import { CORPUS_STATS, SURAH_CORPUS_STATUS, type SurahCorpusStatus } from "@/data/corpus-index";
import type { Revelation, SurahMeta } from "@/types/quran";

/**
 * Metadata for all 114 surah. Names, ayah counts and revelation places follow
 * the Indonesian standard mushaf. Verse bodies are generated per surah under
 * `public/data/corpus/` by `scripts/import-corpus.ts` and loaded on demand.
 */
type SurahSeed = [number, string, string, string, number, Revelation];

const SEEDS: SurahSeed[] = [
  [1, "Al-Fatihah", "الفاتحة", "Pembukaan", 7, "Makkiyah"],
  [2, "Al-Baqarah", "البقرة", "Sapi Betina", 286, "Madaniyah"],
  [3, "Ali 'Imran", "آل عمران", "Keluarga Imran", 200, "Madaniyah"],
  [4, "An-Nisa'", "النساء", "Perempuan", 176, "Madaniyah"],
  [5, "Al-Ma'idah", "المائدة", "Jamuan", 120, "Madaniyah"],
  [6, "Al-An'am", "الأنعام", "Binatang Ternak", 165, "Makkiyah"],
  [7, "Al-A'raf", "الأعراف", "Tempat Tertinggi", 206, "Makkiyah"],
  [8, "Al-Anfal", "الأنفال", "Harta Rampasan", 75, "Madaniyah"],
  [9, "At-Taubah", "التوبة", "Pengampunan", 129, "Madaniyah"],
  [10, "Yunus", "يونس", "Nabi Yunus", 109, "Makkiyah"],
  [11, "Hud", "هود", "Nabi Hud", 123, "Makkiyah"],
  [12, "Yusuf", "يوسف", "Nabi Yusuf", 111, "Makkiyah"],
  [13, "Ar-Ra'd", "الرعد", "Guruh", 43, "Madaniyah"],
  [14, "Ibrahim", "إبراهيم", "Nabi Ibrahim", 52, "Makkiyah"],
  [15, "Al-Hijr", "الحجر", "Bukit Berbatu", 99, "Makkiyah"],
  [16, "An-Nahl", "النحل", "Lebah", 128, "Makkiyah"],
  [17, "Al-Isra'", "الإسراء", "Perjalanan Malam", 111, "Makkiyah"],
  [18, "Al-Kahf", "الكهف", "Goa", 110, "Makkiyah"],
  [19, "Maryam", "مريم", "Maryam", 98, "Makkiyah"],
  [20, "Ta-Ha", "طه", "Ta-Ha", 135, "Makkiyah"],
  [21, "Al-Anbiya'", "الأنبياء", "Para Nabi", 112, "Makkiyah"],
  [22, "Al-Hajj", "الحج", "Haji", 78, "Madaniyah"],
  [23, "Al-Mu'minun", "المؤمنون", "Orang Mukmin", 118, "Makkiyah"],
  [24, "An-Nur", "النور", "Cahaya", 64, "Madaniyah"],
  [25, "Al-Furqan", "الفرقان", "Pembeda", 77, "Makkiyah"],
  [26, "Asy-Syu'ara'", "الشعراء", "Para Penyair", 227, "Makkiyah"],
  [27, "An-Naml", "النمل", "Semut", 93, "Makkiyah"],
  [28, "Al-Qasas", "القصص", "Kisah-kisah", 88, "Makkiyah"],
  [29, "Al-'Ankabut", "العنكبوت", "Laba-laba", 69, "Makkiyah"],
  [30, "Ar-Rum", "الروم", "Bangsa Romawi", 60, "Makkiyah"],
  [31, "Luqman", "لقمان", "Luqman", 34, "Makkiyah"],
  [32, "As-Sajdah", "السجدة", "Sujud", 30, "Makkiyah"],
  [33, "Al-Ahzab", "الأحزاب", "Golongan Bersekutu", 73, "Madaniyah"],
  [34, "Saba'", "سبأ", "Saba'", 54, "Makkiyah"],
  [35, "Fatir", "فاطر", "Pencipta", 45, "Makkiyah"],
  [36, "Ya-Sin", "يس", "Ya-Sin", 83, "Makkiyah"],
  [37, "As-Saffat", "الصافات", "Barisan-barisan", 182, "Makkiyah"],
  [38, "Sad", "ص", "Sad", 88, "Makkiyah"],
  [39, "Az-Zumar", "الزمر", "Rombongan", 75, "Makkiyah"],
  [40, "Gafir", "غافر", "Yang Memberi Ampun", 85, "Makkiyah"],
  [41, "Fussilat", "فصلت", "Yang Dijelaskan", 54, "Makkiyah"],
  [42, "Asy-Syura", "الشورى", "Musyawarah", 53, "Makkiyah"],
  [43, "Az-Zukhruf", "الزخرف", "Perhiasan", 89, "Makkiyah"],
  [44, "Ad-Dukhan", "الدخان", "Kabut", 59, "Makkiyah"],
  [45, "Al-Jasiyah", "الجاثية", "Yang Berlutut", 37, "Makkiyah"],
  [46, "Al-Ahqaf", "الأحقاف", "Bukit Pasir", 35, "Makkiyah"],
  [47, "Muhammad", "محمد", "Nabi Muhammad", 38, "Madaniyah"],
  [48, "Al-Fath", "الفتح", "Kemenangan", 29, "Madaniyah"],
  [49, "Al-Hujurat", "الحجرات", "Kamar-kamar", 18, "Madaniyah"],
  [50, "Qaf", "ق", "Qaf", 45, "Makkiyah"],
  [51, "Az-Zariyat", "الذاريات", "Angin yang Menerbangkan", 60, "Makkiyah"],
  [52, "At-Tur", "الطور", "Bukit Tursina", 49, "Makkiyah"],
  [53, "An-Najm", "النجم", "Bintang", 62, "Makkiyah"],
  [54, "Al-Qamar", "القمر", "Bulan", 55, "Makkiyah"],
  [55, "Ar-Rahman", "الرحمن", "Yang Maha Pengasih", 78, "Madaniyah"],
  [56, "Al-Waqi'ah", "الواقعة", "Hari Kiamat", 96, "Makkiyah"],
  [57, "Al-Hadid", "الحديد", "Besi", 29, "Madaniyah"],
  [58, "Al-Mujadalah", "المجادلة", "Wanita yang Menggugat", 22, "Madaniyah"],
  [59, "Al-Hasyr", "الحشر", "Pengusiran", 24, "Madaniyah"],
  [60, "Al-Mumtahanah", "الممتحنة", "Wanita yang Diuji", 13, "Madaniyah"],
  [61, "As-Saff", "الصف", "Barisan", 14, "Madaniyah"],
  [62, "Al-Jumu'ah", "الجمعة", "Jumat", 11, "Madaniyah"],
  [63, "Al-Munafiqun", "المنافقون", "Orang Munafik", 11, "Madaniyah"],
  [64, "At-Tagabun", "التغابن", "Hari Ditampakkan Kesalahan", 18, "Madaniyah"],
  [65, "At-Talaq", "الطلاق", "Talak", 12, "Madaniyah"],
  [66, "At-Tahrim", "التحريم", "Pengharaman", 12, "Madaniyah"],
  [67, "Al-Mulk", "الملك", "Kerajaan", 30, "Makkiyah"],
  [68, "Al-Qalam", "القلم", "Pena", 52, "Makkiyah"],
  [69, "Al-Haqqah", "الحاقة", "Hari Kiamat", 52, "Makkiyah"],
  [70, "Al-Ma'arij", "المعارج", "Tempat Naik", 44, "Makkiyah"],
  [71, "Nuh", "نوح", "Nabi Nuh", 28, "Makkiyah"],
  [72, "Al-Jinn", "الجن", "Jin", 28, "Makkiyah"],
  [73, "Al-Muzzammil", "المزمل", "Orang Berselimut", 20, "Makkiyah"],
  [74, "Al-Muddassir", "المدثر", "Orang Berkemul", 56, "Makkiyah"],
  [75, "Al-Qiyamah", "القيامة", "Hari Kiamat", 40, "Makkiyah"],
  [76, "Al-Insan", "الإنسان", "Manusia", 31, "Madaniyah"],
  [77, "Al-Mursalat", "المرسلات", "Malaikat yang Diutus", 50, "Makkiyah"],
  [78, "An-Naba'", "النبأ", "Berita Besar", 40, "Makkiyah"],
  [79, "An-Nazi'at", "النازعات", "Malaikat yang Mencabut", 46, "Makkiyah"],
  [80, "'Abasa", "عبس", "Ia Bermuka Masam", 42, "Makkiyah"],
  [81, "At-Takwir", "التكوير", "Penggulungan", 29, "Makkiyah"],
  [82, "Al-Infitar", "الانفطار", "Terbelah", 19, "Makkiyah"],
  [83, "Al-Mutaffifin", "المطففين", "Orang Curang", 36, "Makkiyah"],
  [84, "Al-Insyiqaq", "الانشقاق", "Terbelah", 25, "Makkiyah"],
  [85, "Al-Buruj", "البروج", "Gugusan Bintang", 22, "Makkiyah"],
  [86, "At-Tariq", "الطارق", "Yang Datang Malam", 17, "Makkiyah"],
  [87, "Al-A'la", "الأعلى", "Yang Maha Tinggi", 19, "Makkiyah"],
  [88, "Al-Gasyiyah", "الغاشية", "Hari Kiamat", 26, "Makkiyah"],
  [89, "Al-Fajr", "الفجر", "Fajar", 30, "Makkiyah"],
  [90, "Al-Balad", "البلد", "Negeri", 20, "Makkiyah"],
  [91, "Asy-Syams", "الشمس", "Matahari", 15, "Makkiyah"],
  [92, "Al-Lail", "الليل", "Malam", 21, "Makkiyah"],
  [93, "Ad-Duha", "الضحى", "Waktu Duha", 11, "Makkiyah"],
  [94, "Al-Insyirah", "الشرح", "Kelapangan", 8, "Makkiyah"],
  [95, "At-Tin", "التين", "Buah Tin", 8, "Makkiyah"],
  [96, "Al-'Alaq", "العلق", "Segumpal Darah", 19, "Makkiyah"],
  [97, "Al-Qadr", "القدر", "Kemuliaan", 5, "Makkiyah"],
  [98, "Al-Bayyinah", "البينة", "Bukti Nyata", 8, "Madaniyah"],
  [99, "Az-Zalzalah", "الزلزلة", "Kegoncangan", 8, "Madaniyah"],
  [100, "Al-'Adiyat", "العاديات", "Kuda Perang", 11, "Makkiyah"],
  [101, "Al-Qari'ah", "القارعة", "Hari Kiamat", 11, "Makkiyah"],
  [102, "At-Takasur", "التكاثر", "Bermegah-megah", 8, "Makkiyah"],
  [103, "Al-'Asr", "العصر", "Waktu", 3, "Makkiyah"],
  [104, "Al-Humazah", "الهمزة", "Pengumpat", 9, "Makkiyah"],
  [105, "Al-Fil", "الفيل", "Gajah", 5, "Makkiyah"],
  [106, "Quraisy", "قريش", "Suku Quraisy", 4, "Makkiyah"],
  [107, "Al-Ma'un", "الماعون", "Barang Berguna", 7, "Makkiyah"],
  [108, "Al-Kausar", "الكوثر", "Nikmat yang Banyak", 3, "Makkiyah"],
  [109, "Al-Kafirun", "الكافرون", "Orang Kafir", 6, "Makkiyah"],
  [110, "An-Nasr", "النصر", "Pertolongan", 3, "Madaniyah"],
  [111, "Al-Lahab", "المسد", "Gejolak Api", 5, "Makkiyah"],
  [112, "Al-Ikhlas", "الإخلاص", "Ketulusan", 4, "Makkiyah"],
  [113, "Al-Falaq", "الفلق", "Fajar", 5, "Makkiyah"],
  [114, "An-Nas", "الناس", "Manusia", 6, "Makkiyah"],
];

export const SURAHS: SurahMeta[] = SEEDS.map(
  ([number, name, arabicName, meaning, verseCount, revelation]) => ({
    number,
    name,
    arabicName,
    meaning,
    verseCount,
    revelation,
  })
);

const INDEX = new Map<number, SurahMeta>(SURAHS.map((surah) => [surah.number, surah]));

export function getSurahMeta(number: number): SurahMeta | undefined {
  return INDEX.get(number);
}

/** Surah yang tersedia pada korpus beta (diturunkan dari data impor nyata). */
export const BETA_SURAH_COUNT = CORPUS_STATS.betaSurahs;

export function isSurahAvailable(number: number): boolean {
  return SURAH_CORPUS_STATUS[number] === "beta";
}

export function getSurahCorpusStatus(number: number): SurahCorpusStatus {
  return SURAH_CORPUS_STATUS[number] ?? "incomplete";
}

/** Curated order for the home page cards; semuanya tersedia di beta. */
export const FEATURED_SURAH_NUMBERS = [1, 36, 18, 67, 112, 93];

export function formatSurahLabel(number: number): string {
  return `${String(number).padStart(3, "0")}`;
}
