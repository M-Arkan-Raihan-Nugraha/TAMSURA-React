import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { Drawer } from "@/components/ui/overlays";
import { useToast } from "@/components/ui/Toast";
import { CORPUS_VERSION } from "@/data/corpus-index";
import { buildReportText, githubIssueUrl, REPORT_KINDS, type ReportKind } from "@/services/report";
import { cn } from "@/utils/cn";

/**
 * Dialog laporan kesalahan per ayat (Fase 7).
 *
 * Tidak ada pengiriman diam-diam: pengguna memeriksa isi laporan, lalu
 * memilih menyalinnya atau membuka GitHub Issues terisi awal. Isi yang
 * dikirim ke GitHub akan terlihat publik, jadi jangan tulis data pribadi.
 */
export function ReportDialog({
  open,
  onClose,
  surah,
  surahName,
  verse,
}: {
  open: boolean;
  onClose: () => void;
  surah: number;
  surahName: string;
  verse: number;
}) {
  const { showToast } = useToast();
  const [kind, setKind] = useState<ReportKind>("terjemahan");
  const [detail, setDetail] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [copied, setCopied] = useState(false);

  const input = useMemo(
    () => ({ surah, surahName, verse, corpusVersion: CORPUS_VERSION, kind, detail, suggestion }),
    [surah, surahName, verse, kind, detail, suggestion]
  );
  const reportText = useMemo(() => buildReportText(input), [input]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      showToast("Laporan tersalin. Tempelkan ke kanal yang kamu pilih.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Perangkat menolak akses clipboard. Salin teks laporan di bawah secara manual.", "error");
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`Laporkan kesalahan — ${surahName} ${verse}`}
      description="Terima kasih sudah membantu memeriksa. Laporan tidak terkirim otomatis; periksa isinya, lalu pilih cara mengirim di bawah."
    >
      <div className="space-y-5">
        <fieldset>
          <legend className="text-[15px] font-semibold text-ink">Apa yang keliru?</legend>
          <div className="mt-2 grid gap-2">
            {REPORT_KINDS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={kind === entry.id}
                onClick={() => setKind(entry.id)}
                className={cn(
                  "touch-target-lg rounded-xl border px-4 text-left text-[15px] font-semibold transition-colors",
                  kind === entry.id
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-line bg-canvas/60 text-ink hover:border-gold/50"
                )}
              >
                {entry.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="report-detail" className="text-[15px] font-semibold text-ink">
            Penjelasan (boleh kosong)
          </label>
          <textarea
            id="report-detail"
            value={detail}
            onChange={(event) => setDetail(event.target.value.slice(0, 1000))}
            rows={3}
            placeholder="Contoh: kata … terasa janggal karena …"
            className="mt-2 w-full resize-none rounded-xl border border-line bg-surface px-3 py-3 text-base leading-relaxed text-ink placeholder:text-faint focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="report-suggestion" className="text-[15px] font-semibold text-ink">
            Usulan koreksi dan sumber pembanding (boleh kosong)
          </label>
          <textarea
            id="report-suggestion"
            value={suggestion}
            onChange={(event) => setSuggestion(event.target.value.slice(0, 1000))}
            rows={3}
            placeholder="Contoh: sebaiknya … menurut mushaf/terjemahan …"
            className="mt-2 w-full resize-none rounded-xl border border-line bg-surface px-3 py-3 text-base leading-relaxed text-ink placeholder:text-faint focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <h3 className="text-[15px] font-semibold text-ink">Isi laporan yang akan terkirim</h3>
          <pre className="mt-2 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-line bg-canvas/70 p-3 text-[13.5px] leading-relaxed text-muted">
            {reportText}
          </pre>
          <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
            Jangan tulis nama, nomor telepon, atau data pribadi lain. Bila dikirim lewat GitHub, laporan
            terlihat oleh publik. Keputusan akhir koreksi isi berada pada Kan/keluarga.
          </p>
        </div>

        <div className="grid gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="touch-target-lg inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[15px] font-semibold text-brand-ink hover:opacity-90"
          >
            {copied ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
            {copied ? "Laporan tersalin" : "Salin laporan"}
          </button>
          <a
            href={githubIssueUrl(input)}
            target="_blank"
            rel="noreferrer"
            className="touch-target-lg inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-canvas/60 px-4 text-[15px] font-semibold text-ink hover:border-gold/50"
          >
            <ExternalLink size={20} aria-hidden="true" />
            Buka GitHub Issues (periksa, lalu kirim di sana)
          </a>
          <button
            type="button"
            onClick={onClose}
            className="touch-target-lg rounded-xl px-4 text-[15px] font-semibold text-muted hover:bg-sunken"
          >
            Batal
          </button>
        </div>
      </div>
    </Drawer>
  );
}
