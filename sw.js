// Site eskiden ew-lab-pwa klasörünü kökten yayınlıyordu ve EW Lab'in service worker'ı
// kök adrese kayıtlıydı. EW Lab artık ew-lab-pwa/ altında kendi service worker'ını kullanıyor.
// Bu dosya, eski ziyaretçilerde kökte kalan kaydı kaldırır ve açık sayfaları yeniler.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => {
  event.waitUntil(
    self.registration.unregister()
      .then(() => self.clients.matchAll({ type: "window" }))
      .then(clients => clients.forEach(client => client.navigate(client.url)))
  );
});
