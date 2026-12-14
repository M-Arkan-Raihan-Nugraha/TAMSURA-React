import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../../index.css", import.meta.url), "utf8");

function themeVariables(selector: string): Record<string, string> {
  const block = css.match(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{([^}]+)\\}`));
  if (!block) throw new Error(`Blok tema tidak ditemukan: ${selector}`);
  return Object.fromEntries(
    [...block[1].matchAll(/(--c-[\w-]+):\s*(#[0-9a-f]{6});/gi)].map((match) => [match[1], match[2]])
  );
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(foreground: string, background: string): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

const themes = {
  Terang: themeVariables(":root"),
  Sepia: themeVariables('html[data-theme="sepia"]'),
  Gelap: themeVariables('html[data-theme="dark"]'),
};

describe("kontras tema WCAG AA", () => {
  for (const [themeName, variables] of Object.entries(themes)) {
    it(`${themeName}: teks utama minimal 4,5:1`, () => {
      const backgrounds = ["--c-canvas", "--c-surface", "--c-sunken", "--c-gold-soft", "--c-brand-soft"];
      const foregrounds = ["--c-ink", "--c-muted", "--c-faint", "--c-gold", "--c-brand"];
      for (const foreground of foregrounds) {
        for (const background of backgrounds) {
          expect(
            contrastRatio(variables[foreground], variables[background]),
            `${foreground} di atas ${background}`
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
      expect(contrastRatio(variables["--c-brand-ink"], variables["--c-brand"])).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(variables["--c-brand-ink"], variables["--c-gold"])).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(variables["--c-sidebar-ink"], variables["--c-sidebar"])).toBeGreaterThanOrEqual(
        4.5
      );
      expect(contrastRatio(variables["--c-sidebar-muted"], variables["--c-sidebar"])).toBeGreaterThanOrEqual(
        4.5
      );
    });
  }
});
