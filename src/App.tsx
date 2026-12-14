import { lazy, Suspense, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ToastProvider } from "@/components/ui/Toast";
import { useHashRoute } from "@/hooks/use-hash-route";
import { registerServiceWorker } from "@/services/pwa";
import { QuranProvider } from "@/store/quran-store";
import { AudioProvider, useAudioController } from "@/store/audio-store";
import { HomePage } from "@/pages/HomePage";

// Fase 5: halaman selain beranda dimuat malas agar kunjungan pertama
// ringan. Chunk halaman ikut di-precache service worker, jadi navigasi
// berikutnya tetap bekerja tanpa internet.
const QuranIndexPage = lazy(() =>
  import("@/pages/QuranIndexPage").then((m) => ({ default: m.QuranIndexPage }))
);
const ReaderPage = lazy(() => import("@/pages/ReaderPage").then((m) => ({ default: m.ReaderPage })));
const BookmarksPage = lazy(() => import("@/pages/BookmarksPage").then((m) => ({ default: m.BookmarksPage })));
const NotesPage = lazy(() => import("@/pages/NotesPage").then((m) => ({ default: m.NotesPage })));
const TranslationPage = lazy(() =>
  import("@/pages/TranslationPage").then((m) => ({ default: m.TranslationPage }))
);
const SettingsPage = lazy(() => import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const AboutPage = lazy(() => import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage })));
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage").then((m) => ({ default: m.PrivacyPage })));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));
import type { Route } from "@/types/quran";

const TITLES: Record<Route["page"], string> = {
  home: "TAMSURA — Terjemahan Alquran Menurut Sunnah Rasul",
  surah: "Al-Qur'an — TAMSURA",
  reader: "Baca — TAMSURA",
  bookmark: "Ayat tersimpan — TAMSURA",
  notes: "Catatan — TAMSURA",
  translation: "Terjemahan TAMSURA — TAMSURA",
  settings: "Pengaturan — TAMSURA",
  about: "Tentang TAMSURA",
  privacy: "Privasi — TAMSURA",
  notfound: "Halaman tidak ditemukan — TAMSURA",
};

function RoutedApp() {
  const route = useHashRoute();
  const audioController = useAudioController();

  useEffect(() => {
    document.title =
      route.page === "reader" && route.surah ? `Surah ${route.surah} — TAMSURA` : TITLES[route.page];
  }, [route.page, route.surah]);

  // Berpindah surah/halaman menghentikan TTS; murottal tetap berjalan
  // dengan kontrol bawah yang terlihat.
  useEffect(() => {
    audioController.handleNavigation(route.page === "reader" ? (route.surah ?? null) : null);
  }, [audioController, route.page, route.surah]);

  let page: React.ReactNode;
  switch (route.page) {
    case "home":
      page = <HomePage />;
      break;
    case "surah":
      page = <QuranIndexPage />;
      break;
    case "reader":
      page = <ReaderPage surahNumber={route.surah ?? 1} verseNumber={route.verse} />;
      break;
    case "bookmark":
      page = <BookmarksPage />;
      break;
    case "notes":
      page = <NotesPage />;
      break;
    case "translation":
      page = <TranslationPage />;
      break;
    case "settings":
      page = <SettingsPage />;
      break;
    case "about":
      page = <AboutPage />;
      break;
    case "privacy":
      page = <PrivacyPage />;
      break;
    default:
      page = <NotFoundPage />;
  }

  return (
    <AppShell route={route}>
      <div key={route.page === "reader" ? `reader-${route.surah}` : route.hash} className="animate-fade-up">
        <Suspense
          fallback={
            <p role="status" className="py-16 text-center text-[16px] font-medium text-muted">
              Memuat halaman…
            </p>
          }
        >
          {page}
        </Suspense>
      </div>
    </AppShell>
  );
}

export default function App() {
  useEffect(() => {
    registerServiceWorker();
  }, []);

  return (
    <QuranProvider>
      <AudioProvider>
        <ToastProvider>
          <RoutedApp />
        </ToastProvider>
      </AudioProvider>
    </QuranProvider>
  );
}
