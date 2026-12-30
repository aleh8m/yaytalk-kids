const CACHE_NAME = "yaytalk-kids-app-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./games.html",
  "./manifest.webmanifest",
  "./pwa.js",
  "./audio/audio_map.js",
  "./images/yaya-full.png",
  "./images/yaya-face.png",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./audio/sfx_pop.wav",
  "./audio/sfx_coin.wav",
  "./audio/sfx_success.wav",
  "./audio/sfx_fanfare.wav",
  "./audio/sfx_boing.wav",
  "./audio/sfx_oops.wav"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for MP3, WAV, PNG images & icons (fast & offline-ready!)
  if (/\.(mp3|wav|png|jpg|jpeg|webp)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((resp) => {
          if (resp && resp.ok) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return resp;
        });
      })
    );
    return;
  }

  // Network-first for HTML/JS so updates appear automatically, falling back to cache offline
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
