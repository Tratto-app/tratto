#!/usr/bin/env python3
"""Genera las páginas de muestra de puestos de Punta Mogote (La Salada).

Uso:
  python3 generar.py <carpeta de páginas> [slug ...]
  python3 generar.py --solo-html [slug ...]     (deja las fotos como están: no hace falta el catálogo)

La carpeta tiene las páginas de los catálogos como <catálogo>/p-NN.jpg
(por ejemplo 2026-08-indumentaria/p-27.jpg), sacadas con
`pdftoppm -r 72 -jpeg -jpegopt quality=92` (cada página queda de 1024 x 1460).
Los datos de cada puesto están en puestos.json y los estilos en temas.json.
Después de generar, `node og.cjs <slug ...>` arma la tarjeta para WhatsApp
y el ícono de cada muestra, y `python3 etiquetas.py <slug ...>` busca dónde quedó la
etiqueta «Consultá» de cada foto (después hay que volver a correr con --solo-html).
Los productos se cambian desde la planilla de cada página: ver ../_planilla/README.md.

Campos opcionales de cada puesto: "tipo": "puesto" (si en el catálogo dice puesto y no local);
en cada fuente, "cajas" (los productos marcados a mano, cuando la detección parte uno alto en dos)
y "tapas" (precios que no se detectan solos, por ejemplo encima de un producto del mismo color);
"etiqueta": "celeste" (o lima, naranja, lila) fija el color de los precios cuando la detección lo
confunde con el de la ropa.
Todas las coordenadas son de la página de 1024 x 1460.
"""
import json
import re
import shutil
import sys
import tempfile
import urllib.parse
from pathlib import Path

from jinja2 import Environment, FileSystemLoader
from PIL import Image

import recortes

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
TEMAS = json.loads((AQUI / 'temas.json').read_text(encoding='utf-8'))
PUESTOS = json.loads((AQUI / 'puestos.json').read_text(encoding='utf-8'))
MARCA_GENERADA = 'content="muestras-pm"'

PLANILLA = 'https://planilla-tiendas.muestras-web-ar.workers.dev'
ETIQUETAS = json.loads((AQUI / 'etiquetas.json').read_text(encoding='utf-8')) if (AQUI / 'etiquetas.json').exists() else {}
VERCEL = {
    "cleanUrls": True,
    "headers": [
        {"source": "/img/(.*)\\.webp", "headers": [{"key": "Cache-Control", "value": "public, max-age=31536000, immutable"}]},
        {"source": "/(.*)", "headers": [{"key": "X-Robots-Tag", "value": "noindex"}]},
    ],
}
IGNORAR = ("# Propio de esta muestra: con este archivo Vercel no aplica el .vercelignore\n"
           "# de la raíz del repo (que excluye muestras-web del sitio de Tratto).\n")

ICONO_WA = ('<symbol id="i-wa" viewBox="0 0 24 24"><path d="M12 3.3a8.7 8.7 0 0 0-7.5 13.1L3.3 20.7l4.4-1.2A8.7 8.7 0 1 0 12 3.3Z" '
            'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path fill="currentColor" d="M9.2 7.7c.2 0 '
            '.4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.4.8 1 1.5 1.7 2 .6.5 1.2.8 1.6 1 .2.1.4 0 .5-.1l.6-.8c.2-.2.4-.2.6-.1l1.7'
            '.8c.2.1.4.2.4.4 0 .5-.1 1.2-.6 1.6-.5.4-1.2.7-1.9.6-1-.1-2.4-.6-3.8-1.8-1.6-1.4-2.5-3-2.7-4-.2-.9.1-1.6.6-2.1.3-.3.6-.4.9-.4Z"/></symbol>')
ICONO_IG = ('<symbol id="i-ig" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.6" y="3.6" '
            'width="16.8" height="16.8" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.2" cy="6.8" r="1.15" fill="currentColor"/></symbol>')


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def wa(numero, texto):
    return f'https://wa.me/{numero}?text=' + urllib.parse.quote(texto)


def larga(consulta):
    # "precio y talles" -> "el precio y los talles disponibles"
    a, b = consulta.split(' y ')
    return f'el {a} y los {b} disponibles'


def tema_de(p):
    t = dict(TEMAS[p['tema']])
    t.update(p.get('colores', {}))
    return t


def vercel_json(slug):
    # La planilla y los pedidos pasan por la misma dirección de la página (ver ../_planilla).
    return json.dumps({**VERCEL, "rewrites": [
        {"source": "/gestion", "destination": f"{PLANILLA}/gestion"},
        {"source": "/t/:archivo*", "destination": f"{PLANILLA}/t/:archivo*"},
        {"source": "/api/:ruta*", "destination": f"{PLANILLA}/api/{slug}/:ruta*"},
    ]}, indent=2) + '\n'


def productos_iniciales(p):
    """Los productos con los que nace la página, en la forma que los da la planilla (src/catalogo.js)."""
    salida = []
    for k, pr in enumerate(p['productos'], 1):
        w, h = Image.open(RAIZ / p['slug'] / 'img' / f'p{k}.webp').size
        foto = {'src': f'img/p{k}.webp', 'w': w, 'h': h}
        if f"{p['slug']}/p{k}" in ETIQUETAS:
            foto['etq'] = ETIQUETAS[f"{p['slug']}/p{k}"]
        if 'caja' in pr:
            foto['cubre'] = 1
        salida.append({'id': f'p{k}', 'nombre': pr['nombre'], 'detalle': pr['detalle'], 'precio': None, 'fotos': [foto], 'talles': []})
    return salida


def catalogo_inicial(p):
    pide, ejemplo = {'precio y números': ('¿Qué número?', 'Ej.: 38'), 'precio y talles': ('¿Qué talle y color?', 'Ej.: M, negro'),
                     'precio y colores': ('¿Qué color?', 'Ej.: negro')}[p['consulta']]
    datos = {'tienda': {'nombre': p['nombre'], 'wa': p['wa'], 'pide': pide, 'ejemplo': ejemplo},
             'ajustes': {'mayorDesde': None, 'mayorComo': 'surtido', 'aviso': ''}, 'productos': productos_iniciales(p)}
    return json.dumps(datos, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


def css_vars(t):
    claves = ['bg', 'bg2', 'ink', 'muted', 'line', 'card', 'acc', 'acc_ink', 'acc_text', 'acc_soft', 'dark', 'dark_ink',
              'fd', 'ft', 'fdw', 'fds', 'fdc', 'fdt', 'rfoto', 'rbtn']
    return ';'.join(f"--{k.replace('_', '-')}:{t[k]}" for k in claves)


def icono_svg(p, t):
    letra = p['marca'][0][0].upper()
    familia = "Georgia, 'Times New Roman', serif" if t.get('serif') else "'Arial Black', Arial, sans-serif"
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            f'<rect width="64" height="64" rx="15" fill="{t["acc"]}"/>'
            f'<text x="32" y="44.5" text-anchor="middle" font-family="{familia}" font-size="36" font-weight="700" '
            f'fill="{t["acc_ink"]}">{letra}</text></svg>\n')


def recortar_fotos(p, paginas, t, img):
    if img.exists():
        shutil.rmtree(img)
    img.mkdir(parents=True)
    tmp = Path(tempfile.mkdtemp(prefix='muestra-'))
    acc, acc_ink = hex_rgb(t['acc']), hex_rgb(t['acc_ink'])
    heroes = []
    for i, f in enumerate(p['fuentes']):
        ruta = paginas / f"{f['pagina']}.jpg"
        recortes.recortar(str(ruta), acc, acc_ink, str(tmp / f'h{i}.webp'), str(tmp / f'f{i}-p{{n}}.webp'),
                          caja_hero=f.get('caja_hero'), cajas_prod=f.get('cajas'), tapas=f.get('tapas'),
                          etiqueta=f.get('etiqueta'))
        heroes.append(tmp / f'h{i}.webp')
    shutil.copy(heroes[p.get('hero', 0)], img / 'hero.webp')
    for k, pr in enumerate(p['productos'], 1):
        if 'caja' in pr:
            ruta = paginas / f"{p['fuentes'][pr['f']]['pagina']}.jpg"
            Image.open(ruta).convert('RGB').crop(tuple(pr['caja'])).save(img / f'p{k}.webp', 'WEBP', quality=84, method=6)
        else:
            shutil.copy(tmp / f"f{pr['f']}-p{pr['n']}.webp", img / f'p{k}.webp')
    if p.get('destacado'):
        shutil.copy(heroes[p['destacado']['f']], img / 'destacado.webp')
    shutil.rmtree(tmp, ignore_errors=True)


def generar(p, paginas, env):
    t = tema_de(p)
    dest = RAIZ / p['slug']
    indice = dest / 'index.html'
    if indice.exists() and MARCA_GENERADA not in indice.read_text(encoding='utf-8'):
        raise SystemExit(f'{dest} ya existe y no la armó este generador: no la piso.')
    img = dest / 'img'
    if paginas:
        recortar_fotos(p, paginas, t, img)
    hero_w, hero_h = Image.open(img / 'hero.webp').size

    nombre, consulta = p['nombre'], p['consulta']
    productos = []
    for k, pr in enumerate(p['productos'], 1):
        w, h = Image.open(img / f'p{k}.webp').size
        texto = f"Hola! Vi en la página de {nombre} el producto «{pr['nombre']}» y quiero consultar {consulta}."
        productos.append({**pr, 'img': f'p{k}.webp', 'w': w, 'h': h, 'cubre': 'caja' in pr, 'wa': wa(p['wa'], texto)})
    destacado = None
    if p.get('destacado'):
        destacado = {**p['destacado'], 'img': 'destacado.webp'}
        destacado['w'], destacado['h'] = Image.open(img / 'destacado.webp').size

    mayor = p.get('mayor', False)
    if p.get('wa_texto'):
        texto_general = p['wa_texto']
    elif mayor:
        texto_general = f'Hola! Vi la página de {nombre} y quiero la lista de precios por mayor.'
    else:
        texto_general = f'Hola! Vi la página de {nombre} y quiero hacer una consulta.'
    d = p['wa'][-8:]
    wa_fmt = f'11-{d[:4]}-{d[4:]}'

    n = dict(p)
    lug = p.get('tipo', 'local')
    n['lugar'], n['Lugar'] = lug, lug.capitalize()
    n.setdefault('boton', 'Pedir lista de precios' if mayor else 'Consultar por WhatsApp')
    n.setdefault('descripcion', f"{p['rubro']} en Punta Mogote (La Salada): pasillo {p['pasillo']}, {lug} {p['local']}, "
                                f"planta {p['planta']}. {p['bajada']}")
    n.setdefault('og_desc', f"{p['bajada']} Pasillo {p['pasillo']}, {lug} {p['local']}, planta {p['planta']} de Punta Mogote.")
    n.setdefault('titulo_productos', 'Algunos de nuestros productos')
    n.setdefault('texto_productos', f'Tocá los que te gusten, armá tu pedido y mandalo por WhatsApp. Te confirmamos {larga(consulta)}.')
    n.setdefault('cierre_titulo', '¿Viste algo que te guste?')
    n.setdefault('cierre_texto', 'Pedí la lista de precios por mayor y armá tu pedido por WhatsApp.' if mayor else
                 f'Escribinos por WhatsApp y te pasamos {larga(consulta)}.')
    n['consulta_corta'] = 'precio'

    datos = [
        {'ico': 'i-pin', 'titulo': f"Pasillo {p['pasillo']}, {lug} {p['local']}", 'texto': f"Planta {p['planta']} de Punta Mogote"},
        {'ico': 'i-cal', 'titulo': 'Lunes, miércoles y sábados', 'texto': 'Días de feria, de 7 a 14 h'},
        {'ico': 'i-wa', 'titulo': wa_fmt, 'texto': 'Consultas por WhatsApp'},
    ]
    if p.get('extra'):
        datos.append({'ico': 'i-etiqueta', 'titulo': p['extra'][0], 'texto': p['extra'][1]})

    if mayor:
        pasos = [('Mirá los modelos', 'Fijate los productos de esta página o pasá por el puesto los días de feria.'),
                 ('Armá tu pedido', 'Tocá cada producto, elegí la cantidad y mandanos todo junto por WhatsApp.'),
                 ('Te pasamos los precios por mayor', 'Te confirmamos lo que hay y coordinamos la compra.')]
    else:
        pasos = [('Elegí lo que te gusta', 'Tocá cada producto, elegí la cantidad y sumalo a tu pedido.'),
                 ('Mandalo por WhatsApp', f'El mensaje se arma solo. Te confirmamos {larga(consulta)}.'),
                 ('Coordinamos la compra', 'Vemos lo que hay y arreglamos todo por WhatsApp.')]

    cols = min(4, len(productos)) if len(productos) != 3 else 3
    html = env.get_template('plantilla.html').render(
        n=n, t=t, url=f"https://{p['slug']}.vercel.app/", css_vars=css_vars(t),
        fuentes_url=f"https://fonts.googleapis.com/css2?{t['fuentes']}&display=swap",
        iconos_marcas=ICONO_WA + '\n' + ICONO_IG, hero_w=hero_w, hero_h=hero_h, productos=productos,
        destacado=destacado, datos=datos, pasos=pasos, cols=cols, ar=p.get('ar', '7/6'), catalogo=catalogo_inicial(p),
        wa_general=wa(p['wa'], texto_general), wa_fmt=wa_fmt)
    html = re.sub(r'\n\s*\n+', '\n', html)
    indice.write_text(html, encoding='utf-8')
    (img / 'icono.svg').write_text(icono_svg(p, t), encoding='utf-8')
    (dest / 'vercel.json').write_text(vercel_json(p['slug']), encoding='utf-8')
    (dest / '_headers').write_text('/img/*\n  Cache-Control: public, max-age=31536000, immutable\n', encoding='utf-8')
    (dest / '.vercelignore').write_text(IGNORAR, encoding='utf-8')
    peso = sum(f.stat().st_size for f in dest.rglob('*') if f.is_file())
    print(f"{p['slug']}: {len(productos)} productos, {peso // 1024} KB")


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    paginas = None if sys.argv[1] == '--solo-html' else Path(sys.argv[1])
    elegidos = set(sys.argv[2:])
    env = Environment(loader=FileSystemLoader(str(AQUI)), autoescape=True, trim_blocks=True, lstrip_blocks=True)
    for p in PUESTOS:
        if not elegidos or p['slug'] in elegidos:
            generar(p, paginas, env)


if __name__ == '__main__':
    main()
