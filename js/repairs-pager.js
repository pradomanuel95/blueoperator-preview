/* Paginates the Our Work repairs grid. All cards stay in the HTML; this only toggles visibility. */
(function () {
  var section = document.getElementById("repairs") || document.getElementById("repairs-work");
  var grid = section && section.querySelector(".repairs-work-grid");
  var pager = document.getElementById("repairs-work-pager");
  if (!grid || !pager) return;

  var PAGE_SIZE = 6;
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

  pager.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-page]");
    if (!btn || btn.disabled) return;
    var n = btn.getAttribute("data-page");
    if (n === "prev") show(current - 1);
    else if (n === "next") show(current + 1);
    else show(Number(n));
  });

  pager.hidden = false;
  show(1);
})();
