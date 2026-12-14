/**
 * PWA helpers: pendaftaran service worker, pemberitahuan pembaruan,
 * prompt pasang, dan kesadaran koneksi.
 *
 * Fase 5: service worker hanya aktif pada build produksi, versi baru
 * menunggu persetujuan pengguna sebelum mengambil alih, dan kegagalan
 * pendaftaran/precache tercatat sebagai status yang dapat didiagnosis
 * (ditampilkan di Pengaturan), bukan ditelan diam-diam.
 */
import {
  INITIAL_PWA_UPDATE_STATE,
  reducePwaUpdate,
  shouldReloadOnControllerChange,
  type PwaUpdateEvent,
  type PwaUpdateState,
} from "./pwa-update";

let updateState: PwaUpdateState = INITIAL_PWA_UPDATE_STATE;
const updateListeners = new Set<(state: PwaUpdateState) => void>();
let waitingWorker: ServiceWorker | null = null;
let reloadStarted = false;

function dispatch(event: PwaUpdateEvent) {
  const next = reducePwaUpdate(updateState, event);
  if (next === updateState) return;
  updateState = next;
  updateListeners.forEach((listener) => listener(updateState));
}

export function subscribePwaUpdate(listener: (state: PwaUpdateState) => void) {
  updateListeners.add(listener);
  listener(updateState);
  return () => updateListeners.delete(listener);
}

export function getPwaUpdateState(): PwaUpdateState {
  return updateState;
}

/** Pengguna menekan "Perbarui sekarang": aktifkan versi yang menunggu. */
export function applyPwaUpdate() {
  if (!waitingWorker) return;
  dispatch({ type: "apply-requested" });
  waitingWorker.postMessage({ type: "SKIP_WAITING" });
}

export function dismissPwaUpdate() {
  dispatch({ type: "dismissed" });
}

export function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  // Jangan aktif di development: cache lama menyembunyikan perubahan kode.
  if (!import.meta.env.PROD) return;
  if (!/^https?:$/.test(window.location.protocol)) return;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    const shouldReload = shouldReloadOnControllerChange(updateState);
    dispatch({ type: "controller-changed" });
    if (shouldReload && !reloadStarted) {
      reloadStarted = true;
      window.location.reload();
    }
  });

  const trackWorker = (worker: ServiceWorker | null) => {
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed") {
        waitingWorker = worker;
        dispatch({
          type: "waiting-worker-found",
          hasController: Boolean(navigator.serviceWorker.controller),
        });
      } else if (worker.state === "redundant") {
        // Install gagal, misalnya precache tidak lengkap. Catat agar
        // dapat didiagnosis; versi lama tetap melayani bila ada.
        dispatch({
          type: "registration-failed",
          message: "Versi aplikasi gagal disiapkan untuk tanpa internet (precache tidak lengkap).",
        });
      }
    });
  };

  const register = () => {
    // Path relatif + scope "./" agar tetap bekerja saat situs dilayani dari sub-path.
    navigator.serviceWorker
      .register("sw.js", { scope: "./" })
      .then((registration) => {
        if (registration.waiting && navigator.serviceWorker.controller) {
          waitingWorker = registration.waiting;
          dispatch({ type: "waiting-worker-found", hasController: true });
        }
        trackWorker(registration.installing);
        registration.addEventListener("updatefound", () => trackWorker(registration.installing));
        // Periksa pembaruan berkala tanpa mengganggu bacaan: pemberitahuan
        // hanya muncul, pengaktifan tetap menunggu tombol pengguna.
        window.setInterval(
          () => {
            registration.update().catch(() => undefined);
          },
          60 * 60 * 1000
        );
        return registration.update().catch(() => undefined);
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        console.error("[tamsura] Service worker tidak terdaftar:", message);
        dispatch({
          type: "registration-failed",
          message: `Service worker tidak terdaftar: ${message}`,
        });
      });
  };

  if (document.readyState === "complete") {
    register();
  } else {
    window.addEventListener("load", register, { once: true });
  }
}

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<(canInstall: boolean) => void>();

function notify() {
  listeners.forEach((listener) => listener(Boolean(deferredPrompt)));
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    notify();
  });
}

export function subscribeInstallability(listener: (canInstall: boolean) => void) {
  listeners.add(listener);
  listener(Boolean(deferredPrompt));
  return () => listeners.delete(listener);
}

export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  if (!deferredPrompt) return "unavailable";
  await deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  notify();
  return choice.outcome;
}

export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}
