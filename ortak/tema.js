// Sitenin ortak açık / koyu tema betiği. <head> içinde, ertelenmeden yüklenir; tema sayfa çizilmeden seçilir.
// Kayıtlı seçim yoksa cihazın ayarı izlenir. Anahtar, rtframework/Assets/RtDoc.js ile ortaktır ("rt-doc-theme");
// API sayfası kendi anahtarını ("rt-api-theme") okuduğu için seçim oraya da yazılır.
// Düğme: <button type="button" class="tema" data-tema></button>
(function () {
  "use strict";
  var KEY = "rt-doc-theme", API_KEY = "rt-api-theme", root = document.documentElement;
  var system = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
  function stored() { try { var t = localStorage.getItem(KEY); return t === "light" || t === "dark" ? t : null; } catch (e) { return null; } }
  function current() { return stored() || (system && system.matches ? "light" : "dark"); }
  function apply(theme) {
    root.setAttribute("data-theme", theme);
    // Tarayıcı çubuğunun rengi: <meta name="theme-color" data-acik="#…" data-koyu="#…">
    document.querySelectorAll('meta[name="theme-color"][data-acik]').forEach(function (m) { m.content = m.getAttribute(theme === "light" ? "data-acik" : "data-koyu"); });
    document.querySelectorAll("[data-tema]").forEach(function (b) {
      b.textContent = theme === "light" ? "☾" : "☀";
      b.setAttribute("aria-label", root.lang === "en" ? (theme === "light" ? "Switch to the dark theme" : "Switch to the light theme")
        : (theme === "light" ? "Koyu temaya geç" : "Açık temaya geç"));
      b.title = b.getAttribute("aria-label");
    });
  }
  apply(current());
  if (system && system.addEventListener) { system.addEventListener("change", function () { apply(current()); }); }
  window.addEventListener("storage", function (e) { if (e.key === KEY) { apply(current()); } });
  window.addEventListener("pageshow", function () { apply(current()); });
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-tema]").forEach(function (b) {
      b.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        try { localStorage.setItem(KEY, next); localStorage.setItem(API_KEY, next); } catch (e) { /* gizli sekme: seçim bu sayfada kalır */ }
        apply(next);
      });
    });
    apply(root.getAttribute("data-theme"));
  });
})();
