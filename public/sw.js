/* TAMSURA — service worker (Fase 5).
 *
 * Berkas ini adalah template: saat `vite build`, plugin di vite.config.ts
 * mengganti __TAMSURA_CACHE_VERSION__ (versi aplikasi + versi korpus + hash
 * isi shell) dan __TAMSURA_PRECACHE__ (daftar aset shell ber-hash, font
 * lokal, manifest, ikon kecil). Jangan mengedit hasil build di dist/.
 *
 * Kebijakan:
 * - Precache shell saat install. Kegagalan precache TIDAK ditelan:
 *   install gagal, service worker lama (bila ada) tetap melayani, dan
 *   kesalahan tercatat di console untuk diagnosis.
 * - Versi baru TIDAK langsung mengambil alih. Ia menunggu sampai pengguna
 *   menekan tombol "Perbarui sekarang" (pesan SKIP_WAITING), agar bacaan
 *   atau audio yang sedang berjalan tidak terputus paksa.
 * - Data korpus per surah (data/corpus/*.json) disimpan saat pertama
 *   dimuat, sehingga surah yang pernah dibuka, indeks pencarian, dan
 *   catatan kaki tetap tersedia tanpa internet.
 * - Murottal yang diunduh pengguna disimpan di cache audio terpisah yang
 *   tidak ikut terhapus saat shell diperbarui; streaming tidak di-cache.
 */
const CACHE_VERSION = "__TAMSURA_CACHE_VERSION__";
// Versi korpus juga menjadi bagian nama cache data, agar perubahan isi
// korpus membuang cache data lama dan pengguna tidak terjebak surah/indeks
// pencarian versi sebelumnya.
const CORPUS_VERSION = "__TAMSURA_CORPUS_VERSION__";
const SHELL_CACHE = `tamsura-shell-${CACHE_VERSION}`;
const DATA_CACHE = `tamsura-data-${CORPUS_VERSION}`;
const AUDIO_CACHE = "tamsura-audio-v1";
// Cache audio sebelum penggantian nama TAMSR -> TAMSURA (14 Desember 2026):
// isinya disalin ke cache baru saat aktivasi, tidak dibuang.
const LEGACY_AUDIO_CACHE = "tamsr-audio-v1";
// eslint-disable-next-line no-undef -- placeholder diganti plugin build
const PRECACHE = __TAMSURA_PRECACHE__;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .catch((error) => {
        console.error("[tamsura] Precache shell gagal; versi ini tidak diaktifkan:", error);
        // Hapus cache setengah jadi agar tidak menumpuk, lalu gagalkan
        // install secara terbuka (bukan ditelan diam-diam).
        return caches.delete(SHELL_CACHE).then(() => {
          throw error;
        });
      })
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Buang shell lama dan cache data korpus versi lama. Data korpus
      // sengaja tidak disalin karena versi korpusnya berbeda; pengguna akan
      // memuat ulang surah yang dibuka saat online. Unduhan audio pengguna
      // tetap diselamatkan, termasuk dari cache nama lama.
      const audioCache = await caches.open(AUDIO_CACHE);
      for (const key of await caches.keys()) {
        if ([SHELL_CACHE, DATA_CACHE, AUDIO_CACHE].includes(key)) continue;
        if (key === LEGACY_AUDIO_CACHE) {
          const oldCache = await caches.open(key);
          for (const request of await oldCache.keys()) {
            const response = await oldCache.match(request);
            if (response && !(await audioCache.match(request))) {
              await audioCache.put(request, response);
            }
          }
        }
        await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Murottal AlQuran Cloud: layani dari unduhan pengguna bila ada, selain
  // itu streaming langsung dari CDN tanpa menyimpan salinan otomatis.
  // CDN tanpa CORS, jadi respons tersimpan bersifat opaque dan cocok
  // diputar elemen audio; permintaan Range dijawab berkas utuh tersimpan.
  if (url.origin === "https://cdn.islamic.network" && url.pathname.startsWith("/quran/audio-surah/")) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cached = await cache.match(url.href);
        if (cached) return cached;
        return fetch(request);
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Navigasi: jaringan dulu agar versi baru cepat terlihat, salinan
  // tersimpan sebagai cadangan tanpa internet.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put("./index.html", copy));
          }
          return response;
        })
        .catch(
          async () => (await caches.match("./index.html")) || (await caches.match("./")) || Response.error()
        )
    );
    return;
  }

  // Data korpus: salinan tersimpan dulu (cepat dan tanpa internet),
  // jaringan mengisi yang belum pernah dibuka.
  if (url.pathname.includes("/data/corpus/")) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
    );
    return;
  }

  // Aset shell ber-hash, ikon, manifest: cache dulu, jaringan mengisi.
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => Response.error())
    )
  );
});
