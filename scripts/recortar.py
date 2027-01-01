"""Recorte de los ramos reales (ISNet + onnxruntime). Uso: python -X utf8 scripts/recortar.py
Ramo de portada: fondo casi negro liso, así que las hebras finas salen por luminancia y se les quita el negro."""
import pathlib, numpy as np, cv2, onnxruntime as ort
from PIL import Image
R = pathlib.Path(__file__).resolve().parents[1]
S = ort.InferenceSession(str(pathlib.Path.home()/'.u2net/isnet-general-use.onnx'), providers=['CPUExecutionProvider'])
def marco(im):
    a = np.asarray(im.convert('L')).astype(int) < 250
    ys = np.where(a.mean(1) > .15)[0]; xs = np.where(a.mean(0) > .15)[0]
    return im.crop((xs[0]+3, ys[0]+3, xs[-1]-2, ys[-1]-2))
def isnet(im):
    x = np.asarray(im.resize((1024, 1024), Image.LANCZOS)).astype(np.float32); x = x/max(x.max(), 1e-6)-.5
    y = S.run(None, {S.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]
    y = (y-y.min())/(y.max()-y.min()); return cv2.resize(y, im.size, interpolation=cv2.INTER_CUBIC).clip(0, 1)
def abre(k): return marco(Image.open(next((R/'ref/ig').glob(k+'*'))).convert('RGB'))
if __name__ == '__main__':
    (R/'ref/recortes').mkdir(exist_ok=True)
    im = abre('COa0Xxw'); I = np.asarray(im).astype(np.float32); m = isnet(im)
    bg = cv2.GaussianBlur(np.minimum(I, 46), (0, 0), 25)                         # el panel negro, suavizado
    dif = np.maximum(I-bg, 0); lum = np.maximum(dif[..., 1]*1.05, dif.max(-1)*.9)
    hebra = np.clip((lum-14)/62, 0, 1)
    cerca = cv2.GaussianBlur((cv2.dilate((m > .4).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=70)).astype(np.float32), (0, 0), 14)
    W, H = im.size; brazo = np.zeros((H, W), np.uint8)                            # la mano que lo entrega: clara sobre negro
    cv2.fillPoly(brazo, [np.array([[0, 1060], [180, 1020], [290, 940], [440, 920], [420, 1080], [390, 1180], [380, H], [0, H]])], 1)
    tono = ((I[..., 0]-I[..., 2] > 13) & (I.max(-1) > 38)) | (I.max(-1) > 96)
    br = cv2.morphologyEx((cv2.GaussianBlur(tono.astype(np.float32), (0, 0), 2) > .5).astype(np.uint8)*(brazo > 0).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    nn, la, ss, _ = cv2.connectedComponentsWithStats(br); br = (la == 1+ss[1:, 4].argmax()).astype(np.float32); br = cv2.GaussianBlur(cv2.erode(br, np.ones((3, 3))), (0, 0), 2)
    br = np.clip((br-.5)*3+.5, 0, 1)
    piel = np.zeros((H, W), np.uint8)                                             # antebrazo en sombra: contorno a mano, el tono no lo separa del panel
    cv2.fillPoly(piel, [np.array([[222, 1095], [240, 1068], [252, 1050], [270, 1025], [290, 1000], [305, 978], [320, 956], [333, 938], [350, 912], [376, 892], [420, 900], [424, 940], [430, 974], [441, 967], [446, 975], [436, 993], [420, 998], [402, 1000], [396, 1030], [386, 1062], [376, 1090], [365, 1116], [351, 1160], [300, 1180]])], 1)
    pulsera = np.zeros((H, W), np.uint8); cv2.fillPoly(pulsera, [np.array([[392, 1070], [392, 1145], [352, 1145], [366, 1116], [377, 1090], [384, 1070]])], 1)
    br = br*(1-pulsera); br = np.maximum(br, cv2.GaussianBlur(piel.astype(np.float32), (0, 0), 1.1))
    nucleo = cv2.erode((m > .85).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=6).astype(np.float32); nucleo = cv2.GaussianBlur(nucleo, (0, 0), 7)
    dens = cv2.GaussianBlur((np.maximum(hebra, nucleo) > .55).astype(np.float32), (0, 0), 20)   # la sombra de dentro del ramo no es fondo
    fina = cv2.GaussianBlur((np.maximum(hebra, nucleo) > .4).astype(np.float32), (0, 0), 5)    # y su borde lo ponen las hojas, no un difuminado
    macizo = ((dens > .7) & (fina > .42)) | ((dens > .5) & (fina > .62))
    cuerpo = np.zeros((H, W), np.uint8); cv2.fillPoly(cuerpo, [np.array([[345, 500], [352, 540], [350, 575], [358, 600], [340, 612], [352, 645], [344, 668], [352, 700], [330, 712], [350, 740], [372, 790], [380, 850], [400, 890], [470, 880], [560, 700], [470, 480]])], 1)
    macizo = (macizo | (cuerpo > 0)).astype(np.uint8)
    nh, lh, sh, _ = cv2.connectedComponentsWithStats(1-macizo)                    # huecos sin salida al fondo: también son sombra
    for i in range(1, nh):
        if sh[i, 4] < 9000: macizo[lh == i] = 1
    nh, lh, sh, _ = cv2.connectedComponentsWithStats(macizo)
    for i in range(1, nh):
        if sh[i, 4] < 1500: macizo[lh == i] = 0
    dentro = cv2.GaussianBlur(macizo.astype(np.float32), (0, 0), 1.3)
    a = np.maximum(hebra*cerca, nucleo*np.clip(m, 0, 1)); a = np.maximum(np.maximum(a, br), dentro*.94)
    borde = np.clip((W-1-np.arange(W))/26, 0, 1)[None]; a = a*borde                # hebras cortadas por el marco de la foto
    a = np.clip((a-.07)/.9, 0, 1)                                                 # fuera la neblina del fondo
    a = a*(1-cv2.GaussianBlur(pulsera.astype(np.float32), (0, 0), .8))
    nn, la, ss, _ = cv2.connectedComponentsWithStats((a > .12).astype(np.uint8))   # briznas sueltas junto a la mano
    for i in range(1, nn):
        if ss[i, 4] < 900 and ss[i, 1] > 860: a[cv2.dilate((la == i).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0] = 0
    F = np.where(a[..., None] > .02, (I-(1-a[..., None])*bg)/np.maximum(a[..., None], .12), I)
    F = np.where(br[..., None] > .5, I, F).clip(0, 255)
    sombra = cv2.GaussianBlur(piel.astype(np.float32), (0, 0), 5)[..., None]*np.clip((150-I.max(-1))/90, 0, 1)[..., None]   # la muñeca en sombra, sin el negro del panel detrás, parecía un palo
    F = F*(1-sombra)+np.clip(255*(F/255)**.62*np.array([1.06, .97, .92]), 0, 255)*sombra
    osc = np.clip((58-F.max(-1))/30, 0, 1)[..., None]*(1-np.clip(br, 0, 1))[..., None]       # el negro del panel que queda dentro, a verde de follaje
    F = F*(1-osc*.8)+np.array([30, 58, 30])*osc*.8
    Image.fromarray(np.dstack([F, a*255]).astype(np.uint8)).save(R/'ref/recortes/portada.png')
    for k in ['CVEJdUcsj3Z_0', 'CTQA', 'COa0SY', 'COU5e', 'COU5i']:
        im = abre(k); m = isnet(im); o = im.convert('RGBA'); o.putalpha(Image.fromarray((m*255).astype(np.uint8))); o.save(R/f'ref/recortes/{k}.png'); print(k, im.size)
    h = Image.new('RGB', (1800, 1000), '#e1f0e9')
    for i, f in enumerate(['portada', 'CVEJdUcsj3Z_0', 'CTQA', 'COU5e']):
        o = Image.open(R/f'ref/recortes/{f}.png'); o.thumbnail((740, 990) if i == 0 else (350, 480)); h.paste(o, (0, 0) if i == 0 else (760+((i-1) % 3)*350, 250), o)
    h.save(R/'ref/recortes/_hoja.jpg', quality=90)
