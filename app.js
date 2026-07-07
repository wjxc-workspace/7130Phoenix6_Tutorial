/* =========================================================================
   CTRE Phoenix 6 Tutorial — behaviour
   · builds the top bar + sidebar (single source of truth for navigation)
   · global Java/Python toggle, persisted in localStorage across pages
   · copy buttons, collapsible imports, lightweight syntax highlighting
   ========================================================================= */
(function () {
  "use strict";

  var PAGES = [
    { n: 1, file: "index.html",        title: "Overview & Setup" },
    { n: 2, file: "tuner-x.html",      title: "Tuner X — Connect & Explore" },
    { n: 3, file: "open-loop.html",    title: "Running a Motor (Open Loop)" },
    { n: 4, file: "configuring.html",  title: "Configuring a Motor" },
    { n: 5, file: "sensors.html",      title: "Reading Sensor Data" },
    { n: 6, file: "motion-magic.html", title: "MotionMagic (Closed Loop)" }
  ];

  var LANG_KEY = "ctre-lang";
  var current = document.body.getAttribute("data-page");
  current = current ? parseInt(current, 10) : 1;

  /* ---------------- language state ------------------------------------ */
  function getLang() {
    var v;
    try { v = localStorage.getItem(LANG_KEY); } catch (e) { v = null; }
    return v === "python" ? "python" : "java";
  }
  function setLang(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    applyLang(lang);
  }
  function applyLang(lang) {
    // code blocks
    var blocks = document.querySelectorAll("figure.code");
    for (var i = 0; i < blocks.length; i++) {
      var fig = blocks[i];
      var pres = fig.querySelectorAll("pre.code__pre");
      var shown = null;
      for (var j = 0; j < pres.length; j++) {
        var isMatch = pres[j].getAttribute("data-lang") === lang;
        pres[j].hidden = !isMatch;
        if (isMatch) shown = pres[j];
      }
      // fall back to first pre if this block has no version in the chosen language
      if (!shown && pres.length) { pres[0].hidden = false; shown = pres[0]; }
      var label = fig.querySelector(".code__lang-name");
      if (label && shown) label.textContent = shown.getAttribute("data-label") || labelFor(shown.getAttribute("data-lang"));
    }
    // toggle buttons
    var btns = document.querySelectorAll(".langtoggle__btn");
    for (var k = 0; k < btns.length; k++) {
      btns[k].setAttribute("aria-pressed", btns[k].getAttribute("data-lang") === lang ? "true" : "false");
    }
    document.body.setAttribute("data-lang", lang);
  }
  function labelFor(l) { return l === "python" ? "Python" : "Java"; }

  /* ---------------- top bar ------------------------------------------- */
  function buildTopbar() {
    var bar = document.createElement("header");
    bar.className = "topbar";
    bar.innerHTML =
      '<button class="menu-btn" aria-label="Toggle navigation">☰</button>' +
      '<a class="topbar__brand" href="index.html">' +
        '<span class="topbar__logo">P6</span>' +
        '<span>CTRE Phoenix&nbsp;6 Tutorial<small>FRC · TalonFX · CANcoder · Pigeon2 · CANrange</small></span>' +
      '</a>' +
      '<span class="topbar__spacer"></span>' +
      '<div class="langtoggle">' +
        '<span class="langtoggle__seg" role="group" aria-label="Code language">' +
          '<button class="langtoggle__btn" data-lang="java" type="button">Java</button>' +
          '<button class="langtoggle__btn" data-lang="python" type="button">Python</button>' +
        '</span>' +
        '<span class="langinfo">' +
          '<button class="langinfo__btn" type="button" aria-label="About the language toggle">i</button>' +
          '<div class="langinfo__pop" hidden>' +
            '<strong>Java is the default</strong> — the repository, the code the agent writes, ' +
            'the review step, and the deploy are all Java. Flip to <strong>Python</strong> to meet a ' +
            'concept in a language you already know, then flip back to Java — that’s the code you ' +
            'actually review. The Python snippets are <strong>illustrative only</strong>: validated ' +
            'against the official phoenix6 Python API docs, not compiled against the team repository.' +
          '</div>' +
        '</span>' +
      '</div>';
    document.body.insertBefore(bar, document.body.firstChild);

    // menu
    bar.querySelector(".menu-btn").addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
    });
    // language buttons
    var lbtns = bar.querySelectorAll(".langtoggle__btn");
    for (var i = 0; i < lbtns.length; i++) {
      lbtns[i].addEventListener("click", function () {
        setLang(this.getAttribute("data-lang"));
      });
    }
    // info popover
    var infoBtn = bar.querySelector(".langinfo__btn");
    var pop = bar.querySelector(".langinfo__pop");
    infoBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      pop.hidden = !pop.hidden;
    });
    document.addEventListener("click", function (e) {
      if (!pop.hidden && !pop.contains(e.target) && e.target !== infoBtn) pop.hidden = true;
    });
  }

  /* ---------------- sidebar ------------------------------------------- */
  function buildSidebar() {
    var nav = document.createElement("nav");
    nav.className = "sidebar";
    nav.setAttribute("aria-label", "Tutorial pages");
    var html = '<div class="sidebar__label">Course</div><ul class="nav">';
    for (var i = 0; i < PAGES.length; i++) {
      var p = PAGES[i];
      var cur = p.n === current ? ' aria-current="page"' : "";
      html +=
        '<li class="nav__item">' +
          '<a class="nav__link" href="' + p.file + '"' + cur + '>' +
            '<span class="nav__num">' + p.n + '</span>' +
            '<span>' + p.title + '</span>' +
          '</a>' +
        '</li>';
    }
    html += "</ul>";
    nav.innerHTML = html;
    document.body.insertBefore(nav, document.body.firstChild.nextSibling);

    var scrim = document.createElement("div");
    scrim.className = "scrim";
    scrim.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
    document.body.appendChild(scrim);
  }

  /* ---------------- breadcrumb + pager -------------------------------- */
  function buildChrome() {
    var page = document.querySelector(".page");
    if (!page) return;

    var cur = PAGES[current - 1];
    var crumb = document.createElement("nav");
    crumb.className = "breadcrumb";
    crumb.setAttribute("aria-label", "Breadcrumb");
    crumb.innerHTML =
      '<a href="index.html">Home</a>' +
      '<span aria-hidden="true">/</span>' +
      'Page ' + cur.n + ' — ' + cur.title;
    page.insertBefore(crumb, page.firstChild);

    var prev = PAGES[current - 2];
    var next = PAGES[current];
    var pager = document.createElement("nav");
    pager.className = "pager";
    pager.setAttribute("aria-label", "Pagination");
    pager.innerHTML =
      (prev
        ? '<a class="pager__link pager__link--prev" href="' + prev.file + '">' +
            '<div class="pager__dir">‹ Previous</div><div class="pager__ttl">' + prev.title + '</div></a>'
        : '<span class="pager__link pager__link--empty"></span>') +
      (next
        ? '<a class="pager__link pager__link--next" href="' + next.file + '">' +
            '<div class="pager__dir">Next ›</div><div class="pager__ttl">' + next.title + '</div></a>'
        : '<span class="pager__link pager__link--empty"></span>');
    page.appendChild(pager);
  }

  /* ---------------- syntax highlighting ------------------------------- */
  var JAVA_KW = mkset("new import package class interface enum public private protected static final abstract void int long short byte double float boolean char var return if else for while do switch case break continue this super true false null extends implements throws try catch");
  var PY_KW  = mkset("from import def class return if elif else for while in and or not is None True False self as with pass lambda global nonlocal yield try except finally raise assert del");
  var JAVA_LIT = mkset("true false null");
  var PY_LIT   = mkset("True False None");

  function mkset(s) { var o = {}, a = s.split(" "); for (var i = 0; i < a.length; i++) o[a[i]] = 1; return o; }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function highlight(code, lang) {
    var kw = lang === "python" ? PY_KW : JAVA_KW;
    var lit = lang === "python" ? PY_LIT : JAVA_LIT;
    var re = /(\/\/[^\n]*|#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|([^\s\w$])/g;
    var out = "", m, last = 0;
    while ((m = re.exec(code))) {
      if (m.index > last) out += esc(code.slice(last, m.index));
      last = re.lastIndex;
      if (m[1] != null)      out += '<span class="t-cmt">'  + esc(m[1]) + "</span>";
      else if (m[2] != null) out += '<span class="t-str">'  + esc(m[2]) + "</span>";
      else if (m[3] != null) out += '<span class="t-num">'  + esc(m[3]) + "</span>";
      else if (m[4] != null) {
        var w = m[4];
        if (lit[w])                    out += '<span class="t-lit">'  + esc(w) + "</span>";
        else if (kw[w])                out += '<span class="t-kw">'   + esc(w) + "</span>";
        else if (/^[A-Z]/.test(w))     out += '<span class="t-type">' + esc(w) + "</span>";
        else                           out += esc(w);
      } else {
        out += esc(m[0]);
      }
    }
    if (last < code.length) out += esc(code.slice(last));
    return out;
  }

  function paintCode() {
    var pres = document.querySelectorAll("figure.code pre.code__pre");
    for (var i = 0; i < pres.length; i++) {
      var pre = pres[i];
      var codeEl = pre.querySelector("code");
      if (!codeEl || codeEl.getAttribute("data-hl") === "1") continue;
      var raw = codeEl.textContent;
      codeEl.setAttribute("data-raw", raw);
      codeEl.innerHTML = highlight(raw, pre.getAttribute("data-lang"));
      codeEl.setAttribute("data-hl", "1");
    }
  }

  /* ---------------- copy buttons -------------------------------------- */
  function wireCopyButtons() {
    var figs = document.querySelectorAll("figure.code");
    for (var i = 0; i < figs.length; i++) {
      (function (fig) {
        var btn = fig.querySelector(".code__copy");
        if (!btn) return;
        btn.addEventListener("click", function () {
          var pre = fig.querySelector("pre.code__pre:not([hidden])");
          if (!pre) return;
          var codeEl = pre.querySelector("code");
          var text = codeEl.getAttribute("data-raw") || codeEl.textContent;
          copyText(text, btn);
        });
      })(figs[i]);
    }
  }
  function copyText(text, btn) {
    function done() {
      var old = btn.textContent;
      btn.textContent = "Copied!";
      btn.classList.add("is-done");
      setTimeout(function () { btn.textContent = old; btn.classList.remove("is-done"); }, 1400);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }
  function legacyCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------------- lightbox (click a figure to view full-screen) ----- */
  function buildLightbox() {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML =
      '<button class="lightbox__close" type="button" aria-label="Close">✕</button>' +
      '<img class="lightbox__img" alt="">' +
      '<div class="lightbox__cap"></div>';
    document.body.appendChild(box);

    var img = box.querySelector(".lightbox__img");
    var cap = box.querySelector(".lightbox__cap");

    function open(src, alt, caption) {
      img.src = src;
      img.alt = alt || "";
      cap.textContent = caption || "";
      box.classList.add("is-open");
    }
    function close() { box.classList.remove("is-open"); img.src = ""; }

    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    box.querySelector(".lightbox__close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

    var wraps = document.querySelectorAll(".fig__img-wrap");
    for (var i = 0; i < wraps.length; i++) {
      (function (wrap) {
        var im = wrap.querySelector("img");
        if (!im) return;
        wrap.setAttribute("tabindex", "0");
        wrap.setAttribute("role", "button");
        wrap.setAttribute("aria-label", "View image full-screen");
        var cell = wrap.closest(".fig__grid") ? wrap.parentElement.querySelector(".fig__cell-cap") : null;
        var figcap = wrap.closest("figure.fig");
        figcap = figcap ? figcap.querySelector(":scope > figcaption") : null;
        function trigger() {
          open(im.src, im.alt, (cell && cell.textContent) || (figcap && figcap.textContent) || im.alt);
        }
        wrap.addEventListener("click", trigger);
        wrap.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); trigger(); }
        });
      })(wraps[i]);
    }
  }

  /* ---------------- init ---------------------------------------------- */
  buildTopbar();
  buildSidebar();
  buildChrome();
  paintCode();
  wireCopyButtons();
  applyLang(getLang());
  buildLightbox();
})();
