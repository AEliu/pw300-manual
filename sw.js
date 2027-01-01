const CACHE_NAME = "pw300-manual-v4";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./shared/css/tokens.css",
  "./shared/css/base.css",
  "./shared/css/print.css",
  "./shared/js/shell.js",
  "./shared/js/search.js",
  "./shared/js/pwa.js",
  "./shared/js/renderer.js",
  "./shared/js/print-booklet.js",
  "./manuals/pw300/data.js",
  "./manuals/pw300/widgets.css",
  "./manuals/pw300/widgets.js",
  "./manuals/pw300/images/product-overview.jpg",
  "./manuals/pw300/images/structure.jpg",
  "./manuals/pw300/images/filter-cup.jpg",
  "./manuals/pw300/images/nozzle-disassembly.jpg",
  "./manuals/pw300/images/mode-flat-nozzle.jpg",
  "./manuals/pw300/images/mode-textured-chamber.jpg",
  "./manuals/pw300/images/mode-canister.jpg",
  "./assets/icons/icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for static image & icon assets
  if (url.pathname.includes("/images/") || url.pathname.includes("/icons/")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-first with cache fallback for HTML, CSS, JS, manifest
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return res;
      })
      .catch(() => caches.match(request).then((cached) => cached || (request.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});
