import { describe, expect, it } from "vitest";
import { buildReportText, githubIssueUrl, reportTitle } from "./report";

const base = {
  surah: 2,
  surahName: "Al-Baqarah",
  verse: 255,
  corpusVersion: "tamsura-legacy-2026-12-11.1",
  kind: "terjemahan" as const,
};

describe("laporan kesalahan teks", () => {
  it("menyusun laporan terstruktur dengan referensi dan versi korpus", () => {
    const text = buildReportText({ ...base, detail: "Kata X janggal.", suggestion: "Usul Y." });
    expect(text).toContain("Al-Baqarah 2:255");
    expect(text).toContain("tamsura-legacy-2026-12-11.1");
    expect(text).toContain("Kata X janggal.");
    expect(text).toContain("Usul Y.");
  });

  it("memberi penanda jujur bila penjelasan dan usulan kosong", () => {
    const text = buildReportText(base);
    expect(text).toContain("(belum diisi");
  });

  it("judul memuat referensi dan jenis kesalahan", () => {
    expect(reportTitle({ ...base, kind: "arab" })).toContain("2:255");
    expect(reportTitle({ ...base, kind: "arab" })).toContain("Teks Arab");
  });

  it("tautan GitHub Issues terisi awal dan ter-encode aman", () => {
    const url = githubIssueUrl({ ...base, detail: "a & b #c" });
    expect(url.startsWith("https://github.com/M-Arkan-Raihan-Nugraha/TAMSURA-React/issues/new?")).toBe(true);
    const parsed = new URL(url);
    expect(parsed.searchParams.get("title")).toContain("2:255");
    expect(parsed.searchParams.get("body")).toContain("a & b #c");
    expect(parsed.searchParams.get("labels")).toBe("laporan-teks");
  });
});
