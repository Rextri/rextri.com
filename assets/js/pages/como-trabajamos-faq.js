(function () {
  /* FAQ: solo una respuesta abierta a la vez, con animación al desplegar y plegar */
  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(.2,.7,.2,1)",
    DUR = 380;
  function sumH(d) {
    return d.querySelector("summary").offsetHeight;
  }
  function animate(d, from, to, done) {
    if (d._anim) d._anim.cancel();
    d.style.overflow = "hidden";
    var body = d.querySelector("summary").nextElementSibling;
    var a = d.animate(
      { height: [from + "px", to + "px"] },
      { duration: DUR, easing: EASE },
    );
    if (body) {
      if (to > from)
        body.animate(
          { opacity: [0, 1], transform: ["translateY(-10px)", "none"] },
          { duration: DUR + 60, delay: 90, easing: EASE, fill: "backwards" },
        );
      else
        body.animate(
          { opacity: [1, 0], transform: ["none", "translateY(-6px)"] },
          { duration: DUR * 0.7, easing: EASE, fill: "forwards" },
        );
    }
    d._anim = a;
    a.onfinish = function () {
      d._anim = null;
      d.style.overflow = "";
      d.style.height = "";
      if (done) done();
    };
    a.oncancel = function () {
      d._anim = null;
    };
  }
  function openD(d) {
    var bd = d.querySelector("summary").nextElementSibling;
    if (bd && bd.getAnimations)
      bd.getAnimations().forEach(function (x) {
        x.cancel();
      });
    var h0 = d.offsetHeight;
    d.open = true;
    var h1 = d.offsetHeight;
    if (reduce) return;
    animate(d, h0, h1);
  }
  function closeD(d) {
    if (!d.open) return;
    if (reduce) {
      d.open = false;
      return;
    }
    var h0 = d.offsetHeight,
      h1 = sumH(d) + (d.offsetHeight - d.clientHeight);
    animate(d, h0, h1, function () {
      d.open = false;
    });
  }
  document.querySelectorAll(".faq").forEach(function (f) {
    var ds = f.querySelectorAll("details");
    ds.forEach(function (d) {
      d.removeAttribute("name");
      d.querySelector("summary").addEventListener("click", function (e) {
        e.preventDefault();
        if (d.open && !d._anim) {
          closeD(d);
          return;
        }
        if (d.open && d._anim) {
          closeD(d);
          return;
        }
        var wasOpen = false;
        ds.forEach(function (o) {
          if (o !== d && o.open) {
            wasOpen = true;
            closeD(o);
          }
        });
        openD(d);
      });
    });
  });
})();
