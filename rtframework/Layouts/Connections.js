// Bağlantılar: ortada seçili bileşen, solda onu kullananlar, sağda üzerine kurulduğu parçalar. Komşuya basınca o ortaya geçer.
RtTasarim.kaydet("baglantilar", function (kap, veri, y) {
  "use strict";
  var ANAHTAR = "rt-tasarim-bag", gecmis = [], secili = null, dar = y.kucukEkran();
  var ilk = null; try { ilk = veri.bul(localStorage.getItem(ANAHTAR)); } catch (e) { /* gizli sekme */ }
  // İlk açılışta en çok parçayla ilişkisi olan servis: resmin tamamını gösterir.
  if (!ilk) { ilk = veri.bul("ActiveObject") || veri.bilesenler.slice().sort(function (a, b) { return b.kullanir.length + b.kullanan.length - a.kullanir.length - a.kullanan.length; })[0]; }

  kap.innerHTML = '<div class="tsr-orta bag-duzen"><header><div><h1>' + y.d("Kim kimin üstünde duruyor?", "Who stands on whom?") + '</h1><p class="tsr-giris">' + y.d("Bir bileşeni ortaya al: bir yanında onu kullananlar, öbür yanında üzerine kurulduğu parçalar. Komşusuna basınca o ortaya geçer.", "Put a component in the middle: on one side those that use it, on the other the parts it is built on. Press a neighbour and it moves to the middle.") + '</p></div>' +
    '<div class="bag-ara"><label for="bagSec">' + y.d("Ortadaki bileşen", "Component in the middle") + '</label><div><select id="bagSec">' + veri.katmanlar.map(function (k) {
      return '<optgroup label="' + k.ad + '">' + k.bilesenler.map(function (b) { return '<option value="' + y.kacir(b.kok) + '">' + y.kacir(b.kok) + "</option>"; }).join("") + "</optgroup>";
    }).join("") + '</select><button type="button" id="bagGeri" disabled>' + y.d("← Geri", "← Back") + '</button></div></div></header>' +
    '<div class="bag-alan"><svg class="bag-teller" aria-hidden="true"></svg><section class="bag-sol"></section><section class="bag-orta" aria-live="polite"></section><section class="bag-sag"></section></div>' +
    '<p class="bag-not">' + y.d("İlişkiler kaynak koddaki include satırlarından gelir. Hata sistemi ile <code>RT_ASSERT</code> neredeyse her bileşenin altında olduğu için burada gösterilmez.", "The relations come from the include lines in the source code. The error system and <code>RT_ASSERT</code> stand under almost every component, so they are not shown here.") + ' ' + y.api(veri) + "</p></div>";
  var alan = kap.querySelector(".bag-alan"), tel = kap.querySelector("svg.bag-teller"), sol = kap.querySelector(".bag-sol"), orta = kap.querySelector(".bag-orta"), sag = kap.querySelector(".bag-sag");
  var secim = kap.querySelector("#bagSec"), geri = kap.querySelector("#bagGeri");

  var sira = {}; veri.katmanlar.forEach(function (k, i) { sira[k.id] = i; });
  function liste(baslik, liste, bos) {
    var s = liste.slice().sort(function (a, b) { return sira[b.katman.id] - sira[a.katman.id] || a.no - b.no; });
    return "<h2>" + baslik + " <span>" + s.length + "</span></h2>" + (s.length ? "<ul>" + s.map(function (b) {
      return '<li><button type="button" class="k-' + b.katman.id + '" data-git="' + y.kacir(b.kok) + '"><i>' + y.simge(b, 18) + "</i><b>" + y.kacir(b.kok) + "</b><small>" + y.kacir(b.katman.ad) + "</small></button></li>";
    }).join("") + "</ul>" : '<p class="bag-yok">' + bos + "</p>");
  }
  function cizTeller() {
    if (dar) { return; }
    var z = alan.getBoundingClientRect(), o = orta.firstChild.getBoundingClientRect(), s = "";
    tel.setAttribute("viewBox", "0 0 " + z.width + " " + z.height); tel.setAttribute("width", z.width); tel.setAttribute("height", z.height);
    [[sol, 0], [sag, 1]].forEach(function (c) {
      var d = Array.prototype.slice.call(c[0].querySelectorAll("button"));
      d.forEach(function (e, i) {
        var r = e.getBoundingClientRect(), y0 = r.top + r.height / 2 - z.top, y1 = o.top - z.top + o.height * (i + 1) / (d.length + 1);
        var x0 = (c[1] ? r.left : r.right) - z.left, x1 = (c[1] ? o.right : o.left) - z.left, xm = (x0 + x1) / 2;
        s += '<path class="' + e.className + '" data-tel="' + e.dataset.git + '" d="M' + x0 + " " + y0 + "C" + xm + " " + y0 + " " + xm + " " + y1 + " " + x1 + " " + y1 + '"/>';
      });
    });
    tel.innerHTML = s;
  }
  function git(b, geriden) {
    if (!b || b === secili) { return; }
    if (secili && !geriden) { gecmis.push(secili); }
    secili = b; secim.value = b.kok; geri.disabled = !gecmis.length;
    try { localStorage.setItem(ANAHTAR, b.kok); } catch (e) { /* gizli sekme */ }
    sol.innerHTML = liste(y.d("Onu kullananlar", "Used by"), b.kullanan, b.katman.id === "ext" ? y.d("En dış katmanda: onu uygulaman kullanır.", "In the outermost layer: your application uses it.") : y.d("Başka bir bileşen doğrudan kullanmıyor; uygulaman kullanır.", "No other component uses it directly; your application does."));
    sag.innerHTML = liste(y.d("Üzerine kurulduğu", "Built on"), b.kullanir, y.d("Başka bir bileşene dayanmıyor.", "Does not rest on another component."));
    orta.innerHTML = '<div class="bag-kart k-' + b.katman.id + '">' + y.tanitim(b) + (b.baslik ? '<code class="bag-inc">#include &lt;' + y.kacir(b.baslik) + "&gt;</code>" : "") + "</div>";
    cizTeller();
  }
  alan.addEventListener("click", function (e) {
    var d = e.target.closest("[data-git]"); if (!d) { return; }
    git(veri.bul(d.dataset.git)); orta.querySelector("a").focus({ preventScroll: true });
    if (dar) { orta.scrollIntoView({ block: "center" }); }
  });
  function vurgu(e, ac) { var d = e.target.closest("[data-git]"); if (d) { tel.querySelectorAll('[data-tel="' + d.dataset.git + '"]').forEach(function (t) { t.classList.toggle("on", ac); }); } }
  alan.addEventListener("pointerover", function (e) { vurgu(e, true); }); alan.addEventListener("pointerout", function (e) { vurgu(e, false); });
  secim.onchange = function () { git(veri.bul(secim.value)); };
  geri.onclick = function () { if (gecmis.length) { git(gecmis.pop(), true); } };
  addEventListener("resize", cizTeller, { signal: y.sinyal });
  if (window.ResizeObserver) { var izle = new ResizeObserver(cizTeller); izle.observe(alan); y.sinyal.addEventListener("abort", function () { izle.disconnect(); }); }
  git(ilk);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(cizTeller); } // yazı tipi gelince satırlar kayabilir
});
