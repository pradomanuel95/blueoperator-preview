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
      // threshold 0: reveal as soon as any part of a section is visible. A percentage threshold (formerly 0.12)
      // can never be reached by a very tall section on a short phone screen, which left it blank.
      var reveal = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          reveal.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
      nodes.forEach(function (node) { reveal.observe(node); });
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
    var isEs = (document.documentElement.lang || "").toLowerCase().indexOf("es") === 0;
    btn.textContent = isEs ? "Leer m\u00e1s" : "Read more";
    quote.insertAdjacentElement("afterend", btn);
    btn.addEventListener("click", function () {
      var open = card.classList.toggle("is-expanded");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? (isEs ? "Leer menos" : "Read less") : (isEs ? "Leer m\u00e1s" : "Read more");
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
  var V = "2612271850";
  function add(src, cb) { var s = document.createElement("script"); s.src = base + src + "?v=" + V; s.onload = cb || null; document.head.appendChild(s); }
  add("js/bo-config.js", function () { add("js/bo-quote.js", function () { add("js/forms.js"); }); });
})();

/* Google Ads $100 off top bar (Dec 19, 2026). Shows a slim bar above the header ONLY when the visit
   arrived with ?promo=100, ?promo=google100 or ?coupon=GOOGLE100 (case-insensitive), and keeps it for the
   same browser tab via sessionStorage. Visitors without that trigger get no bar, no styles and no DOM change.
   The quote form's existing "Coupon Code" field is filled with GOOGLE100 (only if empty), which js/forms.js
   already sends as payload.coupon, and a "Coupon code GOOGLE100 applied" note (same style as WINTER100 on
   /services/) is shown under the form title on Step 1. */
(function () {
  'use strict';
  var KEY = 'boPromo100', CODE = 'GOOGLE100', active = false, fromUrl = false;
  try {
    var qs = new URLSearchParams(location.search), p = '', c = '';
    qs.forEach(function (v, k) {
      k = k.toLowerCase(); v = String(v || '').trim().toLowerCase();
      if (k === 'promo' && !p) p = v;
      if (k === 'coupon' && !c) c = v;
    });
    if (p === '100' || p === 'google100' || c === 'google100') { fromUrl = true; active = true; try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }
  } catch (e) {}
  if (!active) { try { active = sessionStorage.getItem(KEY) === '1'; } catch (e) {} }
  if (!active) return;

  var css = '' +
    '.bo-promo-bar{background:#16324a;color:#fff;font-family:inherit;border-bottom:3px solid #ffc107;position:sticky;top:0;z-index:42}' +
    '.bo-promo-inner{width:min(var(--wrap,1180px),calc(100% - 32px));margin:0 auto;display:flex;align-items:center;justify-content:center;gap:6px 12px;flex-wrap:wrap;padding:8px 0;text-align:center;line-height:1.3}' +
    '.bo-promo-offer{display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:15px;letter-spacing:.01em;color:#fff}' +
    '.bo-promo-badge{display:inline-block;background:#ffc107;color:#16324a;font-weight:800;font-size:13px;line-height:1;padding:4px 8px;border-radius:4px;white-space:nowrap}' +
    '.bo-promo-note{font-size:14px;font-weight:500;color:#e7f0f7}' +
    '.bo-promo-note a{color:#ffc107;font-weight:700;text-decoration:underline;text-underline-offset:2px}' +
    '.bo-promo-claim{display:none}.bo-promo-short{display:none}' +
    '.bo-promo-coupon-note{margin:0 0 12px;padding:8px 12px;border-radius:6px;background:#FFF6DC;border:1px solid #FEC02E;color:#1C4967;font-weight:bold;text-align:center}' +
    '@media (max-width:599px){.bo-promo-inner{padding:7px 0;gap:3px 8px}.bo-promo-offer{font-size:13.5px;flex-wrap:wrap;justify-content:center;gap:4px 7px}.bo-promo-badge{font-size:12px;padding:4px 7px}.bo-promo-note{font-size:12.5px;flex-basis:100%}' +
    /* Scrolled on a phone: one tight line, $100 OFF badge + weekly pool service + Claim. */
    '.bo-promo-bar.is-compact .bo-promo-inner{flex-wrap:nowrap;padding:5px 0;gap:0 8px;white-space:nowrap}' +
    '.bo-promo-bar.is-compact .bo-promo-note{display:none}.bo-promo-bar.is-compact .bo-promo-full{display:none}.bo-promo-bar.is-compact .bo-promo-short{display:inline}' +
    '.bo-promo-bar.is-compact .bo-promo-offer{font-size:13.5px;gap:7px}' +
    '.bo-promo-bar.is-compact .bo-promo-badge{font-size:12px;padding:4px 7px}' +
    '.bo-promo-bar.is-compact .bo-promo-claim{display:inline-flex;align-items:center;color:#ffc107;font-weight:800;font-size:13.5px;text-decoration:underline;text-underline-offset:2px;padding:2px 4px;white-space:nowrap}' +
    '.bo-promo-bar.is-compact{cursor:pointer}}' +
    /* Keep the sticky site header flush under the pinned bar (0 when there is no bar). */
    '.site-header{top:var(--bo-promo-h,0px)}' +
    '.bo-promo-spacer{height:0;margin:0;padding:0;border:0;pointer-events:none}';

  function formTarget() {
    var f = document.querySelector('form.estimate:not(.cp-form)') || document.querySelector('form.estimate');
    if (!f) return null;
    return f.closest('#estimate') || f.closest('section') || f;
  }

  function buildBar() {
    if (document.querySelector('.bo-promo-bar')) return;
    var header = document.querySelector('.site-header');
    if (!header || !header.parentNode) return;
    var st = document.createElement('style');
    st.id = 'bo-promo-style';
    st.textContent = css;
    document.head.appendChild(st);
    var bar = document.createElement('div');
    bar.className = 'bo-promo-bar';
    bar.setAttribute('role', 'region');
    var isEs = (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0;
    bar.setAttribute('aria-label', isEs ? 'Oferta de Google Ads' : 'Google Ads offer');
    var target = formTarget();
    if (isEs) {
      var tailEs = target ? '<a href="#bo-quote" class="bo-promo-link">al pedir su estimado abajo</a>.' : 'al pedir su estimado abajo.';
      bar.innerHTML = '<div class="bo-promo-inner"><span class="bo-promo-offer"><span class="bo-promo-badge">$100 DE DESCUENTO</span><span class="bo-promo-full">en servicio semanal de piscina</span><span class="bo-promo-short">servicio semanal</span></span>' +
        '<span class="bo-promo-note">Se aplica autom\u00e1ticamente ' + tailEs + '</span>' +
        (target ? '<a href="#bo-quote" class="bo-promo-claim">Reclamar \u2193</a>' : '') + '</div>';
    } else {
      var tail = target ? '<a href="#bo-quote" class="bo-promo-link">when you request an estimate below</a>.' : 'when you request an estimate below.';
      bar.innerHTML = '<div class="bo-promo-inner"><span class="bo-promo-offer"><span class="bo-promo-badge">$100 OFF</span><span class="bo-promo-full">weekly pool service</span><span class="bo-promo-short">weekly pool service</span></span>' +
        '<span class="bo-promo-note">Applied automatically ' + tail + '</span>' +
        (target ? '<a href="#bo-quote" class="bo-promo-claim">Claim \u2193</a>' : '') + '</div>';
    }
    header.parentNode.insertBefore(bar, header);
    // Stop Chrome scroll anchoring from nudging scrollY when the phone bar compacts or the bottom Call/Text bar adds padding.
    document.documentElement.style.overflowAnchor = 'none';
    var spacer = document.createElement('div');
    spacer.className = 'bo-promo-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    header.parentNode.insertBefore(spacer, header);
    header.parentNode.classList.add('bo-promo-on');
    function scrollToForm() {
      var t = formTarget(); if (!t) return;
      var h = document.querySelector('.site-header');
      // Land below BOTH pinned bars: the promo bar (its height once scrolled) and the sticky header.
      var barH = bar.classList.contains('is-compact') ? bar.offsetHeight : landedBarHeight();
      var y = t.getBoundingClientRect().top + (window.scrollY || 0) - barH - (h ? h.getBoundingClientRect().height : 0) - 12;
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
      var first = t.querySelector('input[name="First name"]');
      if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (x) {} }, reduce ? 0 : 600);
    }
    function landedBarHeight() {
      // On phones the bar is compact by the time the form is reached.
      if (window.matchMedia('(max-width: 599px)').matches && compactHeight) return compactHeight;
      return bar.offsetHeight;
    }
    bar.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (!a && !bar.classList.contains('is-compact')) return;
      if (!formTarget()) return;
      e.preventDefault();
      scrollToForm();
    });
    setupSticky(bar, spacer);
  }

  /* Sticky behavior (Dec 25, 2026).
     The bar is position:sticky at top 0 and stays in normal flow, so the page never shifts when it pins.
     --bo-promo-h is the bar's current visible height; the sticky .site-header uses it as its top, so the
     header sits flush right under the bar.
     Phones (<=599px): full two-line bar at the top. Once the visitor scrolls past the same point that
     hides the header phone number and brings up the bottom Call/Text bar (scrollY > 40, see the
     .sticky-contact sync above), the bar becomes one tight line. To keep the document height unchanged
     (so the scroll position cannot bounce back and forth around the threshold), the space the bar gives
     up is kept by an empty spacer right after the bar. The header needs no adjustment: once the page has
     scrolled past 40px it is already stuck at top = compact bar height, so it sits flush under the bar. */
  var compactHeight = 0, fullHeight = 0;
  function setupSticky(bar, spacer) {
    var header = document.querySelector('.site-header');
    var scroller = document.querySelector('.page-scroll');
    var phone = window.matchMedia('(max-width: 599px)');
    var mobile = window.matchMedia('(max-width: 899px)');
    var root = document.documentElement;
    function setH() {
      root.style.setProperty('--bo-promo-h', bar.offsetHeight + 'px');
    }
    function measureCompact() {
      if (!phone.matches) return;
      var was = bar.classList.contains('is-compact');
      if (!was) bar.classList.add('is-compact');
      compactHeight = bar.offsetHeight;
      if (!was) bar.classList.remove('is-compact');
    }
    function apply() {
      var y = Math.max(window.scrollY || 0, scroller ? scroller.scrollTop : 0);
      var compact = phone.matches && mobile.matches && y > 40;
      if (compact && !compactHeight) measureCompact();
      if (compact) {
        if (!bar.classList.contains('is-compact')) {
          fullHeight = bar.offsetHeight;
          bar.classList.add('is-compact');
        }
        var diff = Math.max(0, fullHeight - bar.offsetHeight);
        // A plain spacer (not margins, which could collapse) keeps the saved space in the flow;
        // The stuck header overlaps the spacer, so the bar and header still touch.
        spacer.style.height = diff + 'px';
      } else {
        if (bar.classList.contains('is-compact')) bar.classList.remove('is-compact');
        spacer.style.height = '';
        if (phone.matches) fullHeight = bar.offsetHeight;
      }
      setH();
    }
    function onResize() { compactHeight = 0; measureCompact(); apply(); }
    if (scroller) scroller.addEventListener('scroll', apply, { passive: true });
    window.addEventListener('scroll', apply, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pageshow', apply);
    window.addEventListener('orientationchange', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
    measureCompact();
    apply();
  }
  function otherCouponInUrl() {
    if (!fromUrl && !location.search) return false;
    try {
      var qs = new URLSearchParams(location.search), other = false;
      qs.forEach(function (v, k) {
        k = k.toLowerCase();
        if (k !== 'coupon' && k !== 'promo' && k !== 'code') return;
        v = String(v || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
        if (v && v !== '100' && v !== CODE && v.length >= 5) other = true;
      });
      return other;
    } catch (e) { return false; }
  }

  function tagForms() {
    if (otherCouponInUrl()) return;   // e.g. a WINTER100 email link opened in the same tab keeps its own code
    document.querySelectorAll('form.estimate:not(.cp-form)').forEach(function (form) {
      var el = form.elements['Coupon Code'];
      if (!el || typeof el.value !== 'string') return;
      if (!el.value.trim()) el.value = CODE;
      if (el.value.trim().toUpperCase() !== CODE) return;
      var card = form.parentNode;
      if ((card && card.querySelector('.bo-coupon-note, .bo-promo-coupon-note')) || form.querySelector('.bo-promo-coupon-note')) return;
      var note = document.createElement('p');
      note.className = 'bo-promo-coupon-note';
      note.setAttribute('role', 'status');
      var isEsNote = (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0;
      note.textContent = isEsNote ? ('C\u00f3digo de cup\u00f3n ' + CODE + ' aplicado') : ('Coupon code ' + CODE + ' applied');
      var title = card && card.querySelector('.rp-form-title');
      var h3 = form.querySelector('.step-1 h3');
      if (title) title.insertAdjacentElement('afterend', note);
      else if (h3) h3.insertAdjacentElement('afterend', note);
      else form.querySelector('.estimate-card').insertBefore(note, form.querySelector('.estimate-card').firstChild);
    });
  }

  function init() { buildBar(); tagForms(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Dec 19, 2026 accessibility: Escape closes the open mobile menu and returns focus to the menu toggle. */
(function () {
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" && e.key !== "Esc") return;
    var t = document.getElementById("nav-toggle");
    if (!t || !t.checked) return;
    t.checked = false;
    var inNav = document.activeElement && document.activeElement.closest && document.activeElement.closest(".site-nav");
    if (inNav || document.activeElement === t) { try { t.focus({ preventScroll: true }); } catch (x) { t.focus(); } }
  });
})();
