/**
 * Logika murni status pembaruan aplikasi (Fase 5), dipisah dari
 * pendaftaran service worker agar dapat diuji tanpa browser.
 *
 * Prinsip untuk lansia: versi baru tidak pernah memaksa muat ulang.
 * Pemberitahuan hanya muncul bila ada service worker baru yang menunggu
 * DAN halaman saat ini sudah dikendalikan versi lama; muat ulang hanya
 * terjadi setelah pengguna menekan tombol perbarui.
 */

export type PwaUpdateStatus = "idle" | "update-available" | "updating" | "error";

export interface PwaUpdateState {
  status: PwaUpdateStatus;
  /** Pesan diagnosis singkat bila pendaftaran/precache gagal. */
  errorMessage: string | null;
}

export const INITIAL_PWA_UPDATE_STATE: PwaUpdateState = { status: "idle", errorMessage: null };

export type PwaUpdateEvent =
  | { type: "waiting-worker-found"; hasController: boolean }
  | { type: "apply-requested" }
  | { type: "controller-changed" }
  | { type: "registration-failed"; message: string }
  | { type: "dismissed" };

export function reducePwaUpdate(state: PwaUpdateState, event: PwaUpdateEvent): PwaUpdateState {
  switch (event.type) {
    case "waiting-worker-found":
      // Kunjungan pertama: belum ada pengendali lama, ini bukan pembaruan.
      if (!event.hasController) return state;
      if (state.status === "updating") return state;
      return { status: "update-available", errorMessage: null };
    case "apply-requested":
      if (state.status !== "update-available") return state;
      return { status: "updating", errorMessage: null };
    case "controller-changed":
      return INITIAL_PWA_UPDATE_STATE;
    case "registration-failed":
      // Kegagalan tidak boleh menimpa pemberitahuan pembaruan yang sah,
      // tetapi harus dapat didiagnosis, bukan ditelan diam-diam.
      if (state.status === "update-available" || state.status === "updating") return state;
      return { status: "error", errorMessage: event.message };
    case "dismissed":
      if (state.status !== "update-available") return state;
      return INITIAL_PWA_UPDATE_STATE;
  }
}

/** Muat ulang hanya sah setelah pengguna sendiri meminta pembaruan. */
export function shouldReloadOnControllerChange(state: PwaUpdateState): boolean {
  return state.status === "updating";
}
