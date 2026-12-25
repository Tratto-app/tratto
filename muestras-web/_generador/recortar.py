"""Recortes especiales para las portadas. Dejan el resultado en recursos/ y la foto se nombra «recursos/<archivo>».

  pliegues(foto, nombre, xs, bordes)   endereza una pila de telas dobladas: una imagen por tela.
      xs son columnas (en % del ancho) y bordes, para cada límite entre telas, su altura (en %) en esas columnas.
  hierro(foto, nombre, caja, esquinas)   saca un hierro blanco de una pared de color y lo pone derecho.
      caja es [x0, y0, x1, y1] y esquinas, los cuatro puntos que tienen que quedar en escuadra
      (arriba izquierda, arriba derecha, abajo derecha, abajo izquierda), todo en % de la foto.
  prenda(foto, nombre, vivos, ...)   separa una prenda azul y lisa en capas para pintarla de otro color:
      forma y vivo (lo que se pinta), sombra (pliegues y costuras, en grises), estampa (los vivos como son)
      y detalle (etiqueta e instrumental). Los contornos van en píxeles de la foto.
  plastico(foto, nombre, contorno)   saca una pieza de plástico rojo y la agranda con el borde bien marcado:
      forma (lo que se pinta) y sombra (los brillos, en grises).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageMath

from negocios import Fotos

RECURSOS = Path(__file__).resolve().parent / 'recursos'


def pliegues(foto, nombre, xs, bordes, aire=.07, escala=2):
    im = Fotos.original(foto).convert('RGB')
    W, H = im.size
    hechas = []
    for k, (arriba, abajo) in enumerate(zip(bordes, bordes[1:]), 1):
        alto = round(sum(b - a for a, b in zip(arriba, abajo)) / len(xs) * H / 100 * escala)
        ancho = round((xs[-1] - xs[0]) * W / 100 * escala)
        malla = []
        for i in range(len(xs) - 1):
            x0, x1 = (xs[j] * W / 100 for j in (i, i + 1))
            (a0, b0), (a1, b1) = ((arriba[j] + (abajo[j] - arriba[j]) * aire, abajo[j] - (abajo[j] - arriba[j]) * aire) for j in (i, i + 1))
            u0, u1 = (round((xs[j] - xs[0]) / (xs[-1] - xs[0]) * ancho) for j in (i, i + 1))
            malla.append(((u0, 0, u1, alto), (x0, a0 * H / 100, x0, b0 * H / 100, x1, b1 * H / 100, x1, a1 * H / 100)))
        tira = im.transform((ancho, alto), Image.MESH, malla, Image.BICUBIC).filter(ImageFilter.UnsharpMask(1.6, 90, 2))
        RECURSOS.mkdir(exist_ok=True)
        tira.save(RECURSOS / f'{nombre}-{k}.webp', 'WEBP', quality=84, method=6)
        hechas.append(f'recursos/{nombre}-{k}.webp')
    return hechas


def hierro(foto, nombre, caja, esquinas):
    im = Fotos.original(foto).convert('RGB')
    W, H = im.size
    R, G, B = im.split()
    croma = ImageChops.subtract(ImageChops.lighter(ImageChops.lighter(R, G), B), ImageChops.darker(ImageChops.darker(R, G), B))
    # El color de la pared en cada punto: el más vivo de los alrededores, sin contar el hierro.
    chica = croma.resize((W // 8, H // 8), Image.BOX).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(6))
    pared = chica.resize((W, H), Image.BICUBIC)
    tapa = ImageMath.lambda_eval(lambda q: q['convert'](q['max'](q['min'](((q['float'](q['p']) - q['float'](q['c']) * 1.05) * 255 / q['p'] - 46) * 1.5, 255), 0), 'L'), p=pared, c=croma)
    # Se borran las manchitas sueltas: queda lo que está pegado a un trazo grueso.
    firme = tapa.point(lambda v: 255 if v > 140 else 0).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(17))
    tapa = ImageChops.multiply(tapa, firme.filter(ImageFilter.GaussianBlur(2)))
    luz = im.convert('L').filter(ImageFilter.MaxFilter(3))
    pieza = Image.merge('RGBA', (luz, luz, luz, tapa))
    x0, y0, x1, y1 = (v / 100 for v in caja)
    pts = [(x * W / 100, y * H / 100) for x, y in esquinas]
    izq, der = (pts[0][0] + pts[3][0]) / 2, (pts[1][0] + pts[2][0]) / 2
    arr, aba = (pts[0][1] + pts[1][1]) / 2, (pts[2][1] + pts[3][1]) / 2
    destino = [(izq, arr), (der, arr), (der, aba), (izq, aba)]
    pieza = pieza.transform((W, H), Image.PERSPECTIVE, _perspectiva(destino, pts), Image.BICUBIC)
    pieza = pieza.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
    RECURSOS.mkdir(exist_ok=True)
    pieza.save(RECURSOS / f'{nombre}.webp', 'WEBP', quality=86, method=6)
    return f'recursos/{nombre}.webp'


def prenda(foto, nombre, vivos, etiquetas=(), metal=(), borrar=(), caja=None, ancho=1200):
    im = Fotos.original(foto).convert('RGB')
    W, H = im.size
    a = np.asarray(im, np.float32) / 255
    luz = a @ np.array([.2126, .7152, .0722], np.float32)
    azul = a[..., 2] - a[..., 0]
    forma = lambda pols, suave=.8: _mancha((W, H), pols, suave)
    franja, letras, tapado = forma(vivos), forma(etiquetas), forma(borrar, 2)
    # La silueta: todo lo azul oscuro, con los vivos sumados y sin agujeros (etiqueta, instrumental, reflejos).
    tela = Image.fromarray((((luz < .47) & (azul > .035)) | (franja > .5)).astype(np.uint8) * 255)
    tela = tela.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    lienzo = Image.new('L', (W + 2, H + 2), 0)
    lienzo.paste(tela, (1, 1))
    ImageDraw.floodfill(lienzo, (0, 0), 128)
    silueta = lienzo.crop((1, 1, W + 1, H + 1)).point(lambda v: 0 if v == 128 else 255)
    cuerpo = np.clip((np.asarray(silueta.filter(ImageFilter.GaussianBlur(1.5)), np.float32) / 255 - .5) * 1.7 + .36, 0, 1)
    # El metal: lo que no tiene el azul de la tela dentro de su contorno.
    zona = forma(metal, 1.5)
    brillo = np.clip(np.maximum((.085 - azul) / .05, (luz - .43) / .1), 0, 1) * zona
    # Las sombras: cuánto más clara o más oscura es la tela que su tono parejo. Donde hay otra cosa encima se completa con lo de al lado.
    limpia = (np.asarray(silueta.filter(ImageFilter.MinFilter(5)), np.float32) / 255) * (franja < .02) * (letras < .02) * (zona * (brillo > .05) < .05) * (tapado < .02)
    media = float(np.median(luz[limpia > .5]))
    rel = luz / media
    suelta, peso = np.zeros_like(rel), np.zeros_like(rel)
    for r in (6, 18, 54, 160):
        b = _borroso(limpia, r)
        falta = np.clip(1 - peso, 0, 1) * np.clip(b * 6, 0, 1)
        suelta += falta * _borroso(rel * limpia, r) / np.maximum(b, 1e-4)
        peso += falta
    pareja = suelta / np.maximum(peso, 1e-4)
    rel = np.where(limpia < .5, pareja, rel)
    # Se va el granito de la cámara y quedan los pliegues y las costuras.
    base, ancha = _borroso(rel, 2), _borroso(rel, 7)
    fino, medio = rel - base, base - ancha
    afinar = lambda m, piso: np.sign(m) * np.maximum(np.abs(m) - piso, 0)
    rel = (ancha + afinar(medio, .014) + afinar(fino, .06) * 1.25) / _borroso(pareja, 90) ** .55  # y se empareja la luz de la foto
    # En los vivos, un borde apenas marcado para que se lean como una tira cosida.
    canto = np.clip(franja - np.asarray(Image.fromarray((franja * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)), np.float32) / 255, 0, 1)
    rel = np.where(franja > .3, 1 + (pareja - 1) * .8 - canto * .22, rel)
    # Las sombras quedan en grises: 50% es «igual», más oscuro oscurece y más claro aclara (mix-blend-mode: hard-light).
    rel = rel / 1.07  # el tono parejo queda apenas por debajo del color: así también se leen los pliegues en un ambo blanco
    gris = np.where(rel < 1, 1 - (1 - rel) * 1.15, 1 + (rel - 1) * .7) / 2
    contorno = np.maximum(cuerpo, franja)
    capas = {
        'forma': (np.ones_like(a), contorno),
        'vivo': (np.ones_like(a), franja * (1 - letras)),
        'sombra': (np.repeat(np.where(contorno > .02, gris, .5)[..., None], 3, 2), None),
        'estampa': (np.clip((a - .5) * 1.1 + .6, 0, 1), franja * (1 - letras)),
        'detalle': (a, np.maximum(letras, brillo)),
    }
    x0, y0, x1, y1 = caja or (0, 0, W, H)
    RECURSOS.mkdir(exist_ok=True)
    hechas = []
    for que, (rgb, alf) in capas.items():
        pila = rgb if alf is None else np.dstack([rgb, np.clip(alf, 0, 1)])
        capa = Image.fromarray((np.clip(pila, 0, 1) * 255 + .5).astype(np.uint8)).crop((x0, y0, x1, y1))
        capa = capa.resize((ancho, round(capa.height * ancho / capa.width)), Image.LANCZOS)
        capa.save(RECURSOS / f'{nombre}-{que}.webp', 'WEBP', quality=82, alpha_quality=86, method=6)
        hechas.append(f'recursos/{nombre}-{que}.webp')
    return hechas


def plastico(foto, nombre, contorno, ancho=1300):
    im = Fotos.original(foto).convert('RGB')
    xs, ys = [x for x, _ in contorno], [y for _, y in contorno]
    x0, y0, x1, y1 = int(min(xs)) - 1, int(min(ys)) - 1, int(max(xs)) + 2, int(max(ys)) + 2
    k = ancho / (x1 - x0)
    alto = round((y1 - y0) * k)
    pieza = im.resize((ancho, alto), Image.LANCZOS, (x0, y0, x1, y1)).filter(ImageFilter.GaussianBlur(k * .28))
    a = np.asarray(pieza, np.float32) / 255
    # En un rojo puro sólo hay rojo: lo que baja de ahí es sombra y lo que aparece de verde y azul es brillo.
    gris = np.clip(a[..., 0] * 1.02, 0, 1) / 2 + np.clip(np.minimum(a[..., 1], a[..., 2]) * 1.05 - .08, 0, 1) / 2
    curva = _curva([((x - x0) * k, (y - y0) * k) for x, y in contorno])
    forma = Image.new('L', (ancho * 2, alto * 2), 0)
    ImageDraw.Draw(forma).polygon([(x * 2, y * 2) for x, y in curva], fill=255)
    tapa = forma.resize((ancho, alto), Image.LANCZOS)
    blanco = Image.new('RGBA', (ancho, alto), (255, 255, 255, 0))
    blanco.putalpha(tapa)
    RECURSOS.mkdir(exist_ok=True)
    blanco.save(RECURSOS / f'{nombre}-forma.webp', 'WEBP', quality=80, method=6)
    Image.fromarray((np.repeat(gris[..., None], 3, 2) * 255 + .5).astype(np.uint8)).save(RECURSOS / f'{nombre}-sombra.webp', 'WEBP', quality=84, method=6)
    return [f'recursos/{nombre}-forma.webp', f'recursos/{nombre}-sombra.webp']


def _curva(puntos, pasos=8):
    """Une los puntos con una curva suave que pasa por todos (Catmull-Rom cerrada)."""
    n, salida = len(puntos), []
    for i in range(n):
        a, b, c, d = (puntos[(i + j) % n] for j in (-1, 0, 1, 2))
        for q in range(pasos):
            t = q / pasos
            salida.append(tuple(.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3) for m in (0, 1)))
    return salida


def _mancha(tamano, contornos, suave):
    """Los contornos rellenos y con el borde suave, de 0 a 1."""
    m = Image.new('L', (tamano[0] * 3, tamano[1] * 3), 0)
    for c in contornos:
        ImageDraw.Draw(m).polygon([(x * 3, y * 3) for x, y in c], fill=255)
    return np.asarray(m.resize(tamano, Image.BOX).filter(ImageFilter.GaussianBlur(suave)), np.float32) / 255


def _borroso(m, radio):
    """El promedio de cada punto con los que tiene alrededor (dos pasadas, primero a lo alto y después a lo ancho)."""
    for _ in range(4):
        suma = np.vstack([np.zeros((1, m.shape[1])), np.cumsum(m, 0, dtype=np.float64)])
        i = np.arange(m.shape[0])
        desde, hasta = np.maximum(i - radio, 0), np.minimum(i + radio + 1, len(i))
        m = ((suma[hasta] - suma[desde]) / (hasta - desde)[:, None]).T
    return m.astype(np.float32)


def _perspectiva(destino, origen):
    """Los ocho números que pide PIL para llevar los puntos de «destino» a los de «origen»."""
    filas = []
    for (x, y), (u, v) in zip(destino, origen):
        filas += [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]]
    for i in range(8):
        p = max(range(i, 8), key=lambda k: abs(filas[k][i]))
        filas[i], filas[p] = filas[p], filas[i]
        filas[i] = [c / filas[i][i] for c in filas[i]]
        for k in range(8):
            if k != i:
                filas[k] = [c - filas[k][i] * d for c, d in zip(filas[k], filas[i])]
    return [f[8] for f in filas]
