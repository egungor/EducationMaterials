// RtDoc.js: the shared behaviour of the component documents in Doc/Components/ (see RtDoc.css).
//
// Loaded in <head> (not deferred), so the theme is set before the page is painted. It gives every page:
//   - the light / dark theme and its button in the navigation bar (the choice is kept in localStorage)
//   - the language button beside it, and the move to the language chosen last (see "language" below)
//   - the version and the date of the document, from <meta name="doc-version"> (Tools/DocCheck/doc_version.py)
//   - the reading-progress line and the highlight of the current section in the navigation bar
//   - C++ syntax colours for <pre class="hl">, and a "copy" button on every <pre>
//   - the search over all the pages, where they are published (Search/Search.js, made by Tools/ApiDoc)
//   - tabs (.tabs), click-to-open cards (.dec) and count-up numbers ([data-count])
// A page with its own script may use window.RtDoc.highlight(text) and RtDoc.highlightAll().
// <body data-rt-manual> switches off everything but the theme, the language and the version, for a page that
// does those parts itself. A page without the navigation bar shows the language button in its [data-rt-lang] element.
// No external resource is loaded: the documents work offline.
(function () {
  "use strict";
  var KEY = "rt-doc-theme";
  var LANGUAGE_KEY = "rt-doc-lang";
  var root = document.documentElement;
  var ASSETS = document.currentScript.src.replace(/[^/]*$/, "");
  var language = root.lang === "en" ? "en" : "tr";
  // The words this script writes itself, in the page's language.
  var WORDS = {
    tr: { dark: "☾ koyu", light: "☀ açık", theme: "Temayı değiştir", copy: "kopyala", copied: "kopyalandı", version: "Doküman sürümü " },
    en: { dark: "☾ dark", light: "☀ light", theme: "Change the theme", copy: "copy", copied: "copied", version: "Document version " }
  }[language];

  // ------------------------------------------------------------------ language
  // A page is Turkish (<Name>.html) or English (en/<Name>.html). A page that exists in the other language
  // says so in its head, before this script: <link rel="alternate" hreflang="en" href="en/<Name>.html">.
  // Without that line there is no button and no redirect, so a missing translation never gives a dead link
  // (a file:// page cannot find out by itself whether another file exists).
  function counterpart() {
    var link = document.querySelector('link[rel="alternate"][hreflang]');
    return link && link.hreflang !== language ? link : null;
  }
  function storedLanguage() { try { return localStorage.getItem(LANGUAGE_KEY); } catch (e) { return null; } }
  function storeLanguage(value) { try { localStorage.setItem(LANGUAGE_KEY, value); } catch (e) { /* as for the theme */ } }
  // The choice goes along in the address ("?lang=en"): a browser may give every file:// page its own storage,
  // and the page we arrive at must not send the reader back because of an older choice there.
  function goTo(other) { location.replace(other.href + "?lang=" + other.hreflang + location.hash); }
  function takeChoiceFromAddress() {
    if (location.search !== "?lang=" + language) { return; }
    storeLanguage(language);
    try { history.replaceState(history.state, "", location.pathname + location.hash); } catch (e) { /* it stays visible */ }
  }
  function followStoredLanguage() {
    var stored = storedLanguage(), other = counterpart();
    if (!other || stored !== other.hreflang || location.search === "?lang=" + language) { root.style.visibility = ""; return; }
    root.style.visibility = "hidden"; // no flash of the page we are leaving
    goTo(other);
  }
  takeChoiceFromAddress();
  followStoredLanguage();
  // "Back" may show a page as it was left, without running this script again.
  window.addEventListener("pageshow", function (event) { if (event.persisted) { followStoredLanguage(); } });

  function makeLanguageButton() {
    var other = counterpart();
    if (!other) { return null; }
    var button = document.createElement("button");
    button.className = "themebtn langbtn"; button.type = "button"; button.lang = other.hreflang;
    button.textContent = other.hreflang.toUpperCase();
    button.title = other.hreflang === "en" ? "English" : "Türkçe";
    button.setAttribute("aria-label", button.title);
    button.onclick = function () { storeLanguage(other.hreflang); goTo(other); };
    return button;
  }

  // ------------------------------------------------------------------ theme
  function systemTheme() { return window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"; }
  function storedTheme() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var button = document.querySelector(".themebtn:not(.langbtn)");
    if (button) { button.textContent = theme === "light" ? WORDS.dark : WORDS.light; button.title = WORDS.theme; }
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
  function addBarButtons() {
    var bar = document.querySelector("nav .in"), languageButton = makeLanguageButton();
    if (!bar) {
      var place = document.querySelector("[data-rt-lang]");
      if (place && languageButton) { place.appendChild(languageButton); }
      return;
    }
    if (bar.querySelector(".themebtn")) { return; }
    var button = document.createElement("button");
    button.className = "themebtn"; button.type = "button";
    button.onclick = function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      try { localStorage.setItem(KEY, next); } catch (e) { /* private mode: the choice lasts for this page only */ }
      applyTheme(next);
    };
    var group = document.createElement("span");
    group.className = "barbtns";
    if (languageButton) { group.appendChild(languageButton); }
    group.appendChild(button);
    bar.appendChild(group);
    applyTheme(root.getAttribute("data-theme"));
  }

  // The search needs the index of all the pages, which is only beside the published ones. Without that folder
  // the script does not load and there is no button.
  function addSearch() {
    var script = document.createElement("script");
    script.src = ASSETS + "../Search/Search.js";
    document.head.appendChild(script);
  }

  // Beside the line above the title; a page without that line shows it under its title.
  function addVersion() {
    var meta = document.querySelector('meta[name="doc-version"]');
    var line = document.querySelector(".hero .eyebrow"), title = document.querySelector("h1");
    if (!meta || !(line || title)) { return; }
    var date = new Date(meta.getAttribute("data-date") + "T00:00:00");
    var shown = document.createElement(line ? "span" : "p");
    shown.className = "docver";
    shown.textContent = WORDS.version + meta.content + " · " +
      date.toLocaleDateString(language === "en" ? "en-GB" : "tr-TR", { day: "numeric", month: "long", year: "numeric" });
    if (line) { line.appendChild(shown); } else { title.parentNode.insertBefore(shown, title.nextSibling); }
  }

  function addCopyButtons() {
    document.querySelectorAll("pre").forEach(function (pre) {
      if (pre.querySelector(".copybtn") || !navigator.clipboard) { return; }
      var button = document.createElement("button");
      button.className = "copybtn"; button.type = "button"; button.textContent = WORDS.copy;
      button.onclick = function () {
        var text = pre.textContent.slice(0, -button.textContent.length); // the button is the last thing in <pre>
        navigator.clipboard.writeText(text).then(function () {
          button.textContent = WORDS.copied; setTimeout(function () { button.textContent = WORDS.copy; }, 1200);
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
    addBarButtons(); addVersion(); addSearch();
    if (document.body.hasAttribute("data-rt-manual")) { return; }
    highlightAll(); addCopyButtons(); trackScroll(); wireTabs(); wireOpenCards(); countUp();
  });
})();
