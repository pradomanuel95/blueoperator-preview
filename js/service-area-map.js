/* Homepage Service Area map: Leaflet + local outline GeoJSON, loaded only when the section nears the viewport. */
(function () {
  var el = document.getElementById("home-service-map");
  if (!el) return;
  var started = false;
  var me = document.querySelector('script[src*="js/service-area-map.js"]');
  var ROOT = me ? me.src.replace(/js\/service-area-map\.js.*$/, "") : "";
  var isEs = (document.documentElement.lang || "").toLowerCase().indexOf("es") === 0;

  function loadCss(href) {
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    document.head.appendChild(l);
  }
  function loadJs(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.defer = true;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function init() {
    if (started) return;
    started = true;
    loadCss(ROOT + "assets/vendor/leaflet/leaflet.css");
    Promise.all([
      window.L ? Promise.resolve() : loadJs(ROOT + "assets/vendor/leaflet/leaflet.js"),
      fetch(ROOT + "assets/maps/service-area-outline.geojson").then(function (r) { return r.json(); })
    ]).then(function (res) {
      var outline = res[1];
      var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      var map = L.map(el, {
        scrollWheelZoom: false,
        dragging: !coarse,
        touchZoom: true,
        doubleClickZoom: true,
        boxZoom: false,
        keyboard: true,
        zoomControl: true,
        zoomSnap: 0,
        attributionControl: true
      });
      map.attributionControl.setPrefix(false);

      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
        maxNativeZoom: 16,
        maxZoom: 16,
        attribution: "Tiles &copy; Esri"
      }).addTo(map);

      var shape = L.geoJSON(outline, {
        interactive: false,
        style: { color: "#123A5C", weight: 2.5, opacity: 0.95, fillColor: "#2f86b3", fillOpacity: 0.24 }
      }).addTo(map);
      var bounds = shape.getBounds();

      map.createPane("labelsPane");
      map.getPane("labelsPane").style.zIndex = 450;
      map.getPane("labelsPane").style.pointerEvents = "none";
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
        maxNativeZoom: 16,
        maxZoom: 16,
        pane: "labelsPane"
      }).addTo(map);

      function fit() {
        map.invalidateSize();
        map.fitBounds(bounds, { padding: [10, 10], animate: false });
      }
      fit();
      if (window.ResizeObserver) {
        var ro = new ResizeObserver(function () { fit(); });
        ro.observe(el);
      } else {
        window.addEventListener("resize", fit);
      }

      /* Touch screens: one finger scrolls the page, two fingers move or zoom the map. */
      if (coarse) {
        var hint = document.createElement("div");
        hint.className = "sam-hint";
        hint.setAttribute("aria-hidden", "true");
        hint.textContent = isEs ? "Use dos dedos para mover el mapa" : "Use two fingers to move the map";
        el.parentNode.appendChild(hint);
        var timer;
        el.addEventListener("touchstart", function (e) {
          if (e.touches.length >= 2) {
            map.dragging.enable();
            hint.classList.remove("is-on");
          } else {
            map.dragging.disable();
          }
        }, { passive: true });
        el.addEventListener("touchmove", function (e) {
          if (e.touches.length === 1 && !map.dragging.enabled()) {
            hint.classList.add("is-on");
            clearTimeout(timer);
            timer = setTimeout(function () { hint.classList.remove("is-on"); }, 1400);
          }
        }, { passive: true });
        el.addEventListener("touchend", function () { map.dragging.disable(); }, { passive: true });
      }

      el.setAttribute("data-map-ready", "true");
      window.__BO_SERVICE_MAP = map;
    }).catch(function () {
      el.classList.add("is-failed");
    });
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        io.disconnect();
        init();
      }
    }, { rootMargin: "800px 0px" });
    io.observe(el);
  } else {
    init();
  }
})();
