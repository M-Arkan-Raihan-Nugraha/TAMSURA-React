/**
 * Logika murni reader skala penuh (Fase 6): jendela render ayat,
 * pemilih ayat, penandaan terbaca, dan scroll-spy.
 *
 * Surah terpanjang di beta adalah Al-Baqarah (286 ayat). Merender semua
 * kartu sekaligus membuat halaman berat di perangkat kelas bawah, jadi
 * reader hanya merender jendela ayat di sekitar posisi baca dan
 * memperluasnya saat pengguna menggulir atau menekan tombol tampilkan.
 * Nomor ayat korpus beta selalu berurutan 1..total, sehingga jendela
 * cukup dinyatakan sebagai rentang nomor ayat inklusif.
 */

export const READER_WINDOW_SIZE = 30;
export const READER_WINDOW_STEP = 30;

export interface VerseWindow {
  /** Nomor ayat pertama yang dirender (inklusif). */
  start: number;
  /** Nomor ayat terakhir yang dirender (inklusif). */
  end: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Jendela awal di sekitar ayat jangkar (tautan langsung / posisi terakhir),
 * atau dari ayat 1 bila tidak ada jangkar.
 */
export function initialVerseWindow(
  total: number,
  anchor?: number | null,
  size: number = READER_WINDOW_SIZE
): VerseWindow {
  if (total <= 0) return { start: 1, end: 0 };
  if (total <= size) return { start: 1, end: total };
  const target = clamp(Math.trunc(anchor ?? 1) || 1, 1, total);
  // Jangkar diletakkan sekitar sepertiga jendela agar konteks sebelumnya
  // terlihat dan ruang gulir ke bawah masih panjang.
  const start = clamp(target - Math.floor(size / 3), 1, total - size + 1);
  return { start, end: start + size - 1 };
}

/** Perluas jendela ke atas (ayat sebelumnya) tanpa menggeser ujung bawah. */
export function expandWindowUp(
  window: VerseWindow,
  total: number,
  step: number = READER_WINDOW_STEP
): VerseWindow {
  void total;
  return { start: Math.max(1, window.start - step), end: window.end };
}

/** Perluas jendela ke bawah (ayat berikutnya) tanpa menggeser ujung atas. */
export function expandWindowDown(
  window: VerseWindow,
  total: number,
  step: number = READER_WINDOW_STEP
): VerseWindow {
  return { start: window.start, end: Math.min(total, window.end + step) };
}

/**
 * Pastikan ayat tertentu masuk jendela (lompat ayat, sorotan TTS,
 * tautan langsung). Bila ayat jauh di luar jendela, jendela dipindah
 * ke sekitar ayat itu agar jumlah kartu tetap terbatas.
 */
export function ensureVerseInWindow(
  window: VerseWindow,
  total: number,
  verse: number,
  size: number = READER_WINDOW_SIZE
): VerseWindow {
  const target = clamp(Math.trunc(verse) || 1, 1, Math.max(1, total));
  if (target >= window.start && target <= window.end) return window;
  if (target === window.start - 1 || target === window.end + 1) {
    return {
      start: Math.min(window.start, target),
      end: Math.max(window.end, target),
    };
  }
  return initialVerseWindow(total, target, size);
}

export type VerseInputResult = { ok: true; verse: number } | { ok: false; message: string };

/**
 * Validasi masukan pemilih ayat dengan pesan sederhana untuk lansia.
 * Menerima angka Arab-Indic (٠١٢٣) juga.
 */
export function parseVerseInput(input: string, total: number): VerseInputResult {
  const latin = input.replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
  const trimmed = latin.trim();
  if (!trimmed) {
    return { ok: false, message: "Tulis nomor ayat dulu, lalu tekan Lompat." };
  }
  if (!/^\d+$/.test(trimmed)) {
    return {
      ok: false,
      message: `Nomor ayat harus berupa angka, misalnya 255. Surah ini memiliki ${total} ayat.`,
    };
  }
  const verse = Number(trimmed);
  if (verse < 1) {
    return { ok: false, message: "Nomor ayat mulai dari 1." };
  }
  if (verse > total) {
    return {
      ok: false,
      message: `Surah ini hanya memiliki ${total} ayat. Tulis nomor antara 1 dan ${total}.`,
    };
  }
  return { ok: true, verse };
}

/** Tombol lompat berkelompok, misalnya [1, 51, 101, ...] untuk surah panjang. */
export function verseGroupStarts(total: number, groupSize = 50): number[] {
  if (total <= groupSize) return [];
  const starts: number[] = [];
  for (let start = 1; start <= total; start += groupSize) starts.push(start);
  return starts;
}

export interface CardRect {
  verse: number;
  top: number;
  bottom: number;
}

/**
 * Ayat dianggap terbaca bila bagian yang terlihat cukup berarti.
 * Kartu yang lebih tinggi dari layar tidak akan pernah mencapai rasio
 * terlihat 50%, jadi syaratnya memakai tinggi terlihat absolut:
 * minimal separuh kartu ATAU 40% tinggi layar, mana yang tercapai dulu.
 */
export function isVerseRead(rect: { top: number; bottom: number }, viewportHeight: number): boolean {
  const height = rect.bottom - rect.top;
  if (height <= 0 || viewportHeight <= 0) return false;
  const visible = Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0);
  if (visible <= 0) return false;
  return visible >= Math.min(height * 0.5, viewportHeight * 0.4);
}

/**
 * Scroll-spy: ayat yang memuat garis baca (45% tinggi layar). Bila garis
 * jatuh di celah antar kartu, ambil kartu terakhir di atas garis; bila
 * belum ada, kartu pertama di bawah garis.
 */
export function pickScrollSpyVerse(cards: CardRect[], viewportHeight: number): number | null {
  if (cards.length === 0 || viewportHeight <= 0) return null;
  const line = viewportHeight * 0.45;
  let above: CardRect | null = null;
  for (const card of cards) {
    if (card.top <= line && card.bottom > line) return card.verse;
    if (card.bottom <= line) above = card;
    else if (!above) return card.verse;
  }
  return above?.verse ?? cards[0].verse;
}
