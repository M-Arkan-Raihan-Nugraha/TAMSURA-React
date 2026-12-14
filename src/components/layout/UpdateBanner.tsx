import { RefreshCw, X } from "lucide-react";
import { usePwaUpdate } from "@/hooks/use-pwa";

/**
 * Pemberitahuan versi baru untuk lansia (Fase 5): jelas, tombol besar,
 * dan tidak memaksa muat ulang. Pengguna dapat menunda; bacaan dan audio
 * yang sedang berjalan tidak terputus.
 */
export function UpdateBanner() {
  const { status, apply, dismiss } = usePwaUpdate();
  if (status !== "update-available" && status !== "updating") return null;

  const updating = status === "updating";
  return (
    <div className="border-b border-gold/30 bg-gold-soft/80 px-4 py-3 sm:px-6 lg:px-9">
      <div role="status" className="mx-auto flex max-w-[1260px] flex-wrap items-center gap-3 text-ink">
        <div className="min-w-[220px] flex-1">
          <p className="text-[16px] font-bold leading-snug">Versi baru tersedia</p>
          <p className="text-[14.5px] leading-relaxed text-muted">
            {updating
              ? "Sedang memperbarui aplikasi…"
              : "Perbarui sekarang, atau lanjutkan membaca dan perbarui nanti. Data dan catatanmu tetap tersimpan."}
          </p>
        </div>
        <button
          type="button"
          onClick={apply}
          disabled={updating}
          className="touch-target-lg inline-flex items-center gap-2 rounded-lg bg-brand px-5 text-[15px] font-bold text-brand-ink hover:opacity-90 disabled:opacity-60"
        >
          <RefreshCw size={18} aria-hidden="true" />
          Perbarui sekarang
        </button>
        {!updating ? (
          <button
            type="button"
            onClick={dismiss}
            className="touch-target-lg inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-5 text-[15px] font-semibold text-ink hover:border-gold/60"
          >
            <X size={18} aria-hidden="true" />
            Nanti saja
          </button>
        ) : null}
      </div>
    </div>
  );
}
