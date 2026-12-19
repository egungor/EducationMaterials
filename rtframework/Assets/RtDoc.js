// RtDoc.js: the shared behaviour of the component documents in Doc/Components/ (see RtDoc.css).
//
// Loaded in <head> (not deferred), so the theme is set before the page is painted. It gives every page:
//   - the light / dark theme and its button in the navigation bar (the choice is kept in localStorage)
//   - the reading-progress line and the highlight of the current section in the navigation bar
//   - C++ syntax colours for <pre class="hl">, and a "copy" button on every <pre>
//   - tabs (.tabs), click-to-open cards (.dec) and count-up numbers ([data-count])
// A page with its own script may use window.RtDoc.highlight(text) and RtDoc.highlightAll().
// <body data-rt-manual> switches off everything but the theme, for a page that does those parts itself.
// No external resource is loaded: the documents work offline.
(function () {
  "use strict";
  var KEY = "rt-doc-theme";
  var root = document.documentElement;

  // ------------------------------------------------------------------ theme
  function systemTheme() { return window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"; }
  function storedTheme() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var button = document.querySelector(".themebtn");
    if (button) { button.textContent = theme === "light" ? "☾ koyu" : "☀ açık"; button.title = "Temayı değiştir"; }
  }
  applyTheme(storedTheme() || systemTheme());

  // ------------------------------------------------------------------ C++ highlighting
  var KEYWORDS = "namespace|enum|class|struct|union|inline|constexpr|consteval|const|return|if|else|auto|template|using|for|while|do|" +
    "static_assert|static|switch|case|default|void|int|bool|char|float|double|unsigned|true|false|nullptr|requires|concept|break|" +
    "public|private|protected|virtual|override|explicit|friend|operator|sizeof|this|noexcept|typename";
  var TYPES = "int8_t|int16_t|int32_t|int64_t|uint8_t|uint16_t|uint32_t|uint64_t|size_t|std|rt|os|core|ext|Result|Status|ErrCode|" +
    "ErrorDomain|ErrorEntry|BitEntry|ErrKind|Recovery|StringView|Err";
  var PATTERN = new RegExp("(\\/\\/[^\\n]*)|(\"(?:[^\"\\\\]|\\\\.)*\")|\\b(" + KEYWORDS + ")\\b|\\b(" + TYPES + ")\\b|\\b(RT_[A-Z_]+)\\b|" +
    "\\b(0x[0-9a-fA-F]+[uU]?|\\d+(?:\\.\\d+)?[fuU]?)\\b", "g");
  function escapeHtml(text) {
    return String(text).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function highlight(source) {
    var out = "", last = 0;
    source.replace(PATTERN, function (match, comment, string, keyword, type, macro, number, offset) {
      out += escapeHtml(source.slice(last, offset));
      var cls = comment ? "c" : string ? "s" : keyword ? "k" : type ? "t" : macro ? "m" : "n";
      out += '<span class="' + cls + '">' + escapeHtml(match) + "</span>";
      last = offset + match.length;
      return match;
    });
    return out + escapeHtml(source.slice(last));
  }
  function highlightAll() {
    document.querySelectorAll("pre.hl").forEach(function (pre) {
      if (!pre.dataset.done) { pre.innerHTML = highlight(pre.textContent); pre.dataset.done = "1"; }
    });
  }
  window.RtDoc = { highlight: highlight, highlightAll: highlightAll, escapeHtml: escapeHtml, applyTheme: applyTheme };

  // ------------------------------------------------------------------ after the page is parsed
  function addThemeButton() {
    var bar = document.querySelector("nav .in");
    if (!bar || bar.querySelector(".themebtn")) { return; }
    var button = document.createElement("button");
    button.className = "themebtn"; button.type = "button";
    button.onclick = function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      try { localStorage.setItem(KEY, next); } catch (e) { /* private mode: the choice lasts for this page only */ }
      applyTheme(next);
    };
    bar.appendChild(button);
    applyTheme(root.getAttribute("data-theme"));
  }

  function addCopyButtons() {
    document.querySelectorAll("pre").forEach(function (pre) {
      if (pre.querySelector(".copybtn") || !navigator.clipboard) { return; }
      var button = document.createElement("button");
      button.className = "copybtn"; button.type = "button"; button.textContent = "kopyala";
      button.onclick = function () {
        var text = pre.textContent.replace(/kopyala$|kopyalandı$/, "");
        navigator.clipboard.writeText(text).then(function () {
          button.textContent = "kopyalandı"; setTimeout(function () { button.textContent = "kopyala"; }, 1200);
        });
      };
      pre.appendChild(button);
    });
  }

  function trackScroll() {
    var bar = document.querySelector(".progress");
    var links = Array.prototype.slice.call(document.querySelectorAll('nav a[href^="#"]'));
    function onScroll() {
      var h = document.documentElement, range = h.scrollHeight - h.clientHeight;
      if (bar) { bar.style.width = (range > 0 ? (h.scrollTop / range) * 100 : 0) + "%"; }
      var current = "";
      document.querySelectorAll("section[id]").forEach(function (s) { if (s.getBoundingClientRect().top < 120) { current = s.id; } });
      links.forEach(function (a) { a.classList.toggle("act", a.getAttribute("href") === "#" + current); });
    }
    document.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function wireTabs() {
    document.querySelectorAll(".tabs").forEach(function (tabs) {
      var buttons = tabs.querySelectorAll(":scope > .seg button"), panes = tabs.querySelectorAll(":scope > .tab");
      buttons.forEach(function (button, index) {
        button.onclick = function () {
          buttons.forEach(function (b, i) { b.classList.toggle("on", i === index); });
          panes.forEach(function (p, i) { p.classList.toggle("on", i === index); });
        };
      });
    });
  }

  function wireOpenCards() {
    document.querySelectorAll(".dec").forEach(function (card) {
      card.tabIndex = 0;
      card.onclick = function () { card.classList.toggle("open"); };
      card.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); card.classList.toggle("open"); } };
    });
  }

  function countUp() {
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var to = +el.dataset.count;
      if (still || to === 0) { el.textContent = to; return; }
      var start = performance.now();
      (function tick(now) {
        var p = Math.min(1, (now - start) / 900);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) { requestAnimationFrame(tick); }
      })(start);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    addThemeButton();
    if (document.body.hasAttribute("data-rt-manual")) { return; }
    highlightAll(); addCopyButtons(); trackScroll(); wireTabs(); wireOpenCards(); countUp();
  });
})();
