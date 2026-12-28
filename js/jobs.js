(function () {
  var me = document.querySelector('script[src*="js/jobs.js"]');
  var ROOT = me ? me.src.replace(/js\/jobs\.js.*$/, "") : "";
  var DATA_URL = ROOT + "assets/jobs/jobs.json?v=1811290755";
  var IMG_DIR = ROOT + "assets/jobs/";
  var IS_ES = (document.documentElement.lang || "").toLowerCase().indexOf("es") === 0;
  var ES_NOTES = {
    "kendall-33173-green-to-clean": "El agua se hab\u00eda puesto verde. La cepillamos, balanceamos y filtramos hasta dejarla cristalina.",
    "kendall-33176-green-to-clean": "Estaba verde cuando nos llamaron. Ahora est\u00e1 lista para nadar.",
    "hammocks-33193-green-to-clean": "La piscina se hab\u00eda puesto verde oscuro. Ahora el agua est\u00e1 cristalina."
  };
  function trSpec(s) {
    if (!IS_ES || !s) return s;
    return String(s)
      .replace(/^Saltwater$/i, "Agua salada")
      .replace(/^Chlorine$/i, "Cloro")
      .replace(/^About ([0-9,]+) gallons$/i, "Aprox. $1 galones")
      .replace(/^Cartridge filter$/i, "Filtro de cartucho")
      .replace(/^Sand filter$/i, "Filtro de arena")
      .replace(/^DE filter$/i, "Filtro DE")
      .replace(/^Variable-speed pump$/i, "Bomba de velocidad variable")
      .replace(/^Single-speed pump$/i, "Bomba de una velocidad")
      .replace(/^(.+) automation system$/i, "Sistema de automatizaci\u00f3n $1")
      .replace(/^Automation system$/i, "Sistema de automatizaci\u00f3n")
      .replace(/^Heated \(heat pump\)$/i, "Climatizada (bomba de calor)")
      .replace(/^Heated \(gas heater\)$/i, "Climatizada (calentador de gas)");
  }
  var FALLBACK = [
    {
      id: "kendall-33173-green-to-clean",
      home: true,
      neighborhood: "Kendall",
      zip: "33173",
      service: "Green-to-clean recovery",
      note: "The water had turned green. We brushed, balanced and filtered it back to clear.",
      specs: ["Saltwater", "About 15,000 gallons", "Cartridge filter"],
      pump: "Variable-speed pump",
      before: "green-pool-before-kendall.webp",
      after: "green-to-clean-after-kendall.webp",
      altBefore: "Green rectangular pool in Kendall before recovery, with cloudy green water and a mosaic tile sun shelf.",
      altAfter: "The same Kendall pool after recovery, with clear water and a mosaic tile sun shelf.",
      altBeforeGeneric: "Green rectangular pool with cloudy water and a mosaic tile sun shelf, before recovery.",
      altAfterGeneric: "The same pool after recovery, with clear water and a mosaic tile sun shelf.",
      width: 1600,
      height: 1699
    },
    {
      id: "kendall-33176-green-to-clean",
      home: true,
      neighborhood: "Kendall",
      zip: "33176",
      service: "Green-to-clean recovery",
      note: "This one was green when we got the call. Now it's ready to swim.",
      specs: ["Chlorine", "About 11,000 gallons", "Cartridge filter", "Spa"],
      pump: "Single-speed pump",
      automation: "Jandy automation system",
      before: "green-pool-before-kendall-33176.webp",
      after: "green-to-clean-after-kendall-33176.webp",
      altBefore: "Green kidney-shaped pool with a spa, pink deck, and shed in Kendall, before recovery.",
      altAfter: "The same Kendall kidney-shaped pool with a spa, pink deck, and shed, after recovery, with clear water.",
      altBeforeGeneric: "Green kidney-shaped pool with a spa, pink deck, and shed, before recovery.",
      altAfterGeneric: "The same kidney-shaped pool with a spa, pink deck, and shed, after recovery, with clear water.",
      width: 1600,
      height: 1699
    },
    {
      id: "richmond-west-33177-b-green-to-clean",
      neighborhood: "Richmond West",
      zip: "33177",
      service: "Green-to-clean recovery",
      note: "The water had gone green. It's clear blue now.",
      specs: ["Chlorine", "About 15,000 gallons", "Sand filter"],
      pump: "Single-speed pump",
      before: "green-pool-before-richmond-west-33177-b.webp",
      after: "green-to-clean-after-richmond-west-33177-b.webp",
      altBefore: "Green rectangular pool with a travertine deck, pergola, and a white fence in Richmond West, before recovery.",
      altAfter: "The same Richmond West pool after recovery, with clear blue water, a travertine deck, and a white fence.",
      altBeforeGeneric: "Green rectangular pool with a travertine deck, pergola, and a white fence, before recovery.",
      altAfterGeneric: "The same pool after recovery, with clear blue water, a travertine deck, and a white fence.",
      width: 1600,
      height: 1699
    },
    {
      id: "hammocks-33193-green-to-clean",
      home: true,
      neighborhood: "The Hammocks",
      zip: "33193",
      service: "Green-to-clean recovery",
      note: "The pool had gone a heavy green. The water is clear now.",
      specs: ["Chlorine", "About 5,000 gallons", "Cartridge filter"],
      pump: "Variable-speed pump",
      before: "green-pool-before-hammocks-33193.webp",
      after: "green-to-clean-after-hammocks-33193.webp",
      altBefore: "Green rectangular pool with a sun shelf and screen enclosure in The Hammocks, before recovery.",
      altAfter: "The same Hammocks pool after recovery, with clear water, a sun shelf, and screen enclosure.",
      altBeforeGeneric: "Green rectangular pool with a sun shelf and screen enclosure, before recovery.",
      altAfterGeneric: "The same pool after recovery, with clear water, a sun shelf, and screen enclosure.",
      width: 1600,
      height: 1699
    },
    {
      id: "kendall-33186-b-green-to-clean",
      neighborhood: "Kendall",
      zip: "33186",
      service: "Green-to-clean recovery",
      note: "Algae had taken over the water. We cleaned it back to clear.",
      specs: ["Chlorine", "About 13,000 gallons", "Sand filter"],
      pump: "Single-speed pump",
      before: "green-pool-before-kendall-33186-b.webp",
      after: "green-to-clean-after-kendall-33186-b.webp",
      altBefore: "Green rectangular pool with brick coping and a safety fence in Kendall, before recovery.",
      altAfter: "Clear rectangular pool with brick coping and a handrail in Kendall after recovery.",
      altBeforeGeneric: "Green rectangular pool with brick coping and a safety fence, before recovery.",
      altAfterGeneric: "Clear rectangular pool with brick coping and a handrail after recovery.",
      width: 1600,
      height: 1699
    },
    {
      id: "kendall-33176-cloudy-to-clear",
      neighborhood: "Kendall",
      zip: "33176",
      service: "Algae-to-clear recovery",
      note: "Algae had clouded the water green. We brought it back to clear.",
      specs: ["Saltwater", "About 40,000 gallons", "Quad cartridge filter"],
      pump: "Variable-speed pump",
      automation: "Jandy automation system",
      heater: "Heated (heat pump)",
      before: "cloudy-pool-before-kendall-33176-b.webp",
      after: "clear-pool-after-kendall-33176-b.webp",
      altBefore: "Saltwater pool in Kendall with algae-clouded green water, a white house, and light stone deck, before it was cleared.",
      altAfter: "The same Kendall pool after the algae was cleared, with a white house and light stone deck.",
      altBeforeGeneric: "Saltwater pool with algae-clouded green water, a white house, and light stone deck, before it was cleared.",
      altAfterGeneric: "The same pool after the algae was cleared, with a white house and light stone deck.",
      width: 1600,
      height: 1699
    },
    {
      id: "kendall-33186-green-to-clean",
      neighborhood: "Kendall",
      zip: "33186",
      service: "Green-to-clean recovery",
      note: "Green and cloudy when we started. Clear blue now.",
      specs: ["Chlorine", "About 10,000 gallons", "Cartridge filter"],
      pump: "Single-speed pump",
      before: "green-pool-before-kendall-33186.webp",
      after: "green-to-clean-after-kendall-33186.webp",
      altBefore: "Green pool with a rounded sun shelf, safety fence, and terracotta deck in Kendall, before recovery.",
      altAfter: "The same Kendall pool after recovery, with clear blue water, a rounded sun shelf, and safety fence.",
      altBeforeGeneric: "Green pool with a rounded sun shelf, safety fence, and terracotta deck, before recovery.",
      altAfterGeneric: "The same pool after recovery, with clear blue water, a rounded sun shelf, and safety fence.",
      width: 1600,
      height: 1699
    },
    {
      id: "kendall-lakes-33183-green-to-clean",
      neighborhood: "Kendall Lakes",
      zip: "33183",
      service: "Green-to-clean recovery",
      note: "The water was murky green. It's clear again.",
      specs: ["Chlorine", "About 11,000 gallons", "Cartridge filter"],
      pump: "Single-speed pump",
      before: "green-pool-before-kendall-lakes-33183.webp",
      after: "green-to-clean-after-kendall-lakes-33183.webp",
      altBefore: "Murky green rectangular pool with a white stone deck and pergola in Kendall Lakes, before recovery.",
      altAfter: "The same Kendall Lakes pool after recovery, with clear water, white stone deck, and a pergola at the far end.",
      altBeforeGeneric: "Murky green rectangular pool with a white stone deck and pergola, before recovery.",
      altAfterGeneric: "The same pool after recovery, with clear water, white stone deck, and a pergola at the far end.",
      width: 1600,
      height: 1699
    },
    {
      id: "west-kendall-33196-algae-to-clear",
      neighborhood: "West Kendall",
      zip: "33196",
      service: "Light algae cleanup",
      note: "A light algae bloom had turned the water cloudy green. We cleared it up before it got worse.",
      specs: ["Chlorine", "About 7,500 gallons", "Cartridge filter"],
      pump: "Single-speed pump",
      before: "light-algae-pool-before-west-kendall-33196.webp",
      after: "clear-pool-after-west-kendall-33196.webp",
      altBefore: "Oval pool with light cloudy green water, a sun shelf, and a tile roof in West Kendall, before it was cleared.",
      altAfter: "The same West Kendall pool after the water was cleared, with a sun shelf and tile roof.",
      altBeforeGeneric: "Oval pool with light cloudy green water, a sun shelf, and a tile roof, before it was cleared.",
      altAfterGeneric: "The same pool after the water was cleared, with a sun shelf and tile roof.",
      width: 1600,
      height: 1699
    }
  ];

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setPos(slider, pct) {
    pct = Math.max(0, Math.min(100, Number(pct)));
    slider.style.setProperty("--pos", pct + "%");
    slider.setAttribute("aria-valuenow", String(Math.round(pct)));
    slider.setAttribute("aria-valuetext", Math.round(pct) + " percent before");
  }

  function initSlider(slider) {
    var dragging = false;
    var pending = null;
    var moveOpts = { passive: false };

    function point(e) {
      if (e.touches && e.touches.length) return e.touches[0];
      return e;
    }

    function pctFromEvent(e) {
      var pt = point(e);
      var rect = slider.getBoundingClientRect();
      if (!rect.width) return 50;
      return ((pt.clientX - rect.left) / rect.width) * 100;
    }

    function isHandleEvent(e) {
      var t = e.target;
      return !!(t && t.closest && t.closest(".ba-handle"));
    }

    function unbind() {
      window.removeEventListener("pointermove", onMove, moveOpts);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    }

    function stop() {
      dragging = false;
      pending = null;
      slider.classList.remove("is-dragging");
      unbind();
    }

    function onMove(e) {
      var pt = point(e);
      if (pending && !dragging) {
        var dx = pt.clientX - pending.startX;
        var dy = pt.clientY - pending.startY;
        var ax = Math.abs(dx);
        var ay = Math.abs(dy);
        if (ax < 8 && ay < 8) return;
        if (ax > ay && ax > 8) {
          dragging = true;
          pending = null;
          slider.classList.add("is-dragging");
          try { slider.setPointerCapture(e.pointerId); } catch (err) {}
        } else {
          stop();
          return;
        }
      }
      if (!dragging) return;
      if (e.cancelable) e.preventDefault();
      setPos(slider, pctFromEvent(e));
    }

    slider.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button !== 0) return;
      var fromHandle = isHandleEvent(e);
      var isTouch = e.pointerType === "touch";
      if (fromHandle || !isTouch) {
        dragging = true;
        pending = null;
        slider.classList.add("is-dragging");
        try { slider.setPointerCapture(e.pointerId); } catch (err) {}
        setPos(slider, pctFromEvent(e));
      } else {
        dragging = false;
        pending = { startX: e.clientX, startY: e.clientY };
      }
      window.addEventListener("pointermove", onMove, moveOpts);
      window.addEventListener("pointerup", stop);
      window.addEventListener("pointercancel", stop);
    });

    slider.addEventListener("keydown", function (e) {
      var cur = parseFloat(getComputedStyle(slider).getPropertyValue("--pos")) || 50;
      if (e.key === "ArrowLeft") { e.preventDefault(); setPos(slider, cur - 5); }
      else if (e.key === "ArrowRight") { e.preventDefault(); setPos(slider, cur + 5); }
      else if (e.key === "Home") { e.preventDefault(); setPos(slider, 0); }
      else if (e.key === "End") { e.preventDefault(); setPos(slider, 100); }
    });
  }


  function automationLine(v) {
    if (!v) return "";
    v = String(v).trim();
    if (!v) return "";
    if (/automation system$/i.test(v)) return v;
    if (/^automation$/i.test(v) || /^unknown$/i.test(v)) return "Automation system";
    return v + " automation system";
  }

  function heaterLine(v) {
    if (!v) return "";
    v = String(v).trim();
    if (!v) return "";
    if (/^heated\s*\(/i.test(v)) return v;
    if (/heat\s*pump/i.test(v)) return "Heated (heat pump)";
    if (/gas/i.test(v)) return "Heated (gas heater)";
    return v;
  }

  function collectSpecs(item) {
    var specs = (item.specs && item.specs.length) ? item.specs.slice() : [];
    var extras = [];
    if (item.pump) extras.push(item.pump);
    var auto = automationLine(item.automation);
    if (auto) extras.push(auto);
    var heat = heaterLine(item.heater);
    if (heat) extras.push(heat);
    if (!extras.length) return specs;
    var idx = -1;
    for (var i = 0; i < specs.length; i++) {
      if (/filter/i.test(specs[i])) idx = i;
    }
    if (idx >= 0) {
      for (var j = extras.length - 1; j >= 0; j--) specs.splice(idx + 1, 0, extras[j]);
    } else {
      specs = specs.concat(extras);
    }
    return specs;
  }

  // Lighter WebP copies (name-480.webp ... name-1200.webp) are offered only on phones (max-width: 768px).
  // Wider screens load the original file from <img src>, exactly as before. The <picture> wrapper has
  // display: contents, so layout is unchanged; child-combinator CSS also lists the wrapper.
  function mobileSource(path, w) {
    var m = /^(.*)\.webp$/.exec(path);
    if (!m) return "";
    var parts = [];
    [480, 640, 800, 1200].forEach(function (r) {
      if (r <= w * 0.92) parts.push(m[1] + "-" + r + ".webp " + r + "w");
    });
    if (!parts.length) return "";
    parts.push(path + " " + w + "w");
    return '<picture class="bo-pic"><source media="(max-width: 768px)" srcset="' + escapeHtml(parts.join(", ")) + '" sizes="(max-width: 640px) 351px, 640px">';
  }
  function closePic(path, w) { return mobileSource(path, w) ? "</picture>" : ""; }

  var PAGE_TOWN = "";
  var PAGE_TOWN_ALSO = "";
  function sameTown(a, b) { return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase(); }

  function renderJob(job) {
    var local = !PAGE_TOWN || sameTown(job.neighborhood, PAGE_TOWN) || (PAGE_TOWN_ALSO && sameTown(job.neighborhood, PAGE_TOWN_ALSO));
    var altBefore = "Before: " + ((local ? job.altBefore : (job.altBeforeGeneric || job.altBefore)) || "");
    var altAfter = "After: " + ((local ? job.altAfter : (job.altAfterGeneric || job.altAfter)) || "");
    var before = IMG_DIR + job.before;
    var after = IMG_DIR + job.after;
    var w = job.width || 1600;
    var h = job.height || 1699;
    var place = job.neighborhood || "";
    if (place && job.zip) place += ", FL " + job.zip;
    var facts = [];
    if (place) facts.push(place);
    facts = facts.concat(collectSpecs(job));
    var noteText = (IS_ES && job.id && ES_NOTES[job.id]) ? ES_NOTES[job.id] : job.note;
    var note = noteText
      ? '<p class="recent-work-note">' + escapeHtml(noteText) + "</p>"
      : "";
    var list = facts.length
      ? '<ul class="recent-work-facts">' +
        facts.map(function (s) { return "<li>" + escapeHtml(trSpec(s)) + "</li>"; }).join("") +
        "</ul>"
      : "";
    var aria = (IS_ES ? "Comparaci\u00f3n de antes y despu\u00e9s" : "Before and after comparison") +
      (place ? ": " + place : "") +
      (job.service ? ", " + job.service : "");

    return (
      '<figure class="recent-work-job" data-job-id="' + escapeHtml(job.id || "") + '">' +
        '<div class="ba-slider" style="--pos:50%;--ba-w:' + w + ";--ba-h:" + h + ';" role="slider" tabindex="0" aria-label="' + escapeHtml(aria) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50 percent before">' +
          mobileSource(after, w) + '<img class="ba-after" src="' + escapeHtml(after) + '" alt="' + escapeHtml(altAfter) + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async">' + closePic(after, w) +
          mobileSource(before, w) + '<img class="ba-before" src="' + escapeHtml(before) + '" alt="' + escapeHtml(altBefore) + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async">' + closePic(before, w) +
          '<div class="ba-handle" aria-hidden="true">' +
            '<span class="ba-line"></span>' +
            '<span class="ba-knob">' +
              '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">' +
                '<path d="M7 4L3 9l4 5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M11 4l4 5-4 5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>' +
              "</svg>" +
            "</span>" +
          "</div>" +
        "</div>" +
        '<figcaption class="recent-work-caption">' +
          note +
          list +
        "</figcaption>" +
      "</figure>"
    );
  }

  function selectJobs(jobs, mode) {
    if (!jobs || !jobs.length) return [];
    if (mode === "all") return jobs;
    if (mode && mode !== "home") {
      var ids = mode.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      if (ids.length) {
        var byId = {};
        jobs.forEach(function (j) { if (j && j.id) byId[j.id] = j; });
        return ids.map(function (id) { return byId[id]; }).filter(Boolean);
      }
    }
    var featured = jobs.filter(function (j) { return j.home; });
    return featured.length ? featured : jobs.slice(0, 3);
  }

  function scrollToPageHash() {
    var id = (location.hash || "").replace(/^#/, "");
    if (!id) return;
    function go() {
      var target = document.getElementById(id + "-title") || document.getElementById(id);
      if (!target) return;
      var root = document.documentElement;
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      target.scrollIntoView({ behavior: "auto", block: "start" });
      var header = document.querySelector(".site-header");
      var headerBottom = header ? header.getBoundingClientRect().bottom : 0;
      var room = target.getBoundingClientRect().top - headerBottom;
      if (room > 48) window.scrollBy(0, room - 24);
      root.style.scrollBehavior = prev;
    }
    go();
    requestAnimationFrame(function () { requestAnimationFrame(go); });
    setTimeout(go, 200);
    setTimeout(go, 550);
  }

  function mount(jobs) {
    var grid = document.getElementById("recent-work-grid");
    if (!grid || !jobs || !jobs.length) return;
    grid.innerHTML = jobs.map(renderJob).join("");
    grid.querySelectorAll(".ba-slider").forEach(initSlider);
    scrollToPageHash();
  }

  function start() {
    var grid = document.getElementById("recent-work-grid");
    if (!grid) return;
    var dataUrl = grid.getAttribute("data-src") || DATA_URL;
    var imgDir = grid.getAttribute("data-img-dir");
    if (imgDir) IMG_DIR = imgDir;
    PAGE_TOWN = grid.getAttribute("data-town") || "";
    PAGE_TOWN_ALSO = grid.getAttribute("data-town-also") || "";
    var mode = grid.getAttribute("data-jobs") || "home";
    fetch(dataUrl, { credentials: "same-origin" })
      .then(function (res) { if (!res.ok) throw new Error("jobs.json " + res.status); return res.json(); })
      .then(function (data) { mount(selectJobs((data && data.jobs) || FALLBACK, mode)); })
      .catch(function () { mount(selectJobs(FALLBACK, mode)); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
