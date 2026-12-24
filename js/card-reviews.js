/* Attach verified client Google reviews to matching Our Work cards.
   Add a review in assets/work-reviews.json with the card's data-job-id or data-pool-id. */
(function () {
  var script = document.currentScript;
  var DATA_URL = (script && script.getAttribute("data-src")) || "../assets/work-reviews.json";
  var GOOGLE_MARK = (script && script.getAttribute("data-google")) || "../assets/google-wordmark.png";
  var DEFAULT_GOOGLE_URL = "https://maps.app.goo.gl/84y3sJHJwKHSXsrZ8";
  var byId = {};
  var googleUrl = DEFAULT_GOOGLE_URL;
  var mounted = false;

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/`/g, "&#96;");
  }

  function safeId(id) {
    return String(id || "").replace(/[^a-zA-Z0-9_-]/g, "-");
  }

  function starsHtml(n) {
    var count = parseInt(n, 10);
    if (!(count >= 0)) count = 5;
    if (count > 5) count = 5;
    var chars = "";
    for (var i = 0; i < 5; i++) chars += i < count ? "\u2605" : "\u2606";
    return '<span class="card-review-stars" role="img" aria-label="' + count + ' out of 5 stars">' + chars + "</span>";
  }

  function reviewMarkup(id, review) {
    var panelId = "card-review-panel-" + safeId(id);
    var author = review.author || "";
    var text = String(review.text || "").trim();
    var quote = text
      ? '<blockquote class="card-review-quote"><p>\u201C' + escapeHtml(text) + "\u201D</p></blockquote>"
      : "";
    var viewLink = review.url
      ? '<p class="card-review-link"><a href="' + escapeAttr(review.url) + '" target="_blank" rel="noopener noreferrer">View on Google</a></p>'
      : "";
    return (
      '<div class="card-review">' +
        '<div class="card-review-bar">' +
          starsHtml(review.stars) +
          '<button type="button" class="card-review-toggle" aria-expanded="false" aria-controls="' + escapeAttr(panelId) + '">See review</button>' +
        "</div>" +
        '<div class="card-review-panel" id="' + escapeAttr(panelId) + '" hidden>' +
          quote +
          '<p class="card-review-by">' +
            "<span>\u2014 " + escapeHtml(author) + ", Google review</span>" +
            '<img class="card-review-google" src="' + escapeAttr(GOOGLE_MARK) + '" alt="" width="74" height="16" decoding="async">' +
          "</p>" +
          viewLink +
        "</div>" +
      "</div>"
    );
  }

  var MOBILE_MQ = window.matchMedia("(max-width: 899px)");
  var FIRST_WEEKLY_ID = "coral-gables-33146-weekly";
  var MATCHED_CHECK =
    '<svg class="card-review-matched-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">' +
      '<circle cx="8" cy="8" r="8" fill="#1f7a4d"/>' +
      '<path d="M4.4 8.2l2.3 2.3 5-5.2" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
    "</svg>";

  function isMobileReview() {
    return MOBILE_MQ.matches;
  }

  function isFirstWeeklyCard(el) {
    var card = el && el.closest ? el.closest("[data-pool-id]") : null;
    return !!(card && card.getAttribute("data-pool-id") === FIRST_WEEKLY_ID);
  }

  function isAlwaysOpen(el) {
    return !!(el && el.closest && el.closest("[data-reviews-open]"));
  }

  function addMatchedBadge(card, id) {
    if (!card || card.querySelector(".card-review-matched")) return;
    var badge = document.createElement("p");
    badge.className = "card-review-matched";
    badge.innerHTML = MATCHED_CHECK + "<span>Matched review</span>";
    var facts = card.querySelector(".recent-work-facts");
    if (facts && facts.parentNode) {
      var row = document.createElement("div");
      row.className = "card-review-specs";
      facts.parentNode.insertBefore(row, facts);
      row.appendChild(facts);
      row.appendChild(badge);
    } else {
      var review = card.querySelector(".card-review");
      if (review && review.parentNode) review.parentNode.insertBefore(badge, review);
      else card.appendChild(badge);
    }
  }

  function applyExpanded(btn, open) {
    var panelId = btn.getAttribute("aria-controls");
    var panel = panelId ? document.getElementById(panelId) : null;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "Hide review" : "See review";
    if (panel) {
      if (open) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    }
    var card = btn.closest(".recent-work-job, .serviced-pools-card");
    if (card) card.classList.toggle("is-review-open", open);
  }

  function setExpanded(btn, open) {
    if (isMobileReview() || isAlwaysOpen(btn)) return;
    btn.setAttribute("data-user-open", open ? "true" : "false");
    applyExpanded(btn, open);
  }

  function syncReviewLayout() {
    var mobile = isMobileReview();
    document.querySelectorAll(".card-review-toggle").forEach(function (btn) {
      if (mobile || isAlwaysOpen(btn)) {
        applyExpanded(btn, true);
        btn.setAttribute("hidden", "");
        btn.setAttribute("tabindex", "-1");
      } else {
        btn.removeAttribute("hidden");
        btn.removeAttribute("tabindex");
        var user = btn.getAttribute("data-user-open");
        var open = user === "true" || (user == null && isFirstWeeklyCard(btn));
        applyExpanded(btn, open);
      }
    });
  }

  function mountCard(card, id, review) {
    if (!card || card.querySelector(".card-review")) return;
    var caption = card.querySelector(".recent-work-caption") || card;
    var wrap = document.createElement("div");
    wrap.innerHTML = reviewMarkup(id, review);
    caption.appendChild(wrap.firstChild);
    addMatchedBadge(card, id);
    var section = card.closest("section");
    if (section) addSectionNote(section);
    syncReviewLayout();
  }

  function addSectionNote(section) {
    if (!section || section.querySelector(".card-reviews-note")) return;
    if (section.hasAttribute("data-reviews-open") || section.hasAttribute("data-skip-review-note")) return;
    var root = section.querySelector(".wrap") || section;
    var p = document.createElement("p");
    p.className = "card-reviews-note";
    p.innerHTML =
      "Some cards include a Google review from that client. " +
      '<a href="' + escapeAttr(googleUrl) + '" target="_blank" rel="noopener noreferrer">See all our reviews on Google</a>';
    var sub = root.querySelector(".recent-work-sub");
    var title = root.querySelector("h2");
    if (sub) sub.insertAdjacentElement("afterend", p);
    else if (title) title.insertAdjacentElement("afterend", p);
    else root.insertBefore(p, root.firstChild);
  }

  function scan() {
    Object.keys(byId).forEach(function (id) {
      var nodes = document.querySelectorAll(
        '[data-job-id="' + id + '"], [data-pool-id="' + id + '"]'
      );
      for (var i = 0; i < nodes.length; i++) mountCard(nodes[i], id, byId[id]);
    });
  }

  function start(data) {
    googleUrl = (data && data.googleUrl) || DEFAULT_GOOGLE_URL;
    var list = (data && data.reviews) || [];
    byId = {};
    list.forEach(function (review) {
      if (review && review.id) byId[review.id] = review;
    });
    if (!Object.keys(byId).length) return;
    scan();
    if (mounted) return;
    mounted = true;
    document.addEventListener("click", function (event) {
      var btn = event.target.closest(".card-review-toggle");
      if (!btn || isMobileReview() || isAlwaysOpen(btn)) return;
      event.preventDefault();
      var open = btn.getAttribute("aria-expanded") !== "true";
      setExpanded(btn, open);
    });
    if (MOBILE_MQ.addEventListener) MOBILE_MQ.addEventListener("change", syncReviewLayout);
    else if (MOBILE_MQ.addListener) MOBILE_MQ.addListener(syncReviewLayout);
    syncReviewLayout();
    var main = document.querySelector("main") || document.body;
    var timer = null;
    var observer = new MutationObserver(function () {
      if (timer) clearTimeout(timer);
      timer = setTimeout(scan, 50);
    });
    observer.observe(main, { childList: true, subtree: true });
  }

  function load() {
    fetch(DATA_URL, { credentials: "same-origin" })
      .then(function (res) {
        if (!res.ok) throw new Error("work-reviews.json " + res.status);
        return res.json();
      })
      .then(start)
      .catch(function () { start({ googleUrl: DEFAULT_GOOGLE_URL, reviews: [] }); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", load);
  } else {
    load();
  }
})();
