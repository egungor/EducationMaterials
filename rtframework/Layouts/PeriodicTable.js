// Periyodik tablo: her sütun bir konu, her kutu bir bileşen, renk katman. Sütunlar tabana oturur, dış katman üstte kalır.
RtTasarim.kaydet("tablo", function (kap, veri, y) {
  "use strict";
  // İki harflik kısaltma: büyük harfler (SpscQueue -> Sq), doluysa addaki sıradaki harf.
  var dolu = {};
  function kisalt(b) {
    var ad = b.kok, buyuk = ad.replace(/[^A-Z]/g, ""), aday = [];
    if (buyuk.length > 1) { aday.push(ad[0] + buyuk[1].toLowerCase()); }
    for (var i = 1; i < ad.length; i += 1) { aday.push(ad[0] + ad[i].toLowerCase()); }
    var s = aday.filter(function (a) { return !dolu[a]; })[0] || ad.slice(0, 3);
    dolu[s] = true; return s;
  }
  var kisa = {}; veri.bilesenler.forEach(function (b) { kisa[b.kok] = kisalt(b); });
  var sira = {}; veri.katmanlar.forEach(function (k, i) { sira[k.id] = i; });
  function kutu(b) {
    return '<a class="tbl-k k-' + b.katman.id + '" href="' + y.kacir(b.href) + '" data-b="' + y.kacir(b.kok) + '" aria-label="' + y.kacir(b.ad + ", " + y.katmanAdi(b)) + '"><small>' + b.no + "</small><b>" + kisa[b.kok] + "</b><span>" + y.bol(b.kok) + "</span></a>";
  }
  kap.innerHTML = '<div class="tsr-orta tbl-duzen"><header><div><h1>' + y.d("Bileşenlerin periyodik tablosu", "The periodic table of the components") + '</h1><p class="tsr-giris">' + y.d("Sütun konuyu, renk katmanı gösterir. Bir katmana basınca yalnızca onun kutuları yanar.", "The column shows the topic, the colour the layer. Press a layer and only its boxes light up.") + '</p></div>' + y.api(veri) + "</header>" +
    '<div class="tbl-suz" role="group" aria-label="' + y.d("Katmanı öne çıkar", "Highlight a layer") + '">' + veri.katmanlar.map(function (k) { return '<button type="button" class="k-' + k.id + '" data-kat="' + k.id + '" aria-pressed="false"><i></i>' + k.ad + " <span>" + k.bilesenler.length + "</span></button>"; }).join("") + "</div>" +
    '<div class="tbl-izgara" style="--n:' + veri.gruplar.length + '">' + veri.gruplar.map(function (g) {
      return '<section><h2>' + y.kacir(g.ad) + '</h2><div>' + g.bilesenler.slice().sort(function (a, b) { return sira[b.katman.id] - sira[a.katman.id] || a.no - b.no; }).map(kutu).join("") + "</div></section>";
    }).join("") + "</div></div>";
  var katman = null;
  function yak(b) {
    var acik = b ? b.kullanir : null;
    kap.querySelectorAll(".tbl-k").forEach(function (e) {
      var d = veri.bul(e.getAttribute("data-b"));
      e.classList.toggle("sec", d === b); e.classList.toggle("bag", !!acik && acik.indexOf(d) >= 0);
      e.classList.toggle("sonuk", !b && !!katman && d.katman.id !== katman);
    });
  }
  y.altKart(kap, veri, y.sinyal, yak);
  kap.querySelector(".tbl-suz").addEventListener("click", function (e) {
    var d = e.target.closest("button"); if (!d) { return; }
    katman = katman === d.dataset.kat ? null : d.dataset.kat;
    kap.querySelectorAll(".tbl-suz button").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.kat === katman)); });
    yak(null);
  });
});
