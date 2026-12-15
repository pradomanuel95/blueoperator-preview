/* Video play tracking: sends Microsoft Clarity custom events (and gtag/dataLayer events if present).
   Fail-safe: every call is wrapped so nothing on the page can break if Clarity or gtag is missing. */
(function () {
  "use strict";
  var MILESTONES = [25, 50, 75];
  var state = typeof WeakMap === "function" ? new WeakMap() : null;
  if (!state) return;

  function safe(fn) { try { fn(); } catch (e) {} }

  function nameFor(v) {
    var src = "";
    safe(function () { src = v.currentSrc || v.getAttribute("src") || ""; });
    if (!src) safe(function () { var s = v.querySelector("source"); src = (s && s.getAttribute("src")) || ""; });
    var m = /\/([a-z0-9-]+?)(?:-1280|-mobile)?\.mp4/i.exec(src);
    return m ? m[1] : "video";
  }

  function send(v, st, clarityEvent, gaEvent, extra) {
    safe(function () {
      if (typeof window.clarity === "function") {
        window.clarity("set", "video_name", st.name);
        window.clarity("event", clarityEvent);
      }
    });
    safe(function () {
      var params = { video_title: st.name, video_url: (v.currentSrc || "").split("?")[0], page_path: location.pathname };
      if (extra) for (var k in extra) params[k] = extra[k];
      if (typeof window.gtag === "function") {
        window.gtag("event", gaEvent, params);
      } else if (window.dataLayer && typeof window.dataLayer.push === "function") {
        params.event = gaEvent;
        window.dataLayer.push(params);
      }
    });
  }

  function get(v) {
    var st = state.get(v);
    if (!st) {
      st = { name: nameFor(v), fired: {}, last: 0 };
      state.set(v, st);
    }
    return st;
  }

  function once(v, st, key, clarityEvent, gaEvent, extra) {
    if (st.fired[key]) return;
    st.fired[key] = true;
    send(v, st, clarityEvent, gaEvent, extra);
  }

  function isVideo(e) { return e.target && e.target.tagName === "VIDEO"; }

  document.addEventListener("play", function (e) {
    safe(function () {
      if (!isVideo(e)) return;
      var v = e.target, st = get(v);
      st.name = nameFor(v);
      once(v, st, "play", "video_play", "video_start");
    });
  }, true);

  document.addEventListener("timeupdate", function (e) {
    safe(function () {
      if (!isVideo(e)) return;
      var v = e.target, st = get(v), t = v.currentTime || 0, d = v.duration;
      var jumped = Math.abs(t - st.last) > 2;
      st.last = t;
      if (jumped || !d || !isFinite(d) || v.seeking) return;
      var pct = (t / d) * 100;
      for (var i = 0; i < MILESTONES.length; i++) {
        var m = MILESTONES[i];
        if (pct >= m) once(v, st, "p" + m, "video_" + m, "video_progress", { video_percent: m });
      }
    });
  }, true);

  document.addEventListener("ended", function (e) {
    safe(function () {
      if (!isVideo(e)) return;
      var v = e.target, st = get(v);
      once(v, st, "complete", "video_complete", "video_complete", { video_percent: 100 });
    });
  }, true);
})();
