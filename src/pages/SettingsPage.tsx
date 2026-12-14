import { useRef, useState } from "react";
import {
  BookOpen,
  Check,
  Database,
  Download,
  HardDrive,
  Info,
  Keyboard,
  MonitorSmartphone,
  RotateCcw,
  Smartphone,
  Target,
  Upload,
  Wifi,
  WifiOff,
} from "lucide-react";
import { ThemePicker } from "@/components/quran/ReadingSettings";
import { Badge, FontSizeStepper, SectionHeading, Toggle } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlays";
import { useToast } from "@/components/ui/Toast";
import { MAX_BACKUP_BYTES, parseBackupResult } from "@/services/storage";
import { useInstallPrompt, useOnlineStatus, usePwaUpdate } from "@/hooks/use-pwa";
import { navigate } from "@/hooks/use-hash-route";
import { useQuran } from "@/store/quran-store";
import { TRANSLATION_EDITION } from "@/data/translation";
import { CORPUS_STATS } from "@/data/corpus-index";
import { formatGregorian, formatHijri } from "@/utils/date";
import { cn } from "@/utils/cn";

export function SettingsPage() {
  const { preferences, setPreference, exportBackup, importBackup, resetAll, bookmarks, notes, dailyCount } =
    useQuran();
  const { showToast } = useToast();
  const online = useOnlineStatus();
  const { canInstall, standalone, install } = useInstallPrompt();
  const pwaUpdate = usePwaUpdate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      showToast("Berkas cadangan terlalu besar (maksimal 1 MB).", "error");
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseBackupResult(text);
      if (!parsed.ok) {
        showToast(parsed.error, "error");
        return;
      }
      importBackup(parsed.state);
      showToast("Cadangan berhasil dipulihkan.");
    } catch {
      showToast("Gagal membaca berkas cadangan.", "error");
    }
  };

  const handleInstall = async () => {
    const result = await install();
    if (result === "accepted") showToast("TAMSURA dipasang di perangkat.");
    else if (result === "unavailable")
      showToast("Gunakan menu browser → “Tambahkan ke layar utama”.", "info");
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[13.5px] font-bold uppercase tracking-[0.2em] text-gold">
            <span className="h-px w-6 bg-gold/50" /> Personalisasi
          </div>
          <h1 className="font-serif text-[28px] font-semibold tracking-tight text-ink sm:text-[32px]">
            Pengaturan
          </h1>
          <p className="mt-1.5 max-w-xl text-[14.5px] leading-relaxed text-muted">
            Sesuaikan kenyamanan membaca, target harian, dan data di perangkat ini. Semua perubahan tersimpan
            otomatis di perangkat.
          </p>
        </div>
        <div className="flex gap-2">
          <Badge tone={online ? "success" : "gold"}>
            {online ? <Wifi size={10} /> : <WifiOff size={10} />}{" "}
            {online ? "Terhubung internet" : "Tanpa internet"}
          </Badge>
          <Badge tone="outline">{formatHijri()} H</Badge>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <SectionHeading
            eyebrow="Tampilan"
            title="Tema baca"
            description="Tiga suasana untuk waktu dan tempat yang berbeda."
          />
          <div className="mt-4">
            <ThemePicker />
          </div>
          <div className="mt-4 rounded-xl border border-line/70 bg-canvas/60 p-3.5 text-[13.5px] leading-relaxed text-muted">
            Tema juga dapat diganti dari bilah atas. Pilihan tersimpan bersama pengaturan baca lainnya.
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <SectionHeading
            eyebrow="Tipografi"
            title="Ukuran & jarak huruf"
            description="Huruf Arab dan terjemahan diatur terpisah."
          />
          <div className="mt-4 space-y-5">
            <FontSizeStepper
              label="Ukuran huruf Arab"
              value={preferences.arabicSize}
              min={24}
              max={56}
              onChange={(value) => setPreference("arabicSize", value)}
            />
            <FontSizeStepper
              label="Ukuran terjemahan"
              value={preferences.translationSize}
              min={13}
              max={24}
              onChange={(value) => setPreference("translationSize", value)}
            />
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[13.5px] font-semibold text-ink">Jarak antarbaris</span>
                <span className="font-mono text-[13.5px] text-muted">
                  {preferences.lineHeight.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min={1.6}
                max={2.4}
                step={0.1}
                value={preferences.lineHeight}
                aria-label="Jarak antarbaris"
                onChange={(event) => setPreference("lineHeight", Number(event.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "amiri" as const, label: "Amiri", className: "font-arabic" },
                { id: "naskh" as const, label: "Scheherazade New", className: "font-naskh" },
              ].map((font) => (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => setPreference("arabicFont", font.id)}
                  aria-pressed={preferences.arabicFont === font.id}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-left transition-colors",
                    preferences.arabicFont === font.id
                      ? "border-brand bg-brand-soft/60"
                      : "border-line hover:border-gold/40"
                  )}
                >
                  <div className={cn(font.className, "text-[19px] leading-tight text-ink")}>بِسْمِ اللّٰه</div>
                  <div className="mt-0.5 text-[13.5px] font-medium text-muted">{font.label}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <SectionHeading
            eyebrow="Konten"
            title="Terjemahan & catatan"
            description="Kendali atas informasi pendamping."
          />
          <div className="mt-4 space-y-4">
            <Toggle
              label="Tampilkan terjemahan"
              description="Matikan untuk hanya melihat teks Arab."
              checked={preferences.showTranslation}
              onChange={(value) => setPreference("showTranslation", value)}
            />
            <Toggle
              label="Tampilkan catatan kaki"
              description="Catatan kaki legacy TAMSURA pada ayat yang memilikinya."
              checked={preferences.showFootnotes}
              onChange={(value) => setPreference("showFootnotes", value)}
            />
            <Toggle
              label="Tampilan sederhana"
              description="Sembunyikan panel kemajuan bacaan dan pintasan saat membaca."
              checked={preferences.focusMode}
              onChange={(value) => setPreference("focusMode", value)}
            />
          </div>
          <div className="mt-4 rounded-xl border border-gold/25 bg-gold-soft/35 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-ink">
                {TRANSLATION_EDITION.name} · Edisi {TRANSLATION_EDITION.edition}
              </span>
              <Badge tone="gold">v{TRANSLATION_EDITION.version}</Badge>
            </div>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
              {TRANSLATION_EDITION.provenance}.
            </p>
            <button
              type="button"
              onClick={() => navigate("/terjemahan")}
              className="mt-2 text-[13.5px] font-semibold text-gold hover:opacity-75"
            >
              Lihat prinsip & glosarium →
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <SectionHeading
            eyebrow="Kebiasaan"
            title="Target harian"
            description="Tetapkan jumlah ayat yang realistis."
          />
          <div className="mt-4 flex items-center gap-4 rounded-xl bg-canvas/70 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Target size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between">
                <span className="text-[14px] font-semibold text-ink">Hari ini</span>
                <span className="font-mono text-[13.5px] text-muted">
                  {dailyCount} / {preferences.dailyTarget} ayat
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${Math.min(100, (dailyCount / preferences.dailyTarget) * 100)}%` }}
                />
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {[5, 10, 15, 20, 30].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setPreference("dailyTarget", value)}
                aria-pressed={preferences.dailyTarget === value}
                className={cn(
                  "h-8 min-w-[48px] rounded-lg border px-2 text-[13.5px] font-semibold transition-colors",
                  preferences.dailyTarget === value
                    ? "border-brand bg-brand text-brand-ink"
                    : "border-line text-muted hover:border-gold/50 hover:text-ink"
                )}
              >
                {value}
              </button>
            ))}
          </div>
          <div className="mt-3 text-[13.5px] text-muted">
            Target dihitung dari ayat unik yang dibuka hari ini ({formatGregorian()}).
          </div>
        </section>
      </div>

      <section>
        <SectionHeading
          eyebrow="Di perangkat ini"
          title="Data dan aplikasi"
          description="Tidak ada server, tidak ada akun. Cadangkan datamu sebelum mengganti perangkat."
        />
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
                {standalone ? <Check size={16} /> : <MonitorSmartphone size={16} />}
              </div>
              <Badge tone={standalone ? "success" : "outline"}>
                {standalone ? "Terpasang" : "Belum dipasang"}
              </Badge>
            </div>
            <h3 className="mt-2.5 text-[14.5px] font-semibold text-ink">Pasang sebagai aplikasi</h3>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
              Akses cepat dari layar utama dan baca tetap tersedia tanpa jaringan.
            </p>
            <button
              type="button"
              onClick={handleInstall}
              disabled={standalone}
              className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-[13.5px] font-semibold text-brand-ink disabled:opacity-50"
            >
              <Smartphone size={11} />{" "}
              {standalone ? "Sudah terpasang" : canInstall ? "Pasang TAMSURA" : "Panduan pasang"}
            </button>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <WifiOff size={16} />
              </div>
              <Badge tone={online ? "success" : "gold"}>{online ? "Terhubung" : "Tanpa internet"}</Badge>
            </div>
            <h3 className="mt-2.5 text-[14.5px] font-semibold text-ink">Dibaca tanpa internet</h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[13.5px] leading-relaxed text-muted">
              <li>
                <strong className="text-ink">Tersedia tanpa internet:</strong> aplikasi dan hurufnya setelah
                kunjungan pertama, surah yang pernah dibuka, pencarian dan catatan kaki yang pernah dimuat,
                ayat tersimpan, catatan pribadi, serta murottal yang sudah diunduh.
              </li>
              <li>
                <strong className="text-ink">Butuh internet:</strong> membuka surah untuk pertama kali,
                pencarian pertama kali, dan streaming murottal yang belum diunduh.
              </li>
            </ul>
            {pwaUpdate.status === "error" ? (
              <p
                role="alert"
                className="mt-2 text-[13.5px] font-medium leading-relaxed text-red-700 dark:text-red-400"
              >
                Persiapan tanpa internet bermasalah: {pwaUpdate.errorMessage} Coba muat ulang halaman saat
                terhubung internet.
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-soft text-gold">
                <Database size={16} />
              </div>
              <Badge tone="outline">{bookmarks.length + notes.length} item</Badge>
            </div>
            <h3 className="mt-2.5 text-[14.5px] font-semibold text-ink">Cadangkan koleksi</h3>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
              Simpan ayat tersimpan, catatan, kemajuan bacaan, dan pengaturan ke satu berkas cadangan.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  exportBackup();
                  showToast("Cadangan diunduh.");
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[13.5px] font-semibold text-ink hover:border-gold/50"
              >
                <Download size={11} /> Ekspor
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[13.5px] font-semibold text-ink hover:border-gold/50"
              >
                <Upload size={11} /> Impor
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                aria-label="Impor berkas cadangan"
                onChange={(event) => {
                  void handleImport(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sunken text-muted">
                <HardDrive size={16} />
              </div>
              <Badge tone={online ? "success" : "gold"}>
                {online ? "Tersimpan di perangkat" : "Tanpa internet"}
              </Badge>
            </div>
            <h3 className="mt-2.5 text-[14.5px] font-semibold text-ink">Penyimpanan di perangkat</h3>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
              {CORPUS_STATS.betaSurahs} surah beta tersedia di aplikasi, beserta ayat tersimpan dan catatan
              pribadi di perangkat ini.
            </p>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-500/25 px-2.5 text-[13.5px] font-semibold text-red-700 dark:text-red-400 hover:bg-red-500/10"
            >
              <RotateCcw size={11} /> Reset semua data
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="hidden rounded-2xl border border-line bg-surface p-5 md:block">
          <div className="flex items-center gap-2">
            <Keyboard size={15} className="text-gold" />
            <h2 className="font-serif text-[18px] font-semibold text-ink">Pintasan papan tombol</h2>
          </div>
          <div className="mt-3 space-y-2">
            {[
              { keys: "⌘ K / Ctrl K", action: "Buka pencarian" },
              { keys: "/", action: "Cari dengan cepat" },
              { keys: "Esc", action: "Tutup dialog atau panel" },
              { keys: "Tab", action: "Berpindah antarkontrol" },
            ].map((item) => (
              <div
                key={item.keys}
                className="flex items-center justify-between gap-3 border-b border-line/60 pb-2 last:border-0 last:pb-0"
              >
                <span className="text-[13.5px] text-muted">{item.action}</span>
                <kbd className="rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[13.5px] text-ink">
                  {item.keys}
                </kbd>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-5">
          <div>
            <div className="flex items-center gap-2">
              <Info size={15} className="text-gold" />
              <h2 className="font-serif text-[18px] font-semibold text-ink">Tentang aplikasi</h2>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">
              TAMSURA adalah remake web Terjemahan Alquran Menurut Sunnah Rasul. Korpus beta saat ini berasal
              dari database APK legacy setelah pembersihan deterministik dan masih belum terverifikasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate("/tentang")}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3 text-[13.5px] font-semibold text-brand-ink"
            >
              <BookOpen size={11} /> Baca selengkapnya
            </button>
            <button
              type="button"
              onClick={() => navigate("/terjemahan")}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[13.5px] font-semibold text-ink hover:border-gold/50"
            >
              Terjemahan TAMSURA
            </button>
            <button
              type="button"
              onClick={() => navigate("/privasi")}
              className="touch-target inline-flex items-center gap-1.5 rounded-lg border border-line px-3 text-[13.5px] font-semibold text-ink hover:border-gold/50"
            >
              Privasi
            </button>
          </div>
        </section>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset semua data di perangkat ini?"
        description="Ayat tersimpan, catatan pribadi, kemajuan bacaan, dan pengaturan akan dihapus dari perangkat ini."
        footer={
          <>
            <button
              type="button"
              onClick={() => setResetOpen(false)}
              className="h-9 rounded-lg px-3 text-[14px] font-medium text-muted hover:bg-sunken"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                resetAll();
                setResetOpen(false);
                showToast("Semua data di perangkat ini direset.", "info");
              }}
              className="h-9 rounded-lg bg-red-700 px-4 text-[15px] font-semibold text-white hover:bg-red-800"
            >
              Ya, reset
            </button>
          </>
        }
      />
    </div>
  );
}
