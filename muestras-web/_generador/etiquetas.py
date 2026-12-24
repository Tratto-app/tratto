#!/usr/bin/env python3
"""Busca en cada foto de producto dónde quedó pintada la etiqueta «Consultá» (la dibuja recortes.py)
y guarda su lugar en etiquetas.json, en porcentajes de la foto: [izquierda, arriba, ancho, alto].
La tienda pone encima el estado de verdad: Disponible, Oferta, Quedan 2 o Agotado.

Uso: python3 etiquetas.py [slug ...]
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import recortes
from generar import AQUI, PUESTOS, RAIZ, hex_rgb, tema_de

SALIDA = AQUI / 'etiquetas.json'


def dibujar(w, h, acento, tinta):
    """La etiqueta tal como la pinta recortes._parche, para comparar con lo que hay en la foto."""
    esc = 3
    im = Image.new('RGB', (w * esc, h * esc), acento)
    d = ImageDraw.Draw(im)
    tam = int(h * 0.44 * esc)
    f = ImageFont.truetype(recortes.FUENTE, max(tam, 12))
    while f.getlength('Consultá') > (w - 12 * h / 40) * esc and tam > 12:
        tam -= 2
        f = ImageFont.truetype(recortes.FUENTE, tam)
    _, t, _, b = f.getbbox('Consultá')
    d.text((w * esc / 2 - f.getlength('Consultá') / 2, h * esc / 2 - (t + b) / 2), 'Consultá', font=f, fill=tinta)
    return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(int)


def buscar(ruta, acento, tinta):
    im = Image.open(ruta).convert('RGB')
    a = np.asarray(im).astype(int)
    alto, ancho = a.shape[:2]
    mejor = None
    for tolerancia in (34, 52, 24):
        mask = np.sqrt(((a - np.array(acento)) ** 2).sum(axis=2)) < tolerancia
        for comp in recortes._componentes(recortes._cerrar(mask, 9)):
            _, x0, y0, x1, y1 = comp
            x1, y1 = x1 + 1, y1 + 1
            w, h = x1 - x0, y1 - y0
            if h < 16 or w < 44 or h > alto * 0.3 or not 1.5 < w / h < 7:
                continue
            m = max(3, h // 3)  # sin las puntas redondeadas
            real = a[y0:y1, x0:x1][:, m:-m]
            ideal = dibujar(w, h, acento, tinta)[:, m:-m]
            dif = np.abs(real - ideal).mean()
            if mejor is None or dif < mejor[0]:
                mejor = (dif, x0, y0, w, h)
    if not mejor:
        return None
    dif, x0, y0, w, h = mejor
    return round(float(dif), 1), [round(100 * x0 / ancho, 2), round(100 * y0 / alto, 2), round(100 * w / ancho, 2), round(100 * h / alto, 2)]


def _suma_ventana(m, h, w):
    c = np.pad(m, ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    return c[h:, w:] - c[:-h, w:] - c[h:, :-w] + c[:-h, :-w]


def buscar_texto(ruta, acento, tinta, proporcion):
    """Para las etiquetas que caen sobre una prenda del mismo color: busca la palabra, no el borde."""
    a = np.asarray(Image.open(ruta).convert('RGB')).astype(float)
    alto, ancho = a.shape[:2]
    ac, ti = np.array(acento, float), np.array(tinta, float)
    eje = (ti - ac) / ((ti - ac) ** 2).sum()
    canal = np.clip(((a - ac) * eje).sum(axis=2), -0.4, 1.4)
    f_canal = np.fft.rfft2(canal, (alto, ancho))
    mejor = (0, None)
    for w in range(int(ancho * 0.19), int(ancho * 0.58), 3):
        h = max(18, round(w * proporcion))
        m = h // 3
        molde = np.clip(((dibujar(w, h, acento, tinta) - ac) * eje).sum(axis=2), 0, 1)[h // 5:-(h // 5), m:-m]
        mh, mw = molde.shape
        z = molde - molde.mean()
        norma = np.sqrt((z ** 2).sum())
        corr = np.fft.irfft2(f_canal * np.conj(np.fft.rfft2(z, (alto, ancho))), (alto, ancho))[:alto - mh + 1, :ancho - mw + 1]
        n = mh * mw
        s1, s2 = _suma_ventana(canal, mh, mw), _suma_ventana(canal ** 2, mh, mw)
        ncc = corr / (norma * np.sqrt(np.maximum(s2 - s1 ** 2 / n, 1e-3)))
        y, x = np.unravel_index(ncc.argmax(), ncc.shape)
        if ncc[y, x] > mejor[0]:
            mejor = (float(ncc[y, x]), (int(x) - m, int(y) - h // 5, w, h))
    if not mejor[1]:
        return None
    x, y, w, h = mejor[1]
    return round(mejor[0], 2), [round(100 * x / ancho, 2), round(100 * y / alto, 2), round(100 * w / ancho, 2), round(100 * h / alto, 2)]


def main():
    elegidos = set(sys.argv[1:])
    datos = json.loads(SALIDA.read_text(encoding='utf-8')) if SALIDA.exists() else {}
    for p in PUESTOS:
        if elegidos and p['slug'] not in elegidos:
            continue
        t = tema_de(p)
        acento, tinta = hex_rgb(t['acc']), hex_rgb(t['acc_ink'])
        encontradas, pendientes = {}, []
        for k, pr in enumerate(p['productos'], 1):
            datos.pop(f"{p['slug']}/p{k}", None)
            if 'caja' in pr:  # recorte a mano: no lleva etiqueta
                continue
            r = buscar(RAIZ / p['slug'] / 'img' / f'p{k}.webp', acento, tinta)
            if r and r[0] < 23:
                encontradas[k] = r[1]
            else:
                pendientes.append(k)
        medidas = sorted(b[3] * 360 / (b[2] * 420) for b in encontradas.values())
        proporcion = medidas[len(medidas) // 2] if medidas else 0.52
        for k in pendientes:
            r = buscar_texto(RAIZ / p['slug'] / 'img' / f'p{k}.webp', acento, tinta, proporcion)
            print(f"{p['slug']}/p{k}: por texto {r}")
            if r and r[0] >= 0.8:
                encontradas[k] = r[1]
        datos.update({f"{p['slug']}/p{k}": b for k, b in encontradas.items()})
    SALIDA.write_text('{\n' + ',\n'.join(f'  "{k}": {json.dumps(v)}' for k, v in sorted(datos.items())) + '\n}\n', encoding='utf-8')


if __name__ == '__main__':
    main()
