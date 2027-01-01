// Rota: varılacak bileşeni seç; ona kadar okunması gerekenler sırayla durak olur. Sıra "kim kimi kullanıyor" bilgisinden
// hesaplanır: bir durağın üzerine kurulduğu her şey ondan önce gelir. Okunan duraklar bu cihazda işaretli kalır.
RtTasarim.kaydet("rota", function (kap, veri, y) {
  "use strict";
  var OKUNAN = "rt-okunan", HEDEF = "rt-tasarim-rota", HEPSI = "*";
  var okunan = {}, hedef = null;
  try { (JSON.parse(localStorage.getItem(OKUNAN)) || []).forEach(function (k) { okunan[k] = true; }); hedef = localStorage.getItem(HEDEF); } catch (e) { /* gizli sekme ya da bozuk kayıt: boş başla */ }
  if (hedef !== HEPSI && !veri.bul(hedef)) { hedef = veri.bul("Logger") ? "Logger" : HEPSI; }

  function duraklar(h) {
    var sira = [], goruldu = {};
    function gez(b) { if (goruldu[b.kok]) { return; } goruldu[b.kok] = true; b.kullanir.slice().sort(function (p, q) { return p.no - q.no; }).forEach(gez); sira.push(b); }
    // Hata sistemi neredeyse her sayfada geçer; bütün rotalar onunla başlar.
    var bas = veri.bul("ErrorSystem"); if (bas) { goruldu[bas.kok] = true; sira.push(bas); }
    if (h === HEPSI) { veri.katmanlar.forEach(function (k) { k.bilesenler.forEach(gez); }); } else { gez(veri.bul(h)); }
    return sira;
  }
  var oneri = ["MessageQueue", "TcpStream", "Logger", "ActiveObject", "RecordManager"].filter(veri.bul);
  kap.innerHTML = '<div class="tsr-orta"><header class="rot-bas"><div><h1>' + y.d("Nereye varmak istiyorsun?", "Where do you want to arrive?") + '</h1><p class="tsr-giris">' + y.d("Bir bileşen seç. Yol, onu anlamak için önce okuman gerekenlerden geçer; her durağın dayandığı parçalar ondan önce gelir.", "Choose a component. The road passes through what you need to read first to understand it; the parts a stop rests on come before it.") + '</p></div>' +
    '<div class="rot-sec"><label for="rotHedef">' + y.d("Varış", "Destination") + '</label><select id="rotHedef"><option value="*">' + y.d("Bütün bileşenler", "All components") + '</option>' + veri.katmanlar.slice().reverse().map(function (k) {
      return '<optgroup label="' + k.ad + '">' + k.bilesenler.map(function (b) { return '<option value="' + y.kacir(b.kok) + '">' + y.kacir(b.kok) + "</option>"; }).join("") + "</optgroup>";
    }).join("") + '</select><div class="rot-oneri">' + oneri.map(function (k) { return '<button type="button" data-hedef="' + y.kacir(k) + '">' + y.kacir(k) + "</button>"; }).join("") + "</div></div></header>" +
    '<div class="rot-durum"><p id="rotDurum" aria-live="polite"></p><div class="rot-cubuk"><i></i></div><a id="rotSiradaki" class="tsr-ac" href="#tasarim"></a></div>' +
    '<div class="rot-yol"><svg aria-hidden="true"></svg><ol></ol></div>' + y.api(veri) + "</div>";
  var yol = kap.querySelector(".rot-yol"), svg = yol.querySelector("svg"), ol = yol.querySelector("ol"), secim = kap.querySelector("#rotHedef"), liste = [];

  function yerlestir() {
    var W = yol.clientWidth, n = liste.length, li = ol.children, d = "", i, H;
    if (!W || !n) { return; }
    if (W < 700) { // telefon: aşağı inen, hafif kıvrılan tek şerit
      var ADIM = 104, xk = function (i) { return 46 + 16 * Math.sin(i * 1.25); };
      H = 50 + (n - 1) * ADIM + 70;
      for (i = 0; i < n; i += 1) {
        var yy = 46 + i * ADIM; li[i].style.cssText = "left:" + (xk(i) - 27).toFixed(1) + "px;top:" + (yy - 27) + "px;width:" + (W - xk(i) + 21).toFixed(1) + "px";
        d += i ? "C" + xk(i - 1).toFixed(1) + " " + (yy - ADIM * 0.55) + " " + xk(i).toFixed(1) + " " + (yy - ADIM * 0.45) + " " + xk(i).toFixed(1) + " " + yy : "M" + xk(0) + " " + yy;
      }
    } else { // geniş ekran: satır sonunda dönen yol
      var KENAR = 104, SATIR = 176, YC = SATIR / 2, sut = Math.max(3, Math.min(6, Math.floor((W - 2 * KENAR) / 172) + 1)), ara = (W - 2 * KENAR) / (sut - 1);
      H = 60 + Math.floor((n - 1) / sut) * SATIR + 130;
      for (i = 0; i < n; i += 1) {
        var s = Math.floor(i / sut), k = i % sut, x = KENAR + (s % 2 ? sut - 1 - k : k) * ara, yy2 = 46 + s * SATIR;
        li[i].style.cssText = "left:" + (x - 80) + "px;top:" + (yy2 - 27) + "px;width:160px";
        d += !i ? "M" + x + " " + yy2 : k ? "L" + x + " " + yy2 : "A" + YC + " " + YC + " 0 0 " + (s % 2) + " " + x + " " + yy2;
      }
    }
    yol.style.height = H + "px"; yol.classList.toggle("dar", W < 700);
    svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = '<path class="kenar" d="' + d + '"/><path class="asfalt" d="' + d + '"/><path class="serit" d="' + d + '"/>';
  }
  function durum() {
    var biten = liste.filter(function (b) { return okunan[b.kok]; }).length, sirada = liste.filter(function (b) { return !okunan[b.kok]; })[0], a = kap.querySelector("#rotSiradaki");
    kap.querySelector("#rotDurum").textContent = y.d(liste.length + " durak, " + (biten ? biten + " tanesini okudun." : "henüz hiçbirini işaretlemedin."),
      liste.length + (liste.length === 1 ? " stop, " : " stops, ") + (biten ? "you have read " + biten + "." : "none marked as read yet."));
    kap.querySelector(".rot-cubuk i").style.width = biten / liste.length * 100 + "%";
    a.hidden = !sirada; if (sirada) { a.href = sirada.href; a.dataset.oku = sirada.kok; a.className = "tsr-ac k-" + sirada.katman.id; a.innerHTML = y.d("Sıradaki: ", "Next: ") + y.kacir(sirada.kok) + ' <span aria-hidden="true">→</span>'; }
    Array.prototype.forEach.call(ol.children, function (li, i) {
      var b = liste[i], ok = !!okunan[b.kok]; li.classList.toggle("okundu", ok); li.classList.toggle("sirada", b === sirada);
      li.querySelector("button").setAttribute("aria-pressed", String(ok));
    });
  }
  function isaretle(k, ac) { if (ac) { okunan[k] = true; } else { delete okunan[k]; } try { localStorage.setItem(OKUNAN, JSON.stringify(Object.keys(okunan))); } catch (e) { /* gizli sekme */ } durum(); }
  function kur(h) {
    hedef = h; secim.value = h; try { localStorage.setItem(HEDEF, h); } catch (e) { /* gizli sekme */ }
    kap.querySelectorAll("[data-hedef]").forEach(function (d) { d.setAttribute("aria-pressed", String(d.dataset.hedef === h)); });
    liste = duraklar(h);
    ol.innerHTML = liste.map(function (b, i) {
      return '<li class="k-' + b.katman.id + (h !== HEPSI && i === liste.length - 1 ? " varis" : "") + '"><a href="' + y.kacir(b.href) + '" data-oku="' + y.kacir(b.kok) + '" title="' + y.kacir(b.ozet) + '"><span class="lev">' + (i + 1) + "</span><b>" + y.bol(b.kok) + "</b><small>" + y.kacir(b.katman.ad) + '</small></a><button type="button" data-isaret="' + y.kacir(b.kok) + '" aria-label="' + y.kacir(b.kok) + '' + y.d(" okundu", " read") + '">✓</button></li>';
    }).join("");
    yerlestir(); durum();
  }
  kap.addEventListener("click", function (e) {
    var h = e.target.closest("[data-hedef]"), i = e.target.closest("[data-isaret]"), a = e.target.closest("a[data-oku]");
    if (h) { kur(h.dataset.hedef); } else if (i) { isaretle(i.dataset.isaret, !okunan[i.dataset.isaret]); } else if (a) { var k = a.dataset.oku; setTimeout(function () { isaretle(k, true); }, 0); }
  }, { signal: y.sinyal });
  secim.onchange = function () { kur(secim.value); };
  addEventListener("resize", yerlestir, { signal: y.sinyal });
  if (window.ResizeObserver) { var izle = new ResizeObserver(yerlestir); izle.observe(yol.parentNode); y.sinyal.addEventListener("abort", function () { izle.disconnect(); }); }
  kur(hedef);
});
