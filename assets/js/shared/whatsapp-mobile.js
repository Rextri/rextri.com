/* Revision UX movil: el boton flotante de WhatsApp se aparta al llegar al footer */
(function () {
  var f = document.querySelector(".wa-fab"),
    ft = document.querySelector("footer");
  if (!f || !ft || !window.IntersectionObserver) return;
  f.style.transition =
    (f.style.transition ? f.style.transition + "," : "") +
    "opacity .25s ease, transform .25s ease";
  new IntersectionObserver(
    function (e) {
      var on = e[0].isIntersecting;
      f.style.opacity = on ? "0" : "";
      f.style.pointerEvents = on ? "none" : "";
      f.style.transform = on ? "translateY(12px)" : "";
    },
    { threshold: 0.15 },
  ).observe(ft);
})();
/* Revision UX movil: deslizar testimonios con el dedo */
(function () {
  var c = document.querySelector(".tcar");
  if (!c) return;
  var root = c.parentElement || c,
    nx =
      root.querySelector(".tcar-next") || document.querySelector(".tcar-next"),
    pv =
      root.querySelector(".tcar-prev") || document.querySelector(".tcar-prev");
  if (!nx || !pv) return;
  var x0 = null,
    y0 = null;
  c.addEventListener(
    "touchstart",
    function (e) {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    },
    { passive: true },
  );
  c.addEventListener(
    "touchend",
    function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0,
        dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3)
        (dx < 0 ? nx : pv).click();
    },
    { passive: true },
  );
})();
