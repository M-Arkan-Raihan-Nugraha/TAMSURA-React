import { readFile, readdir, stat } from "node:fs/promises";
import { gzipSync } from "node:zlib";

/**
 * Anggaran performa Fase 5, diperiksa pada setiap build lokal.
 * Angka ditetapkan dari ukuran nyata setelah lazy-load halaman dan font
 * lokal, dengan ruang tumbuh wajar — bukan batas longgar Fase 1.
 * - Awal: HTML + JS entri + CSS yang dimuat kunjungan pertama.
 * - Chunk JS terbesar: mencegah satu halaman membengkak diam-diam.
 * - Precache: total yang diunduh service worker pada kunjungan pertama
 *   (shell + font lokal; data korpus dan audio tidak termasuk).
 */
const BUDGETS = {
  initialGzipBytes: 140 * 1024,
  largestJsChunkBytes: 380 * 1024,
  precacheBytes: 1150 * 1024,
  largestAssetBytes: 160 * 1024,
};

const distDir = new URL("../dist/", import.meta.url);
const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;
const failures = [];

async function readDist(relative) {
  return readFile(new URL(relative, distDir));
}

let indexHtml;
try {
  indexHtml = await readDist("index.html");
} catch {
  console.error("Pemeriksaan bundle gagal: dist/index.html tidak ditemukan. Jalankan build dahulu.");
  process.exit(1);
}

const html = indexHtml.toString("utf8");
const initialRefs = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.(?:js|css))"/g)].map(
  (match) => match[1]
);
if (initialRefs.length === 0) failures.push("Tidak ada aset JS/CSS awal yang terdeteksi di index.html.");

let initialGzip = gzipSync(indexHtml).byteLength;
for (const ref of initialRefs) {
  initialGzip += gzipSync(await readDist(ref)).byteLength;
}
console.log(`Awal (HTML+JS+CSS): ${kib(initialGzip)} gzip, batas ${kib(BUDGETS.initialGzipBytes)}.`);
if (initialGzip > BUDGETS.initialGzipBytes) failures.push("Ukuran awal melewati anggaran.");

const assetNames = await readdir(new URL("assets/", distDir));
let largestJs = { name: "-", size: 0 };
let largestAsset = { name: "-", size: 0 };
for (const name of assetNames) {
  const { size } = await stat(new URL(`assets/${name}`, distDir));
  if (name.endsWith(".js") && size > largestJs.size) largestJs = { name, size };
  if (!name.endsWith(".woff") && !name.endsWith(".js") && size > largestAsset.size)
    largestAsset = { name, size };
}
console.log(
  `Chunk JS terbesar: ${largestJs.name} ${kib(largestJs.size)}, batas ${kib(BUDGETS.largestJsChunkBytes)}.`
);
if (largestJs.size > BUDGETS.largestJsChunkBytes) failures.push("Chunk JS terbesar melewati anggaran.");
console.log(
  `Aset non-JS terbesar (di luar .woff): ${largestAsset.name} ${kib(largestAsset.size)}, batas ${kib(BUDGETS.largestAssetBytes)}.`
);
if (largestAsset.size > BUDGETS.largestAssetBytes) failures.push("Aset terbesar melewati anggaran.");

const sw = (await readDist("sw.js")).toString("utf8");
const precacheMatch = sw.match(/const PRECACHE = (\[[\s\S]*?\]);/);
if (!precacheMatch || sw.includes("__TAMSURA_")) {
  failures.push("dist/sw.js belum terisi daftar precache/versi cache oleh plugin build.");
} else {
  const precache = JSON.parse(precacheMatch[1]);
  let precacheBytes = 0;
  for (const entry of precache) {
    const relative = entry === "./" ? "index.html" : entry.replace(/^\.\//, "");
    try {
      precacheBytes += (await stat(new URL(relative, distDir))).size;
    } catch {
      failures.push(`Berkas precache tidak ada di dist: ${entry}`);
    }
  }
  console.log(
    `Precache service worker: ${precache.length} berkas, ${kib(precacheBytes)}, batas ${kib(BUDGETS.precacheBytes)}.`
  );
  if (precacheBytes > BUDGETS.precacheBytes) failures.push("Total precache melewati anggaran.");
  if (precache.some((entry) => entry.includes("data/corpus") || entry.endsWith(".mp3"))) {
    failures.push("Precache tidak boleh memuat data korpus atau audio.");
  }
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`Pemeriksaan bundle gagal: ${failure}`);
  process.exit(1);
}
console.log("Pemeriksaan bundle lulus.");
