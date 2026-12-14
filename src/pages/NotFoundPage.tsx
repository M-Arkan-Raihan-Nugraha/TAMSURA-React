import { BookOpen, Home } from "lucide-react";
import { navigate } from "@/hooks/use-hash-route";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-12 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/30 bg-gold-soft/40">
        <span className="font-arabic text-[26px] text-gold">؟</span>
      </div>
      <div className="text-[13.5px] font-bold uppercase tracking-[0.2em] text-gold">Halaman 404</div>
      <h1 className="mt-2 font-serif text-2xl font-semibold text-ink sm:text-3xl">
        Jalan ini belum ada dalam mushaf
      </h1>
      <p className="mx-auto mt-2 max-w-sm text-[14.5px] leading-relaxed text-muted">
        Tautan yang kamu buka tidak dikenali. Kembali ke beranda atau lanjutkan menjelajahi daftar surah.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="touch-target-lg inline-flex items-center gap-2 rounded-lg bg-brand px-4 text-[14px] font-semibold text-brand-ink"
        >
          <Home size={13} /> Beranda
        </button>
        <button
          type="button"
          onClick={() => navigate("/surah")}
          className="touch-target-lg inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4 text-[14px] font-semibold text-ink hover:border-gold/50"
        >
          <BookOpen size={13} /> Daftar surah
        </button>
      </div>
    </div>
  );
}
