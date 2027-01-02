// Search.js: one search over all the pages: the guide pages, the API reference, the error codes and the counters.
//
// The pages load it from Search/ (the component pages through Assets/RtDoc.js). It adds a button to the bar of
// the page and opens a window with it, with Ctrl+K, and with "/" where the page has no search of its own.
// The index (Index.tr.js or Index.en.js, made by Tools/ApiDoc/search_index.py) is loaded when the window is
// opened for the first time. No other resource is loaded: the search works offline and from the disk.
(function () {
  "use strict";
  var FOLDER = document.currentScript.src.replace(/[^/]*$/, "");
  var VERSION = "f57db4f0c6";
  var KEY = /Mac|iPhone|iPad/.test(navigator.platform) ? "\u2318K" : "Ctrl K";
  var SOURCE = "0.1.0 · ec4bb6f"; // the framework's version and commit these pages were made from
  var language = document.documentElement.lang === "en" ? "en" : "tr";
  var ROOT = FOLDER + "../" + (language === "en" ? "en/" : "");
  var PAGE_SIZE = 40;
  var SNIPPET_LENGTH = 190;
  var WORDS = {
    tr: {
      button: "Ara", wide: "Bütün sayfalarda ara", placeholder: "Tip, fonksiyon, hata kodu ya da bir kelime", close: "Kapat", all: "Hepsi",
      kinds: ["Anlatım", "API", "Hata kodu", "Sayaç"], loading: "Yükleniyor…", failed: "Arama dosyası yüklenemedi.",
      none: "Eşleşen bir şey yok. Daha az ya da daha kısa bir kelime deneyin.", start: "Anlatım sayfalarında, API'de, hata kodlarında ve sayaçlarda birlikte arar. Örneğin:",
      more: "Daha fazla göster", move: "gez", open: "aç", source: "Framework sürümü "
    },
    en: {
      button: "Search", wide: "Search all pages", placeholder: "A type, a function, an error code or a word", close: "Close", all: "All",
      kinds: ["Guide", "API", "Error code", "Counter"], loading: "Loading…", failed: "The search file could not be loaded.",
      none: "Nothing matches. Try fewer or shorter words.", start: "Searches the guide pages, the API, the error codes and the counters together. For example:",
      more: "Show more", move: "move", open: "open", source: "Framework version "
    }
  }[language];
  var EXAMPLES = { tr: ["RingBuffer Push", "DiskFull", "timeout", "priority inheritance", "sayaç"], en: ["RingBuffer Push", "DiskFull", "timeout", "priority inheritance", "counter"] }[language];
  // The pages use the English word for a technical term; a Turkish reader may type the Turkish one.
  var ALSO = language === "en" ? {} : {
    kuyruk: ["queue"], kesme: ["interrupt"], zamanlayici: ["timer"], kilit: ["lock", "mutex"], bellek: ["memory", "heap"], yigin: ["stack"],
    sayac: ["count", "counter"], hata: ["error"], oncelik: ["priority"], mesaj: ["message"], dosya: ["file"], istek: ["request"], cevap: ["reply"],
    asimi: ["timeout"], havuz: ["pool"], tampon: ["buffer"], sure: ["duration"], saat: ["clock"], zaman: ["time"], baglanti: ["connection"], ayar: ["settings"]
  };

  // Left out of a question, unless it has no other word.
  var SMALL_WORDS = " a an the how do does i is are to of in and or what when why can my with for ve veya ile bir bu ne nasil neden icin mi mu ".split(" ");

  var KEPT_KEY = "rt-search";
  var index = null, dialog = null, input, list, note, kindBar, kind = -1, results = [], shown = 0, active = 0;

  // ------------------------------------------------------------------ matching
  // One letter for one letter, so that a place in the folded text is the same place in the text.
  var LETTERS = { "İ": "i", "I": "i", "ı": "i", "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g", "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c", "â": "a", "î": "i", "û": "u" };
  function fold(text) { return text.replace(/[İIışŞğĞüÜöÖçÇâîû]/g, function (c) { return LETTERS[c]; }).toLowerCase(); }
  function isWordStart(text, at) {
    return at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1]) || (/\p{Lu}/u.test(text[at]) && !/\p{Lu}/u.test(text[at - 1]));
  }
  function prepare(row) {
    return { kind: row[0], title: row[1], context: row[2], url: row[3], text: row[4],
      foldedTitle: fold(row[1]), foldedContext: fold(row[2]), foldedText: fold(row[4]) };
  }
  function bestPlace(text, folded, word) {
    var at = folded.indexOf(word), first = at;
    while (at >= 0 && !isWordStart(text, at)) { at = folded.indexOf(word, at + 1); } // ends: no further place
    return at >= 0 ? { at: at, isStart: true } : { at: first, isStart: false };
  }
  function scoreWord(entry, word) {
    var title = entry.foldedTitle.replace(/\(\)$/, "");
    if (title === word) { return 100; }
    var place = bestPlace(entry.title, entry.foldedTitle, word);
    if (place.at === 0) { return 62; }
    if (place.isStart) { return 44; }
    if (entry.foldedContext === word) { return 34; }
    if (place.at > 0 && word.length > 2) { return 22; }
    if (entry.foldedContext.indexOf(word) >= 0) { return 14; }
    place = bestPlace(entry.text, entry.foldedText, word);
    return place.isStart ? 8 : place.at >= 0 && word.length > 2 ? 3 : 0;
  }
  function score(entry, words) {
    var sum = 0;
    for (var i = 0; i < words.length; i++) {
      var best = scoreWord(entry, words[i]);
      (ALSO[words[i]] || []).forEach(function (other) { best = Math.max(best, 0.8 * scoreWord(entry, other)); });
      if (best === 0) { return 0; }
      sum += best;
    }
    if (words.length > 1 && (entry.foldedTitle + " " + entry.foldedText).indexOf(words.join(" ")) >= 0) { sum += 12 * words.length; }
    // A whole page or type before its parts; a short title before a long one.
    return sum / words.length + (entry.url.indexOf("#") < 0 ? 9 : entry.url.indexOf("Api.html#") === 0 ? 7 : 0) - Math.min(6, entry.title.length / 12);
  }
  function wordsOf(text) {
    var words = fold(text).replace(/::|\(\)|[?,;"']/g, " ").split(/\s+/).filter(Boolean);
    var kept = words.filter(function (word) { return SMALL_WORDS.indexOf(word) < 0; });
    return kept.length ? kept : words;
  }

  // ------------------------------------------------------------------ showing
  function escapeHtml(text) { return text.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function withMarks(text, words) {
    var folded = fold(text), hits = [];
    words.forEach(function (word) {
      for (var at = folded.indexOf(word); at >= 0; at = folded.indexOf(word, at + word.length)) { // ends: each round is further on
        if (word.length > 2 || isWordStart(text, at)) { hits.push([at, at + word.length]); }
      }
    });
    hits.sort(function (a, b) { return a[0] - b[0]; });
    var out = "", last = 0;
    hits.forEach(function (hit) {
      if (hit[0] < last) { return; }
      out += escapeHtml(text.slice(last, hit[0])) + "<mark>" + escapeHtml(text.slice(hit[0], hit[1])) + "</mark>";
      last = hit[1];
    });
    return out + escapeHtml(text.slice(last));
  }
  function snippet(entry, words) {
    var at = -1;
    words.forEach(function (word) {
      var place = bestPlace(entry.text, entry.foldedText, word);
      if (place.at >= 0 && (at < 0 || place.at < at)) { at = place.at; }
    });
    var from = Math.max(0, at - 50);
    while (from > 0 && entry.text[from - 1] !== " ") { from--; } // ends: at a space or at the start
    var part = entry.text.slice(from, from + SNIPPET_LENGTH);
    return (from > 0 ? "… " : "") + withMarks(part, words) + (from + SNIPPET_LENGTH < entry.text.length ? " …" : "");
  }
  function allForms(words) { return words.reduce(function (all, word) { return all.concat(word, ALSO[word] || []); }, []); }

  function addRows() {
    var words = allForms(wordsOf(input.value)), part = results.slice(shown, shown + PAGE_SIZE), old = list.querySelector(".se-more");
    if (old) { old.remove(); }
    part.forEach(function (entry, offset) {
      var row = document.createElement("li");
      row.id = "se-" + (shown + offset); row.setAttribute("role", "option");
      row.innerHTML = '<a tabindex="-1" href="' + escapeHtml(ROOT + entry.url) + '"><span class="se-title"><b class="' + (entry.kind === 0 ? "" : "code") + '">' +
        withMarks(entry.title, words) + "</b><small>" + escapeHtml(entry.context) + "</small><i>" + WORDS.kinds[entry.kind] + '</i></span><span class="se-text">' + snippet(entry, words) + "</span></a>";
      list.appendChild(row);
    });
    shown += part.length;
    if (shown < results.length) {
      var more = document.createElement("li");
      more.className = "se-more se-note"; more.innerHTML = '<button type="button">' + WORDS.more + " (" + (results.length - shown) + ")</button>";
      more.firstChild.onclick = function () { addRows(); input.focus(); };
      list.appendChild(more);
    }
  }
  function setActive(number, isScrolled) {
    var rows = list.querySelectorAll("[role=option]");
    if (!rows.length) { input.removeAttribute("aria-activedescendant"); return; }
    active = Math.max(0, Math.min(number, rows.length - 1));
    rows.forEach(function (row, i) { row.classList.toggle("on", i === active); row.setAttribute("aria-selected", i === active ? "true" : "false"); });
    input.setAttribute("aria-activedescendant", rows[active].id);
    if (isScrolled) { rows[active].scrollIntoView({ block: "nearest" }); }
  }
  function showNote(text, examples) {
    note.hidden = false; note.innerHTML = "<p></p>"; note.firstChild.textContent = text;
    (examples || []).forEach(function (example) {
      var button = document.createElement("button");
      button.type = "button"; button.textContent = example;
      button.onclick = function () { input.value = example; search(); input.focus(); };
      note.appendChild(button);
    });
  }
  function search() {
    if (!index) { return; }
    var words = wordsOf(input.value), found = [], counts = [0, 0, 0, 0];
    try { sessionStorage.setItem(KEPT_KEY, input.value); } catch (e) { /* private tab: not kept */ }
    if (words.length) {
      index.forEach(function (entry) {
        var value = score(entry, words);
        if (value > 0) { counts[entry.kind]++; found.push({ entry: entry, value: value }); }
      });
    }
    if (kind >= 0 && !counts[kind]) { kind = -1; }
    results = found.filter(function (f) { return kind < 0 || f.entry.kind === kind; })
      .sort(function (a, b) { return b.value - a.value; }).map(function (f) { return f.entry; });
    kindBar.querySelectorAll("button").forEach(function (button, i) {
      button.setAttribute("aria-pressed", i - 1 === kind ? "true" : "false");
      button.disabled = i > 0 && !counts[i - 1];
      button.lastChild.textContent = words.length ? (i === 0 ? found.length : counts[i - 1]) : "";
    });
    list.textContent = ""; list.scrollTop = 0; shown = 0; note.hidden = true;
    if (!words.length) { showNote(WORDS.start, EXAMPLES); } else if (!results.length) { showNote(WORDS.none); }
    addRows(); setActive(0, false);
  }

  // ------------------------------------------------------------------ the window
  var GLASS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>';
  function makeDialog() {
    dialog = document.createElement("dialog");
    dialog.className = "rtsearch"; dialog.setAttribute("aria-label", WORDS.wide);
    dialog.innerHTML = '<div class="se-head">' + GLASS + '<input type="text" role="combobox" aria-expanded="true" aria-controls="se-list" autocomplete="off" spellcheck="false" enterkeyhint="go">' +
      '<button type="button" class="se-close">Esc</button></div><div class="se-kinds"></div><div class="se-note" hidden></div><ul class="se-list" id="se-list" role="listbox"></ul>' +
      '<div class="se-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> ' + WORDS.move + "</span><span><kbd>Enter</kbd> " + WORDS.open + "</span><span><kbd>" + KEY + "</kbd></span></div>";
    input = dialog.querySelector("input"); list = dialog.querySelector(".se-list"); note = dialog.querySelector(".se-note"); kindBar = dialog.querySelector(".se-kinds");
    input.placeholder = WORDS.placeholder; input.setAttribute("aria-label", WORDS.wide); list.setAttribute("aria-label", WORDS.wide);
    dialog.querySelector(".se-close").setAttribute("aria-label", WORDS.close);
    [WORDS.all].concat(WORDS.kinds).forEach(function (name, i) {
      var button = document.createElement("button");
      button.type = "button"; button.textContent = name; button.appendChild(document.createElement("span"));
      button.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      button.onclick = function () { kind = i - 1; search(); input.focus(); };
      kindBar.appendChild(button);
    });
    dialog.querySelector(".se-close").onclick = function () { dialog.close(); };
    input.addEventListener("input", search);
    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setActive(active + (event.key === "ArrowDown" ? 1 : -1), true); }
      if (event.key === "Enter" && event.target === input) {
        var row = list.querySelector(".on a");
        if (row) { event.preventDefault(); row.click(); }
      }
      event.stopPropagation(); // the keys of the page below
    });
    list.addEventListener("mousemove", function (event) {
      var row = event.target.closest("[role=option]");
      if (row && !row.classList.contains("on")) { setActive(+row.id.slice(3), false); }
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog || event.target.closest(".se-list a")) { dialog.close(); } // beside the window, or a result on this page
    });
    document.body.appendChild(dialog);
  }
  function loadIndex() {
    if (index) { search(); return; }
    showNote(WORDS.loading);
    var script = document.createElement("script");
    script.src = FOLDER + "Index." + language + ".js?v=" + VERSION;
    script.onload = function () { index = window.RtSearchIndex.map(prepare); delete window.RtSearchIndex; search(); };
    script.onerror = function () { script.remove(); showNote(WORDS.failed); };
    document.head.appendChild(script);
  }
  function open() {
    if (!dialog) { makeDialog(); }
    if (dialog.open) { return; }
    if (!input.value) { try { input.value = sessionStorage.getItem(KEPT_KEY) || ""; } catch (e) { /* private tab */ } }
    dialog.showModal(); input.focus(); input.select();
    loadIndex();
  }

  // ------------------------------------------------------------------ the button and the keys
  function makeButton(className, html) {
    var button = document.createElement("button");
    button.type = "button"; button.className = className + " searchbtn"; button.innerHTML = html;
    button.title = WORDS.wide + " (Ctrl+K)"; button.setAttribute("aria-label", WORDS.wide); button.onclick = open;
    return button;
  }
  function addSource() {
    var footer = document.querySelector("footer");
    if (!footer) { return; }
    var line = document.createElement("span");
    line.className = "rtsource"; line.textContent = WORDS.source + SOURCE;
    footer.appendChild(line);
  }
  function addButtons() {
    addSource();
    var style = document.createElement("link");
    style.rel = "stylesheet"; style.href = FOLDER + "Search.css?v=" + VERSION;
    document.head.appendChild(style);
    var bar = document.querySelector("nav .barbtns"), brand = document.querySelector(".rail .brand"), phone = document.querySelector(".bar .lang");
    if (bar) { bar.insertBefore(makeButton("themebtn langbtn", GLASS + "<span> " + WORDS.button + "</span>"), bar.firstChild); }
    if (brand) { brand.parentNode.insertBefore(makeButton("", GLASS + "<span>" + WORDS.wide + "</span><kbd>" + KEY + "</kbd>"), brand.nextSibling); }
    if (phone) { phone.parentNode.insertBefore(makeButton("icon", GLASS), phone); }
  }
  document.addEventListener("keydown", function (event) {
    var isTyping = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable;
    var isShortcut = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k";
    if (isShortcut || (event.key === "/" && !isTyping && !document.getElementById("q"))) { event.preventDefault(); open(); }
  });
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", addButtons); } else { addButtons(); }
})();
