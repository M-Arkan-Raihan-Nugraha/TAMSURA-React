import { describe, expect, it } from "vitest";
import { INITIAL_PWA_UPDATE_STATE, reducePwaUpdate, shouldReloadOnControllerChange } from "./pwa-update";

describe("status pembaruan aplikasi", () => {
  it("kunjungan pertama bukan pembaruan", () => {
    const state = reducePwaUpdate(INITIAL_PWA_UPDATE_STATE, {
      type: "waiting-worker-found",
      hasController: false,
    });
    expect(state.status).toBe("idle");
  });

  it("worker menunggu dengan pengendali lama berarti versi baru tersedia", () => {
    const state = reducePwaUpdate(INITIAL_PWA_UPDATE_STATE, {
      type: "waiting-worker-found",
      hasController: true,
    });
    expect(state.status).toBe("update-available");
    expect(shouldReloadOnControllerChange(state)).toBe(false);
  });

  it("muat ulang hanya setelah pengguna menekan perbarui", () => {
    const available = reducePwaUpdate(INITIAL_PWA_UPDATE_STATE, {
      type: "waiting-worker-found",
      hasController: true,
    });
    const updating = reducePwaUpdate(available, { type: "apply-requested" });
    expect(updating.status).toBe("updating");
    expect(shouldReloadOnControllerChange(updating)).toBe(true);
    expect(reducePwaUpdate(updating, { type: "controller-changed" }).status).toBe("idle");
  });

  it("menunda pembaruan menyembunyikan pemberitahuan tanpa muat ulang", () => {
    const available = reducePwaUpdate(INITIAL_PWA_UPDATE_STATE, {
      type: "waiting-worker-found",
      hasController: true,
    });
    const dismissed = reducePwaUpdate(available, { type: "dismissed" });
    expect(dismissed.status).toBe("idle");
    expect(shouldReloadOnControllerChange(dismissed)).toBe(false);
  });

  it("kegagalan pendaftaran tercatat untuk diagnosis", () => {
    const state = reducePwaUpdate(INITIAL_PWA_UPDATE_STATE, {
      type: "registration-failed",
      message: "precache gagal",
    });
    expect(state).toEqual({ status: "error", errorMessage: "precache gagal" });
  });

  it("kegagalan tidak menimpa pemberitahuan pembaruan yang sah", () => {
    const available = reducePwaUpdate(INITIAL_PWA_UPDATE_STATE, {
      type: "waiting-worker-found",
      hasController: true,
    });
    const state = reducePwaUpdate(available, {
      type: "registration-failed",
      message: "jaringan putus",
    });
    expect(state.status).toBe("update-available");
  });
});
