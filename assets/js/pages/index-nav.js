(function () {
  /* Nav: se oculta al bajar y reaparece al subir, una vez que el hero ya pasó */
  var nav = document.querySelector(".hx-navbar"),
    pin = document.querySelector(".hx-pin");
  if (!nav || !pin) return;
  var lastY = window.scrollY || 0,
    ticking = false;
  function pinEnd() {
    return (
      pin.getBoundingClientRect().top +
      (window.scrollY || 0) +
      pin.offsetHeight -
      window.innerHeight
    );
  }
  function update() {
    ticking = false;
    var y = window.scrollY || 0,
      d = y - lastY;
    if (y <= pinEnd()) {
      nav.classList.remove("is-fixed", "is-shown");
    } else {
      nav.classList.add("is-fixed");
      if (d < -4) nav.classList.add("is-shown");
      else if (d > 4 && !nav.contains(document.activeElement))
        nav.classList.remove("is-shown");
    }
    if (Math.abs(d) > 4) lastY = y;
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", update);
  nav.addEventListener("focusin", function () {
    if (nav.classList.contains("is-fixed")) nav.classList.add("is-shown");
  });
  update();
})();
