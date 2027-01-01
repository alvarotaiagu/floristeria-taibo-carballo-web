(function () {
  var d = document, raiz = d.documentElement, cuerpo = d.body, $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var mov = raiz.classList.contains('con-mov'), base = cuerpo.dataset.base || '';
  cuerpo.classList.add('con-js');
  // abierta con doble clic (file://) las carpetas no cargan su index.html solas
  if (location.protocol === 'file:') $$('a[href]').forEach(function (a) { var h = a.getAttribute('href'); if (/^(https?:|tel:|mailto:|#|\?)/.test(h)) return; a.setAttribute('href', h.replace(/^([^?#]*\/)?(?=[?#]|$)/, '$1index.html')); });

  // ---- logo de la cabecera: en el inicio sale cuando las letras grandes se van
  var nombre = $('.portada__nombre');
  if (nombre) new IntersectionObserver(function (v) { cuerpo.classList.toggle('ya-baja', !v[0].isIntersecting); }, { rootMargin: '-72px 0px 0px' }).observe(nombre);

  // ---- menú móvil
  var bm = $('.cabecera__menu'), menu = $('#menu');
  function abre(si) { bm.setAttribute('aria-expanded', si); bm.setAttribute('aria-label', si ? 'Cerrar el menú' : 'Abrir el menú'); menu.classList.toggle('abierto', si); raiz.classList.toggle('quieta', si); }
  bm.addEventListener('click', function () { abre(bm.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bm.getAttribute('aria-expanded') === 'true') { abre(false); bm.focus(); } });

  // ---- la hiedra de cada sección crece al llegar
  if (mov) { var io = new IntersectionObserver(function (v) { v.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('crece'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -18% 0px' }); $$('[data-crece]').forEach(function (x) { io.observe(x); }); }

  // ---- hoja del foco
  var hf = d.createElement('div'); hf.className = 'hoja-foco'; hf.setAttribute('aria-hidden', 'true'); cuerpo.appendChild(hf);
  d.addEventListener('focusin', function (e) {
    var t = e.target; hf.classList.remove('brota'); if (!t.matches(':focus-visible')) return;
    var r = (t.closest('.ficha') || t).getBoundingClientRect(); hf.style.left = Math.max(4, r.left + scrollX) + 'px'; hf.style.top = r.top + scrollY + 'px'; void hf.offsetWidth; hf.classList.add('brota');
  });
  d.addEventListener('focusout', function () { hf.classList.remove('brota'); });

  // ---- hora de Carballo y horario
  var H = { 0: [[600, 840]], 6: [[600, 840]] }; [1, 2, 3, 4, 5].forEach(function (n) { H[n] = [[600, 840], [990, 1230]]; });
  var FESTIVOS = ['01-01', '01-06', '05-01', '05-17', '07-25', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25'];
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], hora = function (m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); };
  function ahora() { var p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(window.AHORA ? new Date(window.AHORA) : new Date()).forEach(function (x) { p[x.type] = x.value; }); return { iso: p.year + '-' + p.month + '-' + p.day, md: p.month + '-' + p.day, dia: new Date(Date.UTC(+p.year, p.month - 1, +p.day)).getUTCDay(), min: +p.hour * 60 + +p.minute }; }
  var est = $('[data-estado]');
  function estado() {
    var a = ahora(), hoy = H[a.dia], t = '', s;
    $$('.horario tr').forEach(function (f) { f.classList.toggle('es-hoy', +f.dataset.dia === a.dia); });
    if (FESTIVOS.indexOf(a.md) > -1) t = 'Hoy es festivo. Llama antes de venir.';
    else if ((s = hoy.filter(function (x) { return a.min >= x[0] && a.min < x[1]; })[0])) t = 'Abierto ahora, hasta las ' + hora(s[1]) + '.';
    else if ((s = hoy.filter(function (x) { return a.min < x[0]; })[0])) t = 'Cerrado ahora. Abre hoy a las ' + hora(s[0]) + '.';
    else t = 'Cerrado ahora. Abre mañana, ' + DIAS[(a.dia + 1) % 7] + ', a las ' + hora(H[(a.dia + 1) % 7][0][0]) + '.';
    est.textContent = t;
  }
  if (est) { estado(); setInterval(estado, 60000); }

  // ---- mapa, solo si lo piden
  $$('[data-mapa]').forEach(function (m) { $('button', m).addEventListener('click', function () { var f = d.createElement('iframe'); f.src = m.dataset.mapa; f.title = 'Mapa de Google con la ubicación de Floristería Taibo'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.tabIndex = 0; m.textContent = ''; m.classList.add('abierto'); m.appendChild(f); f.focus(); }); });

  // ---- encargo: el mensaje se escribe solo
  var form = $('.encargo__form');
  if (form) {
    var RAMOS = { kraft: 'rosas y paniculata en papel kraft', tulipanes: 'tulipanes naranjas', rojas: 'rosas rojas', margaritas: 'margaritas, iris y lirios', amarillas: 'rosas amarillas y eucalipto', gerbera: 'gerbera, rosas blancas y lila', rosas: 'rosas rosas con esparraguera', verde: 'crisantemos verdes y rosas', tulirosas: 'rosas, tulipanes y tarjeta' };
    var sal = $('.tarjeta__texto'), env = $('[data-enviar]'), ref = $('.tarjeta__ref'), rm = $('.tarjeta__rama'), hj = $$('.tarjeta__rama .hoja'), nf = $('#fecha-nota'), fecha = form.fecha, quiere = '', tel = env.href.split('?')[0];
    fecha.min = ahora().iso;
    var lista = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; };
    var escribe = function () {
      var f = new FormData(form), oc = f.get('ocasion'), col = f.getAll('color'), ent = f.get('entrega'), pr = (f.get('presupuesto') || '').replace(/[^\d]/g, ''), tj = (f.get('tarjeta') || '').trim(), fe = f.get('fecha'), a = ahora(), n = 0, t = 'Hola, Elena. Quería encargar ';
      t += oc === 'una despedida' ? 'flores para una despedida' : 'un ramo' + (oc ? ' para ' + oc : ''); if (oc) n++;
      if (col.length) { t += ', en tonos ' + lista(col); n++; } t += '.';
      if (quiere) t += ' Me gusta el de ' + RAMOS[quiere] + ' que tenéis en la web.';
      nf.textContent = ''; nf.classList.remove('mal'); fecha.removeAttribute('aria-invalid');
      if (fe) {
        var v = new Date(fe + 'T12:00:00Z'), dia = v.getUTCDay();
        if (fe < a.iso) { nf.textContent = 'Ese día ya ha pasado. Elige otro.'; nf.classList.add('mal'); fecha.setAttribute('aria-invalid', 'true'); }
        else {
          n++; t += (fe === a.iso ? ' Es para hoy, ' : ' Es para el ') + v.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(',', '') + '.';
          if (FESTIVOS.indexOf(fe.slice(5)) > -1) nf.textContent = 'Es festivo. Te confirmamos si abrimos.';
          else if (fe === a.iso) nf.textContent = a.min >= H[dia][H[dia].length - 1][1] ? 'Hoy ya hemos cerrado. Mejor elige otro día.' : 'Para hoy, lo más rápido es llamar.';
          else if (dia === 0 || dia === 6) nf.textContent = 'Ese día abrimos solo por la mañana, de 10:00 a 14:00.';
        }
      }
      if (ent) { n++; t += ent === 'recoger' ? ' Lo recojo en la tienda.' : ' Para entregar en ' + ent + '.'; }
      if (pr) t += ' Había pensado en unos ' + pr + ' euros.';
      if (tj) { n++; t += ' En la tarjeta: “' + tj + '”'; }
      if (sal.textContent !== t) sal.textContent = t;
      env.href = tel + '?text=' + encodeURIComponent(t);
      rm.style.setProperty('--crecido', .22 + n * .156); hj.forEach(function (h, i) { h.classList.toggle('sale', i < 1 + Math.round(n * (hj.length - 1) / 5)); });
    };
    var pideRamo = function (k) { quiere = RAMOS[k] ? k : ''; ref.hidden = !quiere; if (quiere) { var im = $('img', ref); im.src = base + 'img/' + k + (k === 'margaritas' ? '-640' : '-480') + '.webp'; $('span', ref).textContent = 'Como el de ' + RAMOS[k] + '. '; } escribe(); };
    var marca = function (n, v) { var x = $$('input[name=' + n + ']', form).filter(function (i) { return i.value === v; })[0]; if (x) x.checked = true; escribe(); };
    form.addEventListener('input', escribe); form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('button', ref).addEventListener('click', function () { pideRamo(''); env.focus(); });
    var baja = function () { $('#encargo').scrollIntoView({ behavior: mov ? 'smooth' : 'auto' }); };
    d.addEventListener('click', function (e) { var a = e.target.closest('[data-quiero],[data-ocasion]'); if (!a) return; e.preventDefault(); if (a.dataset.quiero) pideRamo(a.dataset.quiero); else marca('ocasion', a.dataset.ocasion); baja(); });
    var q = new URLSearchParams(location.search);
    escribe(); if (q.get('quiero')) pideRamo(q.get('quiero')); if (q.get('zona')) marca('entrega', q.get('zona')); if (q.get('ocasion') === 'boda') marca('ocasion', 'una boda');
  }

  // ---- plantas: señala las que van con tu casa
  var fl = $$('[data-filtro]');
  if (fl.length) fl.forEach(function (b) { b.addEventListener('click', function () {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    var q = fl.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; }).map(function (x) { return x.dataset.filtro; }), n = 0, todas = $$('.planta');
    todas.forEach(function (p) { var v = p.dataset.va.split(' '), si = q.every(function (k) { return v.indexOf(k) > -1; }); p.classList.toggle('no-va', !si); if (si) n++; });
    $('[data-filtro-nota]').textContent = !q.length ? 'Seis de las plantas con las que trabaja la tienda.' : n === 0 ? 'Ninguna de estas seis cumple todo. Pregúntanos y te buscamos una.' : n === 1 ? 'Te va bien una de estas seis.' : 'Te van bien ' + ['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis'][n] + ' de estas seis.';
  }); });

  // ---- reparto: la lista señala el mapa
  $$('.reparto__lista li[data-zona]').forEach(function (l) { var s = $('.sitio[data-zona="' + l.dataset.zona + '"]'); ['pointerenter', 'focusin'].forEach(function (v) { l.addEventListener(v, function () { s.classList.add('mira'); }); }); ['pointerleave', 'focusout'].forEach(function (v) { l.addEventListener(v, function () { s.classList.remove('mira'); }); }); });

  // ---- aviso de cookies
  var ck = $('.cookies'), visto = false; try { visto = localStorage.getItem('taibo-aviso') === '1'; } catch (e) {}
  if (!visto) ck.hidden = false;
  $('[data-cookies]').addEventListener('click', function () { ck.hidden = true; try { localStorage.setItem('taibo-aviso', '1'); } catch (e) {} });
})();
