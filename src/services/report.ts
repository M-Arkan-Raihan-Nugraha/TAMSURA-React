/**
 * Laporan kesalahan teks/terjemahan (Fase 7).
 *
 * Aplikasi tidak memiliki backend dan tidak mengirim apa pun diam-diam.
 * Laporan disusun sebagai teks terstruktur yang dapat diperiksa pengguna,
 * lalu pengguna memilih sendiri: menyalinnya, atau membuka GitHub Issues
 * yang sudah terisi awal dan menekan tombol kirim di sana. GitHub Issues
 * bersifat publik, jadi laporan tidak boleh memuat data pribadi.
 */

export const REPORT_REPOSITORY = "M-Arkan-Raihan-Nugraha/TAMSURA-React";

export const REPORT_KINDS = [
  { id: "terjemahan", label: "Terjemahan keliru / janggal" },
  { id: "arab", label: "Teks Arab keliru" },
  { id: "catatan-kaki", label: "Catatan kaki keliru / hilang" },
  { id: "lainnya", label: "Lainnya" },
] as const;

export type ReportKind = (typeof REPORT_KINDS)[number]["id"];

export interface VerseReportInput {
  surah: number;
  surahName: string;
  verse: number;
  corpusVersion: string;
  kind: ReportKind;
  /** Penjelasan bebas dari pengguna; boleh kosong. */
  detail?: string;
  /** Usulan koreksi dari pengguna; boleh kosong. */
  suggestion?: string;
}

function kindLabel(kind: ReportKind): string {
  return REPORT_KINDS.find((entry) => entry.id === kind)?.label ?? kind;
}

export function reportTitle(input: VerseReportInput): string {
  return `[Laporan teks] ${input.surahName} ${input.surah}:${input.verse} — ${kindLabel(input.kind)}`;
}

/** Isi laporan terstruktur, siap disalin atau ditempel ke kanal mana pun. */
export function buildReportText(input: VerseReportInput): string {
  const lines = [
    reportTitle(input),
    "",
    `- Referensi: ${input.surahName} ${input.surah}:${input.verse}`,
    `- Versi korpus: ${input.corpusVersion} (beta, belum terverifikasi)`,
    `- Jenis kesalahan: ${kindLabel(input.kind)}`,
    "",
    "Penjelasan:",
    input.detail?.trim() || "(belum diisi — jelaskan bagian yang keliru)",
    "",
    "Usulan koreksi:",
    input.suggestion?.trim() || "(belum diisi — bila ada, tuliskan usulan dan sumber pembandingnya)",
    "",
    "Catatan: laporan dibuat dari aplikasi TAMSURA. Keputusan akhir koreksi isi berada pada Kan/keluarga.",
  ];
  return lines.join("\n");
}

/**
 * Tautan GitHub Issues terisi awal. Membuka tautan ini tidak mengirim
 * apa pun; pengguna masih harus memeriksa isi dan menekan tombol kirim
 * di GitHub. Isi laporan akan terlihat publik.
 */
export function githubIssueUrl(input: VerseReportInput): string {
  const params = new URLSearchParams({
    title: reportTitle(input),
    body: buildReportText(input),
    labels: "laporan-teks",
  });
  return `https://github.com/${REPORT_REPOSITORY}/issues/new?${params.toString()}`;
}
