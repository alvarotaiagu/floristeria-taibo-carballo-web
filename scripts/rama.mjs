// Una rama de hiedra en SVG con las hojas del logo. Se genera al construir; el CSS la hace crecer.
const K = ['e', 'k', 'a', 'd', 'i', 'b', 'h', 'c'];
export function curva(P, n = 14) {                                   // Catmull-Rom muestreada
  const o = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1]];
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t;
      o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); }
  }
  o.push(P.at(-1)); return o;
}
export function tallo(P, { tam = 34, paso = 40, semilla = 0, base = '', grosor = 2.4, remate = true, libre = 0 } = {}) {
  const c = curva(P), fin = P.at(-1); let L = 0, sig = paso * .6, lado = semilla % 2 ? 1 : -1, i = semilla, h = '', n = 0;
  const hoja = (x, y, ang, t) => { const k = K[i++ % K.length]; h += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang + 90).toFixed(0)})"><image class="hoja" style="--i:${n++}" href="${base}img/hojas/${k}.svg" x="${-t}" y="${(-1.3 * t).toFixed(1)}" width="${2 * t}" height="${2 * t}"/></g>`; };
  for (let j = 1; j < c.length; j++) {
    const dx = c[j][0] - c[j - 1][0], dy = c[j][1] - c[j - 1][1]; L += Math.hypot(dx, dy);
    if (L >= sig && j < c.length - 3) { sig += paso; lado *= -1; if (Math.hypot(c[j][0] - fin[0], c[j][1] - fin[1]) < libre) continue; hoja(c[j][0], c[j][1], Math.atan2(dy, dx) * 57.3 + lado * (58 + (i * 37) % 24), Math.round(tam * (.78 + ((i * 53) % 40) / 100))); }
  }
  if (remate) { const [a, b] = [c.at(-3), c.at(-1)]; hoja(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, Math.round(tam * .8)); }
  return `<path class="tallo" pathLength="1" stroke-width="${grosor}" d="M${c.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}"/>${h}`;
}
export const rama = (w, h, P, o = {}) => `<svg class="rama ${o.clase || ''}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" data-crece>${tallo(P, o)}</svg>`;
