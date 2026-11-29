/* Lite video facade: poster + play button only, until the visitor taps play. */
(function () {
  function sourceFor(frame) {
    var mobile = window.matchMedia && matchMedia("(max-width: 640px)").matches;
    return frame.getAttribute(mobile ? "data-src-mobile" : "data-src-desktop");
  }

  function mount(frame) {
    if (!frame || frame.querySelector("video")) return;
    var src = sourceFor(frame);
    if (!src) return;
    var video = document.createElement("video");
    video.setAttribute("controls", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("preload", "auto");
    video.setAttribute("width", "1280");
    video.setAttribute("height", "720");
    var label = frame.getAttribute("data-label") || "Video: Manny from Blue Operator walks through a weekly pool service visit";
    video.setAttribute("aria-label", label);
    if (frame.hasAttribute("data-muted")) {
      video.muted = true;
      video.setAttribute("muted", "");
    }
    video.src = src;
    video.addEventListener("play", function () {
      frame.classList.add("is-playing");
    });
    frame.appendChild(video);
    var play = video.play();
    if (play && play.catch) play.catch(function () {});
  }

  document.addEventListener("click", function (event) {
    var btn = event.target.closest && event.target.closest(".bo-video-facade .bo-video-play");
    if (!btn) return;
    event.preventDefault();
    mount(btn.closest(".bo-video-facade"));
  });
})();
