// Halkalar: katmanlar içten dışa iç içe halkalar; her bileşen kendi katmanının halkasında bir dilim.
// Geniş ekranda bütün daire ve yanında tanıtım; telefonda yana kaydırınca dönen, yazıları okunur boyda bir kadran.
RtTasarim.kaydet("halkalar", function (kap, veri, y) {
  "use strict";
  var IC = 92, KESIK = 17 * Math.PI / 180, TAM = 2 * Math.PI, telefon = y.kucukEkran();
  var KALINLIK = { base: 100, os: 124, core: 54, ext: 50, yok: 46 }, ARA = 5;
  var r = IC, halkalar = veri.katmanlar.map(function (k) { var h = { k: k, r0: r, r1: r + KALINLIK[k.id] }; r = h.r1 + ARA; return h; });
  var DIS = r, dilimler = {};

  function nokta(yaricap, aci) { return (yaricap * Math.cos(aci)).toFixed(2) + " " + (yaricap * Math.sin(aci)).toFixed(2); }
  function dilimYolu(r0, r1, a0, a1) {
    var b = a1 - a0 > Math.PI ? 1 : 0;
    return "M" + nokta(r1, a0) + "A" + r1 + " " + r1 + " 0 " + b + " 1 " + nokta(r1, a1) + "L" + nokta(r0, a1) + "A" + r0 + " " + r0 + " 0 " + b + " 0 " + nokta(r0, a0) + "Z";
  }
  // Işın yönünde yazı: dairenin solunda ters dönmesin diye 180 derece çevrilir.
  function isinYeri(d, donme) {
    var a = d.orta + donme, ters = Math.cos(a) < -0.001;
    return "rotate(" + (d.orta * 180 / Math.PI + (ters ? 180 : 0)).toFixed(2) + ") translate(" + (ters ? -d.rOrta : d.rOrta) + " 0)";
  }

  var s = "", yazilar = "", tanim = ""; // yazılar ayrı katmanda: ilişki çizgilerinin üstünde kalır
  halkalar.forEach(function (h) {
    var n = h.k.bilesenler.length, adim = (TAM - KESIK) / n, bas = -Math.PI / 2 + KESIK / 2, kalin = h.r1 - h.r0;
    var isin = kalin > 90, boy = Math.min(15.5, adim * (h.r0 + 8) * 0.66);
    var grupNo = 0, onceki = null;
    s += '<g class="hlk k-' + h.k.id + '">';
    h.k.bilesenler.forEach(function (b, i) {
      if (onceki && onceki !== b.grup) { grupNo += 1; }
      var yeni = onceki !== b.grup; onceki = b.grup;
      var bosluk = 0.9 / h.r0, a0 = bas + i * adim + (yeni && i ? 3.2 / h.r0 : bosluk), a1 = bas + (i + 1) * adim - bosluk;
      var d = dilimler[b.kok] = { b: b, orta: (a0 + a1) / 2, rOrta: (h.r0 + h.r1) / 2, isin: isin };
      s += '<a href="' + y.kacir(b.href) + '" data-b="' + y.kacir(b.kok) + '" class="dlm' + (grupNo % 2 ? " tek" : "") + '" aria-label="' + y.kacir(b.ad + ", " + y.katmanAdi(b)) + '"><path d="' + dilimYolu(h.r0, h.r1, a0, a1) + '"/>';
      if (isin) {
        yazilar += '<text class="isin yz k-' + h.k.id + '" data-y="' + y.kacir(b.kok) + '" text-anchor="middle" dy=".35em" font-size="' + boy.toFixed(1) + '" transform="' + isinYeri(d, 0) + '">' + y.kacir(b.kok) + "</text>";
      } else {
        // Yay boyunca yazı; dairenin alt yarısında yay ters çizilir ki yazı baş aşağı durmasın. Kadran hep üst yarıyı gösterir.
        var alt = !telefon && Math.sin(d.orta) > 0.25, ry = d.rOrta + (alt ? 5.5 : -5.5), kim = "hlk-" + b.kok;
        tanim += '<path id="' + kim + '" d="M' + nokta(ry, alt ? a1 : a0) + "A" + ry + " " + ry + " 0 0 " + (alt ? 0 : 1) + " " + nokta(ry, alt ? a0 : a1) + '"/>';
        yazilar += '<text class="yz k-' + h.k.id + '" data-y="' + y.kacir(b.kok) + '" text-anchor="middle" font-size="' + Math.min(15.5, adim * d.rOrta / b.kok.length * 1.75).toFixed(1) + '"><textPath href="#' + kim + '" startOffset="50%">' + y.kacir(b.kok) + "</textPath></text>";
      }
      s += "</a>";
    });
    s += "</g>";
  });
  var etiketler = halkalar.map(function (h) {
    return '<text class="kad k-' + h.k.id + '" x="0" y="' + (-(h.r0 + h.r1) / 2 + 4.5) + '" text-anchor="middle" font-size="' + (h.r0 < 100 ? 13 : 14.5) + '">' + h.k.ad + "</text>";
  }).join("");
  var toplam = veri.bilesenler.length;
  var gobek = '<g class="gobek"><circle r="' + (IC - 7) + '"/><g id="hlkGobek"></g></g>';

  kap.innerHTML = '<div class="tsr-orta hlk-duzen"><div class="hlk-yazi"><h1>' + y.d("Framework’ün kesiti", "A cut through the framework") + '</h1><p class="tsr-giris">' + y.d("Göbekte RtBase, dışta RtExt. Her halka yalnızca kendisini ve içindekileri kullanır; en dıştaki Documents halkası rehberler ve örneklerdir.", "RtBase at the core, RtExt outside. Each ring uses only itself and those inside it; the outermost ring, Documents, holds the guides and examples.") + ' ' +
    (telefon ? y.d("Halkaları yana kaydırarak döndür, bir dilime dokun.", "Swipe sideways to turn the rings, touch a slice.") : y.d("Bir dilime tıkla: üzerine kurulduğu parçalar yanar.", "Click a slice: the parts it is built on light up.")) + "</p>" + y.api(veri) + "</div>" +
    '<div class="hlk-cizim"><svg viewBox="' + (telefon ? [-195, -DIS - 4, 390, DIS + 4].join(" ") : [-DIS - 2, -DIS - 2, 2 * DIS + 4, 2 * DIS + 4].join(" ")) + '" role="group" aria-label="' + y.d("Katman halkaları", "Layer rings") + '"><defs>' + tanim +
    '</defs><g id="hlkDon">' + s + '<g id="hlkBag"></g>' + yazilar + etiketler + "</g>" + gobek + "</svg></div>" +
    '<div class="hlk-yan"><div id="hlkTanitim" aria-live="polite"></div><dl class="hlk-katman">' + veri.katmanlar.slice().reverse().map(function (k) {
      return '<div class="k-' + k.id + '"><dt><i></i>' + k.ad + " <span>" + k.bilesenler.length + "</span></dt><dd>" + k.ne + "</dd></div>";
    }).join("") + "</dl></div></div>";

  var svg = kap.querySelector("svg"), donen = kap.querySelector("#hlkDon"), bag = kap.querySelector("#hlkBag"), gob = kap.querySelector("#hlkGobek"), yan = kap.querySelector("#hlkTanitim");
  function gobekYaz(b) {
    gob.setAttribute("transform", telefon ? "translate(0 -42)" : "");
    gob.innerHTML = b ? '<g class="k-' + b.katman.id + '"><g class="gs" transform="translate(-21 -33) scale(1.75)" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + b.simge + '</g><text text-anchor="middle" y="32" font-size="13">' + (b.kullanir.length ? y.d(b.kullanir.length + " parça üzerine", "on " + b.kullanir.length + (b.kullanir.length === 1 ? " part" : " parts")) : y.d("Temel parça", "Basic part")) + "</text></g>"
      : '<text class="buyuk" text-anchor="middle" y="4" font-size="46">' + toplam + '</text><text text-anchor="middle" y="28" font-size="15">' + y.d("bileşen", "components") + '</text>';
  }
  function goster(b) {
    kap.querySelectorAll(".dlm, .yz").forEach(function (e) {
      var d = dilimler[e.getAttribute("data-b") || e.getAttribute("data-y")].b;
      e.classList.toggle("sec", d === b); e.classList.toggle("alt", b.kullanir.indexOf(d) >= 0);
    });
    kap.querySelector(".hlk-duzen").classList.add("secili");
    var d = dilimler[b.kok];
    // Çizgi, seçilen dilimin iç kenarından kullandığı dilimin dış kenarına iner. Aynı halkadakiler göbeğe doğru bükülür.
    bag.innerHTML = b.kullanir.map(function (k) {
      var h = dilimler[k.kok], bas = halkasi(b).r0, son = halkasi(k).r1 - 7, ayni = h.rOrta === d.rOrta;
      if (ayni) { bas = halkasi(b).r0; son = bas + 7; }
      var r1 = bas * 0.62, r2 = ayni ? r1 : son * 1.1;
      return '<path class="k-' + k.katman.id + '" d="M' + nokta(bas, d.orta) + "C" + nokta(ayni ? r1 : bas * 0.8, d.orta) + " " + nokta(r2, h.orta) + " " + nokta(son, h.orta) + '"/><circle class="k-' + k.katman.id + '" r="3.6" cx="' + nokta(son, h.orta).split(" ")[0] + '" cy="' + nokta(son, h.orta).split(" ")[1] + '"/>';
    }).join("");
    yan.innerHTML = y.tanitim(b) + (b.kullanir.length ? '<p class="hlk-ust">' + y.d("Üzerine kurulduğu:", "Built on:") + ' ' + b.kullanir.map(function (k) { return '<a href="' + y.kacir(k.href) + '">' + y.kacir(k.kok) + "</a>"; }).join(", ") + "</p>" : "");
    gobekYaz(b);
  }
  function halkasi(b) { return halkalar.filter(function (h) { return h.k.id === b.katman.id; })[0]; }
  function birak() {
    kap.querySelector(".hlk-duzen").classList.remove("secili"); bag.innerHTML = "";
    kap.querySelectorAll(".dlm, .yz").forEach(function (e) { e.classList.remove("sec", "alt"); });
    gobekYaz(null); yan.innerHTML = BOS;
  }
  var BOS = '<p class="hlk-bos">' + (telefon ? y.d("Bir dilime dokununca bileşenin ne işe yaradığı burada görünür.", "Touch a slice and what the component is for appears here.") : y.d("Bir dilime tıklayınca bileşenin ne işe yaradığı burada görünür.", "Click a slice and what the component is for appears here.")) + "</p>";

  birak();
  if (!telefon) { y.tanit(kap, veri, y.sinyal, goster, birak); return; }

  // ---------------------------------------------------------------- telefon: dönen kadran
  var aci = 0, hiz = 0, kare = 0, surukle = null, kaydi = false;
  var isinlar = Array.prototype.map.call(kap.querySelectorAll("text.isin"), function (t) { return { t: t, d: dilimler[t.getAttribute("data-y")], ters: null }; });
  function don(a) {
    aci = a; donen.setAttribute("transform", "rotate(" + (aci * 180 / Math.PI).toFixed(2) + ")");
    isinlar.forEach(function (i) { var ters = Math.cos(i.d.orta + aci) < -0.001; if (ters !== i.ters) { i.ters = ters; i.t.setAttribute("transform", isinYeri(i.d, aci)); } });
  }
  function uste(b) { // seçilen dilimi kısa yoldan tepeye getir
    var fark = ((-Math.PI / 2 - dilimler[b.kok].orta - aci) % TAM + TAM * 1.5) % TAM - Math.PI, bas = aci, t0 = performance.now();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { don(bas + fark); return; }
    cancelAnimationFrame(kare);
    (function adim(t) { var p = Math.min(1, Math.max(0, (t - t0) / 420)); don(bas + fark * (1 - Math.pow(1 - p, 3))); if (p < 1) { kare = requestAnimationFrame(adim); } })(t0);
  }
  // Parmağın kadran merkezine göre açısı, ekran pikseliyle.
  function parmak(e) { var k = svg.getBoundingClientRect(); return Math.atan2(e.clientY - k.bottom, e.clientX - (k.left + k.width / 2)); }
  svg.addEventListener("pointerdown", function (e) { cancelAnimationFrame(kare); surukle = { son: parmak(e), x: e.clientX, id: e.pointerId, t: e.timeStamp }; hiz = 0; kaydi = false; });
  svg.addEventListener("pointermove", function (e) {
    if (!surukle || e.pointerId !== surukle.id) { return; }
    if (!kaydi && Math.abs(e.clientX - surukle.x) < 7) { return; }
    if (!kaydi) { kaydi = true; surukle.son = parmak(e); try { svg.setPointerCapture(e.pointerId); } catch (h) { /* yakalanamadı: sürükleme yine çalışır */ } }
    var p = parmak(e), fark = p - surukle.son; if (fark > Math.PI) { fark -= TAM; } else if (fark < -Math.PI) { fark += TAM; }
    hiz = fark / Math.max(1, e.timeStamp - surukle.t) * 16; surukle.son = p; surukle.t = e.timeStamp; don(aci + fark);
  });
  function parmakKalkti() {
    if (!surukle) { return; } surukle = null;
    if (!kaydi || matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
    hiz = Math.max(-0.12, Math.min(0.12, hiz));
    (function kay() { hiz *= 0.95; don(aci + hiz); if (Math.abs(hiz) > 0.0006) { kare = requestAnimationFrame(kay); } })();
  }
  svg.addEventListener("dragstart", function (e) { e.preventDefault(); });
  svg.addEventListener("pointerup", parmakKalkti); svg.addEventListener("pointercancel", parmakKalkti);
  // Dokunma her zaman seçer; sayfa tanıtımdaki düğmeden açılır. Sürükleme bittiğinde gelen tıklama sayılmaz.
  svg.addEventListener("click", function (e) {
    var a = e.target.closest("[data-b]"); if (!a) { return; }
    e.preventDefault(); if (kaydi) { kaydi = false; return; }
    var b = veri.bul(a.getAttribute("data-b")); goster(b); uste(b);
  });
  svg.addEventListener("focusin", function (e) { var a = e.target.closest("[data-b]"); if (a && a.matches(":focus-visible")) { var b = veri.bul(a.getAttribute("data-b")); goster(b); uste(b); } });
  don(0.32);
});
