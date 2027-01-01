"""Logo de Floristería Taibo (PNG) -> trazados. Salida: scripts/datos/logo.json
No se redibuja nada: se calca el PNG oficial por capas de color (menta, verde, nervio).
Además separa 8 hojas de la hiedra, con su punto de unión y su dirección, para la rama que crece.
  python -X utf8 scripts/logo.py"""
import json, pathlib, numpy as np, cv2, potrace
from PIL import Image
R = pathlib.Path(__file__).resolve().parent
im = Image.open(R.parent/'ref/web/2025_10_Floristeria-Taibo-logo.png').convert('RGBA')
Z = 4
A = np.asarray(im).astype(np.float32)
pm = A.copy(); pm[..., :3] *= A[..., 3:]/255                       # alfa premultiplicado para ampliar sin halo
up = cv2.resize(pm, None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC)
up = cv2.GaussianBlur(up, (0, 0), 2.2)                              # quita el escalón del PNG: trazos más limpios y cortos
al = up[..., 3]; rgb = up[..., :3]/np.maximum(al[..., None], 1)*255
op = al > 127
C = {'verde': (0, 106, 71), 'menta': (114, 205, 180), 'nervio': (228, 238, 232)}
d = np.stack([((rgb-np.array(c))**2).sum(-1) for c in C.values()], -1); cl = d.argmin(-1)
m = {k: op & (cl == i) for i, k in enumerate(C)}
# el borde verde->nervio pasa por un tono parecido a la menta: fuera las tiras finas de menta
me = cv2.morphologyEx(m['menta'].astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)) > 0
m['verde'] |= m['menta'] & ~me; m['menta'] = me
def traza(mask, turd=70, tol=1.1):
    out = []
    for c in potrace.Bitmap(~mask if INV else mask).trace(turdsize=turd, alphamax=1.1, opticurve=True, opttolerance=tol):
        E = lambda q: (round(q.x/Z*10), round(q.y/Z*10))           # décimas de píxel, en coordenadas relativas
        f = lambda v: ('%.1f' % (v/10)).rstrip('0').rstrip('.').replace('-0.', '-.').lstrip('0') or '0'
        def rel(o, *qs): return ' '.join(f(v) for q in qs for v in (E(q)[0]-o[0], E(q)[1]-o[1])).replace(' -', '-')
        o = E(c.start_point); s = 'M%s %s' % (f(o[0]), f(o[1]))
        for g in c.segments:
            if g.is_corner: s += 'l'+rel(o, g.c); o = E(g.c); s += 'l'+rel(o, g.end_point)
            else: s += 'c'+rel(o, g.c1, g.c2, g.end_point)
            o = E(g.end_point)
        out.append(s+'z')
    return ''.join(out)
INV = False
t = np.zeros((80, 80), bool); t[20:40, 20:40] = True
c = potrace.Bitmap(t).trace()[0]; xs = [s.end_point.x for s in c.segments]
INV = max(xs) > 45                                                 # cada versión de potrace invierte a su manera
def capas(zona):
    menta = (m['menta'] | m['nervio']) & zona
    menta = (cv2.dilate(menta.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & op & zona
    return {'menta': traza(menta), 'verde': traza(m['verde'] & zona), 'nervio': traza(m['nervio'] & zona, 40), 'silueta': traza(op & zona, 60)}
H, W = op.shape
def rect(x0, y0, x1, y1):
    z = np.zeros((H, W), bool); z[int(y0*Z):int(y1*Z), int(x0*Z):int(x1*Z)] = True; return z
def poli(pts, e, ox, oy):
    z = np.zeros((H, W), np.uint8); cv2.fillPoly(z, [np.array([[(x/e+ox)*Z, (y/e+oy)*Z] for x, y in pts], np.int32)], 1); return z > 0
hiedra = poli([(0, 0), (560, 0), (560, 224), (345, 232), (330, 736), (0, 736)], 1, 0, 0)
L = {'ancho': im.width, 'alto': im.height, 'hiedra': capas(hiedra), 'floristeria': traza(m['verde'] & rect(345, 222, 960, 343), 10, .6), 'letras': {}}
n, lab, st, _ = cv2.connectedComponentsWithStats((m['verde'] & rect(345, 346, 1400, 640)).astype(np.uint8))
for k, i in zip('TAIBO', sorted([i for i in range(1, n) if st[i, 4] > 2000], key=lambda i: st[i, 0])):
    L['letras'][k] = {'d': traza(lab == i, 10, .6), 'caja': [round(float(v)/Z, 1) for v in st[i, :4]]}
a, b = (3, 60, 30), (4, 60, 290)
HO = {  # polígono, unión, punta (en las ampliaciones del logo)
 'a': (a, [(20, 20), (468, 20), (468, 300), (455, 440), (435, 488), (405, 488), (20, 400)], (452, 290), (45, 352)),
 'b': (a, [(690, 250), (760, 120), (920, 120), (945, 285), (1125, 395), (1125, 430), (850, 650), (760, 650), (625, 575), (625, 380), (686, 320)], (700, 295), (1115, 415)),
 'c': (a, [(995, 70), (1030, 70), (1090, 120), (1130, 35), (1170, 60), (1215, 200), (1135, 250), (1078, 234), (1000, 180)], (1085, 236), (1150, 50)),
 'd': (a, [(1197, 312), (1230, 260), (1400, 200), (1480, 560), (1440, 575), (1180, 560), (1125, 455), (1185, 360)], (1196, 340), (1462, 560)),
 'e': (a, [(400, 503), (470, 508), (540, 505), (648, 570), (640, 610), (560, 870), (530, 870), (432, 765), (412, 705), (365, 695), (300, 740), (285, 680), (330, 560)], (432, 512), (540, 860)),
 'i': (b, [(425, 585), (545, 738), (590, 750), (700, 765), (690, 900), (660, 985), (600, 1000), (540, 1012), (480, 1035), (430, 1085), (405, 1150), (320, 1100), (340, 900), (262, 835), (375, 740), (380, 640)], (556, 752), (385, 1085)),
 'k': (b, [(298, 1145), (340, 1155), (475, 1200), (530, 1195), (600, 1155), (665, 1300), (760, 1390), (745, 1410), (620, 1412), (605, 1490), (560, 1520), (515, 1625), (495, 1610), (420, 1440), (300, 1460)], (520, 1215), (510, 1615)),
 'h': (b, [(705, 650), (752, 638), (870, 585), (910, 670), (850, 720), (885, 870), (760, 810), (675, 780), (678, 700)], (748, 645), (874, 860)),
}
L['hojas'] = {}
for k, ((e, ox, oy), pts, un, pu) in HO.items():
    z = poli(pts, e, ox, oy); nn, la, ss, _ = cv2.connectedComponentsWithStats((op & z).astype(np.uint8)); z = la == (1+ss[1:, 4].argmax())
    cc = capas(z)
    ys, xs = np.where(op & z); q = lambda p: (p[0]/e+ox, p[1]/e+oy); u, v = q(un), q(pu)
    L['hojas'][k] = {**cc, 'caja': [round(float(xs.min())/Z, 1), round(float(ys.min())/Z, 1), round(float(xs.max()-xs.min())/Z, 1), round(float(ys.max()-ys.min())/Z, 1)],
                     'union': [round(c, 1) for c in u], 'angulo': round(float(np.degrees(np.arctan2(v[1]-u[1], v[0]-u[0]))), 1), 'largo': round(float(np.hypot(v[0]-u[0], v[1]-u[1])), 1)}
(R/'datos').mkdir(exist_ok=True); (R/'datos/logo.json').write_text(json.dumps(L), encoding='utf-8')
print({k: len(json.dumps(v)) for k, v in L.items()}, list(L['letras']), 'INV', INV)
