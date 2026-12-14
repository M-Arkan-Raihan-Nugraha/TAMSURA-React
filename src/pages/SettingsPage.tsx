import { useState } from "react";
import { BookOpen, Check, Info, RotateCcw, Smartphone, Target, Wifi, WifiOff } from "lucide-react";
import { ThemePicker } from "@/components/quran/ReadingSettings";
import { Badge, FontSizeStepper, SectionHeading, Toggle } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlays";
import { useToast } from "@/components/ui/Toast";
import { useInstallPrompt, useOnlineStatus } from "@/hooks/use-pwa";
import { navigate } from "@/hooks/use-hash-route";
import { useQuran } from "@/store/quran-store";
import { formatGregorian, formatHijri } from "@/utils/date";
import { cn } from "@/utils/cn";

export function SettingsPage() {
  const { preferences, setPreference, resetAll, dailyCount } = useQuran();
  const { showToast } = useToast();
  const online = useOnlineStatus();
  const { canInstall, standalone, install } = useInstallPrompt();
  const [resetOpen, setResetOpen] = useState(false);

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
          <div className="mb-2 text-[13.5px] font-bold uppercase tracking-[0.2em] text-gold">
            Kenyamanan Baca
          </div>
          <h1 className="font-serif text-[28px] font-semibold tracking-tight text-ink sm:text-[32px]">
            Pengaturan
          </h1>
          <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-muted">
            Atur warna layar, ukuran huruf, dan tampilan bacaan sesuai kenyamanan mata. Semua pilihan langsung
            tersimpan otomatis.
          </p>
        </div>
        <div className="flex gap-2">
          <Badge tone={online ? "success" : "gold"}>
            {online ? <Wifi size={12} /> : <WifiOff size={12} />}{" "}
            {online ? "Terhubung internet" : "Tanpa internet"}
          </Badge>
          <Badge tone="outline">{formatHijri()} H</Badge>
        </div>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <SectionHeading
            eyebrow="Tampilan"
            title="Warna layar baca"
            description="Pilih latar yang paling nyaman untuk mata Anda."
          />
          <div className="mt-4">
            <ThemePicker />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <SectionHeading
            eyebrow="Huruf"
            title="Ukuran & jenis huruf"
            description="Huruf Arab dan terjemahan dapat dibesarkan terpisah."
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
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: "amiri" as const, label: "Klasik (Amiri)", className: "font-arabic" },
                { id: "naskh" as const, label: "Jelas (Naskh)", className: "font-naskh" },
              ].map((font) => (
                <button
                  key={font.id}
                  type="button"
                  onClick={() => setPreference("arabicFont", font.id)}
                  aria-pressed={preferences.arabicFont === font.id}
                  className={cn(
                    "min-h-[68px] rounded-xl border px-3.5 py-2.5 text-left transition-colors",
                    preferences.arabicFont === font.id
                      ? "border-brand bg-brand-soft/60"
                      : "border-line hover:border-gold/40"
                  )}
                >
                  <div className={cn(font.className, "text-[20px] leading-tight text-ink")}>بِسْمِ اللّٰه</div>
                  <div className="mt-1 text-[14px] font-semibold text-muted">{font.label}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <SectionHeading
            eyebrow="Bacaan"
            title="Terjemahan & catatan"
            description="Pilih bagian yang ingin ditampilkan saat membaca."
          />
          <div className="mt-4 space-y-5">
            <Toggle
              label="Tampilkan terjemahan"
              description="Matikan jika hanya ingin membaca teks Arab."
              checked={preferences.showTranslation}
              onChange={(value) => setPreference("showTranslation", value)}
            />
            <Toggle
              label="Tampilkan catatan kaki"
              description="Tampilkan penjelasan tambahan pada ayat yang memilikinya."
              checked={preferences.showFootnotes}
              onChange={(value) => setPreference("showFootnotes", value)}
            />
            <Toggle
              label="Tampilan sederhana"
              description="Kurangi tombol tambahan agar layar lebih lega saat membaca."
              checked={preferences.focusMode}
              onChange={(value) => setPreference("focusMode", value)}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <SectionHeading
            eyebrow="Kebiasaan"
            title="Target bacaan harian"
            description="Pilih jumlah ayat yang ingin dibaca setiap hari."
          />
          <div className="mt-4 flex items-center gap-4 rounded-xl bg-canvas/70 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Target size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between">
                <span className="text-[15px] font-semibold text-ink">Hari ini</span>
                <span className="font-mono text-[14px] text-muted">
                  {dailyCount} / {preferences.dailyTarget} ayat
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${Math.min(100, (dailyCount / preferences.dailyTarget) * 100)}%` }}
                />
              </div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {[5, 10, 15, 20, 30].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setPreference("dailyTarget", value)}
                aria-pressed={preferences.dailyTarget === value}
                className={cn(
                  "min-h-[44px] min-w-[56px] rounded-xl border px-3 text-[15px] font-semibold transition-colors",
                  preferences.dailyTarget === value
                    ? "border-brand bg-brand text-brand-ink"
                    : "border-line text-muted hover:border-gold/50 hover:text-ink"
                )}
              >
                {value}
              </button>
            ))}
          </div>
          <div className="mt-3 text-[14px] text-muted">
            Dihitung dari ayat yang dibuka hari ini ({formatGregorian()}).
          </div>
        </section>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-[19px] font-semibold text-ink">Pasang di layar utama</h2>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">
                Agar TAMSURA lebih mudah dibuka seperti aplikasi di ponsel dan tetap bisa dibaca tanpa
                internet.
              </p>
            </div>
            <Badge tone={standalone ? "success" : "outline"}>
              {standalone ? "Terpasang" : "Belum dipasang"}
            </Badge>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleInstall}
              disabled={standalone}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-4 text-[15px] font-semibold text-brand-ink disabled:opacity-50"
            >
              {standalone ? <Check size={16} /> : <Smartphone size={16} />}
              {standalone ? "Sudah terpasang" : canInstall ? "Pasang TAMSURA" : "Cara pasang"}
            </button>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-500/25 px-4 text-[14.5px] font-semibold text-red-700 transition-colors hover:bg-red-500/10 dark:text-red-400"
            >
              <RotateCcw size={15} /> Reset data perangkat
            </button>
          </div>
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
          <div>
            <div className="flex items-center gap-2">
              <Info size={18} className="text-gold" />
              <h2 className="font-serif text-[19px] font-semibold text-ink">Tentang TAMSURA</h2>
            </div>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
              TAMSURA adalah ruang baca Al-Qur&apos;an dan Terjemahan Menurut Sunnah Rasul versi beta.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate("/tentang")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-4 text-[14.5px] font-semibold text-brand-ink"
            >
              <BookOpen size={15} /> Tentang TAMSURA
            </button>
            <button
              type="button"
              onClick={() => navigate("/privasi")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line px-4 text-[14.5px] font-semibold text-ink hover:border-gold/50"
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
              className="min-h-[44px] rounded-xl px-4 text-[15px] font-medium text-muted hover:bg-sunken"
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
              className="min-h-[44px] rounded-xl bg-red-700 px-5 text-[15px] font-semibold text-white hover:bg-red-800"
            >
              Ya, reset
            </button>
          </>
        }
      />
    </div>
  );
}
