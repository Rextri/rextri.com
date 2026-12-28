/* Proyectos: indicador del carrusel movil */
(function () {
  var sec = document.getElementById("casos");
  if (!sec) return;
  var tr = sec.querySelector(".px-tilt"),
    cards = sec.querySelectorAll(".px-fig"),
    dots = sec.querySelectorAll(".px-dots button");
  if (!tr || !dots.length) return;
  function cur() {
    var x = tr.scrollLeft,
      best = 0,
      bd = 1e9;
    for (var i = 0; i < cards.length; i++) {
      var d = Math.abs(cards[i].offsetLeft - tr.offsetLeft - 24 - x);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  }
  function paint() {
    var c = cur();
    for (var i = 0; i < dots.length; i++)
      dots[i].setAttribute("aria-selected", i === c ? "true" : "false");
  }
  for (var i = 0; i < dots.length; i++)
    (function (n) {
      dots[n].addEventListener("click", function () {
        tr.scrollTo({
          left: cards[n].offsetLeft - tr.offsetLeft - 24,
          behavior: "smooth",
        });
      });
    })(i);
  var t = 0;
  tr.addEventListener(
    "scroll",
    function () {
      if (!t)
        t = requestAnimationFrame(function () {
          t = 0;
          paint();
        });
    },
    { passive: true },
  );
  window.addEventListener("resize", paint);
  paint();
})();
