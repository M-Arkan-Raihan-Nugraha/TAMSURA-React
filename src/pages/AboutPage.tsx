import {
  ArrowRight,
  BookOpen,
  CloudOff,
  Database,
  Headphones,
  Heart,
  Languages,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { Badge, OrnamentDivider } from "@/components/ui/primitives";
import { navigate } from "@/hooks/use-hash-route";
import { TRANSLATION_EDITION } from "@/data/translation";
import { CORPUS_STATS } from "@/data/corpus-index";

const FEATURES = [
  {
    icon: Languages,
    title: "Korpus beta dari database legacy (belum terverifikasi)",
    body: `${CORPUS_STATS.betaSurahs} surah yang terjemahannya lengkap ditampilkan dari database APK lama setelah pembersihan deterministik. Peninjauan Kan/keluarga masih berjalan.`,
  },
  {
    icon: Headphones,
    title: "Murottal dan dengarkan terjemahan",
    body: "Murottal per surah oleh Mishary Rashid Alafasy melalui AlQuran Cloud / Islamic Network dapat di-streaming atau diunduh per surah untuk didengarkan tanpa internet. Terjemahan dapat dibacakan suara perangkat (TTS) dengan kecepatan Pelan atau Normal. Murottal dan TTS tidak pernah berbunyi bersamaan.",
  },
  {
    icon: Palette,
    title: "Tiga tema baca",
    body: "Terang, sepia, dan gelap dengan token warna yang konsisten. Nyaman pagi, siang, maupun sebelum tidur.",
  },
  {
    icon: BookOpen,
    title: "Tipografi yang menghormati teks",
    body: 'Teks Arab berharakat dengan dir="rtl" dan lang="ar", ukuran huruf Arab dan terjemahan diatur terpisah.',
  },
  {
    icon: Database,
    title: "Data milikmu",
    body: "Posisi terakhir baca, ayat tersimpan, catatan, dan kemajuan bacaan tersimpan di perangkat ini. Cadangan dapat diekspor dan diimpor dalam satu berkas.",
  },
  {
    icon: CloudOff,
    title: "Dibaca tanpa internet setelah dibuka",
    body: "Setelah kunjungan pertama, aplikasi dan hurufnya tersedia tanpa internet. Surah, pencarian, dan catatan kaki yang pernah dibuka serta murottal yang sudah diunduh juga tetap tersedia; membuka surah pertama kali dan streaming murottal butuh internet.",
  },
  {
    icon: ShieldCheck,
    title: "Tanpa akun & pelacakan",
    body: "Tidak ada pendaftaran dan tidak ada analitik atau pelacakan. Data bacaan tinggal di perangkat; hanya streaming/unduhan murottal yang menghubungi CDN AlQuran Cloud.",
  },
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div
          className="pattern-arabesque absolute inset-0 opacity-[0.22] dark:opacity-10"
          aria-hidden="true"
        />
        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <LogoMark size={76} className="text-sidebar shadow-lg" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="gold">{TRANSLATION_EDITION.edition}</Badge>
              <Badge tone="outline">{TRANSLATION_EDITION.version}</Badge>
            </div>
            <h1 className="mt-2 font-serif text-[28px] font-semibold leading-tight tracking-tight text-ink sm:text-[32px]">
              TAMSURA — ruang baca yang tenang.
            </h1>
            <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-muted">
              Remake web TAMSURA (Terjemahan Alquran Menurut Sunnah Rasul) untuk pembaca 40+ dan lansia,
              dibangun dengan React, TypeScript, dan Tailwind CSS.
            </p>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/baca/1")}
            className="touch-target-lg inline-flex items-center gap-2 rounded-lg bg-brand px-4 text-[14px] font-semibold text-brand-ink hover:opacity-90"
          >
            Mulai membaca <ArrowRight size={13} />
          </button>
          <button
            type="button"
            onClick={() => navigate("/terjemahan")}
            className="touch-target-lg inline-flex items-center gap-2 rounded-lg border border-line bg-surface/70 px-4 text-[14px] font-semibold text-ink hover:border-gold/50"
          >
            Prinsip terjemahan
          </button>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <article key={title} className="rounded-xl border border-line bg-surface p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <Icon size={15} />
            </div>
            <h2 className="mt-2.5 text-[14.5px] font-semibold text-ink">{title}</h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{body}</p>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-gold" />
          <h2 className="font-serif text-[19px] font-semibold text-ink">Catatan migrasi dari APK lama</h2>
        </div>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Database di dalam APK lama adalah sumber legacy utama TAMSURA. Beta ini memakai surah yang
          terjemahannya lengkap setelah pembersihan deterministik yang disetujui Kan. Pelengkapan surah lain
          dan verifikasi seluruh teks masih menjadi tanggung jawab Kan/keluarga, jadi korpus beta belum boleh
          disebut terjemahan TAMSURA final.
        </p>
        <OrnamentDivider className="my-4" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="text-[13.5px] font-bold uppercase tracking-[0.14em] text-gold">
              Yang dipertahankan
            </h3>
            <ul className="mt-2 space-y-1.5 text-[13.5px] leading-relaxed text-muted">
              <li>• Karakter terjemahan TAMSURA dari sumber legacy</li>
              <li>• Keterikatan pada mushaf standar Indonesia</li>
              <li>• Akses cepat ke surah dan ayat favorit</li>
            </ul>
          </div>
          <div>
            <h3 className="text-[13.5px] font-bold uppercase tracking-[0.14em] text-gold">
              Yang ditingkatkan
            </h3>
            <ul className="mt-2 space-y-1.5 text-[13.5px] leading-relaxed text-muted">
              <li>• Tipografi, tema, dan kenyamanan layar</li>
              <li>• Pencarian lokal dan catatan pribadi</li>
              <li>• Offline-first dengan cadangan data</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center gap-2">
            <Lock size={14} className="text-gold" />
            <h2 className="text-[14.5px] font-semibold text-ink">Privasi</h2>
          </div>
          <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
            Data bacaan disimpan hanya di perangkat ini dan tidak dikirim ke server TAMSURA. Memutar atau
            mengunduh murottal menghubungi CDN AlQuran Cloud. Menghapus data situs juga menghapus koleksi
            TAMSURA.
          </p>
          <button
            type="button"
            onClick={() => navigate("/privasi")}
            className="touch-target-lg mt-3 inline-flex items-center rounded-lg border border-line bg-canvas/60 px-4 text-[14px] font-semibold text-ink hover:border-gold/50"
          >
            Baca kebijakan privasi
          </button>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center gap-2">
            <Database size={14} className="text-gold" />
            <h2 className="text-[14.5px] font-semibold text-ink">Sumber & verifikasi</h2>
          </div>
          <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
            Teks Arab yang tampil adalah teks legacy dan belum dicocokkan dengan mushaf standar Indonesia. Isi
            TAMSURA memakai lisensi CC BY 4.0 dengan atribusi kepada Arkan. Audio murottal oleh Mishary Rashid
            Alafasy melalui AlQuran Cloud / Islamic Network; hak cipta rekaman tetap pada qari dan audio tidak
            termasuk lisensi CC BY 4.0. Peninjauan terjemahan, catatan kaki, dan pelengkapan teks menjadi
            tanggung jawab Kan/keluarga.
          </p>
        </div>
      </section>

      <footer className="rounded-2xl border border-line bg-sunken/40 px-5 py-4 text-center">
        <p className="flex items-center justify-center gap-1.5 text-[13.5px] text-muted">
          Dibuat dengan <Heart size={11} className="text-gold" /> untuk membaca dengan tenang.
        </p>
        <p className="mt-1 text-[13.5px] text-faint">
          TAMSURA v{TRANSLATION_EDITION.version} · Fondasi React + TypeScript + Tailwind · 1447 H
        </p>
      </footer>
    </div>
  );
}
