/* Revision UX movil: indicador del carrusel de casos */
(function () {
  var tr = document.querySelector("#blog .snap-track"),
    d = document.querySelectorAll("#blog .snap-dots span");
  if (!tr || !d.length) return;
  function paint() {
    var c = tr.children,
      x = tr.scrollLeft,
      b = 0,
      bd = 1e9;
    for (var i = 0; i < c.length; i++) {
      var v = Math.abs(c[i].offsetLeft - tr.offsetLeft - 24 - x);
      if (v < bd) {
        bd = v;
        b = i;
      }
    }
    for (var j = 0; j < d.length; j++) d[j].classList.toggle("on", j === b);
  }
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
  paint();
})();
