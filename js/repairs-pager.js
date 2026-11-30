/* Paginates the Our Work repairs grid. All cards stay in the HTML; this only toggles visibility. */
(function () {
  var section = document.getElementById("repairs") || document.getElementById("repairs-work");
  var grid = section && section.querySelector(".repairs-work-grid");
  var pager = document.getElementById("repairs-work-pager");
  if (!grid || !pager) return;

  var PAGE_SIZE = 6;
  var GAP = 16;
  var cards = Array.prototype.slice.call(grid.querySelectorAll(":scope > .recent-work-job"));
  var pageCount = Math.ceil(cards.length / PAGE_SIZE);
  if (pageCount < 2) return;

  var current = 1;

  function show(page) {
    if (page < 1 || page > pageCount) return;
    current = page;
    cards.forEach(function (card, i) {
      var p = Math.floor(i / PAGE_SIZE) + 1;
      if (p === page) card.removeAttribute("hidden");
      else card.setAttribute("hidden", "");
    });
    var buttons = pager.querySelectorAll("button[data-page]");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var n = btn.getAttribute("data-page");
      if (n === "prev") {
        btn.disabled = page === 1;
      } else if (n === "next") {
        btn.disabled = page === pageCount;
      } else if (/^\d+$/.test(n)) {
        if (Number(n) === page) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      }
    }
  }

  function headerOffset() {
    var header = document.querySelector(".site-header");
    if (!header) return GAP;
    var box = header.getBoundingClientRect();
    return Math.max(0, Math.round(box.bottom)) + GAP;
  }

  function scrollSectionToTop() {
    var target = document.getElementById("repairs-work-title") || section;
    var y = window.pageYOffset + target.getBoundingClientRect().top - headerOffset();
    if (y < 0) y = 0;
    // Site CSS sets html { scroll-behavior: smooth }; force an instant jump
    // so the heading lands under the header and no mid-scroll position sticks.
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    root.style.scrollBehavior = prev;
  }

  function afterSwap(fn) {
    requestAnimationFrame(function () {
      requestAnimationFrame(fn);
    });
  }

  pager.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-page]");
    if (!btn || btn.disabled) return;
    var n = btn.getAttribute("data-page");
    if (n === "prev") show(current - 1);
    else if (n === "next") show(current + 1);
    else show(Number(n));
    afterSwap(scrollSectionToTop);
  });

  pager.hidden = false;
  show(1);
})();
