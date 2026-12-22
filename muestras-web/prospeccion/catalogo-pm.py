# Lee los catálogos en PDF de Punta Mogote (una página por puesto, sin texto: son imágenes).
#
# 1) Pasar el PDF a imágenes del tamaño real (1024 x 1460):
#      pdftoppm -r 72 -jpeg -jpegopt quality=92 catalogo.pdf <carpeta>/<catalogo>/p
#    (<catalogo> es, por ejemplo, 2026-11-indumentaria; quedan p-01.jpg, p-02.jpg...)
# 2) Tiras para leer, 12 por imagen (nombre y pasillo arriba, WhatsApp y cuentas abajo):
#      python3 -I catalogo-pm.py tiras <carpeta> <prefijo de salida> <catalogo>:2-44 [<catalogo>:1-23 ...]
# 3) Antes de entregar, los números elegidos ampliados al doble, 8 por imagen:
#      python3 -I catalogo-pm.py confirmar <carpeta> <prefijo de salida> NOMBRE=<catalogo>:<pagina> ...
import os
import sys

from PIL import Image, ImageDraw, ImageFont


def fuente(tam):
    try:
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', tam)
    except OSError:
        return ImageFont.load_default()


def etiqueta(cat, p):
    partes = cat.split('-')
    mes = partes[1] if len(partes) > 2 else ''
    return f'{mes}{partes[-1][:3].upper()}{p:02d}'


def paginas(args):
    out = []
    for arg in args:
        cat, lista = arg.split(':')
        for parte in lista.split(','):
            if '-' in parte:
                a, b = map(int, parte.split('-'))
                out += [(cat, p) for p in range(a, b + 1)]
            else:
                out.append((cat, int(parte)))
    return out


def guardar(tiras, pref, por_imagen):
    for i in range(0, len(tiras), por_imagen):
        grupo = tiras[i:i + por_imagen]
        ancho = max(t.size[0] for _, t in grupo)
        alto = sum(t.size[1] + 6 for _, t in grupo)
        img = Image.new('RGB', (ancho, alto), (40, 40, 40))
        y = 0
        for _, t in grupo:
            img.paste(t, (0, y))
            y += t.size[1] + 6
        salida = f'{pref}-{i // por_imagen + 1}.jpg'
        img.save(salida, quality=90)
        print(salida, img.size, ' '.join(e for e, _ in grupo))


def tiras(base, pref, args):
    fnt = fuente(20)
    out = []
    for cat, p in paginas(args):
        f = os.path.join(base, cat, f'p-{p:02d}.jpg')
        if not os.path.exists(f):
            continue
        im = Image.open(f).convert('RGB')
        w, h = im.size
        nombre = im.crop((0, 0, w, 215)).resize((int(w * 0.45), int(215 * 0.45)))
        numero = im.crop((100, h - 118, w, h))
        et = etiqueta(cat, p)
        t = Image.new('RGB', (90 + nombre.size[0] + numero.size[0], max(nombre.size[1], numero.size[1])), 'white')
        ImageDraw.Draw(t).text((4, 40), et, fill='red', font=fnt)
        t.paste(nombre, (90, 0))
        t.paste(numero, (90 + nombre.size[0], 0))
        out.append((et, t))
    guardar(out, pref, 12)


def confirmar(base, pref, args):
    fnt = fuente(26)
    out = []
    for arg in args:
        nombre, resto = arg.split('=', 1)
        cat, p = resto.split(':')
        im = Image.open(os.path.join(base, cat, f'p-{int(p):02d}.jpg')).convert('RGB')
        w, h = im.size
        cr = im.crop((150, h - 100, 560, h - 18))
        cr = cr.resize((cr.size[0] * 2, cr.size[1] * 2), Image.LANCZOS)
        t = Image.new('RGB', (300 + cr.size[0], cr.size[1]), 'white')
        ImageDraw.Draw(t).text((6, cr.size[1] // 2 - 14), nombre[:16], fill='red', font=fnt)
        t.paste(cr, (300, 0))
        out.append((nombre, t))
    guardar(out, pref, 8)


if __name__ == '__main__':
    modo, base, pref = sys.argv[1], sys.argv[2], sys.argv[3]
    {'tiras': tiras, 'confirmar': confirmar}[modo](base, pref, sys.argv[4:])
