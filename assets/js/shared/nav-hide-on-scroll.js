(function () {
  /* Nav: se oculta al bajar y reaparece al subir */
  var nav = document.querySelector(".rx-nav");
  if (!nav) return;
  var lastY = window.scrollY || 0,
    ticking = false;
  function up() {
    ticking = false;
    var y = window.scrollY || 0,
      d = y - lastY;
    if (y < 120 || d < -4) nav.classList.remove("is-hidden");
    else if (
      d > 4 &&
      !nav.contains(document.activeElement) &&
      !document.querySelector('[data-menu][aria-expanded="true"]')
    )
      nav.classList.add("is-hidden");
    if (Math.abs(d) > 4) lastY = y;
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(up);
      }
    },
    { passive: true },
  );
  nav.addEventListener("focusin", function () {
    nav.classList.remove("is-hidden");
  });
})();
