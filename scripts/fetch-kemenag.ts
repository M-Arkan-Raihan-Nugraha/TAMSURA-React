/**
 * Mengambil dan menyimpan salinan lokal teks Arab & terjemahan Kemenag RI
 * dari API publik eQuran.id (v2) untuk 114 surah (6.236 ayat).
 *
 * Keluaran: scripts/corpus/kemenag-cache.json
 * Jalankan: npx tsx scripts/fetch-kemenag.ts
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SURAHS } from "../src/data/surahs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_PATH = path.join(ROOT, "scripts/corpus/kemenag-cache.json");

interface EquranVerse {
  nomorAyat: number;
  teksArab: string;
  teksIndonesia: string;
}

interface EquranResponse {
  code: number;
  message: string;
  data: {
    nomor: number;
    namaLatin: string;
    jumlahAyat: number;
    ayat: EquranVerse[];
  };
}

export interface KemenagSurahCache {
  surah: number;
  name: string;
  verseCount: number;
  verses: Array<{
    number: number;
    arabic: string;
    translation: string;
  }>;
}

async function fetchSurahWithRetry(surahNumber: number, attempts = 3): Promise<KemenagSurahCache> {
  const url = `https://equran.id/api/v2/surat/${surahNumber}`;
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} untuk surah ${surahNumber}`);
      }
      const payload = (await response.json()) as EquranResponse;
      if (payload.code !== 200 || !payload.data || !Array.isArray(payload.data.ayat)) {
        throw new Error(`Payload tidak valid untuk surah ${surahNumber}`);
      }
      const meta = SURAHS[surahNumber - 1];
      if (!meta || payload.data.ayat.length !== meta.verseCount) {
        throw new Error(
          `Jumlah ayat surah ${surahNumber} tidak cocok: API ${payload.data.ayat.length}, metadata ${meta?.verseCount}`
        );
      }
      const verses = payload.data.ayat.map((ayat, index) => {
        if (ayat.nomorAyat !== index + 1) {
          throw new Error(`Urutan ayat tidak cocok di surah ${surahNumber}: ${ayat.nomorAyat}`);
        }
        const arabic = ayat.teksArab.trim();
        const translation = ayat.teksIndonesia.trim();
        if (!arabic || !translation) {
          throw new Error(`Teks kosong di surah ${surahNumber}:${ayat.nomorAyat}`);
        }
        return { number: ayat.nomorAyat, arabic, translation };
      });
      return {
        surah: surahNumber,
        name: payload.data.namaLatin,
        verseCount: verses.length,
        verses,
      };
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
      }
    }
  }
  throw lastError;
}

async function main(): Promise<void> {
  const results: KemenagSurahCache[] = new Array(SURAHS.length);
  const concurrency = 6;
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < SURAHS.length) {
      const idx = nextIndex;
      nextIndex += 1;
      const surahNumber = SURAHS[idx].number;
      results[idx] = await fetchSurahWithRetry(surahNumber);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  const totalVerses = results.reduce((sum, item) => sum + item.verses.length, 0);
  if (totalVerses !== 6_236) {
    throw new Error(`Total ayat Kemenag tidak 6.236: ${totalVerses}`);
  }

  const cache = {
    source: "equran.id/api/v2/surat (Kemenag RI)",
    fetchedAt: new Date().toISOString(),
    surahCount: results.length,
    verseCount: totalVerses,
    surahs: results,
  };

  await writeFile(CACHE_PATH, `${JSON.stringify(cache)}\n`, "utf8");
  console.log(`Berhasil menyimpan ${results.length} surah (${totalVerses} ayat) ke ${CACHE_PATH}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
