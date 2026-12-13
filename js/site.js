(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var nodes = document.querySelectorAll("[data-reveal]");
  if (nodes.length) {
    if (reduce || !("IntersectionObserver" in window)) {
      nodes.forEach(function (node) { node.classList.add("is-in"); });
    } else {
      var revealCb = function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          obs.unobserve(entry.target);
        });
      };
      var reveal = new IntersectionObserver(revealCb, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
      // Very tall sections can never show 12% of themselves on short phone screens, so reveal them once a small fixed slice is visible.
      var revealTall = new IntersectionObserver(revealCb, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
      var pick = function (node) {
        var limit = (window.innerHeight || document.documentElement.clientHeight) * 0.92 / 0.12 * 0.8;
        return node.getBoundingClientRect().height > limit ? revealTall : reveal;
      };
      nodes.forEach(function (node) { pick(node).observe(node); });
      window.addEventListener("load", function () {
        nodes.forEach(function (node) {
          if (node.classList.contains("is-in") || pick(node) !== revealTall) return;
          reveal.unobserve(node);
          revealTall.unobserve(node);
          revealTall.observe(node);
        });
      });
    }
  }

  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var scroller = root.querySelector("[data-carousel-track]");
    var prev = root.querySelector("[data-carousel-prev]");
    var next = root.querySelector("[data-carousel-next]");
    if (!scroller || !prev || !next) return;

    var amount = function () {
      var card = scroller.querySelector(".t-card");
      if (!card) return Math.max(240, scroller.clientWidth * 0.8);
      var styles = window.getComputedStyle(scroller);
      var gap = parseFloat(styles.columnGap || styles.gap) || 16;
      return card.getBoundingClientRect().width + gap;
    };

    var update = function () {
      var max = scroller.scrollWidth - scroller.clientWidth;
      prev.disabled = scroller.scrollLeft <= 2;
      next.disabled = scroller.scrollLeft >= max - 2;
    };

    var step = function (dir) {
      scroller.scrollBy({
        left: dir * amount(),
        behavior: reduce ? "auto" : "smooth"
      });
    };

    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  var bar = document.querySelector(".sticky-contact");
  var photo = document.querySelector(".hero-photo");
  var inline = document.querySelector(".mobile-contact");
  var scroller = document.querySelector(".page-scroll");
  if (bar) {
    var dock = 68;
    var popped = false;
    try { popped = sessionStorage.getItem("boCallPop") === "1"; } catch (e) {}
    var sync = function () {
      var mobile = window.matchMedia("(max-width: 899px)").matches;
      if (!mobile) {
        bar.classList.remove("is-visible");
        if (header) header.classList.remove("is-scrolled");
        document.body.classList.remove("has-sticky");
        return;
      }
      var y = Math.max(window.scrollY || 0, scroller ? scroller.scrollTop : 0);
      var show = y > 40;
      if (header) header.classList.toggle("is-scrolled", show);
      var was = bar.classList.contains("is-visible");
      bar.classList.toggle("is-visible", show);
      if (show && !was && !reduce && !popped) {
        popped = true;
        try { sessionStorage.setItem("boCallPop", "1"); } catch (e) {}
        bar.classList.remove("is-popping");
        void bar.offsetWidth;
        bar.classList.add("is-popping");
      }
      document.body.classList.toggle("has-sticky", show);
    };
    if (scroller) scroller.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("pageshow", sync);
    window.addEventListener("orientationchange", sync);
    bar.addEventListener("animationend", function (e) { if (e.target === bar) bar.classList.remove("is-popping"); });
    sync();
  }
})();

(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function headerOffset() {
    var h = document.querySelector(".site-header");
    return (h ? h.getBoundingClientRect().height : 0) + 12;
  }
  function goTo(id, smooth) {
    var el = document.getElementById(id);
    if (!el) return false;
    el.classList.add("is-in");
    var reveal = el.closest && el.closest("[data-reveal]");
    if (reveal) reveal.classList.add("is-in");
    var y = 0, n = el;
    while (n) { y += n.offsetTop; n = n.offsetParent; }
    var top = y - headerOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduce ? "smooth" : "auto" });
    return true;
  }
  var hashIds = ["our-story", "choose-your-plan"];
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href*='#']") : null;
    if (!a) return;
    var url = new URL(a.getAttribute("href"), location.href);
    var id = (url.hash || "").replace("#", "");
    if (hashIds.indexOf(id) === -1) return;
    if (url.pathname.replace(/index\.html$/, "") !== location.pathname.replace(/index\.html$/, "")) return;
    if (!document.getElementById(id)) return;
    e.preventDefault();
    var t = document.getElementById("nav-toggle");
    if (t) t.checked = false;
    goTo(id, true);
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  });
  (function () {
    var id = (location.hash || "").replace("#", "");
    if (hashIds.indexOf(id) === -1) return;
    var land = function () { goTo(id, false); };
    land();
    window.addEventListener("load", function () { land(); setTimeout(land, 350); setTimeout(land, 800); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(land);
  })();
})();
(function () {
  document.querySelectorAll("[data-gallery]").forEach(function (g) {
    var track = g.querySelector("[data-gallery-track]");
    if (!track) return;
    var slides = track.children;
    var thumbs = g.querySelectorAll("[data-gallery-go]");
    function idx() { return Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); }
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
    }
    function mark() {
      var i = idx();
      thumbs.forEach(function (t, k) { t.classList.toggle("is-active", k === i); });
    }
    thumbs.forEach(function (t) { t.addEventListener("click", function () { go(+t.getAttribute("data-gallery-go")); }); });
    var p = g.querySelector("[data-gallery-prev]"), n = g.querySelector("[data-gallery-next]");
    if (p) p.addEventListener("click", function () { go(idx() - 1); });
    if (n) n.addEventListener("click", function () { go(idx() + 1); });
    track.addEventListener("scroll", function () { window.requestAnimationFrame(mark); }, { passive: true });
    mark();
  });
})();

/* Our Services dropdown: modern browsers do not paint closed <details>
   content, so :hover { display:flex } alone never shows the menu. */
(function () {
  var mq = window.matchMedia("(min-width: 1000px)");
  function isDesktop() { return mq.matches; }
  function bind(details) {
    if (details.getAttribute("data-nav-bound") === "1") return;
    details.setAttribute("data-nav-bound", "1");
    var summary = details.querySelector("summary");
    function show() {
      if (isDesktop()) details.open = true;
    }
    function hide(e) {
      if (!isDesktop()) return;
      if (e && e.relatedTarget && details.contains(e.relatedTarget)) return;
      details.open = false;
    }
    details.addEventListener("mouseenter", show);
    details.addEventListener("mouseleave", hide);
    details.addEventListener("focusin", show);
    details.addEventListener("focusout", hide);
    if (summary) {
      summary.addEventListener("click", function (e) {
        // Desktop is hover/focus; don't let a click toggle open off.
        // Mobile should keep the service links visible in the drawer.
        e.preventDefault();
        details.open = true;
      });
    }
    function sync() {
      if (!isDesktop()) details.open = true;
    }
    if (mq.addEventListener) mq.addEventListener("change", sync);
    else if (mq.addListener) mq.addListener(sync);
    sync();
  }
  document.querySelectorAll(".nav-details").forEach(bind);
})();

/* Homepage testimonials: clamp long quotes and keep card heights even. */
(function () {
  var root = document.querySelector("[data-review-clamp]");
  if (!root) return;
  var grid = root.querySelector("[data-carousel-track]");
  if (!grid) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function cards() {
    return Array.prototype.slice.call(grid.querySelectorAll(".t-card"));
  }

  function quoteOf(card) {
    return card.querySelector(".t-quote");
  }

  function ensureToggle(card) {
    var quote = quoteOf(card);
    if (!quote) return null;
    var btn = card.querySelector(".t-read-more");
    if (btn) return btn;
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "t-read-more";
    btn.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "Read more";
    quote.insertAdjacentElement("afterend", btn);
    btn.addEventListener("click", function () {
      var open = card.classList.toggle("is-expanded");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Read less" : "Read more";
      equalize();
    });
    return btn;
  }

  function overflows(quote) {
    return quote.scrollHeight - quote.clientHeight > 1;
  }

  function syncToggles() {
    cards().forEach(function (card) {
      var quote = quoteOf(card);
      if (!quote) return;
      var btn = ensureToggle(card);
      var expanded = card.classList.contains("is-expanded");
      if (expanded) {
        btn.hidden = false;
        return;
      }
      btn.hidden = !overflows(quote);
    });
  }

  function equalize() {
    var list = cards();
    grid.style.alignItems = "flex-start";
    list.forEach(function (card) {
      card.style.minHeight = "";
    });
    var expanded = list.map(function (card) { return card.classList.contains("is-expanded"); });
    list.forEach(function (card) { card.classList.remove("is-expanded"); });
    syncToggles();
    var max = 0;
    list.forEach(function (card) {
      max = Math.max(max, card.getBoundingClientRect().height);
    });
    expanded.forEach(function (on, i) { if (on) list[i].classList.add("is-expanded"); });
    if (max > 0) {
      list.forEach(function (card) { card.style.minHeight = Math.round(max) + "px"; });
    }
    syncToggles();
  }

  var timer;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(equalize, 50);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(equalize).catch(equalize);
  }
  window.addEventListener("load", equalize);
  window.addEventListener("resize", schedule);
  equalize();
})();

/* Lead forms: load the endpoint config, the price logic and the form wiring on pages that have a form. */
(function () {
  if (!document.querySelector("form.estimate")) return;
  var me = document.querySelector('script[src*="js/site.js"]');
  var base = me ? me.src.replace(/js\/site\.js.*$/, "") : "";
  var V = "1812061044";
  function add(src, cb) { var s = document.createElement("script"); s.src = base + src + "?v=" + V; s.onload = cb || null; document.head.appendChild(s); }
  add("js/bo-config.js", function () { add("js/bo-quote.js", function () { add("js/forms.js"); }); });
})();
