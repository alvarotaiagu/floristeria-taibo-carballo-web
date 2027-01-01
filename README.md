# Floristería Taibo (Carballo)

Web nueva para la floristería de Elena Taibo. Sustituirá a la actual de taibo.es cuando ella dé el visto bueno.
Mientras tanto lleva `noindex` en todas las páginas.

## El concepto: «La hiedra»
Su logo es una hiedra que trepa. En la portada la hiedra está viva: crece por las letras de TAIBO y luego hacia
donde pasas el dedo o el ratón. Acompaña por los márgenes, dibuja las zonas de reparto y en el pie termina: el logo queda entero.

- **Pieza nueva:** la hiedra que sigue al visitante (`js/hiedra.js`), hecha con 8 hojas calcadas del logo.
- **Gesto táctil:** arrastrar o tocar la portada. El desplazamiento vertical sigue libre (`touch-action: pan-y`).
- **Final del objeto:** el logo completo en el pie. **Foco:** aro verde y una hoja que brota en la esquina.
- **Opción del menú del PLIEGO:** dato en vivo (abierto o cerrado ahora) y rótulo de la portada como trazado SVG.
- **Sin reutilizar piezas de otras webs.** Sin GSAP, sin Lenis, sin CDN: no pide nada a terceros.

## Cómo se toca
Las páginas se generan. Se edita `scripts/` y se ejecuta:

    node scripts/construir.mjs      # páginas, SVG de la marca, sitemap
    node verificar.mjs              # comprobación

| Qué | Dónde |
|---|---|
| Teléfono, correo, dirección, nota de Google | `scripts/datos/negocio.mjs` |
| Horario | `negocio.mjs` (tabla) **y** `js/main.js`, variable `H` (abierto ahora) |
| Ramos y plantas | `RAMOS` y `PLANTAS` en `negocio.mjs`; un ramo nuevo va también en `RAMOS` de `js/main.js` |
| Textos | `scripts/construir.mjs` |
| Fotos | originales en `ref/`, luego `python -X utf8 scripts/fotos.py` |
| Logo y hojas | `python -X utf8 scripts/logo.py` (calco del PNG oficial, no redibujado) |
| Recorte de la portada | `python -X utf8 scripts/recortar.py` |

## Al pasarla a taibo.es
1. Resolver `PENDIENTES.md`.
2. `PUBLICADA = true` en `negocio.mjs` y construir: quita el `noindex`, abre `robots.txt` y cambia las direcciones de Pages por las de taibo.es.
3. Las direcciones de páginas son las mismas que en la web actual. Solo falta una redirección 301:
   `/terminos-y-condiciones-de-compra/` a `/aviso-legal-proteccion-de-datos/`.

## Rendimiento medido
Móvil de 390 px con la CPU frenada ×4, en local: LCP 1668 ms, CLS 0.000, interacción más lenta 72 ms.
Tope de DPR 2; baja a 1 solo si 13 fotogramas van lentos. El bucle se para cuando nada crece y fuera de pantalla.
