// Dil düğmesi ve son seçilen dil: rtframework/Assets/RtDoc.js kullanmayan, iki dilli sayfalar için. <head> içinde,
// ertelenmeden yüklenir. Kayıt ("rt-doc-lang") ve adresteki "?lang=" eki RtDoc.js ile ortaktır.
// Sayfa, öteki dildeki eşini bu betikten önce bildirir: <link rel="alternate" hreflang="en" href="en/index.html">
// Düğme: <button type="button" class="tema dil" data-dil></button>
(function () {
  "use strict";
  var KEY = "rt-doc-lang", root = document.documentElement, language = root.lang;
  var other = document.querySelector('link[rel="alternate"][hreflang]');
  if (!other) { return; }
  function store(value) { try { localStorage.setItem(KEY, value); } catch (e) { /* gizli sekme: seçim adresle taşınır */ } }
  function goTo() { location.replace(other.href + "?lang=" + other.hreflang + location.hash); }
  function follow() {
    var stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) { /* kayıt okunamıyor */ }
    if (stored !== other.hreflang || location.search === "?lang=" + language) { root.style.visibility = ""; return; }
    root.style.visibility = "hidden"; // ayrılınan sayfa bir an görünmesin
    goTo();
  }
  if (location.search === "?lang=" + language) {
    store(language);
    try { history.replaceState(history.state, "", location.pathname + location.hash); } catch (e) { /* adreste kalır */ }
  }
  follow();
  window.addEventListener("pageshow", function (e) { if (e.persisted) { follow(); } });
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-dil]").forEach(function (b) {
      b.textContent = other.hreflang.toUpperCase(); b.lang = other.hreflang;
      b.title = other.hreflang === "en" ? "English" : "Türkçe"; b.setAttribute("aria-label", b.title);
      b.addEventListener("click", function () { store(other.hreflang); goTo(); });
    });
  });
})();
