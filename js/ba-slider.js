(function () {
  function setPos(slider, pct) {
    pct = Math.max(0, Math.min(100, Number(pct)));
    slider.style.setProperty("--pos", pct + "%");
    slider.setAttribute("aria-valuenow", String(Math.round(pct)));
    slider.setAttribute("aria-valuetext", Math.round(pct) + " percent before");
  }

  function initSlider(slider) {
    if (slider.getAttribute("data-ba-ready")) return;
    slider.setAttribute("data-ba-ready", "1");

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

  function start() {
    document.querySelectorAll(".ba-slider").forEach(initSlider);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
