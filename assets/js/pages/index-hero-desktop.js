/* Hero desktop: desde el primer scroll el contenido sube un poco para invitar a seguir bajando */
(function () {
  var pin = document.querySelector(".hx-pin"),
    m = document.querySelector(".hx-main");
  if (!pin || !m) return;
  var rm = window.matchMedia("(prefers-reduced-motion: reduce)"),
    cur = 0,
    tgt = 0,
    raf = 0;
  function active() {
    return !rm.matches && pin.offsetHeight > window.innerHeight * 1.3;
  }
  function calc() {
    if (!active()) {
      tgt = 0;
      return;
    }
    var t = Math.min(
      1,
      Math.max(
        0,
        (window.scrollY || window.pageYOffset) / (window.innerHeight * 0.8),
      ),
    );
    tgt = 1 - (1 - t) * (1 - t);
  }
  function loop() {
    cur += (tgt - cur) * 0.16;
    if (Math.abs(tgt - cur) < 0.001) cur = tgt;
    m.style.transform = cur
      ? "translate3d(0," +
        (-cur * (window.innerWidth > 960 ? 110 : 80)).toFixed(1) +
        "px,0)"
      : "";
    m.style.opacity = cur ? (1 - cur * 0.2).toFixed(3) : "";
    raf = cur !== tgt ? requestAnimationFrame(loop) : 0;
  }
  function on() {
    calc();
    if (!raf) raf = requestAnimationFrame(loop);
  }
  window.addEventListener("scroll", on, { passive: true });
  window.addEventListener("resize", on);
  on();
})();
