// Komut satırı: yazdıkça daralan arama. Yukarı/aşağı ok gezer, Enter açar, / arama kutusuna götürür, Esc siler.
RtTasarim.kaydet("komut", function (kap, veri, y) {
  "use strict";
  // Cümlelerde Türkçe ve İngilizce terim karışık geçer; aynı işi anlatan sözcükler birbirinin yerine aranır.
  var ESLER = [["thread", "iş parçacığı", "iş parçacıkları"], ["process", "süreç"], ["queue", "kuyruk", "kuyruğu"], ["pool", "havuz"], ["lock", "kilit", "mutex"], ["file", "dosya"], ["network", "ağ", "socket", "tcp", "udp"],
    ["time", "zaman", "saat", "clock"], ["duration", "süre"], ["string", "metin", "text"], ["error", "hata"], ["owner", "sahip", "sahibi", "sahiplik"], ["message", "mesaj"], ["memory", "bellek", "heap"], ["directory", "dizin", "klasör"], ["buffer", "tampon"], ["log", "kayıt", "günlük"], ["wait", "bekle"], ["list", "liste"], ["timer", "zamanlayıcı", "periyodik"]].map(function (g) { return g.map(y.katla); });
  var ORNEK = y.d(["kilit", "ağ", "process'ler arası", "sahip", "saat", "lock-free", "dosya"], ["lock", "network", "between processes", "owner", "clock", "lock-free", "file"]);
  var katman = null, secili = 0, sonuc = [];
  var dizin = veri.bilesenler.map(function (b) { return { b: b, ad: y.katla(b.kok + " " + b.ad), parca: y.katla(b.kok.replace(/([a-z0-9])([A-Z])/g, "$1 $2") + " " + b.ad).split(/[\s·]+/), tip: y.katla(b.tip), grup: y.katla(b.grup.ad), metin: y.katla(b.ozet) }; });

  kap.innerHTML = '<div class="tsr-orta kmt"><h1>' + y.d("Ne arıyorsun?", "What are you looking for?") + '</h1><div class="kmt-kutu"><span aria-hidden="true">rt::</span><input id="kmtAra" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="' + y.d("bileşen, tip ya da yapmak istediğin iş", "a component, a type or what you want to do") + '" aria-label="' + y.d("Bileşenlerde ara", "Search the components") + '" role="combobox" aria-expanded="true" aria-controls="kmtListe"><kbd>/</kbd></div>' +
    '<div class="kmt-suz" role="group" aria-label="' + y.d("Katmana göre süz", "Filter by layer") + '"><button type="button" data-kat="" aria-pressed="true">' + y.d("Hepsi", "All") + ' <span>' + veri.bilesenler.length + "</span></button>" + veri.katmanlar.map(function (k) { return '<button type="button" class="k-' + k.id + '" data-kat="' + k.id + '" aria-pressed="false"><i></i>' + k.ad + " <span>" + k.bilesenler.length + "</span></button>"; }).join("") + "</div>" +
    '<p class="kmt-ornek">' + y.d("Dene:", "Try:") + ' ' + ORNEK.map(function (o) { return '<button type="button" data-ornek="' + y.kacir(o) + '">' + y.kacir(o) + "</button>"; }).join(" ") + "</p>" +
    '<p class="kmt-sayi" aria-live="polite"></p><ul id="kmtListe" role="listbox" aria-label="' + y.d("Bileşenler", "Components") + '"></ul><p class="kmt-api">' + y.api(veri, y.d("İşlev ve üye aramak için API başvurusu", "To search for functions and members: the API reference")) + "</p></div>";
  var kutu = kap.querySelector("#kmtAra"), ul = kap.querySelector("#kmtListe"), sayi = kap.querySelector(".kmt-sayi");

  // Sözcük başlangıcı aranır: "ağ" yazınca "bağlantı" gelmesin.
  function gecer(metin, soz) { var i = metin.indexOf(soz); while (i >= 0) { if (!i || !/[a-z0-9çğöşü]/.test(metin[i - 1])) { return true; } i = metin.indexOf(soz, i + 1); } return false; }
  function puan(d, soz) {
    var en = 0;
    // Eş anlamlı sözcük addaki bir sözcüğün başına uymalı: "kilit" ararken lock, Clock içinde bulunmasın.
    function bak(s, carpan) {
      if (d.ad.split(" ").indexOf(s) >= 0) { en = Math.max(en, 100 * carpan); } else if (d.ad.indexOf(s) === 0) { en = Math.max(en, 80 * carpan); }
      else if (d.parca.some(function (p) { return p.indexOf(s) === 0; })) { en = Math.max(en, 75 * carpan); }
      else if (carpan === 1 && s.length > 1 && (d.ad.indexOf(s) >= 0 || d.tip.indexOf(s) >= 0)) { en = Math.max(en, 60 * carpan); }
      else if (gecer(d.grup, s)) { en = Math.max(en, 40 * carpan); } else if (gecer(d.metin, s)) { en = Math.max(en, 20 * carpan); }
    }
    bak(soz, 1);
    if (soz.length > 1) { ESLER.forEach(function (g) { if (g.some(function (e) { return e === soz || (soz.length > 2 && e.indexOf(soz) === 0); })) { g.forEach(function (e) { bak(e, 0.7); }); } }); }
    return en;
  }
  function ara() {
    var sozler = y.katla(kutu.value).replace(/^rt::/, "").split(/\s+/).filter(Boolean);
    sonuc = dizin.filter(function (d) { return !katman || d.b.katman.id === katman || d.b.katmanlar.some(function (k) { return k.id === katman; }); }).map(function (d) {
      var t = 1; for (var i = 0; i < sozler.length; i += 1) { var p = puan(d, sozler[i]); if (!p) { return null; } t += p; } return { b: d.b, p: t };
    }).filter(Boolean).sort(function (a, b) { return b.p - a.p || a.b.no - b.b.no; }).map(function (s) { return s.b; });
    secili = 0; ciz();
  }
  function ciz() {
    sayi.textContent = sonuc.length ? sonuc.length + y.d(" bileşen", sonuc.length === 1 ? " component" : " components") : y.d("Eşleşen bileşen yok. Daha kısa bir sözcük dene ya da API başvurusunda ara.", "No component matches. Try a shorter word or search the API reference.");
    ul.innerHTML = sonuc.map(function (b, i) {
      return '<li id="kmt-' + i + '" role="option" class="k-' + b.katman.id + '"><a tabindex="-1" href="' + y.kacir(b.href) + '"><span class="kmt-sim">' + y.simge(b, 20) + '</span><b>' + y.kacir(b.kok) + "</b><small>" + y.kacir(b.katman.ad) + "</small><p>" + b.ozetHtml + "</p>" + (b.baslik ? "<code>#include &lt;" + y.kacir(b.baslik) + "&gt;</code>" : "") + "</a></li>";
    }).join("");
    isaret(false);
  }
  function isaret(kaydir) {
    Array.prototype.forEach.call(ul.children, function (li, i) { li.setAttribute("aria-selected", String(i === secili)); });
    var li = ul.children[secili]; if (li) { kutu.setAttribute("aria-activedescendant", li.id); if (kaydir) { li.scrollIntoView({ block: "nearest" }); } } else { kutu.removeAttribute("aria-activedescendant"); }
  }
  kutu.oninput = ara;
  kutu.onkeydown = function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (sonuc.length) { secili = (secili + (e.key === "ArrowDown" ? 1 : sonuc.length - 1)) % sonuc.length; isaret(true); } }
    else if (e.key === "Enter") { var a = ul.children[secili] && ul.children[secili].querySelector("a"); if (a) { e.preventDefault(); a.click(); } }
    else if (e.key === "Escape") { kutu.value = ""; ara(); }
  };
  ul.addEventListener("pointermove", function (e) { var li = e.target.closest("li"); if (li && e.pointerType === "mouse") { var i = Array.prototype.indexOf.call(ul.children, li); if (i !== secili) { secili = i; isaret(false); } } });
  kap.addEventListener("click", function (e) {
    var s = e.target.closest("[data-kat]"), o = e.target.closest("[data-ornek]");
    if (s) { katman = s.dataset.kat || null; kap.querySelectorAll("[data-kat]").forEach(function (d) { d.setAttribute("aria-pressed", String(d === s)); }); ara(); }
    if (o) { kutu.value = o.dataset.ornek; ara(); if (!y.dokunmatik()) { kutu.focus(); } }
  }, { signal: y.sinyal });
  document.addEventListener("keydown", function (e) { if (e.key === "/" && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); kutu.focus(); kutu.select(); } }, { signal: y.sinyal });
  if (!y.dokunmatik()) { kutu.focus({ preventScroll: true }); }
  ara();
});
