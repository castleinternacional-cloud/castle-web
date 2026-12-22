// Fondo del inicio: círculos concéntricos como los del logo.
// Se desplazan con el cursor y respiran despacio. Se detiene fuera de pantalla.
(function () {
  var cv = document.getElementById('rings');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, cx = 0, cy = 0, visible = true, raf = 0;
  var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  var NAVY = '47,46,68', WINE = '152,56,75';
  var RINGS = 11;

  function size() {
    var r = cv.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W * (W > 860 ? 0.72 : 0.5);
    cy = H * (W > 860 ? 0.5 : 0.62);
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ptr.x += (ptr.tx - ptr.x) * 0.06;
    ptr.y += (ptr.ty - ptr.y) * 0.06;
    var base = Math.min(W, H) * 0.09;
    for (var i = 0; i < RINGS; i++) {
      var k = i / (RINGS - 1);
      var breathe = reduce ? 0 : Math.sin(t / 2600 + i * 0.55) * 5;
      var r = base * (1 + i * 0.78) + breathe;
      var ox = ptr.x * (6 + i * 5);
      var oy = ptr.y * (6 + i * 5);
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
      ctx.lineWidth = i === 3 ? 2 : 1;
      ctx.strokeStyle = 'rgba(' + (i === 3 ? WINE : NAVY) + ',' + (i === 3 ? 0.45 : 0.16 - k * 0.1) + ')';
      ctx.stroke();
    }
    // Tres puntos que recorren tres de los círculos
    if (!reduce) {
      for (var j = 0; j < 3; j++) {
        var ri = [2, 5, 8][j];
        var rr = base * (1 + ri * 0.78);
        var a = t / (5200 + j * 1700) + j * 2.1;
        var kx = ptr.x * (6 + ri * 5), ky = ptr.y * (6 + ri * 5);
        var px = cx + kx + Math.cos(a) * rr;
        // los puntos se apagan al pasar por detrás del titular
        var vis = Math.max(0, Math.min(1, (px - W * 0.4) / (W * 0.12)));
        if (W <= 860) vis = 1;
        ctx.beginPath();
        ctx.arc(px, cy + ky + Math.sin(a) * rr, j === 0 ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + WINE + ',' + ((j === 0 ? 0.9 : 0.55) * vis) + ')';
        ctx.fill();
      }
    }
  }

  function loop(t) {
    raf = 0;
    if (!visible || document.hidden) return;
    draw(t);
    raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && !reduce) raf = requestAnimationFrame(loop); }

  size(); draw(0);
  window.addEventListener('resize', function () { size(); draw(performance.now()); });

  if (!reduce) {
    window.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ptr.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    document.addEventListener('visibilitychange', kick);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; kick(); }).observe(cv);
    }
    kick();
  }
})();
