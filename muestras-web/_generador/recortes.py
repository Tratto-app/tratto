# Recorta las fotos de un puesto desde su página del catálogo de Punta Mogote
# (imagen de 1024 x 1460) y tapa las etiquetas de precio viejas con "Consultá".
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FUENTE = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
# Colores de las bandas y etiquetas de los catálogos de 2026
PALETA = {'lima': (200, 255, 104), 'naranja': (255, 198, 90), 'lila': (226, 186, 236), 'celeste': (131, 192, 223)}


def _dist(arr, color):
    return np.sqrt(((arr.astype(np.int32) - np.array(color, dtype=np.int32)) ** 2).sum(axis=2))


def _mas_cercano(color):
    return min(PALETA, key=lambda k: sum((a - b) ** 2 for a, b in zip(PALETA[k], color)))


def color_banda(img):
    a = np.asarray(img)
    zona = a[5:60, 5:60].reshape(-1, 3)
    vals, cnt = np.unique(zona, axis=0, return_counts=True)
    return tuple(int(v) for v in vals[cnt.argmax()])


def _segmentos(mask_1d, minimo, hueco):
    segs, ini, vacios = [], None, 0
    for i, v in enumerate(mask_1d):
        if v:
            if ini is None:
                ini = i
            vacios = 0
        elif ini is not None:
            vacios += 1
            if vacios > hueco:
                fin = i - vacios
                if fin - ini >= minimo:
                    segs.append((ini, fin))
                ini, vacios = None, 0
    if ini is not None and len(mask_1d) - vacios - ini >= minimo:
        segs.append((ini, len(mask_1d) - vacios))
    return segs


def _componentes(mask):
    # Etiquetado simple de 4 vecinos; devuelve lista de (area, x0, y0, x1, y1)
    h, w = mask.shape
    vis = np.zeros_like(mask, dtype=bool)
    out = []
    ys, xs = np.nonzero(mask)
    for y, x in zip(ys, xs):
        if vis[y, x]:
            continue
        q = deque([(y, x)])
        vis[y, x] = True
        area, x0, y0, x1, y1 = 0, x, y, x, y
        while q:
            cy, cx = q.popleft()
            area += 1
            x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not vis[ny, nx]:
                    vis[ny, nx] = True
                    q.append((ny, nx))
        out.append((area, int(x0), int(y0), int(x1), int(y1)))
    return out


def _cerrar(mask, k=7):
    mi = Image.fromarray((mask * 255).astype(np.uint8))
    mi = mi.filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))
    return np.asarray(mi) > 127


def fondo_mask(a, banda):
    return (_dist(a, banda) < 26) | (_dist(a, (255, 255, 255)) < 20)


def foto_principal(img, banda):
    a = np.asarray(img)
    fg = ~fondo_mask(a, banda)
    zona = fg[200:1320, 20:690]
    fs = _segmentos(zona.mean(axis=1) > 0.55, 300, 6)
    cs = _segmentos(zona.mean(axis=0) > 0.55, 300, 6)
    y0, y1 = max(fs, key=lambda s: s[1] - s[0])
    x0, x1 = max(cs, key=lambda s: s[1] - s[0])
    return (x0 + 20, y0 + 200, x1 + 20, y1 + 200)


def color_etiqueta(img, banda):
    a = np.asarray(img)
    nb = _mas_cercano(banda)
    zonas = [a[214:1330, 672:1020], a[1000:1290, 30:300]]
    mejor, cuenta = None, 0
    for k, c in PALETA.items():
        if k == nb:
            continue
        n = sum(int((_dist(z, c) < 40).sum()) for z in zonas)
        if n > cuenta:
            mejor, cuenta = k, n
    if mejor is None or cuenta < 1500:
        return None
    pix = np.concatenate([z[_dist(z, PALETA[mejor]) < 40] for z in zonas])
    return tuple(int(v) for v in np.median(pix, axis=0))


def _etiquetas_en(arr, etiqueta, area_min=350):
    m = _cerrar(_dist(arr, etiqueta) < 36, 7)
    cands = []
    for area, x0, y0, x1, y1 in _componentes(m):
        w, h = x1 - x0 + 1, y1 - y0 + 1
        if area < area_min or w < 40 or h < 18:
            continue
        if not (1.15 <= w / h <= 5.5):
            continue
        if area / (w * h) < 0.5:
            continue
        cands.append((area, x0, y0, x1, y1))
    return sorted(cands, reverse=True)


def tope_etiqueta(img, caja, etiqueta):
    if etiqueta is None:
        return None
    a = np.asarray(img)
    x0, y0, x1, y1 = caja
    zy0 = max(y0, y1 - 330)
    zona = a[zy0:y1 + 25, max(0, x0 - 15):x0 + 270]
    m = _dist(zona, etiqueta) < 42
    filas = m.sum(axis=1) > 18
    segs = _segmentos(filas, 70, 8)
    if not segs:
        return None
    s0, s1 = max(segs, key=lambda s: s[1])
    return zy0 + s0


def productos(img, banda, etiqueta):
    a = np.asarray(img)
    x0, x1, y0, y1 = 672, 1020, 214, 1330
    zona = a[y0:y1, x0:x1]
    fg = ~fondo_mask(zona, banda)
    if etiqueta is not None:
        fg &= ~(_dist(zona, etiqueta) < 40)
    fg = np.asarray(Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))) > 127
    proy = fg.mean(axis=1)
    segs = _segmentos(proy > 0.04, 60, 6)
    # separar los que quedaron pegados (dos productos sin hueco entre medio)
    alturas = sorted(s[1] - s[0] for s in segs)
    med = alturas[len(alturas) // 2] if alturas else 0
    final = []
    for s0, s1 in segs:
        h = s1 - s0
        if h > 400 or (len(segs) > 1 and h > 1.6 * med and h > 300):
            m0, m1 = s0 + int(h * 0.3), s0 + int(h * 0.7)
            corte = m0 + int(np.argmin(proy[m0:m1]))
            final += [(s0, corte), (corte, s1)]
        else:
            final.append((s0, s1))
    cajas = []
    for s0, s1 in final:
        sub = fg[s0:s1]
        cs = _segmentos(sub.mean(axis=0) > 0.03, 40, 10)
        if not cs:
            continue
        cajas.append([x0 + min(c[0] for c in cs), y0 + s0, x0 + max(c[1] for c in cs), y0 + s1])
    if etiqueta is not None:
        for area, ex0, ey0, ex1, ey1 in _etiquetas_en(zona, etiqueta):
            ex0, ex1, ey0, ey1 = ex0 + x0, ex1 + x0, ey0 + y0, ey1 + y0
            mejor, solape = None, 0
            for c in cajas:
                sol = max(0, min(c[3], ey1) - max(c[1], ey0))
                if sol > solape:
                    mejor, solape = c, sol
            if mejor is None:
                cy = (ey0 + ey1) / 2
                mejor = min(cajas, key=lambda c: abs((c[1] + c[3]) / 2 - cy)) if cajas else None
            if mejor is not None:
                mejor[0], mejor[1] = min(mejor[0], ex0), min(mejor[1], ey0)
                mejor[2], mejor[3] = max(mejor[2], ex1), max(mejor[3], ey1)
    return [tuple(c) for c in cajas]


def _relleno_fondo(crop, banda, protegido=None):
    im = crop.copy()
    w, h = im.size
    semillas = [(x, 0) for x in range(0, w, 5)] + [(x, h - 1) for x in range(0, w, 5)] + \
               [(0, y) for y in range(0, h, 5)] + [(w - 1, y) for y in range(0, h, 5)]
    px = im.load()
    for s in semillas:
        c = px[s]
        if sum(abs(int(c[i]) - banda[i]) for i in range(3)) < 54:
            ImageDraw.floodfill(im, s, (255, 255, 255), thresh=48)
    a = np.asarray(im).copy()
    # huecos interiores del color exacto de la banda (por ejemplo, adentro de un cuello)
    casi = _dist(a, banda) < 30
    for area, x0, y0, x1, y1 in _componentes(casi):
        if area > 60:
            sub = casi[y0:y1 + 1, x0:x1 + 1]
            a[y0:y1 + 1, x0:x1 + 1][sub] = 255
    blanco = _dist(a, (255, 255, 255)) < 12
    # borde teñido con el color de la banda, hasta 2 px del fondo
    cerca = np.asarray(Image.fromarray((blanco * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 127
    tenido = cerca & ~blanco & (_dist(a, banda) < 95)
    if protegido is not None:
        tenido &= ~protegido
    a[tenido] = 255
    blanco = _dist(a, (255, 255, 255)) < 12
    # restos de los productos vecinos que quedaron en el borde del recorte
    fg = ~blanco
    if protegido is not None:
        fg |= protegido
    comps = _componentes(fg)
    if comps:
        grande = max(c[0] for c in comps)
        for area, x0, y0, x1, y1 in comps:
            toca = y0 <= 1 or y1 >= h - 2 or x0 <= 1 or x1 >= w - 2
            if area < grande * 0.08 and (toca or area < 40):
                sub = fg[y0:y1 + 1, x0:x1 + 1]
                if protegido is not None:
                    sub = sub & ~protegido[y0:y1 + 1, x0:x1 + 1]
                a[y0:y1 + 1, x0:x1 + 1][sub] = 255
    return Image.fromarray(a)


def _parche(crop, caja, acento, texto_color, texto='Consultá'):
    bx0, by0, bx1, by1 = caja
    pad = 4
    bx0, by0 = max(0, bx0 - pad), max(0, by0 - pad)
    bx1, by1 = min(crop.width - 1, bx1 + pad), min(crop.height - 1, by1 + pad)
    esc = 3
    capa = Image.new('RGBA', (crop.width * esc, crop.height * esc), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    r = (by1 - by0) // 2
    d.rounded_rectangle((bx0 * esc, by0 * esc, bx1 * esc, by1 * esc), radius=r * esc, fill=tuple(acento) + (255,))
    tam = int((by1 - by0) * 0.44 * esc)
    f = ImageFont.truetype(FUENTE, max(tam, 12))
    while f.getlength(texto) > (bx1 - bx0 - 12) * esc and tam > 12:
        tam -= 2
        f = ImageFont.truetype(FUENTE, tam)
    tw = f.getlength(texto)
    l, t, rr, b = f.getbbox(texto)
    tx = (bx0 + bx1) * esc / 2 - tw / 2
    ty = (by0 + by1) * esc / 2 - (t + b) / 2
    d.text((tx, ty), texto, font=f, fill=tuple(texto_color) + (255,))
    capa = capa.resize(crop.size, Image.LANCZOS)
    out = crop.convert('RGBA')
    out.alpha_composite(capa)
    return out.convert('RGB')


def recortar(ruta_pagina, acento, texto_color, salida_hero, salida_prod, lienzo=(420, 360), fondo=(255, 255, 255), caja_hero=None,
             cajas_prod=None, tapas=None, etiqueta=None):
    img = Image.open(ruta_pagina).convert('RGB')
    # tapas: precios que la detección no encuentra (por ejemplo, encima de un producto del mismo color)
    for t in tapas or []:
        img = _parche(img, t, acento, texto_color)
    banda = color_banda(img)
    caja = foto_principal(img, banda)
    # etiqueta: color de las etiquetas de precio puesto a mano (nombre de PALETA), cuando la
    # detección lo confunde con el de los productos (por ejemplo, ropa rosa y etiquetas celestes)
    etiqueta = PALETA[etiqueta] if isinstance(etiqueta, str) else (etiqueta or color_etiqueta(img, banda))
    tope = tope_etiqueta(img, caja, etiqueta)
    x0, y0, x1, y1 = caja
    y_fin = y1
    if tope is not None and tope > y0 + 380:
        y_fin = tope - 10
    if caja_hero:
        # páginas con otra diagramación (una sola foto a lo ancho): recorte a mano
        x0, y0, x1, y_fin = caja_hero
    hero = img.crop((x0 + 2, y0 + 2, x1 - 2, y_fin))
    hero.save(salida_hero, 'WEBP', quality=84, method=6)
    info = {'banda': banda, 'etiqueta': etiqueta, 'hero': (x0, y0, x1, y_fin), 'tope': tope, 'productos': []}
    # cajas_prod: cajas a mano (cuando la detección parte un producto alto en dos o junta dos)
    for i, c in enumerate(cajas_prod or productos(img, banda, etiqueta)):
        cx0, cy0, cx1, cy1 = c
        pad = 0 if cajas_prod else 10
        cr = img.crop((max(0, cx0 - pad), max(0, cy0 - pad - 6), min(img.width, cx1 + pad), min(img.height, cy1 + pad + 4)))
        badge, prot, otros = None, None, []
        if etiqueta is not None:
            cands = _etiquetas_en(np.asarray(cr), etiqueta)
            if cands:
                badge = cands[0][1:]
                h0 = badge[3] - badge[1]
                # otros precios del mismo tamaño (no partes del producto que tengan el mismo color)
                otros = [cd[1:] for cd in cands[1:] if 0.6 * h0 <= cd[4] - cd[2] <= 1.5 * h0 and cd[0] <= 1.5 * cands[0][0]]
                prot = np.zeros((cr.height, cr.width), dtype=bool)
                bx0, by0, bx1, by1 = badge
                prot[max(0, by0 - 5):by1 + 6, max(0, bx0 - 5):bx1 + 6] = True
        cr = _relleno_fondo(cr, banda, prot)
        if otros:
            # si hay más de un precio en el recorte, se tapa el primero y se borran los demás
            d = ImageDraw.Draw(cr)
            for ox0, oy0, ox1, oy1 in otros:
                d.rectangle((ox0 - 5, oy0 - 5, ox1 + 5, oy1 + 5), fill=(255, 255, 255))
        if badge is not None:
            cr = _parche(cr, badge, acento, texto_color)
        if cajas_prod:
            nb = ~(_dist(np.asarray(cr), (255, 255, 255)) < 14)
            ys, xs = np.where(nb)
            if len(xs):
                cr = cr.crop((max(0, xs.min() - 10), max(0, ys.min() - 10), min(cr.width, xs.max() + 11), min(cr.height, ys.max() + 11)))
        lw, lh = lienzo
        lz = Image.new('RGB', (lw, lh), fondo)
        esc = min((lw - 28) / cr.width, (lh - 28) / cr.height)
        nw, nh = int(cr.width * esc), int(cr.height * esc)
        lz.paste(cr.resize((nw, nh), Image.LANCZOS), ((lw - nw) // 2, (lh - nh) // 2))
        ruta = salida_prod.format(n=i + 1)
        lz.save(ruta, 'WEBP', quality=86, method=6)
        info['productos'].append({'caja': c, 'etiqueta': badge, 'archivo': ruta})
    return info
