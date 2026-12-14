import { ArrowRight, BookOpen, CheckCircle2, Fingerprint, Sparkles } from "lucide-react";
import { Badge, OrnamentDivider } from "@/components/ui/primitives";
import { CORPUS_STATS } from "@/data/corpus-index";
import { TRANSLATION_EDITION } from "@/data/translation";
import { navigate } from "@/hooks/use-hash-route";

export function TranslationPage() {
  return (
    <div className="space-y-7 lg:space-y-10">
      <header className="relative overflow-hidden rounded-2xl border border-line bg-surface">
        <div
          className="pattern-arabesque absolute inset-0 opacity-[0.3] dark:opacity-10"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-surface via-surface/95 to-gold-soft/30"
          aria-hidden="true"
        />
        <div className="relative p-6 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="gold">
              <Sparkles size={10} /> {TRANSLATION_EDITION.name}
            </Badge>
            <Badge tone="brand">{TRANSLATION_EDITION.edition}</Badge>
            <Badge tone="outline">{TRANSLATION_EDITION.version}</Badge>
          </div>
          <div className="mt-5 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <h1 className="max-w-2xl font-serif text-[30px] font-semibold leading-[1.15] tracking-tight text-ink sm:text-[38px]">
                Terjemahan TAMSURA dari database legacy, ditampilkan apa adanya.
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
                {TRANSLATION_EDITION.tagline}
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate("/baca/1")}
                  className="touch-target-lg inline-flex items-center gap-2 rounded-lg bg-brand px-4 text-[15px] font-semibold text-brand-ink transition-opacity hover:opacity-90"
                >
                  <BookOpen size={16} aria-hidden="true" /> Baca Al-Fatihah{" "}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/surah")}
                  className="touch-target-lg inline-flex items-center gap-2 rounded-lg border border-line bg-surface/70 px-4 text-[15px] font-semibold text-ink transition-colors hover:border-gold/50"
                >
                  Lihat daftar surah
                </button>
              </div>
            </div>
            <div className="text-left md:text-right">
              <div
                dir="rtl"
                lang="ar"
                className="font-arabic text-[56px] leading-none text-gold sm:text-[72px]"
              >
                القرآن
              </div>
              <p className="mt-2 text-[13.5px] uppercase tracking-[0.2em] text-faint">Al-Qur'an</p>
            </div>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-2.5 border-t border-line/80 pt-5 sm:grid-cols-4">
            {[
              { value: `${CORPUS_STATS.betaSurahs}`, label: "surah di beta" },
              { value: `${CORPUS_STATS.betaVerses}`, label: "ayat berterjemahan" },
              { value: `${CORPUS_STATS.betaFootnoteEntries}`, label: "catatan kaki" },
              { value: `${CORPUS_STATS.emptyTranslationRefs}`, label: "ayat menunggu pelengkapan" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-serif text-[24px] font-semibold leading-none text-ink">{stat.value}</div>
                <div className="mt-1 text-[13.5px] uppercase tracking-[0.1em] text-muted">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Fingerprint size={18} aria-hidden="true" className="text-gold" />
            <h2 className="font-serif text-[19px] font-semibold text-ink">Status korpus beta</h2>
          </div>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{TRANSLATION_EDITION.notes}</p>
          <OrnamentDivider className="my-5" />
          <ul className="space-y-3">
            {TRANSLATION_EDITION.characteristics.map((item) => (
              <li key={item} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink/85">
                <CheckCircle2 size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-brand" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-gold/25 bg-gold-soft/35 p-5 sm:p-6">
          <Badge tone="gold">Sumber dan lisensi</Badge>
          <h2 className="mt-3 font-serif text-[19px] font-semibold leading-snug text-ink">
            Asal teks dapat ditelusuri ke database legacy.
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{TRANSLATION_EDITION.provenance}.</p>
          <dl className="mt-4 space-y-2.5 rounded-xl border border-gold/20 bg-surface/60 p-4">
            {TRANSLATION_EDITION.sourceRows.map((row) => (
              <div key={row.label} className="text-[14px] leading-relaxed">
                <dt className="font-semibold text-ink">{row.label}</dt>
                <dd className="text-muted">{row.value}</dd>
              </div>
            ))}
            <div className="text-[14px] leading-relaxed">
              <dt className="font-semibold text-ink">Terakhir diperbarui</dt>
              <dd className="text-muted">{TRANSLATION_EDITION.updated}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">
            Jangan mengutip korpus beta ini sebagai terjemahan TAMSURA final sebelum peninjauan Kan/keluarga
            selesai.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="font-serif text-[19px] font-semibold text-ink">Pekerjaan yang masih tersisa</h2>
        <ul className="mt-3 space-y-2.5 text-[14.5px] leading-relaxed text-muted">
          <li>
            Melengkapi {CORPUS_STATS.emptyTranslationRefs} referensi terjemahan kosong pada{" "}
            {CORPUS_STATS.incompleteSurahs} surah, oleh Kan/keluarga dari sumber TAMSURA yang sah.
          </li>
          <li>Memutuskan catatan kaki yang hilang pada Al-A'raf ayat 135.</li>
          <li>Mencocokkan teks Arab legacy dengan mushaf standar Indonesia dan mencatat perbedaannya.</li>
          <li>Memverifikasi teks Arab, terjemahan, dan catatan kaki sebelum rilis publik lengkap.</li>
        </ul>
      </section>
    </div>
  );
}
