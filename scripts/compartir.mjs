// Imagen para compartir (1200x630) e icono de 180, con el logo y el ramo reales:  node scripts/compartir.mjs
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('C:/Users/alvar/Desktop/WEBS NEGOCIOS/alvarotaiagu.github.io/')('playwright');
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), d = (f, m) => `data:${m};base64,${fs.readFileSync(path.join(R, f)).toString('base64')}`;
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<body style="margin:0;background:#f3f8f5;height:630px;overflow:hidden;position:relative"><img src="${d('img/logo.svg', 'image/svg+xml')}" style="position:absolute;left:56px;top:110px;width:700px"><img src="${d('img/portada-998.webp', 'image/webp')}" style="position:absolute;right:0;bottom:0;height:610px"></body>`);
  await p.waitForFunction(() => [...document.images].every(i => i.complete)); await p.screenshot({ path: path.join(R, 'img/og.jpg'), type: 'jpeg', quality: 86 });
  await p.setViewportSize({ width: 180, height: 180 });
  await p.setContent(`<body style="margin:0;background:#f3f8f5"><img src="${d('favicon.svg', 'image/svg+xml')}" style="width:150px;margin:15px"></body>`);
  await p.waitForFunction(() => document.images[0].complete); await p.screenshot({ path: path.join(R, 'img/icono-180.png') });
} finally { await b.close(); }
