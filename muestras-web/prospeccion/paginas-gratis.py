#!/usr/bin/env python3
"""Lee páginas gratis de negocios (Wix y Google Sites) y resume lo que sirve para decidir:
cuándo la tocaron por última vez, WhatsApp, zona, cuántas fotos y productos tiene.

Uso: python3 -I paginas-gratis.py <carpeta de trabajo> [--desde 2024-01] <url> [url ...]
Guarda el HTML de cada una en <carpeta>/<nombre>/ y el resumen en <carpeta>/<nombre>/datos.json.
Muestra en detalle solo las que se tocaron desde esa fecha y tienen un teléfono. La fecha que vale es la
de las páginas: la de los productos de Wix cambia sola para toda la tienda.
Solo entra a lo que el robots.txt de esos sitios permite, de a una página por vez en cada sitio.
"""
import concurrent.futures as cf
import html
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

AGENTE = {'User-Agent': 'Mozilla/5.0 (compatible; revision-de-paginas)', 'Accept-Language': 'es-AR,es;q=0.9'}
TOPE_PAGINAS = 9
ZONAS = r'(?i)\b(flores|once|floresta|avellaneda|lan[uú]s|lomas|quilmes|mor[oó]n|merlo|moreno|ramos mej[ií]a|san justo|la matanza|san mart[ií]n|tigre|pilar|escobar|berazategui|varela|ezeiza|caba|capital federal|buenos aires|ballester|caseros|ituzaing[oó]|hurlingham|villa \w+|mataderos|liniers|almagro|caballito|palermo|claypole|adrogu[eé]|burzaco|banfield|temperley|jos[eé] c\.? paz|san miguel|la plata|santos lugares|haedo|castelar)\b'


def bajar(url, intentos=2):
    for i in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=AGENTE), timeout=20) as r:
                return r.status, r.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            return e.code, ''
        except Exception:
            time.sleep(1)
    return 0, ''


def texto(h):
    h = re.sub(r'(?s)<(script|style|svg|noscript)\b.*?</\1>', ' ', h)
    h = re.sub(r'(?i)<(br|/p|/li|/h\d|/div)[^>]*>', '\n', h)
    h = html.unescape(re.sub(r'<[^>]+>', ' ', h)).replace('​', '').replace('\xa0', ' ')
    return re.sub(r'\n\s*\n+', '\n', re.sub(r'[ \t]+', ' ', h)).strip()


def telefonos(h, t):
    r = {}
    for m in re.finditer(r'(?:wa\.me/|whatsapp\.com/send/?\?phone=|phone=)(?:%2B|\+)?(\d{8,15})', h):
        r[m.group(1)] = 'WhatsApp'
    for m in re.finditer(r'(?<!\d)(?:\+?54[\s.-]*)?(?:9[\s.-]*)?(?:\(?0?11\)?[\s./-]*)(?:15[\s.-]*)?\d{4}[\s.-]?\d{4}(?!\d)|(?<!\d)15[\s.-]?\d{4}[\s.-]?\d{4}(?!\d)', t):
        r.setdefault(re.sub(r'\D', '', m.group(0)), t[max(0, m.start() - 24):m.start()].replace('\n', ' ').strip()[-24:])
    return r


def fotos(h):
    vistas = {}
    for m in re.finditer(r'static\.wixstatic\.com/media/([\w~.-]+?\.(?:jpe?g|png|webp))', h):
        vistas[m.group(1)] = vistas.get(m.group(1), 0) + 1
    for m in re.finditer(r'https://lh\d\.googleusercontent\.com/(?:sitesv/)?([\w-]{40,})', h):
        vistas[m.group(1)] = vistas.get(m.group(1), 0) + 1
    return list(vistas)


def mirar(url, carpeta):
    u = urllib.parse.urlsplit(url if '//' in url else 'https://' + url)
    partes = [x for x in u.path.split('/') if x]
    wix = 'wixsite.com' in u.netloc
    base = f'https://{u.netloc}/' + ('/'.join(partes[:1]) if wix else '/'.join(partes[:2]))
    nombre = re.sub(r'[^a-z0-9-]+', '-', (u.netloc.split('.')[0] if wix else partes[-1] if len(partes) < 3 else partes[1]).lower()).strip('-')
    dir_ = carpeta / nombre
    dir_.mkdir(parents=True, exist_ok=True)
    estado, h = bajar(base)
    if estado != 200:
        return {'nombre': nombre, 'url': base, 'error': f'responde {estado}'}
    fechas = {}
    if wix:
        for m in re.finditer(r'<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>', bajar(base + '/sitemap.xml')[1]):
            fechas[m.group(1).rsplit('/', 1)[-1].replace('-sitemap.xml', '')] = m.group(2)[:10]
    google = re.search(r'data-last-updated-at-time="(\d{13})"', h)
    if google:
        fechas['pages'] = time.strftime('%Y-%m-%d', time.gmtime(int(google.group(1)) / 1000))
    ruta = urllib.parse.urlsplit(base).path.rstrip('/')
    links = []
    for m in re.finditer(r'href="([^"#?]+)"', h):
        x = urllib.parse.urljoin(base, html.unescape(m.group(1)))
        p = urllib.parse.urlsplit(x)
        if p.netloc == u.netloc and p.path.startswith(ruta + '/') and x.rstrip('/') != base and x not in links and not re.search(r'(?i)/_|members|account|cart|login', p.path):
            links.append(x)
    paginas = {base: h}
    for x in links[:TOPE_PAGINAS]:
        e, c = bajar(x)
        if e == 200:
            paginas[x] = c
        time.sleep(.3)
    todo_h, todo_t, vistas = '', '', []
    for i, (x, c) in enumerate(paginas.items()):
        (dir_ / f'{i}.html').write_text(c, encoding='utf-8')
        t = texto(c)
        (dir_ / f'{i}.txt').write_text(x + '\n' + t, encoding='utf-8')
        todo_h += c
        todo_t += '\n' + t
        vistas += [f for f in fotos(c) if f not in vistas]
    productos = len(re.findall(r'<loc>', bajar(base + '/store-products-sitemap.xml')[1])) if 'store-products' in fechas else 0
    datos = {
        'nombre': nombre, 'url': base, 'titulo': html.unescape((re.search(r'(?s)<title>(.*?)</title>', h) or [0, ''])[1]).strip(),
        'fechas': fechas, 'paginas': list(paginas), 'mas_paginas': max(0, len(links) - TOPE_PAGINAS), 'fotos': vistas, 'productos': productos,
        'telefonos': telefonos(todo_h, todo_t), 'anios': sorted(set(re.findall(r'\b(20[12]\d)\b', todo_t))),
        'zonas': sorted({x.lower() for x in re.findall(ZONAS, todo_t)}), 'pesos': len(re.findall(r'\$\s?\d', todo_t)), 'texto': todo_t[:6000],
    }
    (dir_ / 'datos.json').write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding='utf-8')
    return datos


def main():
    carpeta, pedido, desde = Path(sys.argv[1]), sys.argv[2:], '2024-01'
    if '--desde' in pedido:
        i = pedido.index('--desde')
        desde = pedido[i + 1]
        del pedido[i:i + 2]
    with cf.ThreadPoolExecutor(8) as ex:
        todos = list(ex.map(lambda x: mirar(x, carpeta), dict.fromkeys(pedido)))
    no = []
    for d in sorted(todos, key=lambda d: (d.get('fechas') or {}).get('pages', ''), reverse=True):
        fecha = (d.get('fechas') or {}).get('pages', '')
        if d.get('error') or fecha < desde or not d['telefonos']:
            no.append(f"{d['nombre']} ({d.get('error') or fecha or 'sin fecha'}{'' if d.get('error') or d['telefonos'] else ', sin teléfono'})")
            continue
        print(f"\n## {fecha} · {d['nombre']} · {d['titulo'][:70]} · {d['url']}")
        print(f"{len(d['paginas'])}+{d['mas_paginas']} páginas · {len(d['fotos'])} fotos · {d['productos']} productos · {d['pesos']} precios · tel {' '.join(list(d['telefonos'])[:5])} · {', '.join(d['zonas'][:6])}")
        t = re.sub(r'\s+', ' ', re.sub(r'(?i)top of page|este sitio web fue creado con wix\. crea el tuyo hoy mismo\. empezar|use tab to navigate through the menu items\.|search this site|embedded files|skip to (main content|navigation)', ' ', d['texto']))
        print(t[len(d['titulo']) + 1:][:300])
    print('\nquedan afuera:', ' · '.join(no) or '-')


if __name__ == '__main__':
    main()
