"""Recortes especiales para las portadas. Dejan el resultado en recursos/ y la foto se nombra «recursos/<archivo>».

  pliegues(foto, nombre, xs, bordes)   endereza una pila de telas dobladas: una imagen por tela.
      xs son columnas (en % del ancho) y bordes, para cada límite entre telas, su altura (en %) en esas columnas.
  hierro(foto, nombre, caja, esquinas)   saca un hierro blanco de una pared de color y lo pone derecho.
      caja es [x0, y0, x1, y1] y esquinas, los cuatro puntos que tienen que quedar en escuadra
      (arriba izquierda, arriba derecha, abajo derecha, abajo izquierda), todo en % de la foto.
"""
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter, ImageMath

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
