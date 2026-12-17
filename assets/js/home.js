/* Solo index.html: titular, proceso, parallax de casos, fondo sonar y carrusel del hero */
function rxType(root) {
  var host = root && root.querySelector('.tw-wrap'); if (!host) return function () {};
  var t = setTimeout(function () { host.classList.add('draw'); }, 500);
  function enter() { host.classList.remove('draw'); void host.offsetWidth; host.classList.add('draw'); }
  host.addEventListener('mouseenter', enter);
  return function () { clearTimeout(t); host.removeEventListener('mouseenter', enter); };
}

rxType(document.getElementById('rx-root'));
function rxStory(sec) {
  if (!sec) return function () {};
  var poses = sec.querySelectorAll('.st-pose'); if (!poses.length) return function () {};
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function C(lo, hi, v) { return Math.max(lo, Math.min(hi, v)); }
  function seg(p, a, b) { return C(0, 1, (p - a) / (b - a)); }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function back(t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  var frameSets = []; for (var z = 0; z < poses.length; z++) frameSets.push(poses[z].querySelectorAll('.st-fr')); var steps = sec.querySelectorAll('[data-step]'), fill = sec.querySelector('.st-fill'), N = steps.length;
  function setStep(k, op, tx, sc) { var el = steps[k]; if (!el) return; el.style.opacity = op.toFixed(3); el.style.transform = 'translateX(' + tx.toFixed(1) + 'px) scale(' + (sc || 1).toFixed(3) + ')'; el.style.visibility = op > .01 ? 'visible' : 'hidden'; el.setAttribute('aria-hidden', op > .5 ? 'false' : 'true'); }
  function setPose(k, op, tx, ty, rot, sc) { var el = poses[k]; if (!el) return; el.style.opacity = op.toFixed(3); el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')'; el.style.visibility = op > .01 ? 'visible' : 'hidden'; }
  function render(p) {
    var S = Math.min(N - 1, Math.floor(p * N)), t = p * N - S, last = S === N - 1;
    var bob = S <= 3 ? 0 : Math.sin(t * 14) * 3;
    var lunge = last ? 0 : ease(seg(t, .56, .68)) * (1 - ease(seg(t, .78, .88)));
    if (S === 0) lunge *= .35; if (S === 1 || S === 2) lunge = 0;
    var SCHED = [[.34, .4, .46, .52, .57], [.14, .26, .37, .46, .54], [.22, .32, .4, .47, .54], [.14, .26, .38, .5, .62]];
    for (var z = 0; z < frameSets.length; z++) {
      var fs = frameSets[z]; if (!fs.length) continue;
      var f = fs.length - 1;
      if (z === S && SCHED[z]) { f = 0; for (var q = 0; q < SCHED[z].length; q++) if (t >= SCHED[z][q]) f = q + 1; }
      else if (z > S) f = 0;
      for (var q2 = 0; q2 < fs.length; q2++) fs[q2].style.opacity = q2 === f ? '1' : '0';
    }
    var swapOut = last ? 0 : ease(seg(t, .8, .9));
    var swapIn = last ? 0 : seg(t, .84, 1);
    var hasF = frameSets[S] && frameSets[S].length;
    var cheer = last && !hasF ? back(seg(t, .25, .45)) : 1;
    for (var k = 0; k < poses.length; k++) {
      if (k === S) {
        var sc = last ? (.9 + .1 * cheer) : (1 - .06 * swapOut);
        setPose(k, 1 - swapOut, 60 * lunge, bob - (last && !hasF ? 14 * Math.max(0, Math.sin(seg(t, .45, 1) * Math.PI * 3)) : 0), 4 * lunge, sc);
      } else if (k === S + 1) {
        var b = back(swapIn); setPose(k, Math.min(1, swapIn * 1.6), -30 * (1 - swapIn), 0, -3 * (1 - swapIn), .85 + .15 * b);
      } else setPose(k, 0, 0, 0, 0, 1);
    }
    for (var s = 0; s < N; s++) {
      if (s === S) { var out = last ? 0 : ease(seg(t, S <= 2 ? .57 : .62, .82)); if (S === 1) setStep(s, 1 - out, out * 60, 1 + .8 * out); else setStep(s, 1 - out, out * 320); }
      else if (s === S + 1) { var inn = ease(seg(t, .86, 1)); setStep(s, inn, -40 * (1 - inn)); }
      else setStep(s, 0, 0);
    }
    if (fill) fill.style.transform = 'scaleX(' + C(0, 1, p * N / Math.max(1, N - 1)).toFixed(3) + ')';
    var nds = sec.querySelectorAll('.sp-node'); for (var nk = 0; nk < nds.length; nk++) { nds[nk].classList.toggle('on', nk <= S); nds[nk].classList.toggle('cur', nk === S); }
  }
  var raf = 0, cur = null;
  function target() { var rc = sec.getBoundingClientRect(), vh = window.innerHeight || 800; return C(0, .9999, -rc.top / Math.max(1, rc.height - vh)); }
  function frame() { raf = 0; var tg = target(); cur = cur === null ? tg : cur + (tg - cur) * .16; render(cur); if (Math.abs(tg - cur) > .0004) raf = requestAnimationFrame(frame); }
  function on() { if (!raf) raf = requestAnimationFrame(frame); }
  if (reduce) { render(.9999); for (var z = 0; z < N; z++) setStep(z, 1, 0); return function () {}; }
  window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); frame();
  return function () { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
}

rxStory(document.getElementById('proceso'));
function rxParallax(sec) {
  if (!sec) return function () {};
  var hero = sec.querySelector('.px-hero') || sec, tilt = sec.querySelector('.px-tilt'), rows = sec.querySelectorAll('.px-row'), raf = 0, cur = null;
  if (!tilt) return function () {};
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return function () {};
  function target() {
    var r = hero.getBoundingClientRect();
    var p = -r.top / Math.max(1, r.height); return Math.max(0, Math.min(1, p));
  }
  function apply(p) {
    var mob = window.innerWidth < 960, t = Math.min(1, p / 0.28), e = 1 - Math.pow(1 - t, 2);
    var ty = (mob ? -380 : -640) * (1 - e);
    tilt.style.transform = 'translateY(' + ty.toFixed(1) + 'px) rotateX(' + (15 * (1 - e)).toFixed(2) + 'deg) rotateZ(' + (20 * (1 - e)).toFixed(2) + 'deg)';
    tilt.style.opacity = (0.2 + 0.8 * e).toFixed(3);
    var dx = mob ? 140 : 160;
    for (var i = 0; i < rows.length; i++) { var dir = i % 2 ? -1 : 1; rows[i].style.transform = 'translateX(' + (dir * p * dx).toFixed(1) + 'px)'; }
  }
  function frame() {
    raf = 0; var tg = target();
    cur = cur === null ? tg : cur + (tg - cur) * 0.14;
    apply(cur);
    if (Math.abs(tg - cur) > 0.0005) raf = requestAnimationFrame(frame);
  }
  function on() { if (!raf) raf = requestAnimationFrame(frame); }
  window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
  frame();
  return function () { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
}

rxParallax(document.getElementById('casos'));
function rxSonar(canvas, host) {
  var cfg = { spacing: 26, base: 0.22, ringWidth: 90, speed: 260, amp: 2.2, every: 2400, area: [0.22, 0.18, 0.78, 0.82], rgb: '175,191,227', hot: '156,196,106' };
  var ctx = canvas.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0, pings = [], raf = 0, last = 0, timer = 0;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size() { var r = host.getBoundingClientRect(); W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (reduce) draw(performance.now()); }
  function ping(x, y) { pings.push({ x: x, y: y, t: performance.now() }); if (pings.length > 6) pings.shift(); }
  function auto() { var a = cfg.area; ping(W * (a[0] + Math.random() * (a[2] - a[0])), H * (a[1] + Math.random() * (a[3] - a[1]))); }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    var maxR = Math.hypot(W, H);
    pings = pings.filter(function (p) { return (now - p.t) / 1000 * cfg.speed < maxR + cfg.ringWidth; });
    var s = cfg.spacing, ox = (W % s) / 2, oy = (H % s) / 2;
    for (var x = ox; x <= W; x += s) {
      for (var y = oy; y <= H; y += s) {
        var k = 0;
        for (var i = 0; i < pings.length; i++) {
          var p = pings[i], r = (now - p.t) / 1000 * cfg.speed, d = Math.hypot(x - p.x, y - p.y), dl = Math.abs(d - r);
          if (dl < cfg.ringWidth) { var v = (1 - dl / cfg.ringWidth) * Math.max(0, 1 - r / maxR); v = v * v; if (v > k) k = v; }
        }
        var a = cfg.base + k * (0.95 - cfg.base), rad = 1.1 * (1 + cfg.amp * k);
        ctx.fillStyle = 'rgba(' + (k > 0.55 ? cfg.hot : cfg.rgb) + ',' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
      }
    }
  }
  function loop(now) { if (now - last > cfg.every) { auto(); last = now; } draw(now); raf = requestAnimationFrame(loop); }
  function onDown(e) { var r = host.getBoundingClientRect(); ping(e.clientX - r.left, e.clientY - r.top); }
  size();
  var ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(host); else window.addEventListener('resize', size);
  if (!reduce) { host.addEventListener('pointerdown', onDown); auto(); last = performance.now(); raf = requestAnimationFrame(loop); }
  return function () { cancelAnimationFrame(raf); if (ro) ro.disconnect(); host.removeEventListener('pointerdown', onDown); };
}

rxSonar(document.getElementById('sonar-canvas'),document.getElementById('sonar-host'));

(function(){
  var sl=document.querySelectorAll('.rec-slide'),dt=document.querySelectorAll('.rec-dot'),ri=0;
  if(sl.length){
    function show(i){ri=(i+sl.length)%sl.length;sl.forEach(function(e,k){var on=k===ri;e.classList.toggle('is-off',!on);e.setAttribute('aria-hidden',on?'false':'true');});dt.forEach(function(d,k){var a=k===ri;d.style.width=d.style.height=a?'8px':'4px';d.style.opacity=a?'1':'0.7';});}
    var rt=null,rp=false,hc=document.querySelector('.hero-card');
    function play(){clearInterval(rt);rt=setInterval(function(){if(!rp&&!document.hidden)show(ri+1);},5000);}
    if(hc){hc.addEventListener('mouseenter',function(){rp=true;});hc.addEventListener('mouseleave',function(){rp=false;});hc.addEventListener('focusin',function(){rp=true;});hc.addEventListener('focusout',function(){rp=false;});}
    document.getElementById('rec-prev').addEventListener('click',function(){show(ri-1);play();});
    document.getElementById('rec-next').addEventListener('click',function(){show(ri+1);play();});
    show(0);play();
  }
})();
