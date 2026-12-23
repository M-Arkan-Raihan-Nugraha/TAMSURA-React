import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");

describe("validasi PWA manifest, ikon, dan service worker", () => {
  it("manifest.webmanifest valid dan memiliki seluruh field instalasi PWA", () => {
    const manifestPath = path.join(PUBLIC_DIR, "manifest.webmanifest");
    expect(existsSync(manifestPath)).toBe(true);

    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      name: string;
      short_name: string;
      start_url: string;
      scope: string;
      display: string;
      theme_color: string;
      background_color: string;
      icons: Array<{ src: string; sizes: string; type: string; purpose?: string }>;
    };

    expect(manifest.name).toContain("TAMSURA");
    expect(manifest.short_name).toBe("TAMSURA");
    expect(manifest.start_url).toBe("./");
    expect(manifest.scope).toBe("./");
    expect(manifest.display).toBe("standalone");
    expect(manifest.theme_color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(manifest.background_color).toMatch(/^#[0-9A-Fa-f]{6}$/);

    const has192Any = manifest.icons.some((i) => i.sizes === "192x192" && i.purpose === "any");
    const has512Any = manifest.icons.some((i) => i.sizes === "512x512" && i.purpose === "any");
    const has512Maskable = manifest.icons.some((i) => i.sizes === "512x512" && i.purpose === "maskable");
    expect(has192Any).toBe(true);
    expect(has512Any).toBe(true);
    expect(has512Maskable).toBe(true);

    for (const icon of manifest.icons) {
      const iconPath = path.join(PUBLIC_DIR, icon.src);
      expect(existsSync(iconPath)).toBe(true);
    }
  });

  it("index.html menautkan manifest dan seluruh ikon yang ada di public/", () => {
    const html = readFileSync(path.join(ROOT, "index.html"), "utf8");
    expect(html).toContain('rel="manifest" href="manifest.webmanifest"');
    expect(html).toContain('href="icons/icon-192.png"');
    expect(html).toContain('href="icons/icon-512.png"');
    expect(html).toContain('href="icons/apple-touch-icon.png"');
    expect(existsSync(path.join(PUBLIC_DIR, "icons/apple-touch-icon.png"))).toBe(true);
    expect(existsSync(path.join(PUBLIC_DIR, "icons/logo-mark.png"))).toBe(true);
  });

  it("public/sw.js memiliki lifecycle install, activate, fetch, dan placeholder precache", () => {
    const sw = readFileSync(path.join(PUBLIC_DIR, "sw.js"), "utf8");
    expect(sw).toContain("__TAMSURA_CACHE_VERSION__");
    expect(sw).toContain("__TAMSURA_CORPUS_VERSION__");
    expect(sw).toContain("__TAMSURA_PRECACHE__");
    expect(sw).toContain('addEventListener("install"');
    expect(sw).toContain('addEventListener("activate"');
    expect(sw).toContain('addEventListener("fetch"');
  });
});
