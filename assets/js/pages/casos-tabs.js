(function () {
  /* Tabs: Casos de éxito / Blog (#blog abre la pestaña Blog) */
  var tabs = [].slice.call(document.querySelectorAll(".bt-tab"));
  if (!tabs.length) return;
  function sel(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.classList.toggle("is-on", on);
      x.setAttribute("aria-selected", on ? "true" : "false");
      x.tabIndex = on ? 0 : -1;
      var pn = document.getElementById(x.getAttribute("aria-controls"));
      pn.hidden = !on;
      if (on) {
        pn.classList.remove("is-enter");
        void pn.offsetWidth;
        pn.classList.add("is-enter");
      }
    });
    if (focus) t.focus();
    try {
      history.replaceState(
        null,
        "",
        t.id === "tab-blog" ? "#blog" : location.pathname + location.search,
      );
    } catch (e) {}
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () {
      sel(t);
    });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) {
        e.preventDefault();
        sel(tabs[(i + d + tabs.length) % tabs.length], true);
      }
    });
  });
  if (location.hash === "#blog") sel(document.getElementById("tab-blog"));
})();
