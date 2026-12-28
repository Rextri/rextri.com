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

function rxType(root) {
  var host = root && root.querySelector(".tw-wrap");
  if (!host) return function () {};
  var ready = false,
    t2 = 0;
  var t = setTimeout(function () {
    host.classList.add("draw");
    t2 = setTimeout(function () {
      ready = true;
    }, 1400);
  }, 500);
  function enter() {
    if (!ready) return;
    host.classList.remove("draw");
    void host.offsetWidth;
    host.classList.add("draw");
  }
  host.addEventListener("mouseenter", enter);
  return function () {
    clearTimeout(t);
    clearTimeout(t2);
    host.removeEventListener("mouseenter", enter);
  };
}
rxReveal(document.getElementById("rx-root"));
rxType(document.getElementById("rx-root"));
function rxStory(sec) {
  if (!sec) return function () {};
  var poses = sec.querySelectorAll(".st-pose");
  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function C(lo, hi, v) {
    return Math.max(lo, Math.min(hi, v));
  }
  function seg(p, a, b) {
    return C(0, 1, (p - a) / (b - a));
  }
  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function back(t) {
    var c = 1.7;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  }
  /* Cámara: en cada paso la foto enfoca la parte de la escena que lo representa */
  var cam = sec.querySelector(".st-cam"),
    caps = sec.querySelectorAll(".st-cap");
  var CAM = [
    [0.84, 0.62, 1.8],
    [0.24, 0.56, 1.6],
    [0.44, 0.58, 1.7],
    [0.5, 0.5, 1],
  ];
  function camAt(k) {
    return CAM[Math.max(0, Math.min(CAM.length - 1, k))];
  }
  function setCam(fx, fy, z) {
    if (!cam) return;
    var x = Math.max(100 - 100 * z, Math.min(0, 50 - fx * 100 * z)),
      y = Math.max(100 - 100 * z, Math.min(0, 50 - fy * 100 * z));
    cam.style.transform =
      "translate(" +
      x.toFixed(2) +
      "%," +
      y.toFixed(2) +
      "%) scale(" +
      z.toFixed(4) +
      ")";
  }
  var frameSets = [];
  for (var z = 0; z < poses.length; z++)
    frameSets.push(poses[z].querySelectorAll(".st-fr"));
  var steps = sec.querySelectorAll("[data-step]"),
    fill = sec.querySelector(".st-fill"),
    N = steps.length;
  function setStep(k, op, tx, sc) {
    var el = steps[k];
    if (!el) return;
    el.style.opacity = op.toFixed(3);
    el.style.transform =
      "translateX(" + tx.toFixed(1) + "px) scale(" + (sc || 1).toFixed(3) + ")";
    el.style.visibility = op > 0.01 ? "visible" : "hidden";
    el.setAttribute("aria-hidden", op > 0.5 ? "false" : "true");
  }
  function setPose(k, op, tx, ty, rot, sc) {
    var el = poses[k];
    if (!el) return;
    el.style.opacity = op.toFixed(3);
    el.style.transform =
      "translate(" +
      tx.toFixed(1) +
      "px," +
      ty.toFixed(1) +
      "px) rotate(" +
      rot.toFixed(2) +
      "deg) scale(" +
      sc.toFixed(3) +
      ")";
    el.style.visibility = op > 0.01 ? "visible" : "hidden";
  }
  function render(p) {
    var S = Math.min(N - 1, Math.floor(p * N)),
      t = p * N - S,
      last = S === N - 1;
    var bob = S <= 3 ? 0 : Math.sin(t * 14) * 3;
    var lunge = last
      ? 0
      : ease(seg(t, 0.56, 0.68)) * (1 - ease(seg(t, 0.78, 0.88)));
    if (S === 0) lunge *= 0.35;
    if (S === 1 || S === 2) lunge = 0;
    var SCHED = [
      [0.34, 0.4, 0.46, 0.52, 0.57],
      [0.14, 0.26, 0.37, 0.46, 0.54],
      [0.22, 0.32, 0.4, 0.47, 0.54],
      [0.14, 0.26, 0.38, 0.5, 0.62],
    ];
    for (var z = 0; z < frameSets.length; z++) {
      var fs = frameSets[z];
      if (!fs.length) continue;
      var f = fs.length - 1;
      if (z === S && SCHED[z]) {
        f = 0;
        for (var q = 0; q < SCHED[z].length; q++)
          if (t >= SCHED[z][q]) f = q + 1;
      } else if (z > S) f = 0;
      for (var q2 = 0; q2 < fs.length; q2++)
        fs[q2].style.opacity = q2 === f ? "1" : "0";
    }
    var swapOut = last ? 0 : ease(seg(t, 0.8, 0.9));
    var swapIn = last ? 0 : seg(t, 0.84, 1);
    var hasF = frameSets[S] && frameSets[S].length;
    var cheer = last && !hasF ? back(seg(t, 0.25, 0.45)) : 1;
    for (var k = 0; poses.length > 1 && k < poses.length; k++) {
      if (k === S) {
        var sc = last ? 0.9 + 0.1 * cheer : 1 - 0.06 * swapOut;
        setPose(
          k,
          1 - swapOut,
          60 * lunge,
          bob -
            (last && !hasF
              ? 14 * Math.max(0, Math.sin(seg(t, 0.45, 1) * Math.PI * 3))
              : 0),
          4 * lunge,
          sc,
        );
      } else if (k === S + 1) {
        var b = back(swapIn);
        setPose(
          k,
          Math.min(1, swapIn * 1.6),
          -30 * (1 - swapIn),
          0,
          -3 * (1 - swapIn),
          0.85 + 0.15 * b,
        );
      } else setPose(k, 0, 0, 0, 0, 1);
    }
    for (var s = 0; s < N; s++) {
      if (s === S) {
        var out = last ? 0 : ease(seg(t, S <= 2 ? 0.57 : 0.62, 0.82));
        if (S === 1) setStep(s, 1 - out, out * 60, 1 + 0.8 * out);
        else setStep(s, 1 - out, out * 320);
      } else if (s === S + 1) {
        var inn = ease(seg(t, 0.86, 1));
        setStep(s, inn, -40 * (1 - inn));
      } else setStep(s, 0, 0);
    }
    var A = camAt(S),
      B2 = camAt(S + 1),
      m = last ? 0 : ease(seg(t, 0.55, 0.97)),
      drift = 1 + 0.035 * (last ? 0 : Math.min(t, 0.55) / 0.55) * (1 - m);
    setCam(
      A[0] + (B2[0] - A[0]) * m,
      A[1] + (B2[1] - A[1]) * m,
      (A[2] + (B2[2] - A[2]) * m) * drift,
    );
    for (var ci = 0; ci < caps.length; ci++) {
      var co =
        ci === S
          ? 1 - ease(seg(t, 0.55, 0.7)) * (last ? 0 : 1)
          : ci === S + 1
            ? ease(seg(t, 0.88, 1))
            : 0;
      caps[ci].style.opacity = co.toFixed(3);
      caps[ci].style.transform =
        "translateY(" + (8 * (1 - co)).toFixed(1) + "px)";
    }
    if (fill)
      fill.style.transform =
        "scaleX(" + C(0, 1, (p * N) / Math.max(1, N - 1)).toFixed(3) + ")";
    var nds = sec.querySelectorAll(".sp-node");
    for (var nk = 0; nk < nds.length; nk++) {
      nds[nk].classList.toggle("on", nk <= S);
      nds[nk].classList.toggle("cur", nk === S);
    }
  }
  var raf = 0,
    cur = null;
  function target() {
    var rc = sec.getBoundingClientRect(),
      vh = window.innerHeight || 800;
    return C(0, 0.9999, -rc.top / Math.max(1, rc.height - vh));
  }
  function frame() {
    raf = 0;
    var tg = target();
    cur = cur === null ? tg : cur + (tg - cur) * 0.16;
    render(cur);
    if (Math.abs(tg - cur) > 0.0004) raf = requestAnimationFrame(frame);
  }
  function on() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  if (reduce) {
    render(0.9999);
    for (var z = 0; z < N; z++) setStep(z, 1, 0);
    return function () {};
  }
  window.addEventListener("scroll", on, { passive: true });
  window.addEventListener("resize", on);
  frame();
  return function () {
    window.removeEventListener("scroll", on);
    window.removeEventListener("resize", on);
    cancelAnimationFrame(raf);
  };
}

function rxTimeline(sec) {
  if (!sec) return function () {};
  var items = sec.querySelectorAll(".tl-item"),
    prog = sec.querySelector(".tl-prog"),
    vfill = sec.querySelector(".tl-vfill"),
    N = items.length;
  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function C(v) {
    return Math.max(0, Math.min(1, v));
  }
  function render(d) {
    var mob = window.innerWidth <= 960,
      vl = sec.querySelector(".tl-vline");
    if (prog)
      prog.style.clipPath = "inset(0 " + ((1 - d) * 100).toFixed(2) + "% 0 0)";
    if (vfill)
      vfill.style.clipPath = "inset(0 0 " + ((1 - d) * 100).toFixed(2) + "% 0)";
    var cur = -1;
    for (var k = 0; k < N; k++) {
      var th = mob
        ? vl
          ? items[k].offsetTop / Math.max(1, vl.offsetHeight)
          : k / N
        : 0.06 + k * 0.28;
      var on = d >= th - 0.005,
        was = items[k].classList.contains("on");
      items[k].classList.toggle("on", on);
      if (on && !was) {
        var nd = items[k].querySelector(".tl-node");
        nd.classList.remove("pulse");
        void nd.offsetWidth;
        nd.classList.add("pulse");
        sec.dispatchEvent(new CustomEvent("tlon", { detail: k }));
      }
      if (on) cur = k;
    }
    var done = !mob && d >= 0.985,
      wasDone = sec.classList.contains("tl-done");
    sec.classList.toggle("tl-done", done);
    if (done && !wasDone) sec.dispatchEvent(new CustomEvent("tlend"));
    for (var q = 0; q < N; q++)
      items[q].classList.toggle("cur", q === cur && !done);
  }
  function target() {
    var r = sec.getBoundingClientRect(),
      vh = window.innerHeight || 800;
    if (window.innerWidth <= 960)
      return C((vh * 0.7 - r.top - 160) / Math.max(1, r.height - 260));
    return C(-r.top / Math.max(1, r.height - vh) / 0.82);
  }
  if (reduce) {
    render(1);
    return function () {};
  }
  var raf = 0,
    cur = null;
  function frame() {
    raf = 0;
    var tg = target();
    cur = cur === null ? tg : cur + (tg - cur) * 0.16;
    render(cur);
    if (Math.abs(tg - cur) > 0.0005) raf = requestAnimationFrame(frame);
  }
  function on() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  window.addEventListener("scroll", on, { passive: true });
  window.addEventListener("resize", on);
  frame();
  return function () {
    window.removeEventListener("scroll", on);
    window.removeEventListener("resize", on);
    cancelAnimationFrame(raf);
  };
}

function rxTlSonar(sec) {
  if (!sec || !window.requestAnimationFrame) return;
  if (
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  var track = sec.querySelector(".tl-track");
  if (!track) return;
  var SP = 26,
    R0 = 1.1,
    AMP = 2.2,
    RW = 56,
    SPEED = 240,
    EVERY = 2600;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  function mk(parent, cls) {
    var c = document.createElement("canvas");
    c.className = cls;
    c.setAttribute("aria-hidden", "true");
    parent.insertBefore(c, parent.firstChild);
    return c;
  }
  var tc = mk(track, "tl-cv-track"),
    tctx = tc.getContext("2d");
  var items = sec.querySelectorAll(".tl-item"),
    cards = [];
  for (var i = 0; i < items.length; i++) {
    var cd = items[i].querySelector(".tl-card");
    var c = mk(cd, "tl-cv");
    cards.push({ el: cd, cv: c, ctx: c.getContext("2d"), fade: 0, next: 0 });
  }
  var endBox = sec.querySelector(".tl-end"),
    bc = null,
    bctx = null;
  if (endBox) {
    bc = mk(endBox, "tl-cv-btn");
    bctx = bc.getContext("2d");
  }
  var pings = [],
    raf = 0,
    cur = -1;
  function size(c, w, h) {
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
  }
  function nodeXY(k) {
    var tr = track.getBoundingClientRect(),
      n = items[k].querySelector(".tl-node").getBoundingClientRect();
    return {
      x: n.left + n.width / 2 - tr.left,
      y: n.top + n.height / 2 - tr.top,
    };
  }
  function entryXY(k) {
    var tr = track.getBoundingClientRect(),
      n = items[k].querySelector(".tl-node").getBoundingClientRect(),
      r = cards[k].el.getBoundingClientRect();
    var nx = n.left + n.width / 2;
    var x = Math.max(r.left + 24, Math.min(r.right - 24, nx));
    var y = n.top > r.bottom ? r.bottom : n.bottom < r.top ? r.top : r.top + 24;
    if (window.innerWidth <= 960) {
      x = r.left;
      y = n.top + n.height / 2;
    }
    return { x: x - tr.left, y: y - tr.top };
  }
  function val(px, py, now, scope) {
    var best = 0;
    for (var q = 0; q < pings.length; q++) {
      var pg = pings[q];
      if (pg.scope !== scope) continue;
      var r = ((now - pg.t) / 1000) * SPEED;
      if (r < 0) continue;
      var dl = Math.abs(Math.hypot(px - pg.x, py - pg.y) - r);
      if (dl < RW) {
        var v = (1 - dl / RW) * Math.max(0, 1 - r / pg.max);
        v *= v;
        if (v > best) best = v;
      }
    }
    return best;
  }
  function dot(ctx, x, y, v, base) {
    var a = base + v * (0.85 - base);
    if (a < 0.01) return;
    ctx.fillStyle =
      (v > 0.55 ? "rgba(76,178,0," : "rgba(27,38,69,") + a.toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(x, y, R0 * (1 + AMP * v), 0, 6.2832);
    ctx.fill();
  }
  function draw(now) {
    raf = 0;
    var alive = false;
    pings = pings.filter(function (pg) {
      return ((now - pg.t) / 1000) * SPEED < pg.max + RW;
    });
    if (pings.length) alive = true;
    var tr = track.getBoundingClientRect(),
      W = tr.width,
      H = tr.height;
    size(tc, W, H);
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.clearRect(0, 0, W, H);
    var hasT = false;
    for (var q = 0; q < pings.length; q++)
      if (pings[q].scope === "t") {
        hasT = true;
        break;
      }
    if (hasT) {
      alive = true;
      for (var gx = SP / 2; gx < W; gx += SP)
        for (var gy = SP / 2; gy < H; gy += SP) {
          var v = val(gx, gy, now, "t");
          if (v > 0.02) dot(tctx, gx, gy, v, 0);
        }
    }
    for (var k = 0; k < cards.length; k++) {
      var C = cards[k],
        want = k === cur ? 1 : 0;
      if (C.next === 0) C.next = Infinity;
      C.fade += (want - C.fade) * 0.08;
      if (Math.abs(want - C.fade) > 0.01) alive = true;
      if (k === cur && now >= C.next) {
        var e = entryXY(k),
          r = C.el.getBoundingClientRect();
        pings.push({
          scope: "c" + k,
          x: e.x - (r.left - tr.left),
          y: e.y - (r.top - tr.top),
          t: now,
          max: Math.hypot(r.width, r.height),
        });
        C.next = Infinity;
      }
      if (k === cur && C.next !== Infinity) alive = true;
      var r2 = C.el.getBoundingClientRect();
      size(C.cv, r2.width, r2.height);
      C.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      C.ctx.clearRect(0, 0, r2.width, r2.height);
      if (C.fade < 0.01) continue;
      var ox = (((r2.left - tr.left) % SP) + SP) % SP,
        oy = (((r2.top - tr.top) % SP) + SP) % SP;
      for (var x = SP / 2 - ox; x < r2.width; x += SP)
        for (var y = SP / 2 - oy; y < r2.height; y += SP) {
          if (x < 0 || y < 0) continue;
          var v2 = val(x, y, now, "c" + k);
          dot(C.ctx, x, y, v2 * C.fade, 0.07 * C.fade);
        }
    }
    if (bc) {
      var br = bc.getBoundingClientRect();
      size(bc, br.width, br.height);
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, br.width, br.height);
      var hasB = false;
      for (var qb = 0; qb < pings.length; qb++)
        if (pings[qb].scope === "b") {
          hasB = true;
          break;
        }
      if (hasB) {
        alive = true;
        var bx0 = (((br.left - tr.left) % SP) + SP) % SP,
          by0 = (((br.top - tr.top) % SP) + SP) % SP;
        for (var bx = SP / 2 - bx0; bx < br.width; bx += SP)
          for (var by = SP / 2 - by0; by < br.height; by += SP) {
            var vb = val(bx, by, now, "b");
            if (vb > 0.02) dot(bctx, bx, by, vb, 0);
          }
      }
    }
    if (alive) raf = requestAnimationFrame(draw);
  }
  function kick() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  sec.addEventListener("tlon", function (ev) {
    var k = ev.detail,
      n = nodeXY(k),
      e = entryXY(k),
      now = performance.now();
    pings.push({
      scope: "t",
      x: n.x,
      y: n.y,
      t: now,
      max: Math.hypot(e.x - n.x, e.y - n.y) + 60,
    });
    cur = k;
    cards[k].next = now + (Math.hypot(e.x - n.x, e.y - n.y) / SPEED) * 1000;
    kick();
  });
  sec.addEventListener("tlend", function () {
    if (!bc) return;
    var br = bc.getBoundingClientRect(),
      b = sec.querySelector(".tl-cta").getBoundingClientRect();
    var bx = b.left + b.width / 2 - br.left,
      by = b.top + b.height / 2 - br.top,
      t0 = performance.now();
    pings.push({ scope: "b", x: bx, y: by, t: t0, max: 200 });
    pings.push({ scope: "b", x: bx, y: by, t: t0 + 380, max: 170 });
    var bt = sec.querySelector(".tl-cta");
    bt.classList.remove("tl-bump");
    void bt.offsetWidth;
    bt.classList.add("tl-bump");
    kick();
  });
  var mo = new MutationObserver(function () {
    var c = -1;
    for (var i = 0; i < items.length; i++)
      if (items[i].classList.contains("cur")) c = i;
    if (c !== cur) {
      cur = c;
      if (c >= 0) cards[c].next = Math.max(cards[c].next, performance.now());
      kick();
    }
  });
  for (var j = 0; j < items.length; j++)
    mo.observe(items[j], { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", kick);
}
rxTlSonar(document.getElementById("proceso"));

rxTimeline(document.getElementById("proceso"));
function rxParallax(sec) {
  if (!sec) return function () {};
  var hero = sec.querySelector(".px-hero") || sec,
    tilt = sec.querySelector(".px-tilt"),
    rows = sec.querySelectorAll(".px-row"),
    raf = 0,
    cur = null;
  if (!tilt) return function () {};
  /* en estado de fondo: hover sí, clic no */
  tilt.addEventListener(
    "click",
    function (ev) {
      if (tilt.__bg && ev.target.closest("a")) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    },
    true,
  );
  if (
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return function () {};
  function target() {
    var r = hero.getBoundingClientRect();
    var p = -r.top / Math.max(1, r.height);
    return Math.max(0, Math.min(1, p));
  }
  function apply(p) {
    /* movil: carrusel deslizable, sin inclinacion ni desplazamiento */
    if (window.innerWidth <= 720) {
      tilt.style.transform = "";
      tilt.style.opacity = "";
      for (var k = 0; k < rows.length; k++) rows[k].style.transform = "";
      if (tilt.__bg !== false) {
        tilt.__bg = false;
        tilt.classList.remove("px-is-bg");
        tilt.setAttribute("aria-hidden", "false");
        var l2 = tilt.querySelectorAll("a");
        for (var q2 = 0; q2 < l2.length; q2++)
          l2[q2].removeAttribute("tabindex");
      }
      return;
    }
    var mob = window.innerWidth < 960,
      t = Math.min(1, p / 0.28),
      e = 1 - Math.pow(1 - t, 2);
    var ty = (mob ? -380 : -640) * (1 - e);
    tilt.style.transform =
      "translateY(" +
      ty.toFixed(1) +
      "px) rotateX(" +
      (15 * (1 - e)).toFixed(2) +
      "deg) rotateZ(" +
      (20 * (1 - e)).toFixed(2) +
      "deg)";
    tilt.style.opacity = (0.2 + 0.8 * e).toFixed(3);
    /* mientras las tarjetas son fondo (inclinadas y tenues) no se pueden clicar ni enfocar */
    var bg = e < 0.95;
    if (tilt.__bg !== bg) {
      tilt.__bg = bg;
      tilt.classList.toggle("px-is-bg", bg);
      tilt.setAttribute("aria-hidden", bg ? "true" : "false");
      var ls = tilt.querySelectorAll("a");
      for (var q = 0; q < ls.length; q++) {
        if (bg) ls[q].setAttribute("tabindex", "-1");
        else ls[q].removeAttribute("tabindex");
      }
    }
    var dx = mob ? 140 : 160;
    for (var i = 0; i < rows.length; i++) {
      var dir = i % 2 ? -1 : 1;
      rows[i].style.transform =
        "translateX(" + (dir * p * dx).toFixed(1) + "px)";
    }
  }
  function frame() {
    raf = 0;
    var tg = target();
    cur = cur === null ? tg : cur + (tg - cur) * 0.14;
    apply(cur);
    if (Math.abs(tg - cur) > 0.0005) raf = requestAnimationFrame(frame);
  }
  function on() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  window.addEventListener("scroll", on, { passive: true });
  window.addEventListener("resize", on);
  frame();
  return function () {
    window.removeEventListener("scroll", on);
    window.removeEventListener("resize", on);
    cancelAnimationFrame(raf);
  };
}

rxParallax(document.getElementById("casos"));
function rxSonar(canvas, host) {
  var cfg = {
    spacing: 26,
    base: 0.22,
    ringWidth: 90,
    speed: 260,
    amp: 2.2,
    every: 2400,
    area: [0.22, 0.18, 0.78, 0.82],
    rgb: "175,191,227",
    hot: "156,196,106",
  };
  var ctx = canvas.getContext("2d"),
    dpr = Math.min(window.devicePixelRatio || 1, 2),
    W = 0,
    H = 0,
    pings = [],
    raf = 0,
    last = 0,
    timer = 0;
  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  host.__rxSonar = {
    pings: function () {
      return pings;
    },
    cfg: cfg,
  };
  function size() {
    var r = host.getBoundingClientRect();
    W = r.width;
    H = r.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduce) draw(performance.now());
  }
  function ping(x, y) {
    pings.push({ x: x, y: y, t: performance.now() });
    if (pings.length > 6) pings.shift();
  }
  function auto() {
    var a = cfg.area;
    ping(
      W * (a[0] + Math.random() * (a[2] - a[0])),
      H * (a[1] + Math.random() * (a[3] - a[1])),
    );
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    var maxR = Math.hypot(W, H);
    pings = pings.filter(function (p) {
      return ((now - p.t) / 1000) * cfg.speed < maxR + cfg.ringWidth;
    });
    var s = cfg.spacing,
      ox = (W % s) / 2,
      oy = (H % s) / 2;
    for (var x = ox; x <= W; x += s) {
      for (var y = oy; y <= H; y += s) {
        var k = 0;
        for (var i = 0; i < pings.length; i++) {
          var p = pings[i],
            r = ((now - p.t) / 1000) * cfg.speed,
            d = Math.hypot(x - p.x, y - p.y),
            dl = Math.abs(d - r);
          if (dl < cfg.ringWidth) {
            var v = (1 - dl / cfg.ringWidth) * Math.max(0, 1 - r / maxR);
            v = v * v;
            if (v > k) k = v;
          }
        }
        var a = cfg.base + k * (0.95 - cfg.base),
          rad = 1.1 * (1 + cfg.amp * k);
        ctx.fillStyle =
          "rgba(" + (k > 0.55 ? cfg.hot : cfg.rgb) + "," + a.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, 6.2832);
        ctx.fill();
      }
    }
  }
  function loop(now) {
    if (now - last > cfg.every) {
      auto();
      last = now;
    }
    draw(now);
    raf = requestAnimationFrame(loop);
  }
  function onDown(e) {
    var r = host.getBoundingClientRect();
    ping(e.clientX - r.left, e.clientY - r.top);
  }
  size();
  var ro = window.ResizeObserver ? new ResizeObserver(size) : null;
  if (ro) ro.observe(host);
  else window.addEventListener("resize", size);
  if (!reduce) {
    host.addEventListener("pointerdown", onDown);
    auto();
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  return function () {
    cancelAnimationFrame(raf);
    if (ro) ro.disconnect();
    host.removeEventListener("pointerdown", onDown);
  };
}

rxSonar(
  document.getElementById("sonar-canvas"),
  document.getElementById("sonar-host"),
);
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
        var on = k === ri;
        e.classList.toggle("is-off", !on);
        e.setAttribute("aria-hidden", on ? "false" : "true");
      });
      dt.forEach(function (d, k) {
        var a = k === ri;
        d.style.width = d.style.height = a ? "8px" : "4px";
        d.style.opacity = a ? "1" : "0.7";
      });
    }
    var rt = null,
      rp = false,
      hc = document.querySelector(".hero-card");
    function play() {
      clearInterval(rt);
      rt = setInterval(function () {
        if (!rp && !document.hidden) show(ri + 1);
      }, 5000);
    }
    if (hc) {
      hc.addEventListener("mouseenter", function () {
        rp = true;
      });
      hc.addEventListener("mouseleave", function () {
        rp = false;
      });
      hc.addEventListener("focusin", function () {
        rp = true;
      });
      hc.addEventListener("focusout", function () {
        rp = false;
      });
    }
    document.getElementById("rec-prev").addEventListener("click", function () {
      show(ri - 1);
      play();
    });
    document.getElementById("rec-next").addEventListener("click", function () {
      show(ri + 1);
      play();
    });
    show(0);
    play();
  }
})();
