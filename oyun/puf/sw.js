// Püf!'ü çevrimdışı çalıştırır. Bir dosya değişince sürüm de değişmeli: yeni sürüm arka planda iner, sonraki açılışta görünür.
const PREFIX = "puf-", CACHE = PREFIX + "a1746e7df4";
const SHELL = ["./", "ana.js", "goz.js", "img/acaba-a.webp", "img/acaba-b.webp", "img/amca-c.webp", "img/amca.webp", "img/b0.webp", "img/b1.webp", "img/b2.webp", "img/b3.webp", "img/boru-arka-c.webp", "img/boru-arka.webp", "img/boru-on-c.webp", "img/boru-on.webp", "img/bulut0-c.webp", "img/bulut0.webp", "img/bulut1-c.webp", "img/bulut1.webp", "img/cancan-a.webp", "img/cancan-b.webp", "img/cayir.webp", "img/cicek0-c.webp", "img/cicek0.webp", "img/cicek1-c.webp", "img/cicek1.webp", "img/cicek2-c.webp", "img/cicek2.webp", "img/cicek3-c.webp", "img/cicek3.webp", "img/cicek4-c.webp", "img/cicek4.webp", "img/demet-c.webp", "img/demet.webp", "img/gok.webp", "img/k-mahvolduk-a.webp", "img/k-mahvolduk.webp", "img/k-makarna.webp", "img/k-mantar.webp", "img/k-manti.webp", "img/k-manzara.webp", "img/k-mayista.webp", "img/k-maymun-a.webp", "img/k-maymun.webp", "img/k-mehtap.webp", "img/k-merhaba.webp", "img/k-midye-a.webp", "img/k-midye.webp", "img/k-moda.webp", "img/k-mozart.webp", "img/k-mucize-a.webp", "img/k-mucize.webp", "img/k-mukemmel-a.webp", "img/k-mukemmel.webp", "img/k-muz.webp", "img/kalem.webp", "img/kuslar.webp", "img/parmak.webp", "img/ses-acik.webp", "img/ses-kapali.webp", "img/t-acik.webp", "img/t-bak.webp", "img/t-gidik.webp", "img/t-mmm.webp", "img/t-mutlu.webp", "img/t-uyku.webp", "img/t-vay.webp", "img/top-acik-c.webp", "img/top-acik.webp", "img/top-mutlu-c.webp", "img/top-mutlu.webp", "img/u-amca-dur.webp", "img/u-amca-in.webp", "img/u-amca-uc.webp", "img/u-amca-uyu.webp", "img/u-amca-vay.webp", "img/u-ay.webp", "img/u-bulut.webp", "img/u-doku.webp", "img/u-gunes-a.webp", "img/u-gunes-b.webp", "img/u-gunes-c.webp", "img/u-kedi-a.webp", "img/u-kedi-b.webp", "img/u-ucurtma.webp", "img/u-yildiz.webp", "img/z1-c.webp", "img/z1.webp", "img/z2-c.webp", "img/z2.webp", "img/z3-c.webp", "img/z3.webp", "kamera.js", "manifest.webmanifest", "oyun.js", "ses.js", "ses/a-acaba.mp3", "ses/a-adim.mp3", "ses/a-arkamda.mp3", "ses/a-aslinda.mp3", "ses/a-dava.mp3", "ses/a-garip.mp3", "ses/a-hava.mp3", "ses/a-kapali.mp3", "ses/a-neredeydi.mp3", "ses/a-nevar.mp3", "ses/a-sehir.mp3", "ses/a-takim.mp3", "ses/a-yagmur.mp3", "ses/a-yuzyedi.mp3", "ses/batamiyorum.mp3", "ses/beklerim.mp3", "ses/buradayim.mp3", "ses/c-acikmis.mp3", "ses/c-adim.mp3", "ses/c-biri.mp3", "ses/c-gidik.mp3", "ses/c-gulme.mp3", "ses/c-gulumse.mp3", "ses/c-gunes.mp3", "ses/c-hep.mp3", "ses/c-kuslar.mp3", "ses/c-piyano.mp3", "ses/c-resim.mp3", "ses/c-ucurtma.mp3", "ses/c-yanak.mp3", "ses/cancan.mp3", "ses/dahahizli.mp3", "ses/dusmedim.mp3", "ses/gunaydin.mp3", "ses/gunaydin1.mp3", "ses/gunebakan.mp3", "ses/gungun.mp3", "ses/m-mahvolduk.mp3", "ses/m-makarna.mp3", "ses/m-mantar.mp3", "ses/m-manti.mp3", "ses/m-manzara.mp3", "ses/m-mayista.mp3", "ses/m-maymun.mp3", "ses/m-mehtap.mp3", "ses/m-merhaba.mp3", "ses/m-midye.mp3", "ses/m-moda.mp3", "ses/m-mozart.mp3", "ses/m-mucize.mp3", "ses/m-mukemmel.mp3", "ses/m-muz.mp3", "ses/mmm.mp3", "ses/tutun.mp3", "ses/vaycanina.mp3", "ses/yasasin.mp3", "simge/apple-touch-icon.png", "simge/simge-192.png", "simge/simge-512.png", "stil.css", "top.js", "ucur.js", "yazi/mali.woff2", "yazi/patrick.woff2"];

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
  event.respondWith(caches.open(CACHE).then(cache =>
    cache.match(request.mode === "navigate" ? "./" : request, { ignoreSearch: true }).then(hit => hit || fetch(request).then(response => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    }))));
});
