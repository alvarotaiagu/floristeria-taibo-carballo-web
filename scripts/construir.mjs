// Genera todas las páginas y los SVG de la marca:  node scripts/construir.mjs
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { N, HORARIO, RAMOS, PLANTAS, PUBLICADA, WEB } from './datos/negocio.mjs';
import { rama, tallo } from './rama.mjs';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), lee = f => fs.readFileSync(path.join(R, f), 'utf8');
const pon = (f, t) => { fs.mkdirSync(path.dirname(path.join(R, f)), { recursive: true }); fs.writeFileSync(path.join(R, f), t); };
const L = JSON.parse(lee('scripts/datos/logo.json')), Z = JSON.parse(lee('scripts/datos/zonas.json'));
const C = { menta: '#72cdb4', verde: '#006a47', nervio: '#edf6f1' };
const capas = o => Object.keys(C).map(k => `<path fill="${C[k]}" fill-rule="evenodd" d="${o[k]}"/>`).join('');
const letras = Object.values(L.letras).map(l => l.d).join('');

// marca: el logo oficial calcado, entero y por piezas
pon('img/logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="66 32 1276 670">${capas(L.hiedra)}<path fill="${C.verde}" fill-rule="evenodd" d="${L.floristeria}${letras}"/></svg>`);
pon('img/hiedra.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="66 32 490 670" width="490" height="670">${capas(L.hiedra)}</svg>`);
pon('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 22 690 690">${capas(L.hiedra)}</svg>`);
for (const [k, h] of Object.entries(L.hojas)) pon(`img/hojas/${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -130 200 200" width="200" height="200"><g transform="scale(${(100 / h.largo).toFixed(3)}) rotate(${-h.angulo - 90}) translate(${-h.union[0]} ${-h.union[1]})">${capas(h)}</g></svg>`);
pon('js/hojas.js', '// Generado por scripts/construir.mjs: hojas del logo para la hiedra de la portada\nwindow.HOJAS=' + JSON.stringify(Object.entries(L.hojas).map(([k, h]) => ({ m: h.menta, v: h.verde, n: h.nervio, u: h.union, a: h.angulo, l: h.largo }))) + ';\n');

const ico = (n, c = '') => lee(`scripts/iconos/${n}.svg`).replace('<svg ', `<svg class="ico ${c}" aria-hidden="true" focusable="false" `);
const ver = f => crypto.createHash('sha1').update(lee(f)).digest('hex').slice(0, 8);
const hora = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const wa = t => `https://wa.me/${N.wa}?text=${encodeURIComponent(t)}`;
const foto = (b, r, s, o = {}) => { const [a, c] = r.ancha ? [640, 1280] : [480, 960], [w, h] = r.ancha ? [1280, 960] : [960, 1280];
  return `<img src="${b}img/${r.id}-${a}.webp" srcset="${b}img/${r.id}-${a}.webp ${a}w, ${b}img/${r.id}-${c}.webp ${c}w" sizes="${s}" width="${w}" height="${h}" alt="${r.alt}" loading="${o.ya ? 'eager' : 'lazy'}" decoding="async">`; };
const NAV = [['ramos-de-flores/', 'Ramos de flores'], ['plantas/', 'Plantas'], ['zonas-de-reparto/', 'Zonas de reparto'], ['contacto/', 'Contacto']];
const LEGAL = [['aviso-legal-proteccion-de-datos/', 'Aviso legal'], ['politica-de-privacidad/', 'Privacidad'], ['cookies/', 'Cookies'], ['accesibilidad-en-la-web/', 'Accesibilidad']];

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const tabla = `<table class="horario"><caption class="solo-lector">Horario de la tienda</caption><tbody>${[1, 2, 3, 4, 5, 6, 0].map(d => `<tr data-dia="${d}"><th scope="row">${DIAS[d]}</th><td>${HORARIO[d].map(t => `${hora(t[0])} a ${hora(t[1])}`).join('<br>')}</td></tr>`).join('')}</tbody></table>`;

const pie = b => `<footer class="pie">
  <div class="marco">
    <svg class="pie__logo" viewBox="66 32 1276 670" role="img" aria-label="Logotipo de ${N.nombre}" data-crece data-completo>
      <mask id="crece-logo" maskUnits="userSpaceOnUse" x="0" y="0" width="1408" height="736"><path pathLength="1" d="M190 735C186 640 184 580 188 520C196 460 240 440 228 405C205 360 150 370 168 320C190 285 205 250 205 195C206 150 200 125 260 118C330 112 390 120 430 108C470 110 510 150 560 200"/></mask>
      <image href="${b}img/hiedra.svg" x="66" y="32" width="490" height="670" mask="url(#crece-logo)"/>
      <path fill="${C.verde}" fill-rule="evenodd" d="${L.floristeria}${letras}"/>
    </svg>
    <div class="pie__datos">
      <address>${N.calle}<br>${N.cp} ${N.ciudad}<br>${N.provincia}</address>
      <p><a href="tel:${N.telEnlace}">${N.tel}</a><br><a href="${wa('Hola, Elena. Quería hacer una consulta.')}" target="_blank" rel="noopener">WhatsApp <span style="white-space:nowrap">${N.waVer}</span></a><br><a href="mailto:${N.correo}">${N.correo}</a></p>
      <nav aria-label="Páginas"><ul>${NAV.map(n => `<li><a href="${b}${n[0]}">${n[1]}</a></li>`).join('')}<li><a href="${N.instagram}" target="_blank" rel="noopener">Instagram</a></li></ul></nav>
      <nav aria-label="Legal"><ul>${LEGAL.map(n => `<li><a href="${b}${n[0]}">${n[1]}</a></li>`).join('')}</ul></nav>
    </div>
  </div>
</footer>
<div class="cookies" role="region" aria-label="Aviso de cookies" hidden>
  <p>Esta web no usa cookies de seguimiento. El mapa de Google solo se carga si lo pides. <a href="${b}cookies/">Más información</a></p>
  <button class="boton boton--claro" type="button" data-cookies>Entendido</button>
</div>`;

function pagina({ ruta, titulo, desc, cuerpo, clase = '', js = [], cabeza = '', cuatro = false }) {
  const b = ruta && !cuatro ? '../' : '', url = WEB + ruta;
  const negocio = { '@context': 'https://schema.org', '@type': 'Florist', name: N.nombre, url: WEB, telephone: N.telEnlace, email: N.correo, image: WEB + 'img/og.jpg', sameAs: [N.instagram],
    address: { '@type': 'PostalAddress', streetAddress: N.calle, postalCode: N.cp, addressLocality: N.ciudad, addressRegion: N.provincia, addressCountry: 'ES' }, geo: { '@type': 'GeoCoordinates', latitude: N.lat, longitude: N.lon },
    areaServed: ['Carballo', 'Sísamo', 'Verdillo', 'Sofán', 'Coristanco'],
    openingHoursSpecification: [1, 2, 3, 4, 5, 6, 0].flatMap(d => HORARIO[d].map(t => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d], opens: hora(t[0]).padStart(5, '0'), closes: hora(t[1]).padStart(5, '0') }))) };
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${cuatro ? `<script>if(location.protocol!=='file:')document.write('<base href="'+(location.pathname.indexOf('/floristeria-taibo-carballo-web/')===0?'/floristeria-taibo-carballo-web/':'/')+'">')</script>\n` : ''}<title>${titulo}</title>
<meta name="description" content="${desc}">
${PUBLICADA && !cuatro ? '' : '<meta name="robots" content="noindex, nofollow">\n'}${cuatro ? '' : `<link rel="canonical" href="${url}">\n`}<meta property="og:type" content="website"><meta property="og:locale" content="es_ES"><meta property="og:site_name" content="${N.nombre}">
<meta property="og:title" content="${titulo}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${WEB}img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="theme-color" content="#f3f8f5">
<link rel="icon" href="${b}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${b}img/icono-180.png"><link rel="manifest" href="${b}manifest.json">
<script>(function(d,a){function h(){d.style.setProperty('--h1',innerHeight/100+'px');a=innerWidth}h();addEventListener('resize',function(){if(innerWidth!==a)h()});if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('con-mov')})(document.documentElement)</script>
<link rel="preload" href="${b}fuentes/marcellus.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${b}fuentes/hanken.woff2" as="font" type="font/woff2" crossorigin>
${cabeza}<link rel="stylesheet" href="${b}css/estilo.css?v=${ver('css/estilo.css')}">
<script type="application/ld+json">${JSON.stringify(negocio)}</script>
</head>
<body class="${clase}" data-base="${b}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cabecera">
  <a class="cabecera__logo" href="${b || './'}" aria-label="${N.nombre}, inicio"><img src="${b}img/logo.svg" width="1276" height="670" alt=""></a>
  <button class="cabecera__menu" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir el menú">${ico('list', 'ico-abre')}${ico('x', 'ico-cierra')}</button>
  <nav class="menu" id="menu" aria-label="Principal"><ul>${NAV.map(n => `<li><a href="${b}${n[0]}"${n[0] === ruta ? ' aria-current="page"' : ''}>${n[1]}</a></li>`).join('')}</ul>
  <a class="boton" href="${ruta === '' || ruta === 'ramos-de-flores/' ? '' : b}#encargo">Encargar un ramo</a></nav>
</header>
<main id="contenido">
${cuerpo(b)}
</main>
${pie(b)}
${js.concat('js/main.js').map(j => `<script src="${b}${j}?v=${ver(j)}" defer></script>`).join('\n')}
</body>
</html>
`;
  pon(cuatro ? '404.html' : ruta + 'index.html', html);
}

// ---------- piezas
const quiero = (b, r, aqui) => `<a class="enlace" href="${aqui ? '' : b}?quiero=${r.id}#encargo" data-quiero="${r.id}">Quiero uno así<span class="solo-lector">: ${r.t}</span></a>`;
const ramoFig = (b, r, s, aqui, o) => `<figure class="ramo ramo--${r.id}"><div class="foto${r.ancha ? ' foto--ancha' : ''}">${foto(b, r, s, o)}</div><figcaption><span>${r.t}</span>${quiero(b, r, aqui)}</figcaption></figure>`;
const COLORES = [['rosas', 'Rosas', '#ef8fa8'], ['rojos', 'Rojos', '#b3122d'], ['amarillos', 'Amarillos', '#f2b51f'], ['naranjas', 'Naranjas', '#ec6a2c'], ['blancos', 'Blancos', '#ffffff'], ['morados', 'Morados', '#7d4a9e']];
const ficha = (n, v, t, o = {}) => `<label class="ficha"><input type="${o.tipo || 'radio'}" name="${n}" value="${v}"${o.si ? ' checked' : ''}><span>${o.color ? `<i style="--c:${o.color}"></i>` : ''}${t}</span></label>`;
const encargo = b => `<section class="encargo" id="encargo" aria-labelledby="t-encargo">
  <div class="marco encargo__rejilla">
    <form class="encargo__form" novalidate>
      <h2 id="t-encargo">Cuéntanos para quién es</h2>
      <p class="entrada">Elige lo que sepas y deja el resto en blanco. El mensaje se escribe solo.</p>
      <fieldset><legend>¿Qué celebráis?</legend><div class="fichas">
        ${[['un cumpleaños', 'Cumpleaños'], ['un aniversario', 'Aniversario'], ['un nacimiento', 'Nacimiento'], ['una boda', 'Boda'], ['dar las gracias', 'Dar las gracias'], ['una despedida', 'Una despedida'], ['dar una sorpresa', 'Nada, una sorpresa']].map(o => ficha('ocasion', o[0], o[1])).join('')}</div></fieldset>
      <fieldset><legend>¿Qué colores le gustan?</legend><div class="fichas">
        ${COLORES.map(c => ficha('color', c[0], c[1], { tipo: 'checkbox', color: c[2] })).join('')}</div></fieldset>
      <div class="dos">
        <div class="campo"><label for="fecha">¿Para qué día?</label><input type="date" id="fecha" name="fecha" aria-describedby="fecha-nota"><p class="nota" id="fecha-nota" aria-live="polite"></p></div>
        <div class="campo"><label for="presupuesto">Presupuesto aproximado, en euros</label><input type="text" inputmode="numeric" id="presupuesto" name="presupuesto" maxlength="5" autocomplete="off"></div>
      </div>
      <fieldset><legend>¿Cómo os lo llevamos?</legend><div class="fichas">
        ${[['recoger', 'Lo recojo en la tienda'], ['Carballo', 'A Carballo'], ['Sísamo', 'A Sísamo'], ['Verdillo', 'A Verdillo'], ['Sofán', 'A Sofán'], ['Coristanco', 'A Coristanco']].map(o => ficha('entrega', o[0], o[1])).join('')}</div></fieldset>
      <div class="campo"><label for="tarjeta">¿Qué ponemos en la tarjeta?</label><textarea id="tarjeta" name="tarjeta" rows="2" maxlength="180"></textarea></div>
    </form>
    <aside class="tarjeta" aria-label="Tu mensaje">
      ${`<svg class="tarjeta__rama" viewBox="0 0 300 170" aria-hidden="true">${tallo([[10, 168], [22, 96], [40, 40], [110, 26], [190, 36], [262, 22]], { tam: 36, paso: 58, base: b, semilla: 1 })}</svg>`}
      <div class="tarjeta__papel">
        <div class="tarjeta__ref" hidden><img src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" alt="" width="72" height="96"><p><span></span><button type="button" class="enlace">Quitar</button></p></div>
        <p class="tarjeta__texto" aria-live="polite">Hola, Elena. Quería encargar un ramo.</p>
      </div>
      <a class="boton boton--ancho" data-enviar href="${wa('Hola, Elena. Quería encargar un ramo.')}" target="_blank" rel="noopener">${ico('whatsapp-logo')}Enviar por WhatsApp</a>
      <p class="nota">Se abre WhatsApp con este texto y lo envías tú. Aquí no se guarda nada. ¿Prefieres hablar? <a href="tel:${N.telEnlace}">${N.tel}</a></p>
    </aside>
  </div>
</section>`;
const tienda = (b, h = 'h2') => `<section class="tienda" id="tienda" aria-labelledby="t-tienda">
  <div class="marco tienda__rejilla">
    <div>
      <${h} id="t-tienda">Ven a la tienda</${h}>
      <p class="estado" data-estado>De lunes a viernes, mañana y tarde. Sábados y domingos, de 10:00 a 14:00.</p>
      ${tabla}
    </div>
    <div class="tienda__sitio">
      <ul class="datos">
        <li>${ico('map-pin')}<span>${N.calle}, esquina con Rúa Poñente<br>${N.cp} ${N.ciudad}, ${N.provincia}</span></li>
        <li>${ico('phone')}<a href="tel:${N.telEnlace}">${N.tel}</a></li>
        <li>${ico('whatsapp-logo')}<a href="${wa('Hola, Elena. Quería hacer una consulta.')}" target="_blank" rel="noopener">${N.waVer}</a></li>
        <li>${ico('star')}<a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent('Floristería Taibo, Rúa Buenos Aires 4, Carballo')}" target="_blank" rel="noopener">${N.nota} en Google, con ${N.resenas} reseñas</a></li>
      </ul>
      <div class="mapa" data-mapa="https://www.google.com/maps?q=${encodeURIComponent('Floristería Taibo, Rúa Buenos Aires 4, 15100 Carballo')}&amp;output=embed">
        <p>El mapa es de Google y puede usar cookies. Solo se carga si lo abres.</p>
        <button class="boton boton--claro" type="button">${ico('map-pin')}Ver el mapa</button>
      </div>
    </div>
  </div>
</section>`;
const lado = (b, d, s) => rama(96, 720, [[48, -4], [30, 90], [62, 200], [34, 310], [60, 430], [32, 560], [52, 700]], { tam: 27, paso: 62, base: b, semilla: s, clase: `rama--${d}` });
const corta = (b, s) => rama(340, 74, [[-6, 30], [60, 44], [130, 26], [200, 46], [270, 28], [318, 40]], { tam: 22, paso: 40, base: b, semilla: s, clase: 'rama--corta' });

// ---------- inicio
pagina({ ruta: '', titulo: 'Floristería Taibo | Floristería en Carballo', desc: 'Ramos, plantas y flores para cada ocasión, hechos a mano en Carballo. Encarga por WhatsApp o llama al 981 75 69 49. Reparto en Carballo y alrededores.', clase: 'inicio', js: ['js/hojas.js', 'js/hiedra.js'],
  cabeza: `<link rel="preload" as="image" href="img/portada-760.webp" imagesrcset="img/portada-520.webp 520w, img/portada-760.webp 760w, img/portada-998.webp 998w" imagesizes="(min-width: 900px) 40vw, 90vw" fetchpriority="high">\n`,
  cuerpo: b => `<section class="portada">
  <h1 class="portada__nombre"><svg viewBox="357 224 980 400" role="img" aria-label="Floristería Taibo, en Carballo"><path fill-rule="evenodd" d="${L.floristeria}${letras}"/></svg></h1>
  <img class="portada__ramo" src="img/portada-760.webp" srcset="img/portada-520.webp 520w, img/portada-760.webp 760w, img/portada-998.webp 998w" sizes="(min-width: 900px) 40vw, 90vw" width="998" height="1336" alt="Una mano entrega un ramo de rosas rosas, alstroemerias y esparraguera" fetchpriority="high">
  <canvas class="portada__hiedra" data-hiedra aria-hidden="true"></canvas>
  <div class="portada__texto">
    <p>Ramos, plantas y flores para cada ocasión, hechos a mano en Carballo.</p>
    <div class="botones"><a class="boton" href="#encargo">Encargar un ramo</a><a class="boton boton--claro" href="tel:${N.telEnlace}">${ico('phone')}Llamar</a></div>
  </div>
</section>
<section class="ramos" aria-labelledby="t-ramos">
  ${lado(b, 'der', 2)}
  <div class="marco">
    <div class="ramos__rejilla">
      <div class="ramos__fija"><h2 id="t-ramos">Ramos que ya han salido de la tienda</h2>${ramoFig(b, RAMOS[0], '(min-width: 900px) 36vw, 92vw', true)}</div>
      <div class="ramos__col">${[1, 4].map(i => ramoFig(b, RAMOS[i], '(min-width: 900px) 25vw, 44vw', true)).join('')}</div>
      <div class="ramos__col ramos__col--baja">${[2, 5].map(i => ramoFig(b, RAMOS[i], '(min-width: 900px) 25vw, 44vw', true)).join('')}</div>
      <a class="enlace enlace--grande" href="ramos-de-flores/">Ver todos los ramos${ico('arrow-right')}</a>
    </div>
  </div>
</section>
${encargo(b)}
<section class="elena" aria-labelledby="t-elena">
  <div class="marco elena__rejilla">
    <div class="foto elena__foto"><picture><source media="(max-width: 699px)" srcset="img/elena-movil-770.webp" width="770" height="680"><img src="img/elena-1180.webp" srcset="img/elena-640.webp 640w, img/elena-1180.webp 1180w" sizes="(min-width: 900px) 62vw, 92vw" width="1180" height="680" alt="Elena Taibo en su tienda, con un centro de orquídeas y flores de Pascua rosas en las manos" loading="lazy" decoding="async"></picture></div>
    <div class="elena__texto"><h2 id="t-elena">Te atiende Elena</h2>
      <blockquote><p>“Que cada persona que entre se sienta como en casa y salga con una sonrisa y un poquito de naturaleza entre las manos.”</p></blockquote>
      <p>Elena Taibo lleva años dedicada al arte floral. Te ayuda a elegir, sea un ramo sorpresa, una boda o un detalle para dar las gracias.</p></div>
  </div>
</section>
<section class="mas" aria-labelledby="t-mas">
  ${lado(b, 'izq', 5)}
  <div class="marco">
    <h2 id="t-mas">También en la tienda</h2>
    <div class="mas__rejilla">
      <a class="pieza pieza--plantas" href="plantas/"><div class="foto"><img src="img/planta-orquidea-560.webp" width="560" height="680" alt="" loading="lazy" decoding="async"></div><div><h3>Plantas</h3><p>De interior, de exterior y para regalar, con las indicaciones para cuidarlas.</p></div></a>
      <a class="pieza pieza--bodas" href="ramos-de-flores/#bodas"><div class="foto"><img src="img/detalle-480.webp" width="480" height="640" alt="" loading="lazy" decoding="async"></div><div><h3>Bodas e iglesias</h3><p>Ramo de novia, arreglos para la iglesia y flores para la celebración.</p></div></a>
      <a class="pieza pieza--adios" href="ramos-de-flores/#despedidas"><div><h3>Despedidas</h3><p>Coronas, palmas y centros. Llámanos y lo preparamos contigo.</p></div></a>
    </div>
  </div>
</section>
${tienda(b)}` });

// ---------- ramos
pagina({ ruta: 'ramos-de-flores/', titulo: 'Ramos de flores en Carballo | Floristería Taibo', desc: 'Ramos y centros de flores frescas hechos en Floristería Taibo, en Carballo. Flores para bodas, iglesias, cumpleaños y despedidas. Encarga por WhatsApp.', clase: 'interior',
  cuerpo: b => `<section class="titulo"><div class="marco"><h1>Ramos de flores</h1><p class="entrada">Todos estos los ha hecho Elena. El tuyo será distinto: depende de la temporada, de los colores y de para quién sea.</p></div>${corta(b, 3)}</section>
<section class="galeria" aria-label="Ramos y centros"><div class="marco"><div class="galeria__rejilla">${[6, 0, 3, 1, 2, 7, 4, 5, 8].map((i, n) => ramoFig(b, RAMOS[i], '(min-width: 900px) 32vw, 46vw', true, { ya: n < 2 })).join('')}</div></div></section>
${encargo(b)}
<section class="momentos"><div class="marco momentos__rejilla">
  <div class="foto momentos__foto"><img src="${b}img/detalle-960.webp" srcset="${b}img/detalle-480.webp 480w, ${b}img/detalle-960.webp 960w" sizes="(min-width: 900px) 42vw, 92vw" width="960" height="1280" alt="Detalle de un ramo con una rosa clara y paniculata fucsia" loading="lazy" decoding="async"></div>
  <div class="momentos__texto">
    <article id="bodas"><h2>Bodas e iglesias</h2><p>Ramo de novia, arreglos para la iglesia y decoración de la fiesta. Lo mejor es venir con tiempo y verlo juntos en la tienda, con las flores que habrá en esa fecha.</p><a class="enlace" href="?ocasion=boda#encargo" data-ocasion="una boda">Contarnos tu boda</a></article>
    <article id="despedidas"><h2>Despedidas</h2><p>Coronas, palmas y centros para funerales. Sabemos que no es momento de rellenar nada: llámanos y nos ocupamos.</p><a class="enlace" href="tel:${N.telEnlace}">${N.tel}</a></article>
  </div>
</div></section>` });

// ---------- plantas
pagina({ ruta: 'plantas/', titulo: 'Plantas en Carballo | Floristería Taibo', desc: 'Plantas de interior, de exterior y para regalar en Carballo. Te ayudamos a elegir según la luz, el tiempo que tengas y si hay animales en casa.', clase: 'interior',
  cuerpo: b => `<section class="titulo"><div class="marco"><h1>Plantas</h1><p class="entrada">De interior, de exterior y para regalar. Dinos cómo es tu casa y te señalamos las que van bien.</p></div>${corta(b, 6)}</section>
<section class="plantas" aria-label="Plantas de interior"><div class="marco">
  <div class="filtros" role="group" aria-label="Cómo es tu casa">${[['sombra', 'Tengo poca luz'], ['olvido', 'Se me olvida regar'], ['animales', 'Hay perro o gato']].map(f => `<button type="button" aria-pressed="false" data-filtro="${f[0]}">${f[1]}</button>`).join('')}</div>
  <p class="nota" data-filtro-nota aria-live="polite">Seis de las plantas con las que trabaja la tienda.</p>
  <ul class="plantas__rejilla">${PLANTAS.map(p => `<li class="planta" data-va="${p.va}"><div class="foto"><img src="${b}img/planta-${p.id}-560.webp" width="560" height="680" alt="${p.alt}" loading="lazy" decoding="async"></div><div class="planta__texto"><h2>${p.t}</h2><ul><li>${ico('sun')}<span><span class="solo-lector">Luz: </span>${p.luz}</span></li><li>${ico('drop')}<span><span class="solo-lector">Riego: </span>${p.agua}</span></li><li>${ico('paw-print')}<span>${p.casa}</span></li></ul></div></li>`).join('')}</ul>
  <div class="plantas__fin"><p>Lo que hay en la tienda cambia cada semana. Si buscas una en concreto, pregunta antes de venir. También las llevamos a casa.</p><a class="boton" href="${wa('Hola, Elena. Quería preguntar por una planta.')}" target="_blank" rel="noopener">${ico('whatsapp-logo')}Preguntar por una planta</a></div>
</div></section>` });

// ---------- zonas de reparto: posiciones reales
const km = (la, lo) => [(lo - Z.tienda[1]) * Math.cos(43.2 * Math.PI / 180) * 111.32, (Z.tienda[0] - la) * 111.2];
const E = 108, O = [440, 92], P = Object.fromEntries(['Sísamo', 'Verdillo', 'Sofán', 'Coristanco'].map(n => { const [x, y] = km(Z[n].lat, Z[n].lon); return [n, [O[0] + x * E, O[1] + y * E]]; }));
const VIA = { 'Sísamo': [[.35, -26], [.7, 16]], 'Verdillo': [[.3, 30], [.66, -30]], 'Sofán': [[.3, 34], [.7, 26]], 'Coristanco': [[.3, -34], [.68, 22]] };
const mapaRamas = b => Object.entries(P).map(([n, [x, y]], i) => { const dx = x - O[0], dy = y - O[1], l = Math.hypot(dx, dy); return `<g data-zona="${n}">${tallo([O, ...VIA[n].map(([t, d]) => [O[0] + dx * t - dy / l * d, O[1] + dy * t + dx / l * d]), [x, y]], { tam: 23, paso: 46, base: b, semilla: i * 2 + 1, grosor: 2.6, remate: false, libre: 38 })}</g>`; }).join('');
const pc = ([x, y]) => `left:${(x / 10).toFixed(2)}%;top:${(y / 4.4).toFixed(2)}%`;
pagina({ ruta: 'zonas-de-reparto/', titulo: 'Zonas de reparto | Floristería Taibo, Carballo', desc: 'Envío de flores a domicilio en Carballo, Sísamo, Verdillo, Sofán y Coristanco. Ramos preparados en la tienda y entregados en mano.', clase: 'interior',
  cuerpo: b => `<section class="titulo"><div class="marco"><h1>Zonas de reparto</h1><p class="entrada">Preparamos el ramo en la tienda y lo entregamos en mano en Carballo y alrededores.</p></div></section>
<section class="reparto" aria-label="Dónde repartimos"><div class="marco">
  <div class="reparto__mapa" aria-hidden="true"><svg viewBox="0 0 1000 440" data-crece>${mapaRamas(b)}</svg>
    <span class="sitio sitio--tienda" style="${pc(O)}"><b>La tienda</b></span>${Object.entries(P).map(([n, p]) => `<span class="sitio" data-zona="${n}" style="${pc(p)}"><b>${n}</b></span>`).join('')}</div>
  <ul class="reparto__lista">
    <li><h2>Carballo</h2><p>Aquí está la tienda.</p><a class="enlace" href="${b}?zona=Carballo#encargo">Enviar a Carballo</a></li>
    ${Object.keys(P).sort((a, c) => Z[a].km - Z[c].km).map(n => `<li data-zona="${n}"><h2>${n}</h2><p>A ${String(Z[n].km).replace('.', ',')} km por carretera.</p><a class="enlace" href="${b}?zona=${encodeURIComponent(n)}#encargo">Enviar a ${n}</a></li>`).join('')}
  </ul>
  <p class="nota">¿Vives en otro sitio? Pregúntanos en el <a href="tel:${N.telEnlace}">${N.tel}</a>. Distancias calculadas con datos de © OpenStreetMap.</p>
</div></section>` });

// ---------- contacto
pagina({ ruta: 'contacto/', titulo: 'Contacto | Floristería Taibo, Carballo', desc: 'Floristería Taibo, Rúa Buenos Aires 4, Carballo. Teléfono 981 75 69 49, WhatsApp, horario y mapa.', clase: 'interior', cuerpo: b => `<div class="contacto">${tienda(b, 'h1')}</div>` });

// ---------- legales
const texto = (ruta, titulo, desc, html) => pagina({ ruta, titulo: `${titulo} | ${N.nombre}`, desc, clase: 'interior', cuerpo: b => `<article class="legal marco"><h1>${titulo}</h1>${html(b)}</article>` });
texto('aviso-legal-proteccion-de-datos/', 'Aviso legal', 'Titular y condiciones de uso de la web de Floristería Taibo.', b => `<h2>Titular</h2><p>${N.nombre}, NIF ${N.nif}. ${N.calle}, ${N.cp} ${N.ciudad} (${N.provincia}). Teléfono <a href="tel:${N.telEnlace}">${N.tel}</a>, correo <a href="mailto:${N.correo}">${N.correo}</a>.</p>
<h2>Para qué sirve esta web</h2><p>Presenta la tienda, sus flores y sus plantas, y ayuda a escribir un mensaje de encargo. En la web no se compra ni se paga: el encargo, el precio y la entrega se acuerdan directamente con la tienda por WhatsApp, por teléfono o en persona.</p>
<h2>Las flores de las fotos</h2><p>Cada ramo se hace a mano con flor de temporada, así que no hay dos iguales. Las fotos de ramos muestran trabajos ya hechos y sirven de orientación. Las de la página de plantas son ilustrativas.</p>
<h2>Propiedad intelectual</h2><p>El nombre, el logotipo, los textos y las fotografías de los ramos son de ${N.nombre} o se usan con permiso. No se pueden reutilizar sin autorización.</p>
<h2>Enlaces</h2><p>Hay enlaces a WhatsApp, Instagram y Google Maps. Cada servicio tiene sus propias condiciones, que no dependen de esta tienda.</p><h2>Ley aplicable</h2><p>Se aplica la legislación española.</p>`);
texto('politica-de-privacidad/', 'Política de privacidad', 'Qué datos trata Floristería Taibo y para qué.', b => `<h2>Responsable</h2><p>${N.nombre}, NIF ${N.nif}. ${N.calle}, ${N.cp} ${N.ciudad}. Correo <a href="mailto:${N.correo}">${N.correo}</a>.</p>
<h2>Qué pasa con lo que escribes aquí</h2><p>El formulario de encargo funciona en tu navegador. No envía ni guarda nada en esta web. Al pulsar el botón se abre WhatsApp con el texto, y solo llega a la tienda si tú lo envías.</p>
<h2>Qué datos tratamos y para qué</h2><p>Los que nos des por WhatsApp, teléfono o correo: nombre, teléfono, dirección de entrega y el texto de la tarjeta. Se usan para preparar y entregar tu encargo y para responderte. La base legal es la ejecución del encargo o tu consentimiento cuando solo preguntas.</p>
<h2>Cuánto tiempo</h2><p>El necesario para atender el encargo y los plazos que marca la ley para las facturas.</p>
<h2>Con quién se comparten</h2><p>Con nadie, salvo obligación legal. WhatsApp trata los mensajes según sus propias condiciones.</p>
<h2>Tus derechos</h2><p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <a href="mailto:${N.correo}">${N.correo}</a>. Si crees que no se han respetado, puedes reclamar ante la <a href="https://www.aepd.es/" target="_blank" rel="noopener">Agencia Española de Protección de Datos</a>.</p>`);
texto('cookies/', 'Cookies', 'Qué guarda la web de Floristería Taibo en tu navegador.', b => `<h2>Esta web no usa cookies de seguimiento</h2><p>No hay analítica ni publicidad. Las letras, las fotos y el código se sirven desde la propia web.</p>
<h2>Lo único que guarda</h2><p>Cuando cierras el aviso, el navegador anota que ya lo has visto (<code>taibo-aviso</code>, en el almacenamiento local) para no repetirlo. Puedes borrarlo desde los ajustes del navegador.</p>
<h2>El mapa de Google</h2><p>Solo se carga si pulsas «Ver el mapa». En ese momento Google puede usar sus propias cookies, según su <a href="https://policies.google.com/technologies/cookies?hl=es" target="_blank" rel="noopener">política de cookies</a>.</p>`);
texto('accesibilidad-en-la-web/', 'Accesibilidad', 'Accesibilidad de la web de Floristería Taibo.', b => `<p>Queremos que cualquiera pueda encargar flores desde aquí. La web se puede usar con teclado, respeta el ajuste de reducir movimiento y tiene textos alternativos en las fotos.</p><h2>Si algo no te funciona</h2><p>Llama al <a href="tel:${N.telEnlace}">${N.tel}</a> o escribe a <a href="mailto:${N.correo}">${N.correo}</a>. Te atendemos y lo arreglamos.</p>`);
pagina({ ruta: '404.html', cuatro: true, titulo: `Página no encontrada | ${N.nombre}`, desc: 'Esta página no existe.', clase: 'interior', cuerpo: b => `<section class="titulo titulo--404"><div class="marco"><h1>Aquí no ha crecido nada</h1><p class="entrada">La página que buscas no existe o ha cambiado de sitio.</p><a class="boton" href="./">Volver al inicio</a></div>${corta(b, 4)}</section>` });

pon('manifest.json', JSON.stringify({ name: N.nombre, short_name: 'Taibo', lang: 'es', start_url: './', display: 'browser', background_color: '#f3f8f5', theme_color: '#006a47', icons: [{ src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' }] }));
pon('robots.txt', PUBLICADA ? `User-agent: *\nAllow: /\nSitemap: ${WEB}sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
pon('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...NAV.map(n => n[0])].map(u => `<url><loc>${WEB}${u}</loc></url>`).join('')}</urlset>\n`);
pon('.nojekyll', '');
console.log('páginas listas');
