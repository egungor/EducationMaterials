// Oyunu çevrimdışı çalıştırır. Bir dosya değişince sürüm de değişmeli: yeni sürüm arka planda iner, sonraki açılışta görünür.
const PREFIX = "bu-cizgi-kimin-", CACHE = PREFIX + "00efde6065";
const SHELL = ["./", "bolum/kumsal.js", "ciz.js", "dunya.js", "girdi.js", "img/acaba-bacak0.webp", "img/acaba-bacak1.webp", "img/acaba-govde.webp", "img/amca-bas.webp", "img/amca-govde.webp", "img/amca-sapka.webp", "img/anahtar.webp", "img/bayrak.webp", "img/bulut.webp", "img/cancan-bacak0.webp", "img/cancan-bacak1.webp", "img/cancan-govde.webp", "img/catal.webp", "img/cicekbas.webp", "img/cicekuyur.webp", "img/corap.webp", "img/cukur.webp", "img/d-kum.webp", "img/d-kumust.webp", "img/dalga.webp", "img/demet.webp", "img/direk.webp", "img/duvar.webp", "img/duzcizgi.webp", "img/f-deniz.webp", "img/f-deniz2.webp", "img/f-gok.webp", "img/f-pembe.webp", "img/f-su.webp", "img/fener.webp", "img/gozluk.webp", "img/gunes-b.webp", "img/gunes.webp", "img/h-arka.webp", "img/h-buro.webp", "img/h-cayir.webp", "img/h-kumsal.webp", "img/h-sehir.webp", "img/halka.webp", "img/i1.webp", "img/i2.webp", "img/i3.webp", "img/isin.webp", "img/kale.webp", "img/kapak.webp", "img/kapi.webp", "img/kaya.webp", "img/kazyeri.webp", "img/kirpi.webp", "img/kitap.webp", "img/kova.webp", "img/kule.webp", "img/kumanda.webp", "img/kumtopu.webp", "img/kus0.webp", "img/kus1.webp", "img/kus3.webp", "img/kuyruk.webp", "img/makarna.webp", "img/mantar.webp", "img/midye.webp", "img/mnok.webp", "img/muz.webp", "img/muzkabuk.webp", "img/o1.webp", "img/o2.webp", "img/papyon.webp", "img/raf.webp", "img/raptiye.webp", "img/s-mahvolduk-a.webp", "img/s-makarna.webp", "img/s-mantar.webp", "img/s-manti.webp", "img/s-maymun.webp", "img/s-mehtap.webp", "img/s-midye-a.webp", "img/s-mozart.webp", "img/s-mucize.webp", "img/s-mukemmel.webp", "img/s-muz.webp", "img/sa-cay.webp", "img/sa-kus.webp", "img/sa-ordek.webp", "img/sa-saat.webp", "img/sa-terlik.webp", "img/sal.webp", "img/salyangoz.webp", "img/sapka.webp", "img/semsiye.webp", "img/silgi.webp", "img/tas-m.webp", "img/tas-t.webp", "img/top.webp", "img/ucurtma.webp", "img/vana.webp", "img/yildiz.webp", "img/yuz-acaba.webp", "img/yuz-amca.webp", "img/yuz-cancan.webp", "manifest.webmanifest", "oyun.js", "ses.js", "ses/ac-ad.mp3", "ses/ac-dusme.mp3", "ses/ac-gece.mp3", "ses/an-uyan.mp3", "ses/cc-ad.mp3", "ses/cc-yanak.mp3", "ses/ci-1.mp3", "ses/ci-2.mp3", "ses/ci-3.mp3", "ses/ci-4.mp3", "ses/ci-5.mp3", "ses/g-al.mp3", "ses/g-bekler.mp3", "ses/g-of.mp3", "ses/g-yarim.mp3", "ses/gb-ad.mp3", "ses/gb-gun.mp3", "ses/m-mahvolduk.mp3", "ses/m-makarna.mp3", "ses/m-mantar.mp3", "ses/m-manti.mp3", "ses/m-maymun.mp3", "ses/m-mehtap.mp3", "ses/m-merhaba.mp3", "ses/m-midye.mp3", "ses/m-mozart.mp3", "ses/m-mucize.mp3", "ses/m-mukemmel.mp3", "ses/m-muz.mp3", "ses/s-ben.mp3", "ses/s-pardon.mp3", "simge/apple-touch-icon.png", "simge/simge-192.png", "simge/simge-512.png", "stil.css", "yazi/mali.woff2", "yazi/patrick.woff2"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(url => new Request(url, { cache: "reload" })))).then(() => self.skipWaiting()));
});

// Yalnızca bu uygulamanın eski sürümleri silinir; aynı adresteki diğer uygulamalara dokunulmaz.
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (new URL(request.url).pathname.startsWith(new URL("tanitim/", self.registration.scope).pathname)) return; // tanıtım sayfası ayrı durur
  event.respondWith(caches.open(CACHE).then(cache =>
    cache.match(request.mode === "navigate" ? "./" : request, { ignoreSearch: true }).then(hit => hit || fetch(request).then(response => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    }))));
});
