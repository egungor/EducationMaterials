// Layouts.js: RtFramework ana sayfasının seçilebilir tasarımları.
//
// index.html bu dosyayı <head> içinde, ertelemeden yükler. Dosya, açık / koyu düğmesinin yanına tasarım menüsünü
// koyar ve seçilen tasarımı sayfaya çizer. Sayfanın kendisi (kartlar) değişmez; "Şimdiki sayfa" seçiliyken görünür.
//
// Bileşenler her açılışta sayfadaki kartlardan okunur (a.card.doc: katman, başlık, cümle, simge). index.html'e yeni
// bir kart eklemek yeter: bütün tasarımlarda kendiliğinden görünür. Tek ek bilgi Relations.js içindedir (kim kimi kullanır).
//
// Yeni tasarım: aşağıdaki TASARIMLAR listesine bir satır ekle, Layouts/<dosya>.js içinde RtTasarim.kaydet(id, ciz) çağır,
// biçimini Layouts/<dosya>.css içine yaz. Görünen her metni iki dilde ver: d("Türkçe", "English"), tasarımın içinde y.d(...). Bir tasarımı kaldırmak için satırını ve iki dosyasını sil.
(function () {
  "use strict";
  var SURUM = "4", ANAHTAR = "rt-ana-tasarim", MEVCUT = "mevcut";
  var KLASOR = document.currentScript.src.replace(/[^\/]*$/, "");
  var kok = document.documentElement, INGILIZCE = kok.lang === "en";
  // Metnin sayfanın dilindeki hali: index.html Türkçe, en/index.html İngilizce.
  function d(turkce, ingilizce) { return INGILIZCE ? ingilizce : turkce; }

  var TASARIMLAR = [
    { id: MEVCUT, ad: d("Şimdiki sayfa", "Current page"), alt: d("Konulara göre kartlar", "Cards by topic"),
      resim: '<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>' },
    { id: "halkalar", dosya: "Rings", ad: d("Halkalar", "Rings"), alt: d("İçten dışa dört katman ve dokümanlar", "Four layers from the inside out, and the documents"),
      resim: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="9.4"/>' },
    { id: "baglantilar", dosya: "Connections", ad: d("Bağlantılar", "Connections"), alt: d("Kim kimi kullanıyor", "Who uses whom"),
      resim: '<circle cx="4.5" cy="6" r="2"/><circle cx="4.5" cy="18" r="2"/><circle cx="12" cy="12" r="2.6"/><circle cx="19.5" cy="6" r="2"/><circle cx="19.5" cy="18" r="2"/><path d="M6.3 7l3.6 3.4M6.3 17l3.6-3.4M17.7 7l-3.6 3.4M17.7 17l-3.6-3.4"/>' },
    { id: "rota", dosya: "Route", ad: d("Rota", "Route"), alt: d("Neyi hangi sırayla okumalı", "What to read in which order"),
      resim: '<path d="M5 20h9a3.5 3.5 0 0 0 0-7H10a3.5 3.5 0 0 1 0-7h8"/><circle cx="5" cy="20" r="1.6"/><circle cx="19.5" cy="6" r="1.6"/>' },
    { id: "komut", dosya: "CommandLine", ad: d("Komut satırı", "Command line"), alt: d("Yaz, bul, aç", "Type, find, open"),
      resim: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12.5 15H17"/>' },
    { id: "tablo", dosya: "PeriodicTable", ad: d("Periyodik tablo", "Periodic table"), alt: d("Bütün bileşenler tek bakışta", "All components at a glance"),
      resim: '<path d="M3 5h4v14H3zM7 9h5v10H7zM12 12h5v7h-5zM17 7h4v12h-4zM3 12h4M7 14h5M17 13h4"/>' }
  ];

  var KATMANLAR = [
    { id: "base", etiket: "RTBASE", ad: "RtBase", uzay: "rt", ne: d("Hata sistemi, kapsayıcılar, havuzlar, metin ve süre tipleri. Hiçbir işletim sistemi başlığı yok.", "The error system, containers, pools, text and time types. No operating system headers.") },
    { id: "os", etiket: "RTOS", ad: "RtOs", uzay: "rt::os", ne: d("Thread, kilit, saat, dosya, ağ ve process’ler arası iletişim; her platformda aynı arayüz.", "Threads, locks, clocks, files, network and communication between processes; the same interface on every platform.") },
    { id: "core", etiket: "RTCORE", ad: "RtCore", uzay: "rt::core", ne: d("Platformdan bağımsız servisler: Active Object, Logger, RecordSession.", "Services independent of the platform: Active Object, Logger, RecordSession.") },
    { id: "ext", etiket: "RTEXT", ad: "RtExt", uzay: "rt::ext", ne: d("İsteğe bağlı paketler: RecordManager ve log adapter’ları.", "Optional packages: RecordManager and the log adapters.") }
  ];
  // Rehberler ve örnek uygulamalar bir kod katmanı değildir; hepsi "Documents" adıyla en dışta toplanır. Etiketinde RTEXT
  // gibi bir katman adı geçen rehber de buradadır: katman kartın grubundan gelir, etiketten değil.
  var BELGELER = { id: "yok", etiket: "", ad: "Documents", uzay: "", ne: d("Rehberler ve örnek uygulamalar: birkaç bileşeni bir arada anlatan sayfalar.", "Guides and example applications: pages that show several components together.") };

  function sakli() { try { return localStorage.getItem(ANAHTAR); } catch (e) { return null; } }
  function sakla(id) { try { localStorage.setItem(ANAHTAR, id); } catch (e) { /* gizli sekme: seçim bu açılışta kalır */ } }
  function tasarim(id) { for (var i = 0; i < TASARIMLAR.length; i += 1) { if (TASARIMLAR[i].id === id) { return TASARIMLAR[i]; } } return null; }
  // Adresin sonundaki #tasarim-halkalar gibi bir ek, o tasarımı açar: tek bir tasarımın bağlantısını vermek için.
  function adresten() { var m = /^#tasarim-([a-z]+)$/.exec(location.hash); return m && tasarim(m[1]) ? m[1] : null; }

  // Sayfa çizilmeden: seçili tasarım varsa kartlar bir an görünüp kaybolmasın (Layouts.css).
  var secili = adresten() || sakli();
  if (!tasarim(secili)) { secili = MEVCUT; }
  kok.setAttribute("data-tasarim", secili);

  // ------------------------------------------------------------------ yardımcılar
  function kacir(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function katla(s) { return String(s).toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/[’‘]/g, "'"); }
  function simge(b, boy) {
    return '<svg class="tsr-simge" viewBox="0 0 24 24" width="' + (boy || 24) + '" height="' + (boy || 24) + '" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (b.simge || '<circle cx="12" cy="12" r="7"/>') + "</svg>";
  }
  // Uzun adlar yalnızca büyük harften önce bölünür: Network|Log|Adapters.
  function bol(ad) { return kacir(ad).replace(/([a-z0-9])([A-Z])/g, "$1<wbr>$2"); }
  function kucukEkran() { return window.matchMedia && matchMedia("(max-width: 899px)").matches; }
  function dokunmatik() { return !!(window.matchMedia && matchMedia("(hover: none)").matches); }

  // ------------------------------------------------------------------ bileşenleri sayfadan oku
  function oku() {
    var iliski = window.RtIliski || {}, bilesenler = [], gruplar = [], kokten = {}, grup = null, api = null;
    Array.prototype.forEach.call(document.querySelectorAll("main a.card.doc[href], main .grup"), function (d) {
      if (d.closest(".grp-goster")) { return; } // gruplama görünümlerindeki kopyalar (Groupings.js)
      if (d.classList.contains("grup")) { grup = { id: d.id, ad: d.textContent.trim(), bilesenler: [] }; gruplar.push(grup); return; }
      var etiket = (d.querySelector(".layer") || { textContent: "" }).textContent.trim();
      var baslik = d.querySelector("h3"), cumle = d.querySelector("p"), ico = d.querySelector(".ico svg"), kod = cumle && cumle.querySelector("code");
      var b = {
        kok: d.getAttribute("href").split("/").pop().split("#")[0].replace(/\.html$/, ""),
        href: d.getAttribute("href"), ad: baslik ? baslik.textContent.trim() : "", ozet: cumle ? cumle.textContent.trim() : "",
        ozetHtml: cumle ? cumle.innerHTML : "", tip: kod ? kod.textContent.trim() : "", etiket: etiket, simge: ico ? ico.innerHTML : "",
        kullanir: [], kullanan: [], no: 0
      };
      if (d.closest("#api")) { api = b; return; }
      if (!grup) { grup = { id: "diger", ad: d("Diğer", "Other"), bilesenler: [] }; gruplar.push(grup); }
      b.katmanlar = grup.id === "rehber" || grup.id === "ornek" ? [] : KATMANLAR.filter(function (k) { return new RegExp("(^|[^A-Z])" + k.etiket + "([^A-Z]|$)").test(etiket); });
      b.katman = b.katmanlar[0] || BELGELER;
      b.grup = grup; b.no = bilesenler.length + 1;
      b.baslik = iliski[b.kok] && iliski[b.kok].baslik || "";
      grup.bilesenler.push(b); bilesenler.push(b); kokten[b.kok] = b;
    });
    bilesenler.forEach(function (b) {
      ((iliski[b.kok] || {}).kullanir || []).forEach(function (k) { if (kokten[k]) { b.kullanir.push(kokten[k]); kokten[k].kullanan.push(b); } });
    });
    var katmanlar = KATMANLAR.concat(BELGELER).map(function (k) {
      return { id: k.id, ad: k.ad, uzay: k.uzay, ne: k.ne, bilesenler: bilesenler.filter(function (b) { return b.katman.id === k.id; }) };
    }).filter(function (k) { return k.bilesenler.length; });
    return { api: api, bilesenler: bilesenler, gruplar: gruplar.filter(function (g) { return g.bilesenler.length; }), katmanlar: katmanlar, bul: function (k) { return kokten[k] || null; } };
  }

  // ------------------------------------------------------------------ bütün tasarımların ortak parçaları
  function katmanAdi(b) { return b.katmanlar.length ? b.katmanlar.map(function (k) { return k.ad; }).join(" + ") : BELGELER.ad; }
  // Bir bileşenin tanıtımı: simge, ad, katman, cümle, sayfasının bağlantısı.
  function tanitim(b) {
    return '<div class="tsr-tanitim k-' + b.katman.id + '"><div class="tsr-bas"><span class="tsr-kutu">' + simge(b, 26) + "</span><div><strong>" + kacir(b.ad) +
      "</strong><small>" + kacir(katmanAdi(b)) + " · " + kacir(b.grup.ad) + "</small></div></div><p>" + b.ozetHtml + '</p><a class="tsr-ac" href="' + kacir(b.href) + '">' + d("Sayfayı aç", "Open the page") + ' <span aria-hidden="true">→</span></a></div>';
  }
  function apiBaglantisi(veri, yazi) {
    return veri.api ? '<a class="tsr-api" href="' + kacir(veri.api.href) + '">' + (yazi || d("API başvurusu", "API reference")) + ' <span aria-hidden="true">→</span></a>' : "";
  }
  // data-b="Mutex" taşıyan bağlantılar: tıklama (dokunma, Enter) bileşeni seçer ve tanıtımını gösterir; seçim, fare başka
  // yere gidince değişmez. Sayfa tanıtımdaki düğmeden ya da seçili olana ikinci tıklamayla açılır. Ctrl, Cmd ve orta tuş
  // her zamanki gibi yeni sekmede açar. Boş yere tıklama ve Esc seçimi bırakır.
  function tanit(kap, veri, sinyal, goster, birak) {
    var secilen = null;
    function bos() { if (secilen) { secilen = null; birak(); } }
    kap.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) { return; }
      var a = e.target.closest("[data-b]"), b = a && kap.contains(a) ? veri.bul(a.getAttribute("data-b")) : null;
      if (b && b !== secilen) { e.preventDefault(); secilen = b; goster(b); }
      else if (!b && !e.target.closest("a, button, .hlk-yan, .tsr-altkart")) { bos(); }
    }, { signal: sinyal });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { bos(); } }, { signal: sinyal });
    return { birak: bos };
  }
  // Ekranın altında duran tanıtım kartı (Periyodik tablo).
  function altKart(kap, veri, sinyal, isaretle) {
    var kart = document.createElement("div");
    kart.className = "tsr-altkart"; kart.hidden = true;
    kart.innerHTML = '<div class="tsr-ic" aria-live="polite"></div><button type="button" class="tsr-kapat" aria-label="' + d("Kapat", "Close") + '">×</button>';
    kap.appendChild(kart);
    var izle = tanit(kap, veri, sinyal, function (b) { kart.firstChild.innerHTML = tanitim(b); kart.hidden = false; isaretle(b); },
      function () { kart.hidden = true; isaretle(null); });
    kart.lastChild.onclick = izle.birak;
  }

  // ------------------------------------------------------------------ tasarımı yükle ve çiz
  var cizenler = {}, veri = null, sahne = null, durdur = null;
  function betik(ad, sonra, hata) {
    var s = document.createElement("script");
    s.src = KLASOR + ad + ".js?v=" + SURUM; s.onload = sonra; s.onerror = hata;
    document.head.appendChild(s);
  }
  // Çizim biçimi beklemeli: yerleşimi ölçen tasarımlar (teller, yol) yoksa yanlış yere çizer.
  function bicim(ad, sonra) {
    var l = document.querySelector('link[data-tasarim-css="' + ad + '"]');
    if (l && l.hazir) { sonra(); return; }
    if (l) { l.addEventListener("load", sonra); return; }
    l = document.createElement("link");
    l.addEventListener("load", function () { l.hazir = true; sonra(); }); l.addEventListener("error", vazgec);
    l.rel = "stylesheet"; l.href = KLASOR + ad + ".css?v=" + SURUM; l.setAttribute("data-tasarim-css", ad);
    document.head.appendChild(l);
  }
  // Seçilen tasarım yüklenemezse sayfa boş kalmaz: şimdiki sayfa gösterilir.
  function vazgec() { secili = MEVCUT; uygula(); }
  function ciz(id) {
    if (id !== secili || !sahne) { return; }
    if (!veri) { veri = oku(); }
    if (durdur) { durdur.abort(); }
    durdur = new AbortController();
    sahne.className = "tsr-sahne tsr-" + id; sahne.innerHTML = "";
    try { cizenler[id](sahne, veri, { kacir: kacir, katla: katla, simge: simge, bol: bol, d: d, kucukEkran: kucukEkran, dokunmatik: dokunmatik, tanitim: tanitim, tanit: tanit,
      altKart: altKart, api: apiBaglantisi, katmanAdi: katmanAdi, sinyal: durdur.signal }); }
    catch (e) { if (window.console) { console.error(e); } vazgec(); }
  }
  function uygula() {
    var t = tasarim(secili);
    kok.setAttribute("data-tasarim", secili);
    ustCubuk();
    if (secili === MEVCUT) {
      if (durdur) { durdur.abort(); durdur = null; }
      if (sahne) { sahne.innerHTML = ""; }
      return;
    }
    function hazir() { if (cizenler[t.id]) { ciz(t.id); } else { betik(t.dosya, function () { if (cizenler[t.id]) { ciz(t.id); } else { vazgec(); } }, vazgec); } }
    bicim(t.dosya, function () {
      if (window.RtIliski) { hazir(); } else { betik("Relations", hazir, function () { window.RtIliski = {}; hazir(); }); }
    });
  }
  window.RtTasarim = { kaydet: function (id, f) { cizenler[id] = f; }, sec: sec };

  function sec(id) {
    if (!tasarim(id)) { return; }
    secili = id; sakla(id); uygula(); scrollTo(0, 0);
  }

  // ------------------------------------------------------------------ üst çubuk ve menü
  var dugme = null, menu = null;
  // Kartlar gizliyken #api ve #bilesen boşa gitmesin: API kendi sayfasını, Bileşen çizimi açar.
  function ustCubuk() {
    var acik = secili !== MEVCUT;
    document.querySelectorAll('nav a[data-asil], nav a[href="#api"], nav a[href="#bilesen"]').forEach(function (a) {
      if (!a.dataset.asil) { a.dataset.asil = a.getAttribute("href"); }
      var kart = document.querySelector("#api a.card.doc[href]");
      a.setAttribute("href", !acik ? a.dataset.asil : a.dataset.asil === "#api" && kart ? kart.getAttribute("href") : "#tasarim");
      if (acik) { a.classList.remove("act"); }
    });
    if (dugme) { dugme.querySelector("b").textContent = acik ? tasarim(secili).ad : d("Tasarım", "Layout"); }
    if (menu) { menu.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-checked", String(b.dataset.id === secili)); }); }
  }
  function cizgi(resim) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + resim + "</svg>"; }
  function menuKur() {
    var cubuk = document.querySelector("nav .in"), tema = cubuk && (cubuk.querySelector(".barbtns") || cubuk.querySelector(".themebtn"));
    if (!cubuk) { return; }
    var kutu = document.createElement("div");
    kutu.className = "tsr-ust";
    dugme = document.createElement("button");
    dugme.type = "button"; dugme.className = "tsr-dugme";
    dugme.setAttribute("aria-haspopup", "menu"); dugme.setAttribute("aria-expanded", "false"); dugme.title = d("Sayfanın tasarımını seç", "Choose the layout of the page");
    dugme.innerHTML = cizgi('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M10 10v10"/>') + '<b>' + d("Tasarım", "Layout") + '</b><i aria-hidden="true">▾</i>';
    kutu.appendChild(dugme);
    if (tema) { cubuk.insertBefore(kutu, tema); kutu.appendChild(tema); } else { cubuk.appendChild(kutu); }

    // Menü gövdeye eklenir: üst çubuk yana kaydığı için içine konan bir menü kesilirdi.
    menu = document.createElement("div");
    menu.className = "tsr-menu"; menu.hidden = true;
    menu.setAttribute("role", "menu"); menu.setAttribute("aria-label", d("Tasarım", "Layout"));
    menu.innerHTML = TASARIMLAR.map(function (t) {
      return '<button type="button" role="menuitemradio" tabindex="-1" data-id="' + t.id + '">' + cizgi(t.resim) + "<span><b>" + t.ad + "</b><small>" + t.alt + "</small></span></button>";
    }).join("");
    document.body.appendChild(menu);
    var ogeler = Array.prototype.slice.call(menu.querySelectorAll("button"));

    function ac() {
      var r = dugme.getBoundingClientRect(), genis = document.documentElement.clientWidth;
      menu.style.top = Math.round(r.bottom + 8) + "px";
      menu.style.right = Math.max(8, Math.round(genis - Math.max(r.right, Math.min(genis - 8, 312)))) + "px";
      menu.style.maxHeight = "calc(100vh - " + Math.round(r.bottom + 20) + "px)";
      menu.hidden = false; dugme.setAttribute("aria-expanded", "true");
      (ogeler.filter(function (o) { return o.dataset.id === secili; })[0] || ogeler[0]).focus({ preventScroll: true });
    }
    function kapat(odakla) { if (menu.hidden) { return; } menu.hidden = true; dugme.setAttribute("aria-expanded", "false"); if (odakla) { dugme.focus({ preventScroll: true }); } }
    dugme.onclick = function () { if (menu.hidden) { ac(); } else { kapat(true); } };
    dugme.onkeydown = function (e) { if (e.key === "ArrowDown" && menu.hidden) { e.preventDefault(); ac(); } };
    menu.onclick = function (e) { var o = e.target.closest("button"); if (o) { kapat(true); sec(o.dataset.id); } };
    menu.onkeydown = function (e) {
      var i = ogeler.indexOf(document.activeElement), n = ogeler.length;
      var git = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
      if (git !== undefined) { e.preventDefault(); ogeler[git].focus(); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); kapat(true); }
      else if (e.key === "Tab") { kapat(false); }
    };
    document.addEventListener("pointerdown", function (e) { if (!menu.contains(e.target) && !dugme.contains(e.target)) { kapat(false); } });
    addEventListener("resize", function () { kapat(false); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var asil = document.querySelector("main");
    if (!asil) { return; }
    sahne = document.createElement("div");
    sahne.id = "tasarim"; sahne.className = "tsr-sahne"; sahne.setAttribute("role", "main");
    asil.parentNode.insertBefore(sahne, asil.nextSibling);
    menuKur(); uygula();
    // Ekran telefon ile masaüstü boyutu arasında geçince (yan çevirme, pencere) çizim yeniden kurulur.
    if (window.matchMedia) { matchMedia("(max-width: 899px)").addEventListener("change", function () { if (secili !== MEVCUT && cizenler[secili]) { ciz(secili); } }); }
    addEventListener("hashchange", function () { var id = adresten(); if (id && id !== secili) { sec(id); } });
  });
})();
