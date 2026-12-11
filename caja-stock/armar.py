#!/usr/bin/env python3
"""Arma la caja de Fotografía Digital LP en un solo archivo.

Uso:  python3 armar.py

Deja:
  Caja-Fotografia-Digital-LP.html      el archivo único: se abre con doble clic, sin instalar nada
  publicar/                            la misma caja como aplicación instalable (index.html,
                                       manifest, modo sin internet e íconos)
  ../lab-fotografico/public/caja/      copia de publicar/: sale en fotografiadigitallp.com/caja/
                                       (y el archivo en fotografiadigitallp.com/caja/Caja-Fotografia-Digital-LP.html)

Necesita Python 3 con Pillow y numpy (para achicar el logo y los íconos).
"""
import base64
import io
import json
import re
import shutil
from datetime import datetime
from pathlib import Path

import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
SRC = AQUI / 'src'
WEB = AQUI.parent / 'lab-fotografico'
PUBLICAR = AQUI / 'publicar'
DESTINO_WEB = WEB / 'public' / 'caja'
ARCHIVO_UNICO = AQUI / 'Caja-Fotografia-Digital-LP.html'

# Supabase (proyecto "caja-stock"). La clave es la pública: los datos de cada
# negocio se protegen con la clave larga del negocio, que nunca está acá.
NUBE_URL = 'https://ewmlvphcdlvodsbupenb.supabase.co'
NUBE_CLAVE = 'sb_publishable_ui1ZJhJFmeFym_btHDwuwg_LBhkdzuo'
URL_PUBLICA = 'https://fotografiadigitallp.com/caja/'
NOMBRE_APP = 'Caja · Fotografía Digital LP'
COLOR = '#D1006C'
FONDO = '#f5f4f7'

MODULOS = [
    'catalogo.js', 'logica.js', 'cifrado.js', 'almacen.js', 'excel.js',
    'app-base.js', 'app-vender.js', 'app-trabajos.js', 'app-caja.js',
    'app-stock.js', 'app-mas.js', 'app-inicio.js',
]


def data_uri(img, formato='PNG'):
    b = io.BytesIO()
    img.save(b, formato, optimize=True)
    return f'data:image/{formato.lower()};base64,' + base64.b64encode(b.getvalue()).decode()


def logo_para_fondo_claro():
    """El logo original es sobre negro: se saca el negro y las letras blancas pasan a oscuras."""
    a = np.asarray(Image.open(WEB / 'src/assets/fotos/marca/logo-fotografia-digital-lp.png').convert('RGB')).astype(np.float64) / 255
    mx, mn = a.max(axis=2), a.min(axis=2)
    alfa = np.clip((mx - 0.05) / 0.22, 0, 1)
    color = np.where((alfa > 0)[..., None], np.clip(a / np.maximum(alfa[..., None], 1e-6), 0, 1), 0)
    color = np.where((alfa >= 1)[..., None], a, color)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    h, w = mx.shape
    yy, xx = np.mgrid[0:h, 0:w]
    letras = (xx > w * 0.375) & ((yy < 205) | (yy > 338))  # FOTOGRAFÍA y LABORATORIO FOTOGRÁFICO
    color[letras & (sat < 0.25)] = np.array([0x1C, 0x1A, 0x21]) / 255
    alfa[(xx >= 505) & (xx <= 521) & (yy >= 208) & (yy <= 221)] = 0  # marquita suelta de la imagen original
    img = Image.fromarray((np.dstack([color, alfa]) * 255).round().astype(np.uint8), 'RGBA')
    ancho = 520
    return img.resize((ancho, round(ancho * h / w)), Image.LANCZOS)


def iconos(carpeta):
    base = Image.open(WEB / 'public/icono-512.png').convert('RGB')
    base.save(carpeta / 'icono-512.png', optimize=True)
    base.resize((192, 192), Image.LANCZOS).save(carpeta / 'icono-192.png', optimize=True)
    base.resize((180, 180), Image.LANCZOS).save(carpeta / 'apple-touch-icon.png', optimize=True)
    # Android recorta los íconos en círculo: el anillo va más chico sobre negro para que no se corte
    mask = Image.new('RGB', (512, 512), (0, 0, 0))
    mask.paste(base.resize((380, 380), Image.LANCZOS), (66, 66))
    mask.save(carpeta / 'icono-maskable.png', optimize=True)


def manifest():
    return json.dumps({
        'name': NOMBRE_APP,
        'short_name': 'Caja',
        'description': 'Caja, stock y trabajos de Fotografía Digital LP',
        'lang': 'es-AR',
        'id': './',
        'start_url': './',
        'scope': './',
        'display': 'standalone',
        'orientation': 'any',
        'background_color': FONDO,
        'theme_color': COLOR,
        'icons': [
            {'src': 'icono-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'icono-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'icono-maskable.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
        ],
    }, ensure_ascii=False, indent=2)


SW = """/* Modo sin internet de la caja: primero intenta traer la versión nueva
   y, si no hay internet o tarda más de 3 segundos, abre la guardada. */
const CACHE = 'caja-__VERSION__';
const ARCHIVOS = ['./', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'icono-maskable.png', 'apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('caja-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(responder(e, r));
});

async function responder(e, r) {
  const cache = await caches.open(CACHE);
  const clave = r.mode === 'navigate' ? './' : r;
  const red = fetch(r).then((resp) => {
    if (resp && resp.ok) cache.put(clave, resp.clone());
    return resp;
  });
  e.waitUntil(red.catch(() => {}));
  try {
    return await Promise.race([red, new Promise((_, no) => setTimeout(() => no(new Error('lento')), 3000))]);
  } catch (err) {
    const guardada = await cache.match(clave, { ignoreSearch: true });
    return guardada || red;
  }
}
"""


def main():
    version = datetime.now().strftime('%Y.%m.%d-%H%M')
    codigo = []
    for nombre in MODULOS:
        txt = (SRC / nombre).read_text(encoding='utf-8')
        txt = re.sub(r"^if \(typeof module !== 'undefined'\) module\.exports = .*$", '', txt, flags=re.M)
        codigo.append(f'/* ── {nombre} ── */\n{txt.strip()}\n')
    js = '\n'.join(codigo)
    for marca, valor in (('__NUBE_URL__', NUBE_URL), ('__NUBE_CLAVE__', NUBE_CLAVE), ('__VERSION__', version)):
        if marca not in js:
            raise SystemExit(f'Falta {marca} en el código')
        js = js.replace(marca, valor)
    logo = data_uri(logo_para_fondo_claro().quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG))
    js = f"const LOGO_INICIAL = '{logo}';\nconst URL_PUBLICA = '{URL_PUBLICA}';\n\n" + js
    if '</script' in js.lower() or '<!--' in js:
        raise SystemExit('El código no puede tener los textos </script> ni <!--')

    css = (SRC / 'estilos.css').read_text(encoding='utf-8')
    favicon = data_uri(Image.open(WEB / 'public/favicon-32.png').convert('RGB'))
    plantilla = (SRC / 'plantilla.html').read_text(encoding='utf-8')
    for marca in ('__FAVICON__', '/*ESTILOS*/', '/*CODIGO*/', '<!--INSTALABLE-->'):
        if marca not in plantilla:
            raise SystemExit(f'Falta {marca} en la plantilla')
    html = (plantilla.replace('__FAVICON__', favicon)
            .replace('/*ESTILOS*/', css)
            .replace('/*CODIGO*/', js))

    unico = html.replace('<!--INSTALABLE-->\n', '')
    ARCHIVO_UNICO.write_text(unico, encoding='utf-8')

    if PUBLICAR.exists():
        shutil.rmtree(PUBLICAR)
    PUBLICAR.mkdir()
    instalable = html.replace(
        '<!--INSTALABLE-->',
        '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">',
    )
    (PUBLICAR / 'index.html').write_text(instalable, encoding='utf-8')
    (PUBLICAR / 'manifest.webmanifest').write_text(manifest(), encoding='utf-8')
    (PUBLICAR / 'sw.js').write_text(SW.replace('__VERSION__', version), encoding='utf-8')
    iconos(PUBLICAR)
    shutil.copy(ARCHIVO_UNICO, PUBLICAR / ARCHIVO_UNICO.name)  # el archivo, también bajable desde la web

    if DESTINO_WEB.exists():
        shutil.rmtree(DESTINO_WEB)
    shutil.copytree(PUBLICAR, DESTINO_WEB)

    print(f'Versión {version}')
    print(f'  {ARCHIVO_UNICO.relative_to(AQUI.parent)}  ({len(unico.encode()) // 1024} KB)')
    print(f'  {PUBLICAR.relative_to(AQUI.parent)}/  y  {DESTINO_WEB.relative_to(AQUI.parent)}/')


if __name__ == '__main__':
    main()
