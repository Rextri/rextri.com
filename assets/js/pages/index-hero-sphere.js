(function () {
  /* Hero: la esfera es un "rollo de malla". Al hacer scroll se desenrolla dentro del hero
     y forma una malla de rombos; al terminar quedan puntos alineados con la rejilla de la sección oscura. */
  var c = document.getElementById("hx-sphere");
  if (!c || !c.getContext) return;
  var host = c.parentNode,
    hero = document.querySelector("header.hx"),
    dark = document.getElementById("sonar-host");
  var ctx = c.getContext("2d"),
    dpr = Math.min(window.devicePixelRatio || 1, 2);
  var c2 = document.createElement("canvas");
  c2.setAttribute("aria-hidden", "true");
  c2.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none";
  host.appendChild(c2);
  var ctx2 = c2.getContext("2d"),
    lastBl = -1;
  var W = 0,
    H = 0,
    R = 0,
    cx = 0,
    cy = 0,
    raf = 0,
    vis = true,
    last = 0,
    prS = 0;
  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function nrm(v) {
    var l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  var y0 = 1 / Math.sqrt(5),
    r0 = 2 / Math.sqrt(5),
    IV = [[0, 1, 0]],
    IF = [],
    kk;
  for (kk = 0; kk < 5; kk++)
    IV.push([
      r0 * Math.cos((2 * Math.PI * kk) / 5),
      y0,
      r0 * Math.sin((2 * Math.PI * kk) / 5),
    ]);
  for (kk = 0; kk < 5; kk++)
    IV.push([
      r0 * Math.cos((2 * Math.PI * kk) / 5 + Math.PI / 5),
      -y0,
      r0 * Math.sin((2 * Math.PI * kk) / 5 + Math.PI / 5),
    ]);
  IV.push([0, -1, 0]);
  for (kk = 0; kk < 5; kk++) {
    var k1 = (kk + 1) % 5;
    IF.push(
      [0, 1 + kk, 1 + k1],
      [1 + kk, 1 + k1, 6 + kk],
      [1 + k1, 6 + kk, 6 + k1],
      [6 + kk, 6 + k1, 11],
    );
  }
  var FQ = 3,
    V = [],
    map = {},
    E = [],
    seen = {},
    ADJ = [];
  function vid(p) {
    var key = p
      .map(function (x) {
        return Math.round(x * 1e4);
      })
      .join(",");
    if (map[key] === undefined) {
      map[key] = V.length;
      V.push(p);
      ADJ.push([]);
    }
    return map[key];
  }
  function edge(a, b) {
    if (a === b) return;
    var k = a < b ? a + "-" + b : b + "-" + a;
    if (!seen[k]) {
      seen[k] = 1;
      ADJ[a].push(b);
      ADJ[b].push(a);
      E.push([a, b]);
    }
  }
  IF.forEach(function (t) {
    var A = IV[t[0]],
      B = IV[t[1]],
      C = IV[t[2]],
      g = [],
      i,
      j;
    for (i = 0; i <= FQ; i++) {
      g.push([]);
      for (j = 0; j <= FQ - i; j++) {
        var k = FQ - i - j;
        g[i].push(
          vid(
            nrm([
              (A[0] * k + B[0] * i + C[0] * j) / FQ,
              (A[1] * k + B[1] * i + C[1] * j) / FQ,
              (A[2] * k + B[2] * i + C[2] * j) / FQ,
            ]),
          ),
        );
      }
    }
    for (i = 0; i <= FQ; i++)
      for (j = 0; j <= FQ - i; j++) {
        if (j < FQ - i) edge(g[i][j], g[i][j + 1]);
        if (i < FQ && j <= FQ - i - 1) edge(g[i][j], g[i + 1][j]);
        if (i < FQ && j > 0) edge(g[i][j], g[i + 1][j - 1]);
      }
  });
  var P = new Array(V.length);
  /* pulsos y destellos (solo con la esfera en reposo) */
  var seed = 11;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }
  var pulses = [],
    flash = new Float32Array(V.length);
  /* malla de rombos y rejilla de puntos, en coordenadas del hero */
  var GX = [],
    GY = [],
    MV = [],
    ME = [],
    maxD = 1;
  function cl(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  function sm(v) {
    v = cl(v);
    return v * v * (3 - 2 * v);
  }
  function layout() {
    var b = host.getBoundingClientRect();
    W = b.width;
    H = b.height;
    c.width = c2.width = Math.round(W * dpr);
    c.height = c2.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    var mob = W < 960;
    R = mob ? Math.min(W * 0.55, 220) : Math.min(W * 0.3, H * 0.56, 420);
    cx = R * 0.4;
    cy = R * 0.4;
    GX = [];
    GY = [];
    MV = [];
    ME = [];
    if (dark && hero) {
      var hr = hero.getBoundingClientRect(),
        dr = dark.getBoundingClientRect(),
        s = 26,
        ox = (dr.width % s) / 2,
        oy = (dr.height % s) / 2;
      var X0 = dr.left - hr.left + ox,
        Y0 = hr.height + oy,
        i0 = Math.ceil(-X0 / s) - 1,
        i1 = Math.floor((W - X0) / s) + 1,
        j1 = Math.floor(Y0 / s) + 1;
      for (var i = i0; i <= i1; i++) GX.push([i, X0 + i * s]);
      for (var j = 1; j <= j1; j++) GY.push([j, Y0 - j * s]);
      var idx = {};
      GX.forEach(function (gx) {
        GY.forEach(function (gy) {
          var a = gx[0],
            bj = gy[0];
          if (((a % 2) + 2) % 2 || bj % 2) return;
          if ((((a / 2 + bj / 2) % 2) + 2) % 2) return;
          var mx0 = cx,
            my0 = cy,
            d = Math.hypot(gx[1] - mx0, gy[1] - my0);
          idx[a + "," + bj] = MV.length;
          MV.push({
            x: gx[1],
            y: gy[1],
            d: d,
            dx: (gx[1] - mx0) / (d || 1),
            dy: (gy[1] - my0) / (d || 1),
            i: a,
            j: bj,
          });
        });
      });
      maxD = 1;
      MV.forEach(function (v) {
        if (v.d > maxD) maxD = v.d;
        var n1 = idx[v.i + 2 + "," + (v.j + 2)],
          n2 = idx[v.i + 2 + "," + (v.j - 2)];
        if (n1 !== undefined) ME.push([idx[v.i + "," + v.j], n1]);
        if (n2 !== undefined) ME.push([idx[v.i + "," + v.j], n2]);
      });
    }
    draw(performance.now(), 0);
  }
  function newPulse(front) {
    var a0 = front[Math.floor(rnd() * front.length)];
    return {
      from: a0,
      to: ADJ[a0][Math.floor(rnd() * ADJ[a0].length)],
      t: rnd(),
      sp: 0.55 + rnd() * 0.4,
      hops: 3 + Math.floor(rnd() * 4),
    };
  }
  function draw(now, dt) {
    ctx.clearRect(0, 0, W, H);
    ctx2.clearRect(0, 0, W, H);
    var pin = document.querySelector(".hx-pin"),
      D = window.innerHeight * 3,
      pTop = pin
        ? pin.getBoundingClientRect().top +
          (window.scrollY || window.pageYOffset)
        : 0;
    var target = reduce
      ? 0
      : cl(((window.scrollY || window.pageYOffset) - pTop) / D);
    /* el progreso sigue al scroll con suavidad: aunque se haga scroll rápido, la animación se alcanza a ver */
    prS += (target - prS) * (dt ? Math.min(1, dt / 450) : 1);
    if (Math.abs(target - prS) < 0.0005) prS = target;
    var pr = prS,
      u = cl(pr / 0.38);
    /* al final del tramo fijo: se van las líneas y aparece la rejilla completa */
    var lineF = 1 - sm((pr - 0.38) / 0.1),
      gridIn = sm((pr - 0.36) / 0.12);
    var ccx = cx,
      ccy = cy,
      Rs = R * (1 + 0.15 * sm(u / 0.3));
    var ang = 0.3 + 1.4 * sm(u / 0.22),
      ca = Math.cos(ang),
      sa = Math.sin(ang),
      tl = 0.35,
      ct = Math.cos(tl),
      st = Math.sin(tl),
      sA = 1 - sm((u - 0.62) / 0.33);
    /* esfera (el rollo) */
    if (sA > 0.01) {
      for (var n = 0; n < V.length; n++) {
        var v = V[n],
          x = v[0] * ca + v[2] * sa,
          z = -v[0] * sa + v[2] * ca,
          y = v[1] * ct - z * st,
          z2 = v[1] * st + z * ct;
        /* apertura: la esfera se corta por detrás y se desenrolla como un rollo (x = longitud de arco, y se mantiene) */
        var lonV = Math.atan2(x, z2),
          o = sm((u - 0.2 - (1 - Math.abs(lonV) / Math.PI) * 0.2) / 0.28),
          d0 = (z2 + 1) / 2;
        var px = ccx + x * Rs,
          py = ccy + y * Rs,
          fx = ccx + (lonV / Math.PI) * Rs * 2.1,
          fy = ccy + y * Rs * 1.08;
        P[n] = [
          px + (fx - px) * o,
          py + (fy - py) * o,
          d0 + (0.72 - d0) * o,
          o,
          lonV,
        ];
      }
      var bl = Math.round(2 * (1 - sm(u / 0.18)) * 10) / 10;
      if (bl !== lastBl) {
        c.style.filter = bl > 0 ? "blur(" + bl + "px)" : "none";
        lastBl = bl;
      }
      var g = ctx.createRadialGradient(ccx, ccy, Rs * 0.2, ccx, ccy, Rs * 1.2);
      g.addColorStop(0, "rgba(175,191,227," + (0.22 * sA).toFixed(3) + ")");
      g.addColorStop(1, "rgba(175,191,227,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ccx, ccy, Rs * 1.2, 0, 6.2832);
      ctx.fill();
      ctx.lineCap = "round";
      var order = E.map(function (e, i) {
        return i;
      }).sort(function (a, b) {
        return P[E[a][0]][2] + P[E[a][1]][2] - (P[E[b][0]][2] + P[E[b][1]][2]);
      });
      var ph = u < 0.02 && !reduce ? ((now / 7000) % 1) * 3.6 - 1.8 : -9;
      for (var k = 0; k < order.length; k++) {
        var ed = E[order[k]],
          A = P[ed[0]],
          B = P[ed[1]];
        if ((A[3] + B[3]) / 2 > 0.02 && Math.abs(A[4] - B[4]) > Math.PI * 0.9)
          continue;
        var d = (A[2] + B[2]) / 2,
          mx = ((A[0] + B[0]) / 2 - ccx) / Rs,
          my = ((A[1] + B[1]) / 2 - ccy) / Rs;
        var wv = Math.exp(-Math.pow(mx * 0.8 + my * 0.6 - ph, 2) / 0.035) * d;
        ctx.strokeStyle =
          "rgba(27,38,69," +
          ((0.05 + 0.33 * d * d + 0.32 * wv) * sA).toFixed(3) +
          ")";
        ctx.lineWidth = (d < 0.5 ? 0.8 : 1) * (0.7 + 0.8 * d) + 0.6 * wv;
        ctx.beginPath();
        ctx.moveTo(A[0], A[1]);
        ctx.lineTo(B[0], B[1]);
        ctx.stroke();
      }
      for (n = 0; n < V.length; n++) {
        var pn = P[n];
        if (pn[2] < 0.35) continue;
        var al = (pn[2] - 0.35) / 0.65,
          fl = flash[n];
        ctx.fillStyle =
          "rgba(27,38,69," +
          ((0.15 + 0.5 * al + 0.3 * fl) * sA).toFixed(3) +
          ")";
        ctx.beginPath();
        ctx.arc(pn[0], pn[1], 1.2 + 1.6 * al + 1.2 * fl, 0, 6.2832);
        ctx.fill();
        if (fl > 0.02) {
          ctx.strokeStyle =
            "rgba(27,38,69," + (0.35 * fl * sA).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(pn[0], pn[1], 4 + 10 * (1 - fl), 0, 6.2832);
          ctx.stroke();
        }
        if (dt) flash[n] = Math.max(0, fl - dt / 700);
      }
      if (u < 0.02 && !reduce && dt) {
        if (!pulses.length) {
          var fr = [];
          for (n = 0; n < V.length; n++) if (P[n][2] > 0.55) fr.push(n);
          for (var q = 0; q < 9; q++) pulses.push(newPulse(fr));
        }
        for (var i = 0; i < pulses.length; i++) {
          var pu = pulses[i];
          pu.t += (dt / 1000) * pu.sp;
          if (pu.t >= 1) {
            flash[pu.to] = 1;
            pu.hops--;
            var nx = ADJ[pu.to].filter(function (o) {
              return o !== pu.from && P[o][2] > 0.45;
            });
            if (pu.hops <= 0 || !nx.length) {
              var fr2 = [];
              for (n = 0; n < V.length; n++) if (P[n][2] > 0.55) fr2.push(n);
              pulses[i] = newPulse(fr2);
              continue;
            }
            pu.from = pu.to;
            pu.to = nx[Math.floor(rnd() * nx.length)];
            pu.t = 0;
          }
          var a0 = P[pu.from],
            b0 = P[pu.to],
            zz = (a0[2] + b0[2]) / 2,
            tt = pu.t,
            t0 = Math.max(0, tt - 0.35);
          var gr = ctx.createLinearGradient(
            a0[0] + (b0[0] - a0[0]) * t0,
            a0[1] + (b0[1] - a0[1]) * t0,
            a0[0] + (b0[0] - a0[0]) * tt,
            a0[1] + (b0[1] - a0[1]) * tt,
          );
          gr.addColorStop(0, "rgba(27,38,69,0)");
          gr.addColorStop(1, "rgba(27,38,69," + (0.75 * zz).toFixed(3) + ")");
          ctx.strokeStyle = gr;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(
            a0[0] + (b0[0] - a0[0]) * t0,
            a0[1] + (b0[1] - a0[1]) * t0,
          );
          ctx.lineTo(
            a0[0] + (b0[0] - a0[0]) * tt,
            a0[1] + (b0[1] - a0[1]) * tt,
          );
          ctx.stroke();
          ctx.fillStyle = "rgba(27,38,69," + (0.85 * zz).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(
            a0[0] + (b0[0] - a0[0]) * tt,
            a0[1] + (b0[1] - a0[1]) * tt,
            2.2,
            0,
            6.2832,
          );
          ctx.fill();
        }
      }
    }
    /* malla que sale del rollo */
    if (u > 0 && MV.length) {
      var band = Math.max(220, maxD * 0.25),
        front = sm((u - 0.42) / 0.58) * (maxD + band),
        T = new Float32Array(MV.length),
        X = new Float32Array(MV.length),
        Y = new Float32Array(MV.length);
      for (var m = 0; m < MV.length; m++) {
        var mv = MV[m],
          t = sm((front - mv.d) / band);
        T[m] = t;
        var sx = cx + mv.dx * Rs,
          sy2 = cy + mv.dy * Rs;
        X[m] = sx + (mv.x - sx) * t;
        Y[m] = sy2 + (mv.y - sy2) * t;
      }
      if (lineF > 0.01) {
        ctx2.lineWidth = 1;
        ctx2.strokeStyle = "rgba(27,38,69," + (0.16 * lineF).toFixed(3) + ")";
        ctx2.beginPath();
        for (var e = 0; e < ME.length; e++) {
          var a = ME[e][0],
            bb = ME[e][1];
          if (T[a] < 0.02 || T[bb] < 0.02) continue;
          ctx2.moveTo(X[a], Y[a]);
          ctx2.lineTo(X[bb], Y[bb]);
        }
        ctx2.stroke();
      }
      for (m = 0; m < MV.length; m++) {
        if (T[m] < 0.02) continue;
        var na = (0.18 + 0.2 * lineF) * T[m];
        ctx2.fillStyle = "rgba(27,38,69," + na.toFixed(3) + ")";
        ctx2.beginPath();
        ctx2.arc(X[m], Y[m], 1.1 + 0.5 * lineF, 0, 6.2832);
        ctx2.fill();
      }
    }
    /* rejilla completa de puntos, alineada con la sección oscura; la onda del sonar continúa aquí */
    if (gridIn > 0.01) {
      var son = dark && dark.__rxSonar,
        pg = son ? son.pings() : [],
        cfg = son ? son.cfg : null,
        offX = 0,
        offY = 0,
        maxR = 1,
        nowS = performance.now();
      if (pg.length) {
        var hr2 = host.getBoundingClientRect(),
          dr2 = dark.getBoundingClientRect();
        offX = dr2.left - hr2.left;
        offY = dr2.top - hr2.top;
        maxR = Math.hypot(dr2.width, dr2.height);
      }
      var base = 0.18 * gridIn;
      ctx2.fillStyle = "rgba(27,38,69," + base.toFixed(3) + ")";
      ctx2.beginPath();
      var hot = [];
      for (var gi = 0; gi < GX.length; gi++)
        for (var gj = 0; gj < GY.length; gj++) {
          var gx = GX[gi][1],
            gy = GY[gj][1];
          if (gx < -2 || gx > W + 2 || gy < -2 || gy > H + 2) continue;
          var kk2 = 0;
          for (var pi = 0; pi < pg.length; pi++) {
            var pp = pg[pi],
              rr2 = ((nowS - pp.t) / 1000) * cfg.speed,
              dd = Math.hypot(gx - (pp.x + offX), gy - (pp.y + offY)),
              dl = Math.abs(dd - rr2);
            if (dl < cfg.ringWidth) {
              var vv = (1 - dl / cfg.ringWidth) * Math.max(0, 1 - rr2 / maxR);
              vv = vv * vv;
              if (vv > kk2) kk2 = vv;
            }
          }
          if (kk2 > 0.02) {
            hot.push(gx, gy, kk2);
            continue;
          }
          ctx2.moveTo(gx + 1.1, gy);
          ctx2.arc(gx, gy, 1.1, 0, 6.2832);
        }
      ctx2.fill();
      for (var hh = 0; hh < hot.length; hh += 3) {
        var kv = hot[hh + 2],
          aa = (0.18 + kv * (0.85 - 0.18)) * gridIn;
        ctx2.fillStyle =
          (kv > 0.55 ? "rgba(76,178,0," : "rgba(27,38,69,") +
          aa.toFixed(3) +
          ")";
        ctx2.beginPath();
        ctx2.arc(hot[hh], hot[hh + 1], 1.1 * (1 + cfg.amp * kv), 0, 6.2832);
        ctx2.fill();
      }
    }
  }
  function loop(now) {
    var dt = last ? Math.min(50, now - last) : 16;
    last = now;
    draw(now, dt);
    raf = vis ? requestAnimationFrame(loop) : 0;
    if (!raf) last = 0;
  }
  layout();
  if (window.ResizeObserver) new ResizeObserver(layout).observe(host);
  else window.addEventListener("resize", layout);
  window.addEventListener("load", layout);
  if (reduce) return;
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) {
      vis = es[0].isIntersecting;
      if (vis && !raf) raf = requestAnimationFrame(loop);
    }).observe(host);
  }
  raf = requestAnimationFrame(loop);
})();
