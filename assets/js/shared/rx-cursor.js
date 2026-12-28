function rxCursor() {
  /* punto verde que seguía al cursor: desactivado */
  var old0 = document.getElementById("rx-cursor");
  if (old0) old0.remove();
  return function () {};
  if (
    !window.matchMedia ||
    !window.matchMedia("(hover: hover) and (pointer: fine)").matches
  )
    return function () {};
  var old = document.getElementById("rx-cursor");
  if (old) old.remove();
  var dot = document.createElement("div");
  dot.id = "rx-cursor";
  dot.setAttribute("aria-hidden", "true");
  dot.style.cssText =
    "position:fixed;left:0;top:0;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#4CB200;pointer-events:none;z-index:2147483647;opacity:0;transition:width .2s,height .2s,margin .2s,opacity .2s,background .2s;will-change:transform";
  document.body.appendChild(dot);
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    raf = 0,
    on = false;
  function loop() {
    x += (tx - x) * (reduce ? 1 : 0.22);
    y += (ty - y) * (reduce ? 1 : 0.22);
    dot.style.transform =
      "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    raf =
      Math.abs(tx - x) + Math.abs(ty - y) > 0.3
        ? requestAnimationFrame(loop)
        : 0;
  }
  function move(e) {
    tx = e.clientX + 18;
    ty = e.clientY + 14;
    if (!on) {
      on = true;
      x = tx;
      y = ty;
      dot.style.opacity = "1";
    }
    if (!raf) raf = requestAnimationFrame(loop);
    var hot =
      e.target.closest &&
      e.target.closest(
        'a,button,input,textarea,select,label,summary,[role="button"]',
      );
    var s = hot ? 22 : 12;
    dot.style.width = dot.style.height = s + "px";
    dot.style.margin = -s / 2 + "px 0 0 " + -s / 2 + "px";
    dot.style.background = hot ? "rgba(76,178,0,.45)" : "#4CB200";
  }
  function leave() {
    on = false;
    dot.style.opacity = "0";
  }
  window.addEventListener("mousemove", move, { passive: true });
  document.addEventListener("mouseleave", leave);
  return function () {
    window.removeEventListener("mousemove", move);
    document.removeEventListener("mouseleave", leave);
    if (raf) cancelAnimationFrame(raf);
    dot.remove();
  };
}
function rxReveal(root) {
  var cc = rxCursor();
  if (!root || !window.IntersectionObserver) return cc;
  if (
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return cc;
  var cts = root.querySelectorAll("[data-to]"),
    io2 = null;
  if (cts.length) {
    io2 = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          io2.unobserve(e.target);
          var el = e.target,
            to = +el.getAttribute("data-to"),
            t0 = performance.now(),
            D = 1400;
          (function tick(now) {
            var k = Math.min(1, (now - t0) / D);
            k = 1 - Math.pow(1 - k, 3);
            el.textContent = Math.round(to * k);
            if (k < 1) requestAnimationFrame(tick);
          })(t0);
        });
      },
      { threshold: 0.6 },
    );
    cts.forEach(function (el) {
      el.textContent = "0";
      io2.observe(el);
    });
  }
  var groups = [];
  root.querySelectorAll("section").forEach(function (sec) {
    if (sec.hasAttribute("data-no-rv")) return;
    var items = [];
    Array.prototype.forEach.call(sec.children, function (c) {
      if (c.classList.contains("wrap"))
        Array.prototype.forEach.call(c.children, function (k) {
          if (!k.classList.contains("svc-grid") && k.tagName !== "INPUT")
            items.push(k);
        });
      else if (c.classList.contains("case")) items.push(c);
    });
    groups.push(items);
  });
  root.querySelectorAll("footer:not([data-no-rv]) .wrap").forEach(function (w) {
    groups.push(Array.prototype.slice.call(w.children));
  });
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  groups.forEach(function (items) {
    items.forEach(function (el, i) {
      el.classList.add("rv");
      el.style.setProperty("--rvd", Math.min(i * 0.09, 0.36) + "s");
      io.observe(el);
    });
  });
  root.classList.add("rv-ready");
  return function () {
    cc();
    io.disconnect();
    if (io2) io2.disconnect();
  };
}

rxReveal(document.getElementById("rx-root"));
(function () {
  var menu = document.getElementById("rx-menu"),
    opener = document.querySelector('button[aria-label="Abrir menú"]');
  function set(open) {
    menu.hidden = !open;
    opener.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      menu.querySelector("button").focus();
    } else {
      opener.focus({ preventScroll: true });
    }
  }
  document.querySelectorAll("[data-menu]").forEach(function (el) {
    el.addEventListener("click", function () {
      set(menu.hidden);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !menu.hidden) set(false);
  });
  document.querySelectorAll("[data-noop]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
    });
  });
  var sg = document.getElementById("svc-grid");
  if (sg && window.IntersectionObserver) {
    var so = new IntersectionObserver(
      function (es) {
        if (es[0].isIntersecting) {
          sg.querySelectorAll(".svc-card").forEach(function (c) {
            c.classList.add("is-in");
          });
          so.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    so.observe(sg);
  }
  var sl = document.querySelectorAll(".rec-slide"),
    dt = document.querySelectorAll(".rec-dot"),
    ri = 0;
  if (sl.length) {
    function show(i) {
      ri = (i + sl.length) % sl.length;
      sl.forEach(function (e, k) {
        e.hidden = k !== ri;
      });
      dt.forEach(function (d, k) {
        var a = k === ri;
        d.style.width = d.style.height = a ? "8px" : "4px";
        d.style.opacity = a ? "1" : "0.7";
      });
    }
    document.getElementById("rec-prev").addEventListener("click", function () {
      show(ri - 1);
    });
    document.getElementById("rec-next").addEventListener("click", function () {
      show(ri + 1);
    });
    show(0);
  }
})();
