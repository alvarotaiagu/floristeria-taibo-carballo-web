"""Prepara las fotos de la web desde ref/. Uso: python -X utf8 scripts/fotos.py"""
import pathlib, sys, numpy as np
from PIL import Image, ImageEnhance
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from recortar import marco, abre
R = pathlib.Path(__file__).resolve().parents[1]; O = R/'img'
def luz(im, g):                                                    # solo exposición: no se cambia el color de las flores
    a = np.asarray(im).astype(np.float32)/255; return Image.fromarray((np.power(a, g)*255).clip(0, 255).astype(np.uint8))
def guarda(im, n, anchos, q=80):
    for w in anchos:
        i = im if w >= im.width else im.resize((w, round(im.height*w/im.width)), Image.LANCZOS)
        i.save(O/f'{n}-{w}.webp', quality=q, method=6)
    print(n, im.size, [(O/f'{n}-{w}.webp').stat().st_size//1024 for w in anchos])
RAMOS = {'kraft': ('CVEJdUcsj3Z_0', 1), 'rosas': ('COa0Xxw', 1), 'tulipanes': ('COU5e', 1), 'rojas': ('COU5i', 1), 'gerbera': ('COU5o', 1),
         'margaritas': ('COU5l', 1), 'tulirosas': ('COU5wS', 1), 'amarillas': ('COa0SY', .86), 'verde': ('CTQA', .74), 'detalle': ('CVEJdUcsj3Z_1', 1)}
for n, (k, g) in RAMOS.items():
    im = luz(abre(k), g)
    w, h = im.size; r = 4/3 if w > h else 3/4                       # todas a 3:4 (o 4:3) exactos
    if w/h > r: x = (w-h*r)/2; im = im.crop((round(x), 0, round(w-x), h))
    else: y = (h-w/r)/2; im = im.crop((0, round(y), w, round(h-y)))
    guarda(im.resize((1280, 960) if w > h else (960, 1280), Image.LANCZOS), n, [480, 960] if w < h else [640, 1280])
p = Image.open(R/'ref/recortes/portada.png').transpose(Image.FLIP_LEFT_RIGHT)
a = np.asarray(p).copy(); a[a[..., 3] < 6] = 0; p = Image.fromarray(a)      # lo transparente, a cero: pesa menos
for w in (520, 760, 998):
    i = p.resize((w, round(p.height*w/p.width)), Image.LANCZOS); i.save(O/f'portada-{w}.webp', quality=74, alpha_quality=70, method=6); print('portada', w, i.size, (O/f'portada-{w}.webp').stat().st_size//1024)
e = Image.open(next((R/'ref/web').glob('*Elena*'))).convert('RGB'); guarda(e, 'elena', [640, 1180], 82)
guarda(e.crop((230, 0, 1000, 680)), 'elena-movil', [770], 82)
for n, k in {'sansevieria': 'Lengua', 'dieffenbachia': 'Diff', 'guzmania': 'Guz', 'cactus': 'Cactus', 'orquidea': 'Orquidea', 'anturio': 'Anth'}.items():
    guarda(Image.open(next((R/'ref/plantas').glob(f'*{k}*'))).convert('RGB'), 'planta-'+n, [560], 82)
