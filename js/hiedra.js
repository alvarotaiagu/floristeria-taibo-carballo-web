// La hiedra de la portada: crece sola por las letras y después hacia donde pasas el dedo o el ratón.
// Canvas 2D, sin librerías. Se para en cuanto no hay nada creciendo y fuera de pantalla.
(function () {
  var lienzo = document.querySelector('[data-hiedra]');
  if (!lienzo || !window.HOJAS || !window.Path2D) return;
  var zona = lienzo.parentElement, letras = zona.querySelector('.portada__nombre svg'), caja = zona.querySelector('.portada__texto'), ctx = lienzo.getContext('2d');
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VERDE = '#006a47', MENTA = '#72cdb4', NERVIO = '#edf6f1', FONDO = '#f3f8f5';
  var HOJAS = window.HOJAS.map(function (h) { return { m: new Path2D(h.m), v: new Path2D(h.v), n: new Path2D(h.n), u: h.u, a: h.a, l: h.l }; });
  var W = 0, H = 0, dpr = 1, tope = 2, e = 1, tam = 40, sprites = [], ramas = [], viva = null, rect = null, pide = 0, antes = 0, visible = true, lento = 0, num = 0;
  var semilla = 7; function azar() { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; }

  function pintaSprites() {
    var L = tam * 1.15 * dpr;
    sprites = HOJAS.map(function (h) {
      var c = document.createElement('canvas'), g = c.getContext('2d'), k = L / h.l;
      c.width = c.height = Math.ceil(L * 2.4); g.translate(L * 1.2, L * 1.6); g.scale(k, k); g.rotate((-h.a - 90) * Math.PI / 180); g.translate(-h.u[0], -h.u[1]);
      g.lineJoin = 'round'; g.strokeStyle = FONDO; g.lineWidth = 4.2 * dpr / k; g.stroke(h.m); g.stroke(h.v);     // filo claro: la hoja se lee sobre las letras
      g.fillStyle = MENTA; g.fill(h.m, 'evenodd'); g.fillStyle = VERDE; g.fill(h.v, 'evenodd'); g.fillStyle = NERVIO; g.fill(h.n, 'evenodd');
      return c;
    });
  }
  function nueva(x, y, ang, meta, max, o) {
    o = o || {};
    var r = { p: [x, y], a: ang, meta: meta, i: 0, max: max, L: 0, sig: tam * (.5 + azar() * .4), lado: azar() > .5 ? 1 : -1, fase: azar() * 6, hojas: [], fin: false, madre: o.madre || null, mia: !!o.mia, espera: o.espera || 0, marchita: 0 };
    ramas.push(r); return r;
  }
  function avanza(r, dist, t) {
    var paso = Math.max(1, 3 * e);
    while (dist > 0 && !r.fin) {
      dist -= paso;
      var n = r.p.length, x = r.p[n - 2], y = r.p[n - 1], m = r.meta[r.i], dx = m[0] - x, dy = m[1] - y, d = Math.hypot(dx, dy);
      if (d < (r.mia ? 10 : 26) * Math.max(e, .5)) { if (++r.i >= r.meta.length) { r.i = r.meta.length - 1; r.fin = true; break; } continue; }
      var g = Math.atan2(dy, dx) - r.a; g = Math.atan2(Math.sin(g), Math.cos(g));
      var giro = .085 * (1 + 90 * e / d);                                              // más cerca, más cerrado: si no, orbita sin llegar
      r.a += Math.max(-giro, Math.min(giro, g)) + Math.sin(r.L / (26 * e) + r.fase) * .035;
      x += Math.cos(r.a) * paso; y += Math.sin(r.a) * paso;
      if (rect && x > rect[0] && x < rect[2] && y > rect[1] && y < rect[3]) { r.fin = true; break; }               // nunca por debajo del texto
      r.p.push(x, y); r.L += paso;
      if (r.L > r.sig) { r.sig += tam * (r.mia ? .8 + azar() * .3 : 1.5 + azar() * .55); r.lado *= -1; hoja(r, x, y, r.a + r.lado * (.95 + azar() * .45), .72 + azar() * .4, t); }
      if (r.L > r.max) r.fin = true;
    }
    if (r.fin && r.L > tam * .5) hoja(r, r.p[r.p.length - 2], r.p[r.p.length - 1], r.a, .8, t);
  }
  function hoja(r, x, y, a, k, t) {
    var m = tam * .55; if (rect && x > rect[0] - m && x < rect[2] + m && y > rect[1] - m && y < rect[3] + m) return;
    r.hojas.push([x, y, a + Math.PI / 2, k, (num++ * 3 + (azar() * 3 | 0)) % sprites.length, t]);
  }
  function brote(t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2); }   // se pasa un pelín y vuelve
  function pinta(t) {
    var vivo = false; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = ctx.lineJoin = 'round';
    ramas.forEach(function (r) {
      var fin = r.p.length; if (r.marchita) { fin = Math.max(4, 2 * Math.round(r.p.length / 2 * (1 - Math.min(1, (t - r.marchita) / 700)))); vivo = true; }
      r.ver = fin; if (fin < 6) return;
      ctx.beginPath(); ctx.moveTo(r.p[0], r.p[1]); for (var i = 2; i < fin; i += 2) ctx.lineTo(r.p[i], r.p[i + 1]);
      ctx.strokeStyle = FONDO; ctx.lineWidth = Math.max(3.4, 6.6 * e); ctx.stroke(); ctx.strokeStyle = VERDE; ctx.lineWidth = Math.max(1.3, 2.7 * e); ctx.stroke();
    });
    ramas.forEach(function (r) {
      r.hojas.forEach(function (h) {
        var k = quieto ? 1 : brote((t - h[5]) / 460); if (k < 1) vivo = true;
        if (r.marchita) k *= Math.max(0, 1 - (t - r.marchita) / 420);
        if (k <= .01) return;
        var c = sprites[h[4]], s = h[3] * k / 1.15, w = c.width / dpr * s; ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(h[2]); ctx.drawImage(c, -w / 2, -w * 2 / 3, w, w); ctx.restore();
      });
    });
    return vivo;
  }
  function marco(t) {
    pide = 0; if (!visible) { antes = 0; return; }
    var real = antes ? t - antes : 16, dt = Math.min(.034, real / 1000); antes = t;
    if (real > 30 && real < 400) { if (++lento > 12 && tope > 1) { tope = 1; lento = 0; mide(); } } else if (lento) lento--;   // móvil justo: menos resolución
    var crece = false;
    ramas.forEach(function (r) { if (r.fin || r.marchita) return; crece = true; if (r.espera > 0) { r.espera -= dt; return; } avanza(r, (r.mia ? 760 : 560) * Math.max(e, .42) * dt, t); });
    ramas = ramas.filter(function (r) { return !r.marchita || t - r.marchita < 720; });
    if (pinta(t) || crece) anda(); else antes = 0;
  }
  function anda() { if (!pide && visible && !quieto) pide = requestAnimationFrame(marco); }
  function mide() {
    var b = zona.getBoundingClientRect(), c = caja.getBoundingClientRect(), pr = caja.firstElementChild.getBoundingClientRect().top; W = b.width; H = b.height; dpr = Math.min(tope, window.devicePixelRatio || 1);
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    var l = letras.getBoundingClientRect(); e = l.width / 980; tam = Math.max(17, Math.min(54, 44 * e)); rect = [c.left - b.left - 14, pr - b.top - 6, c.right - b.left + 14, c.bottom - b.top + 12];
    pintaSprites(); return [l.left - b.left, l.top - b.top];
  }
  function planta() {                                                                       // el recorrido, en coordenadas del logo
    var o = mide(), q = function (v) { return [o[0] + (v[0] - 357) * e, o[1] + (v[1] - 224) * e]; };
    ramas = []; viva = null; semilla = 7; num = 0;
    var a = [[398, 622], [412, 540], [398, 450], [406, 404], [480, 390], [556, 408], [596, 440], [572, 520], [640, 560], [712, 606], [752, 540], [738, 440], [790, 402], [880, 398]].map(q), x0 = -24 * e, y0 = a[0][1] + (e < .5 ? -30 : 30) * e;
    nueva(x0, y0, -.35, a, 4000 * e);
    if (quieto) { ramas.forEach(function (r) { avanza(r, 1e5, 0); }); pinta(1e9); } else anda();
  }
  function cruza(x0, y0, x1, y1) {                                                           // ¿el camino recto pasa por el texto?
    for (var i = 1; i < 20; i++) { var x = x0 + (x1 - x0) * i / 20, y = y0 + (y1 - y0) * i / 20; if (x > rect[0] - 8 && x < rect[2] + 8 && y > rect[1] - 8 && y < rect[3] + 8) return true; } return false;
  }
  function cerca(x, y) {
    var iz = x < W / 2, m = Math.min(x, W - x) + tam * 2.5, o = { r: null, x: iz ? -tam * .6 : W + tam * .6, y: y + tam * 1.6, d: m };   // si no hay rama a mano, nace del borde
    ramas.forEach(function (r) { if (r.marchita) return; for (var i = 0; i < r.p.length; i += 12) { var d = Math.hypot(r.p[i] - x, r.p[i + 1] - y); if (d < m && !cruza(r.p[i], r.p[i + 1], x, y)) { m = d; o = { r: r, x: r.p[i], y: r.p[i + 1], d: d }; } } });
    return o;
  }
  function hacia(x, y) {
    if (rect && x > rect[0] && x < rect[2] && y > rect[1] && y < rect[3]) return;
    if (viva && !viva.marchita && viva.L < viva.max && !cruza(viva.p[viva.p.length - 2], viva.p[viva.p.length - 1], x, y)) {
      var n = viva.p.length, d = Math.hypot(viva.p[n - 2] - x, viva.p[n - 1] - y);
      if (!viva.fin || d > tam * .8) { viva.meta = [[x, y]]; viva.i = 0; viva.fin = false; anda(); return; }
      return;
    }
    var c = cerca(x, y); if (!c || c.d < tam * .8) return;
    viva = nueva(c.x, c.y, Math.atan2(y - c.y, x - c.x) + (azar() - .5) * 1.2, [[x, y]], Math.max(260, 560 * e), { mia: true, madre: c.r });
    var mias = ramas.filter(function (r) { return r.mia && !r.marchita; });
    if (mias.length > 4) { var vieja = mias.filter(function (r) { return r !== viva && !ramas.some(function (h) { return h.madre === r && !h.marchita; }); })[0]; if (vieja) vieja.marchita = performance.now(); }
    anda();
  }
  if (!quieto) {
    var mira = function (ev) { var b = zona.getBoundingClientRect(); hacia(ev.clientX - b.left, ev.clientY - b.top); };
    zona.addEventListener('pointerdown', mira, { passive: true }); zona.addEventListener('pointermove', mira, { passive: true });
  }
  new IntersectionObserver(function (v) { visible = v[0].isIntersecting; if (visible) anda(); }).observe(zona);
  var ancho = 0;
  new ResizeObserver(function () { var w = zona.clientWidth; if (Math.abs(w - ancho) < 2) return; ancho = w; planta(); }).observe(zona);   // solo al cambiar el ancho: la barra del móvil no la replanta
  window.HIEDRA = { estado: function () { var r = ramas[0], f = r && r.meta[r.meta.length - 1], n = r && r.p.length; return { entera: !!r && r.fin && Math.hypot(r.p[n - 2] - f[0], r.p[n - 1] - f[1]) < 30 * Math.max(e, .5), ramas: ramas.length, mias: ramas.filter(function (r) { return r.mia; }).length, hojas: ramas.reduce(function (s, r) { return s + r.hojas.length; }, 0), creciendo: !!pide, dpr: dpr }; } };
})();
