(function () {
  document.querySelectorAll(".tcar").forEach(function (c) {
    var sl = c.querySelectorAll(".tcar-slide"),
      dt = c.querySelectorAll(".tcar-dot"),
      i = 0,
      t = null,
      p = false;
    function show(n) {
      i = (n + sl.length) % sl.length;
      sl.forEach(function (e, k) {
        e.classList.toggle("is-off", k !== i);
        e.setAttribute("aria-hidden", k !== i ? "true" : "false");
      });
      dt.forEach(function (d, k) {
        d.classList.toggle("on", k === i);
      });
    }
    function play() {
      clearInterval(t);
      t = setInterval(function () {
        if (!p && !document.hidden) show(i + 1);
      }, 7000);
    }
    c.addEventListener("mouseenter", function () {
      p = true;
    });
    c.addEventListener("mouseleave", function () {
      p = false;
    });
    c.addEventListener("focusin", function () {
      p = true;
    });
    c.addEventListener("focusout", function () {
      p = false;
    });
    c.querySelector(".tcar-prev").addEventListener("click", function () {
      show(i - 1);
      play();
    });
    c.querySelector(".tcar-next").addEventListener("click", function () {
      show(i + 1);
      play();
    });
    show(0);
    play();
  });
})();
