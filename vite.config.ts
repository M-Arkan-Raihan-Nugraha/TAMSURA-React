import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Fase 5: aplikasi tidak lagi dibundel menjadi satu berkas HTML
 * (vite-plugin-singlefile dilepas). Aset JS/CSS/font terpisah dengan nama
 * ber-hash dapat di-cache jangka panjang oleh service worker, halaman yang
 * tidak dibutuhkan di awal dimuat malas (lazy), dan pembaruan hanya
 * mengunduh berkas yang berubah. Deployment tetap statis sederhana:
 * unggah seluruh folder `dist/` ke hosting statis mana pun.
 *
 * Plugin ini menulis daftar precache dan versi cache ke `dist/sw.js`
 * setelah build. Versi cache mengikuti versi aplikasi (package.json),
 * versi korpus, dan hash isi aset shell, sehingga setiap perubahan shell
 * menghasilkan cache baru dan pengguna tidak terjebak versi lama.
 */
function tamsuraServiceWorker(): Plugin {
  return {
    name: "tamsura-service-worker",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const pkg = JSON.parse(readFileSync(path.resolve(__dirname, "package.json"), "utf8")) as {
        version: string;
      };
      const corpusIndex = readFileSync(path.resolve(__dirname, "src/data/corpus-index.ts"), "utf8");
      const corpusVersion = corpusIndex.match(/CORPUS_VERSION = "([^"]+)"/)?.[1] ?? "korpus-tidak-dikenal";

      const assetsDir = path.join(distDir, "assets");
      const assetFiles = readdirSync(assetsDir)
        // Font .woff (cadangan browser sangat lama) tidak di-precache;
        // woff2 cukup untuk browser modern dan menghemat ratusan KB.
        .filter((name) => statSync(path.join(assetsDir, name)).isFile() && !name.endsWith(".woff"))
        .sort()
        .map((name) => `assets/${name}`);

      // Shell yang dijanjikan tersedia tanpa internet setelah kunjungan
      // pertama: halaman, manifest, ikon kecil, dan seluruh aset ber-hash
      // (JS, CSS, font lokal). Ikon 512px tidak di-precache (besar);
      // ia masuk cache saat pertama diminta browser. Data korpus per surah
      // dan audio TIDAK di-precache; keduanya disimpan saat dibuka/diunduh.
      const precache = [
        "./",
        "./index.html",
        "./manifest.webmanifest",
        "./icons/icon-192.png",
        "./icons/logo-mark.png",
        "./icons/apple-touch-icon.png",
        ...assetFiles.map((file) => `./${file}`),
      ];

      const hash = createHash("sha256");
      hash.update(pkg.version);
      hash.update(corpusVersion);
      for (const file of ["index.html", ...assetFiles]) {
        hash.update(readFileSync(path.join(distDir, file)));
      }
      const cacheVersion = `${pkg.version}-${corpusVersion}-${hash.digest("hex").slice(0, 10)}`;

      const template = readFileSync(path.join(distDir, "sw.js"), "utf8");
      if (
        !template.includes("__TAMSURA_CACHE_VERSION__") ||
        !template.includes("__TAMSURA_CORPUS_VERSION__") ||
        !template.includes("__TAMSURA_PRECACHE__")
      ) {
        throw new Error("Template public/sw.js kehilangan placeholder versi korpus/precache.");
      }
      writeFileSync(
        path.join(distDir, "sw.js"),
        template
          .split("__TAMSURA_CACHE_VERSION__")
          .join(cacheVersion)
          .split("__TAMSURA_CORPUS_VERSION__")
          .join(corpusVersion)
          .split("__TAMSURA_PRECACHE__")
          .join(JSON.stringify(precache, null, 2))
      );
      console.log(`[tamsura] Service worker: cache ${cacheVersion}, precache ${precache.length} berkas.`);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  // Path relatif agar tetap bekerja dari sub-path hosting statis.
  base: "./",
  plugins: [react(), tailwindcss(), tamsuraServiceWorker()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    // Anggaran rinci diperiksa scripts/check-bundle.mjs; ambang ini hanya
    // peringatan dini Vite untuk chunk yang membengkak.
    chunkSizeWarningLimit: 350,
  },
});
