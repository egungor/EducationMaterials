// Oyunu çevrimdışı çalıştırır. Oyunun bir dosyası değişince sürümü artır: yeni sürüm arka planda iner, sonraki açılışta görünür.
const PREFIX = "nerd-meltdown-", CACHE = PREFIX + "v2";
const SHELL = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "planck.min.js", "fonts.js", "engine.js", "levels.js", "art.js", "sound.js", "main.js"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(SHELL.map(url => new Request(url, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

// Yalnızca bu oyunun eski sürümleri silinir; aynı adresteki diğer uygulamaların önbelleğine dokunulmaz.
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(cache =>
    cache.match(request.mode === "navigate" ? "./" : request, { ignoreSearch: true }).then(hit => hit || fetch(request).then(response => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    }))));
});
