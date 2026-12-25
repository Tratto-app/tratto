#!/usr/bin/env python3
"""Genera las páginas de muestra de negocios con dirección propia (fábricas, mayoristas, locales).

Uso:
  python3 negocios.py [--salida carpeta] [slug ...]

Cada negocio es un archivo en negocios/<slug>.json, armado con lo que el propio negocio publica:
sus fotos, sus productos, sus precios y sus condiciones de venta. No se inventa nada.
Las fotos se piden una sola vez y quedan en CACHE_FOTOS (por defecto, la carpeta temporal del sistema).
Con --salida se arma en otra carpeta, para mirar un borrador sin tocar el repo.
Después: `node og.cjs <slug ...>` hace la tarjeta de WhatsApp y el ícono, y
`python3 ../_planilla/scripts/alta.py <slug ...>` carga sus productos en la planilla.

Una foto se escribe como "archivo" (el nombre que tiene en su página) o como
{"f": archivo, "r": [x0, y0, x1, y1], "pos": "center 30%", "foco": 60}:
  r     recorte, en porcentajes de la foto;
  pos   qué parte se ve cuando el lugar es más chico que la foto;
  foco  solo en la primera foto de un producto: altura (en %) del recorte que se ve en la grilla;
  alfa  1 si la foto está recortada y tiene que quedar sin fondo;
  lienzo  "1/1", "4/5"...: la foto entra completa y se rellena con el color de su borde hasta esa forma.
Formas de la portada: portada (foto entera), trio (3 fotos), mosaico (4 fotos), partido (foto al borde),
corredizo (un placard abierto, sus dos puertas y un mueble al lado), vidriera (cartel, toldo y 4 fotos; el tema
lleva «toldo»), cuelga (3 fotos paradas que bajan del techo) y tres con «variantes» para tocar: pliegues (un muestrario de telas
dobladas; una foto por color), elegir (el mismo mueble en varias telas, sobre fondo blanco) y respaldo (una pieza de hierro
recortada que se pinta de cada color). Otras cinco: armar (una prenda que se pinta, tela y vivos por separado; «variantes» son
los colores y «abre», los dos del comienzo), looks (una foto de campaña por accesorio, con «mini» y «brillos» [x, y, tamaño]),
hamaca (el título sentado en una hamaca que se empuja; «plasticos» son sus colores), paredes (franjas de color que se abren y
muestran el mueble; cada variante lleva «pared» y «sobre») y medida (una pantalla de tela dibujada a escala por lampara.js, que se
estira a la medida pedida, se pinta de cada tela y se prende; no lleva fotos). Una más: molde (un exhibidor en 3D que dibuja molde.js:
la lámina caliente baja, copia el molde y se llena; se elige qué va adentro, cuántas filas y el color, y el mensaje lleva esa cuenta; «molde»
trae «piezas», «colores», «abre», «pase» y «wa», y «hero» es la pieza sin fondo para quien no tiene WebGL). Y entrar (vehículos que se recorren: se
toca la ventana y la cámara pasa adentro, con entrar.js; no lleva «hero»: cada variante trae «f» (la foto de afuera), «caja» (dónde está el
vehículo, en %), «vidrio» (los puntos de la ventana, en %), «cuartos» (las fotos de adentro), «senal» (su cartel, ver SENALES), «toca», «pide» y, si en vez
de ventana se levanta una tapa, «porton»; «pase» es el recorrido de muestra: [milisegundos, 'entrar' | 'salir' | número de ambiente | {"va": vehículo}]). Y amanecer (una foto que vive el
día entero, con amanecer.js: se arrastra el sol, cambian el cielo, la luz y el mar, y el techo del camper sube y se prende; tampoco lleva «hero», lleva
«escena»: «g» y «c» son la foto y su máscara para compu y celular con [hoja, máscara, x0, escala, ancho, alto], «hora» con cuál arranca, «fin» en cuál termina
la muestra, «frases» [noche, amanece, mañana, día], «arriba» y «abajo» lo que hace el botón del techo, «quieta» la foto para quien no tiene WebGL y «tarjeta» la de
WhatsApp). Y alfombra (un rollo en 3D que se desenrolla hasta los metros pedidos, con alfombra.js: se elige color, largo y ancho, y la página entera toma
ese color; tampoco lleva «hero», lleva «escena»: «tejido» y «ramas» son sus texturas, «tela» y «tela90» el tejido para los botones, los pasos y el cierre, «fondo» el
color de la página en números, «colores» [n, t, c, css], «anchos», «abre» [color, largo, ancho], «tope» en metros, «wa» con {color} {largo} {ancho}, «quieta» y «sin» las
fotos fijas de celular y compu, y «tarjeta»; «pasos_alfombra» y «cierre.alfombra» siguen la idea abajo). Y tumarca (el título es un campo: lo que se escribe, o
el logo que se sube, sale impreso en fotos de bolsas sin fondo, con tumarca.js; tampoco lleva «hero», lleva «escena»: «titulo» los dos renglones, «bolsas»
con n, pide, f [AVIF grande, AVIF chico, WebP], ar, lugar [x, y, ancho, alto en %, giro], letra [familia, grosor, mayúsculas, separación, renglón, tope] y «negra»,
«tintas» con n, c, claro (sobre las negras), g (los tres colores de atrás) y campo, «blanca» cuál es la blanca, «abre» [bolsa, tinta], «cuerpo» de la letra al
abrir, «pase» y «wa» con {bolsa} {marca} {tinta}; «cierre.tumarca» son las dos bolsas del final). Y patio (se marca con cinta cuánto
lugar hay y la pileta más grande que entra se arma a escala en 3D y se llena, con patio.js; tampoco lleva «hero», lleva «escena»: «modelos» con n, l, a, h en
metros, lt litros, p parantes, c los del medio del lado corto, d si es de doble estructura y f su foto, «abre» y «tope» [largo, ancho], «pase» la muestra sola,
«piso» el color de la página en números, «wa» con {patio} {modelo} {medidas}, «quieta» y «tarjeta»). Y cama (camas de pino armadas tabla por tabla en
3D, con cama.js: se tira del carrito y sale la otra, y al cambiar de modelo las tablas se reacomodan; tampoco lleva «hero», lleva «escena»: «modelos» con k ('carrito',
'superpuestas' o 'nido'), n, c (nombre corto), t (el título), p (el precio escrito), f y alt, «piso», «mas» y «colchon» lo que dice y lo que suma al mensaje la llave de
los colchones, «wa» con {modelo} {precio} {colchon}, «quieta» y «tarjeta»; el tema lleva «pared», «sobre», «sobre_2» y «pino»; «icono» puede ser un .svg de recursos/). Y cartel (el título es un cartel
prendido en una pared de ladrillo, con cartel.js: se escribe un nombre y se elige corpóreo, neón o medallón, la letra, la luz y de noche o de día;
tampoco lleva «hero», lleva «escena»: «renglones» del título, «dice», «cortes» (cómo se puede partir), «corto» lo que dice el cartel del final si no
escribieron nada, «abre» [tipo, luz], «final» [tipo, luz, letra], «tipos» con k, n, p, i (cuánto alumbra), h (de qué a qué distancia de la pared, en
alturas de letra) y f sus tres letras, «luces» con n, p, c, w y s, «wa» con {texto} {tipo} {luz}, «quieta» y «tarjeta»; el tema lleva además «luz» y
«dia», y con «cierre.cartel» el mismo cartel se prende en el cierre). Las fotos de pliegues, respaldo, armar y hamaca se
preparan con recortar.py. Otras llaves: «camino» (los pasos sobre una ruta),
«cierre.arriba» (la foto del final se ve entera abajo del texto; el valor es su object-position en el celular; con «sin_velo», sin oscurecerla),
«postales» (una tira oscura de fotos que se corre: título, texto y fotos [foto, frase, alt]), «pasos_sol» (los pasos van de la noche al día), «de_a_uno» (un producto por renglón
en el celular, para catálogos cortos) y «wa_fmt» (el WhatsApp escrito, para los que no son del 11).
Con «luz» en partido, la página arranca de noche y se prende con una cadenita: {"x", "y"} es dónde está la lámpara en la foto y «dia» son los colores con la luz prendida.
"""
import base64
import hashlib
import io
import json
import os
import re
import sys
import tempfile
import unicodedata
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from jinja2 import Environment, FileSystemLoader
from PIL import Image, ImageDraw, ImageOps

from generar import ICONO_IG, ICONO_WA, IGNORAR, RAIZ, TEMAS, icono_svg, vercel_json, wa

AQUI = Path(__file__).resolve().parent
DATOS = AQUI / 'negocios'
CACHE = Path(os.environ.get('CACHE_FOTOS') or Path(tempfile.gettempdir()) / 'fotos-negocios')
MARCA_GENERADA = 'content="muestras-negocio"'
POR_TANDA = 24  # las que muestra tienda.js antes de «Ver más productos»
TOPES = {'n': 80, 'd': 140, 'x': 1200, 'c': 40}  # los mismos largos que guarda la planilla (MAX en comun.js)

TRAZO = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'
DIBUJOS = {
    'pin': '<path d="M12 21s-7-6.1-7-11.4A7 7 0 0 1 19 9.6C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.6" r="2.6"/>',
    'reloj': '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>',
    'camion': '<path d="M2.8 6.3h11v10.2h-11zM13.800 10h4.100l3.300 3.300v3.200h-7.400z"/><circle cx="7" cy="17.600" r="1.900"/><circle cx="17" cy="17.600" r="1.900"/>',
    'etiqueta': '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0Z"/><circle cx="8" cy="8" r="1.500"/>',
    'regla': '<path d="M3.200 15.800 15.800 3.200l5 5L8.200 20.800zM7 12l2 2M10 9l2 2M13 6l2 2"/>',
    'escudo': '<path d="M12 3.200 19.500 6v5.400c0 4.600-3.100 7.900-7.500 9.600-4.400-1.700-7.500-5-7.500-9.600V6z"/><path d="m8.800 12 2.300 2.300 4.200-4.500"/>',
    'caja': '<path d="M3.800 7.600 12 3.400l8.200 4.200v8.800L12 20.600l-8.200-4.200z"/><path d="M3.800 7.600 12 11.800l8.200-4.200M12 11.800v8.800"/>',
    'tel': '<path d="M6.200 3.500h2.900l1.500 4-2 1.600a11.500 11.500 0 0 0 6.300 6.300l1.600-2 4 1.500v2.900a1.900 1.900 0 0 1-2 1.900A15.700 15.700 0 0 1 4.300 5.500a1.900 1.900 0 0 1 1.900-2Z"/>',
    'mail': '<rect x="3.200" y="5" width="17.600" height="14" rx="2.400"/><path d="m4 7.200 8 5.800 8-5.800"/>',
    'check': '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    'fabrica': '<path d="M3.500 20.500V10.200L9 13.600v-3.400l5.500 3.400V4.500h5l1 16z"/><path d="M8 17h1.600M12.800 17h1.600"/>',
    'tarjeta': '<rect x="3" y="5.500" width="18" height="13" rx="2.400"/><path d="M3 10h18M6.500 14.800H10"/>',
    'tienda': '<path d="M4 9.500 5.400 4h13.200L20 9.500a2.700 2.700 0 0 1-5.300 0 2.700 2.700 0 0 1-5.400 0 2.700 2.700 0 0 1-5.300 0ZM5.500 12.200V20h13v-7.800M10 20v-4.800h4V20"/>',
    'cambio': '<path d="M4 8.500h14l-3.500-3.500M20 15.500H6l3.500 3.500"/>',
    'flecha': '<path d="M5 12h14M13 6l6 6-6 6"/>',
}
ICONOS = ''.join([
    ICONO_WA, ICONO_IG,
    '<symbol id="i-tiktok" viewBox="0 0 24 24"><path fill="currentColor" d="M16.6 3c.3 2.1 1.6 3.6 3.900 3.800v2.600c-1.400.1-2.600-.4-3.900-1.100v5.600c0 3.400-2.400 5.600-5.600 5.600-3.100 0-5.500-2.400-5.500-5.400 0-3.400 3-5.800 6.400-5.300v2.800c-1.600-.4-3.300.6-3.300 2.400 0 1.400 1.100 2.600 2.500 2.600 1.500 0 2.600-1 2.600-2.900V3h2.900Z"/></symbol>',
    '<symbol id="i-fb" viewBox="0 0 24 24"><path fill="currentColor" d="M13.600 21v-8h2.700l.4-3.200h-3.100V7.800c0-.9.3-1.500 1.600-1.500h1.600V3.500c-.3 0-1.300-.1-2.400-.1-2.400 0-4 1.500-4 4.100v2.300H7.700V13h2.700v8Z"/></symbol>',
    *(f'<symbol id="i-{k}" {TRAZO}>{v}</symbol>' for k, v in DIBUJOS.items()),
])
# Los carteles de ruta de la portada «entrar» (viewBox 0 0 64 40)
SENALES = {
    'furgon': 'M3 31V22.5c0-1.8.9-3.2 2.4-4L11 15.2l6.5-6C19.3 7.6 21 7 23.5 7H57c2.8 0 4.5 1.7 4.5 4.5V31h-5.7a6 6 0 0 0-11.6 0H20.8a6 6 0 0 0-11.6 0ZM14.7 17H26v-6.5h-4c-.8 0-1.4.3-2 .8ZM31 10.5V17h10.5v-6.5ZM19 32a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM54 32a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    'pangea': 'M4.5 31v-6.8c0-1.5.7-2.6 2-3.2l5-2.2 2.7-3.6H11.5C7.6 15.2 5.5 13.6 5.5 10.6 5.5 7.4 8.2 5 12.3 5H58c2.5 0 4 1.5 4 4v22h-5.7a6 6 0 0 0-11.6 0H21.8a6 6 0 0 0-11.6 0ZM15 20.8h8.5v-4.6h-5ZM28 9.5v6.5h9.5V9.5ZM42.5 9.5V22h6V9.5ZM11 8.3v3.5h6V8.3ZM20 32a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM54.5 32a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    'tatu': 'M4 30v-7.6c0-.9.3-1.7.8-2.4L8.5 15c.5-.7 1.2-1 2-1H18v16h-1.5a5 5 0 0 0-9.7 0ZM8.2 20.2H15v-3.7h-4.3ZM20 28V12.7h-7.5c-2.5 0-4-1.3-4-3.5C8.5 6.7 10.7 5 14 5h46c1.2 0 2 .8 2 2v21h-5.3a5 5 0 0 0-9.7 0ZM24 8.3v4.2h5V8.3ZM24 16.3v4.2h5v-4.2ZM35 9.8v7.4h11.5V9.8ZM15.3 31.3a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0ZM55.4 31.3a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0Z',
    'camper': 'M30.5 23.5V14H16.8c-1.9 0-2.9-1-2.9-2.4C13.9 7 18.8 4 26 4h32c2.5 0 4 1.5 4 4v15.5ZM35 8.5V15h10V8.5ZM20 11.2h6.5V8c-3 0-5.3 1-6.5 3.2ZM3 31v-5.8c0-1.7 1-2.7 2.6-3L14 20.6l3.5-4.2c.4-.5.9-.7 1.5-.7h9.7v9.5H62V31h-5.2a5.5 5.5 0 0 0-10.6 0H19.8a5.5 5.5 0 0 0-10.6 0ZM17.7 20.7h7.5v-2.6h-5.4ZM18.3 32.2a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 0 1 7.6 0ZM55.3 32.2a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 0 1 7.6 0Z',
    'escapada': 'M12 29V20.5C14 12.5 21 7.5 30.5 7.5H54c3 0 4.5 1.5 4.5 4.5v17H43.2a6 6 0 0 0-11.9 0ZM19.5 13.5V26h8.5V13.5ZM2.5 26.3H12v2.7H2.5ZM55 6.3l7.3-4.1 1.2 2.2-6.7 3.8ZM41.3 30.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
}
MENU = {'cats': ('categorias', 'Categorías'), 'productos': ('productos', 'Productos'), 'nosotros': ('nosotros', 'Quiénes somos'),
        'pasos': ('comprar', 'Cómo comprar'), 'postales': ('postales', 'Viajes'), 'preguntas': ('preguntas', 'Preguntas'), 'donde': ('donde', 'Dónde estamos')}


def pesos(v):
    return '$' + f'{v:,}'.replace(',', '.')


def codigo(texto, usados):
    base = re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', texto).encode('ascii', 'ignore').decode().lower()).strip('-')[:36].strip('-') or 'producto'
    c, k = base, 2
    while c in usados:
        c, k = f'{base}-{k}', k + 1
    usados.add(c)
    return c


class Fotos:
    """Baja cada foto una sola vez, la recorta si hace falta y la guarda liviana en img/."""

    def __init__(self, carpeta):
        self.img = carpeta / 'img'
        self.img.mkdir(parents=True, exist_ok=True)
        self.usadas = set()
        self.tareas = ThreadPoolExecutor(os.cpu_count() or 2)
        self.pendientes = []

    def terminar(self):
        for t in self.pendientes:
            t.result()
        self.tareas.shutdown()

    @staticmethod
    def bajar_todas(datos):
        """Pide de una vez todas las fotos que nombra el archivo del negocio."""
        def nombres(x, clave=''):
            if isinstance(x, dict):
                for k, v in x.items():
                    yield from nombres(v, k)
            elif isinstance(x, list):
                for v in x:
                    yield from nombres(v, clave)
            elif isinstance(x, str) and re.fullmatch(r'\S+(~mv2\S*\.\w{3,4}|\.(jpe?g|png|webp))', x) and clave != 'fuente':
                yield x
        with ThreadPoolExecutor(12) as ex:
            list(ex.map(Fotos.original, sorted(set(nombres(datos)))))

    @staticmethod
    def original(archivo):
        if archivo.startswith('recursos/'):
            return Image.open(AQUI / archivo)
        guardada = CACHE / hashlib.sha1(archivo.encode()).hexdigest()
        if not guardada.exists():
            CACHE.mkdir(parents=True, exist_ok=True)
            if archivo.startswith('https://'):
                url = archivo
            else:
                ext = 'png' if archivo.lower().endswith('png') else 'jpg'
                url = f'https://static.wixstatic.com/media/{archivo}/v1/fit/w_1800,h_1800,q_90/a.{ext}'
            r = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; muestras)'})
            with urllib.request.urlopen(r, timeout=40) as f:
                datos = f.read()
            Image.open(io.BytesIO(datos)).verify()
            guardada.write_bytes(datos)
        return ImageOps.exif_transpose(Image.open(guardada))

    def abrir(self, spec):
        s = {'f': spec} if isinstance(spec, str) else spec
        im = self.original(s['f'])
        if s.get('r'):
            x0, y0, x1, y1 = (v / 100 for v in s['r'])
            im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
        if s.get('lienzo'):
            a, b = (float(v) for v in s['lienzo'].split('/'))
            im = im.convert('RGB')
            ancho, alto = max(im.width, round(im.height * a / b)), max(im.height, round(im.width * b / a))
            borde = im.resize((1, 1), Image.BOX, (0, 0, max(4, im.width // 50), im.height)).getpixel((0, 0))
            base = Image.new('RGB', (ancho, alto), borde)
            base.paste(im, ((ancho - im.width) // 2, (alto - im.height) // 2))
            im = base
        return s, im

    def poner(self, im, nombre, calidad, origen=''):
        destino = self.img / f'{nombre}.webp'
        self.usadas.add(destino.name)
        cambio = origen.startswith('recursos/') and destino.exists() and (AQUI / origen).stat().st_mtime > destino.stat().st_mtime  # el recurso se rehizo
        if cambio or not destino.exists():
            self.pendientes.append(self.tareas.submit(im.save, destino, 'WEBP', quality=calidad, method=5))
        return f'img/{destino.name}'

    def guardar(self, spec, maximo=900, chica=None, calidad=77, forma=None):
        s, im = self.abrir(spec)
        if forma and im.width / im.height < forma * .98:  # foto parada en un lugar acostado: se corta a la altura del foco
            alto = round(im.width / forma)
            y = round((im.height - alto) * s.get('foco', 50) / 100)
            im = im.crop((0, y, im.width, y + alto))
        if s.get('alfa'):
            im = im.convert('RGBA')
        elif im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA')
            fondo = Image.new('RGBA', im.size, (255, 255, 255, 255))
            fondo.alpha_composite(im)
            im = fondo
        im = im if s.get('alfa') else im.convert('RGB')
        clave = json.dumps([s['f'], s.get('r'), s.get('foco') if forma else None, forma, maximo, calidad] + (['alfa'] if s.get('alfa') else []) + ([s['lienzo']] if s.get('lienzo') else []))
        nombre = hashlib.sha1(clave.encode()).hexdigest()[:10]
        grande = im.copy()
        grande.thumbnail((maximo, round(maximo * 1.4)), Image.LANCZOS)
        salida = {'src': self.poner(grande, nombre, calidad, s['f']), 'w': grande.width, 'h': grande.height, 'pos': s.get('pos')}
        if chica and grande.width > chica * 1.25:
            menor = im.copy()
            menor.thumbnail((chica, chica * 3), Image.LANCZOS)
            salida.update(chica=self.poner(menor, nombre + '-m', calidad, s['f']), wc=menor.width)
        return salida

    def copiar(self, recurso):
        """Un archivo de recursos/ que va tal cual a img/, con el nombre según lo que tiene adentro."""
        datos = (AQUI / recurso).read_bytes()
        destino = self.img / f"{hashlib.sha1(datos).hexdigest()[:10]}{Path(recurso).suffix}"
        self.usadas.add(destino.name)
        if not destino.exists():
            destino.write_bytes(datos)
        return f'img/{destino.name}'

    def logo(self, d):
        """El logo del negocio. Con «alfa» (color de la tinta) y «fondo» se le saca el fondo de color; «tinte» lo pinta de otro color y «redondo» lo recorta en círculo."""
        _, im = self.abrir(d)
        if d.get('alfa'):
            im = im.convert('RGB')
            tinta, fondo = (tuple(int(c.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) for c in (d['alfa'], d['fondo']))
            v = [a - b for a, b in zip(tinta, fondo)]
            largo = sum(x * x for x in v)
            mapa = Image.new('L', im.size)
            crudo = im.tobytes()
            mapa.putdata([max(0, min(255, round(255 * 1.06 * sum((crudo[k + i] - fondo[i]) * v[i] for i in range(3)) / largo - 6))) for k in range(0, len(crudo), 3)])
            tinte = d.get('tinte', d['alfa']).lstrip('#')
            im = Image.new('RGBA', im.size, (*(int(tinte[i:i + 2], 16) for i in (0, 2, 4)), 0))
            im.putalpha(mapa)
        elif d.get('tinte'):  # logo que ya viene sin fondo: se pinta de otro color y se le borra la sombra
            mapa = im.convert('RGBA').getchannel('A').point(lambda a: max(0, min(255, (a - 150) * 255 // 95)))
            t = d['tinte'].lstrip('#')
            im = Image.new('RGBA', im.size, (*(int(t[i:i + 2], 16) for i in (0, 2, 4)), 0))
            im.putalpha(mapa)
        else:
            im = im.convert('RGBA')
        if d.get('redondo'):
            mapa = Image.new('L', (im.width * 4, im.height * 4), 0)
            ImageDraw.Draw(mapa).ellipse((0, 0, mapa.width - 1, mapa.height - 1), fill=255)
            im.putalpha(mapa.resize(im.size, Image.LANCZOS))
        caja = im.getchannel('A').getbbox()
        im = im.crop(caja) if caja else im
        alto = d.get('alto', 40)
        im.thumbnail((2000, alto * 3), Image.LANCZOS)
        nombre = 'logo-' + hashlib.sha1(json.dumps(d, sort_keys=True).encode()).hexdigest()[:8]
        destino = self.img / f'{nombre}.webp'
        self.usadas.add(destino.name)
        im.save(destino, 'WEBP', quality=90, method=6)
        return {'src': f'img/{destino.name}', 'w': im.width, 'h': im.height, 'alto': alto, 'con_nombre': d.get('con_nombre')}


def tema_de(n):
    return {**TEMAS[n['tema']], **n.get('colores', {})}


def css_vars(t):
    claves = ['bg', 'bg2', 'ink', 'muted', 'line', 'card', 'acc', 'acc_ink', 'acc_text', 'acc_soft', 'dark', 'dark_ink',
              'fd', 'ft', 'fdw', 'fds', 'fdc', 'fdt', 'rfoto', 'rbtn'] + [k for k in ('toldo', 'madera', 'fm', 'cielo', 'cielo2', 'pasto', 'senal', 'pared', 'sobre', 'sobre_2', 'pino', 'luz', 'dia') if k in t]
    extra = {'fdl': t.get('fdl', '1.02'), 'fde': t.get('fde', 'normal'), 'fvs': t.get('fvs', 'normal'), 'esc': t.get('esc', '1'),
             'acc-osc': t.get('acc_osc', t['acc']), 'acc-osc-ink': t.get('acc_osc_ink', t['acc_ink'])}  # el botón sobre fondo oscuro
    return ';'.join([*(f"--{k.replace('_', '-')}:{t[k]}" for k in claves), *(f'--{k}:{v}' for k, v in extra.items())])


def forma_de(n):
    a, b = (float(x) for x in n.get('ar', '1/1').split('/'))
    return a / b


def productos_de(n, fotos):
    """Los productos en la forma que guarda la planilla (la misma que usa alta.py)."""
    usados, salida = set(), []
    forma = forma_de(n)
    for p in n['productos']:
        for k, tope in TOPES.items():
            assert len(p.get(k) or '') <= tope, f"{p['n']}: «{k}» pasa de {tope} letras"
        assert all(len(t[0] if isinstance(t, list) else t) <= 32 for t in p.get('t', [])) and all(len(c) <= 30 for c in p.get('col', [])), p['n']
        lista = []
        for i, spec in enumerate(p.get('f', [])):
            corta = i == 0 and forma > 1 and not (isinstance(spec, dict) and (spec.get('r') or spec.get('lienzo')))
            f = fotos.guardar(spec, n.get('px', 700), forma=forma if corta else None, calidad=n.get('calidad', 68))
            lista.append({'src': f['src'], 'w': f['w'], 'h': f['h'], 'cubre': 1})
            if corta and isinstance(spec, dict) and 'foco' in spec:
                e = fotos.guardar(spec, n.get('px', 700), calidad=n.get('calidad', 68))
                lista.append({'src': e['src'], 'w': e['w'], 'h': e['h'], 'cubre': 1})
        salida.append({
            'id': codigo(p.get('id') or p['n'], usados), 'nombre': p['n'].strip(), 'detalle': p.get('d', '').strip(), 'descripcion': p.get('x', '').strip(),
            'categoria': p.get('c', ''), 'precio': p.get('p'), 'precioMayor': p.get('m'), 'oferta': p.get('o'),
            'talles': [{'t': t[0], 's': t[1]} if isinstance(t, list) else {'t': t, 's': None} for t in p.get('t', [])],
            'stock': p.get('s') if not p.get('t') else None, 'colores': p.get('col', []), 'fotos': lista[:8], **({'desde': 1} if p.get('desde') else {})})
    return salida


def para_tienda(p):
    """Lo que ve el público de un producto: la misma cuenta que paraTienda() en ../_planilla/public/t/comun.js."""
    en_oferta = p['oferta'] is not None and p['precio'] is not None and p['oferta'] < p['precio']
    s = {'id': p['id'], 'nombre': p['nombre'], 'detalle': p['detalle'], 'precio': p['oferta'] if en_oferta else p['precio'], 'fotos': p['fotos'],
         'talles': [{'t': t['t'], 'no': 1} if t['s'] == 0 else {'t': t['t'], 'q': t['s']} if t['s'] is not None and t['s'] <= 3 else {'t': t['t']} for t in p['talles']]}
    if en_oferta:
        s['antes'] = p['precio']
    if p.get('desde') and p['precio'] is not None:
        s['desde'] = 1
    if p['precioMayor'] is not None:
        s['mayor'] = p['precioMayor']
    for k in ('descripcion', 'categoria', 'colores'):
        if p[k]:
            s[k] = p[k]
    if (all(t['s'] == 0 for t in p['talles']) if p['talles'] else p['stock'] == 0):
        s['agotado'] = 1
    elif not p['talles'] and p['stock'] is not None and p['stock'] <= 3:
        s['quedan'] = p['stock']
    return s


def tienda_de(n):
    d = {'nombre': n['nombre'], 'wa': n['wa'], 'pide': n.get('pide', '¿Qué talle y color?'), 'ejemplo': n.get('ejemplo', 'Ej.: M, negro')}
    if n.get('modo'):
        d['modo'] = n['modo']
    if n.get('medida'):
        d['medida'] = 1
    if n.get('unidad'):
        d['unidad'] = n['unidad']
    if n.get('opcion'):
        d['opcion'] = n['opcion']
    return d


def ajustes_de(n):
    a = n.get('ajustes', {})
    d = {'mayorDesde': a.get('mayorDesde'), 'mayorComo': a.get('mayorComo', 'surtido'), 'aviso': a.get('aviso', '')}
    if a.get('minimo'):
        d['minimo'] = a['minimo']
    return d


def leer(slug):
    n = json.loads((DATOS / f'{slug}.json').read_text(encoding='utf-8'))
    assert n['slug'] == slug, slug
    return n


def slugs():
    return sorted(f.stem for f in DATOS.glob('*.json'))


def para_alta():
    """Los datos que necesita la planilla de cada negocio (ver ../_planilla/scripts/alta.py)."""
    for slug in slugs():
        n = leer(slug)
        if not (RAIZ / slug / 'index.html').exists():
            continue
        negocio = {'nombre': n['nombre'], 'wa': n['wa'], 'consulta': 'precio y medidas' if n.get('medida') else 'precio y talles',
                   'url': f'https://{slug}.vercel.app/', 'acc': tema_de(n)['acc']}
        if n.get('medida'):
            negocio['medida'] = 1
        yield {'slug': slug, 'version': n.get('clave_version', 1), 'productos': json.loads((RAIZ / slug / 'productos.json').read_text(encoding='utf-8')),
               'negocio': negocio, 'ajustes': ajustes_de(n), 'lugar': n['zona'], 'rubro': n['rubro'], 'origen': 'web', 'aviso': n.get('no_mandar', '')}


def secciones(n, fotos):
    salida, claro = [], True
    for que in n['orden']:
        if que.startswith('banda'):
            b = dict(n['bandas'][int(que[5:] or 0)])
            b['f'] = fotos.guardar(b['f'], 1400, 760)
            b['wa'] = wa(n['wa'], b.get('wa_texto') or f"Hola! Vi la página de {n['nombre']} y quiero consultar por «{b['titulo']}».")
            b.setdefault('boton', n['boton'])
            salida.append({'que': 'banda', 'b': b})
            claro = True
        elif que in ('datos', 'postales'):
            salida.append({'que': que})
            claro = claro or que == 'postales'
        else:
            # Los fondos se alternan para que cada parte se distinga, salvo que se pida otra cosa.
            fondo = n.get('fondos', {}).get(que, 'claro' if claro else 'alt')
            salida.append({'que': que, 'alt': ' alt' if fondo == 'alt' else ''})
            claro = fondo == 'alt'
    return salida


def anchos(cuantos):
    """Cómo se reparten los cuadros de categoría en 12 columnas para que las filas queden completas."""
    return {1: [12], 2: [6, 6], 3: [4, 4, 4], 4: [3] * 4, 5: [6, 6, 4, 4, 4], 6: [4] * 6, 7: [6, 6, 4, 4, 4, 6, 6],
            8: [3] * 8, 9: [4] * 9}.get(cuantos, [3] * cuantos)


def generar(slug, raiz, env):
    n = leer(slug)
    t = tema_de(n)
    dest = raiz / slug
    indice = dest / 'index.html'
    if indice.exists() and MARCA_GENERADA not in indice.read_text(encoding='utf-8'):
        raise SystemExit(f'{dest} ya existe y no la armó este generador: no la piso.')
    dest.mkdir(parents=True, exist_ok=True)
    Fotos.bajar_todas(n)
    fotos = Fotos(dest)
    nombre = n['nombre']
    n.setdefault('marca', nombre)
    n.setdefault('titulo', f"{nombre} · {n['rubro']}")
    n.setdefault('cinta_muestra', f'Página de muestra para {nombre} · Hecha con las fotos de su página actual · Hasta el 15 de enero')
    n.setdefault('boton', 'Consultar por WhatsApp')
    n.setdefault('pasos_titulo', 'Cómo comprar')
    con_nombre = not n.get('logo') or n['logo'].get('con_nombre')
    n['larga'] = con_nombre and len(n['marca']) > (9 if n.get('logo') else 13)
    if n.get('logo'):
        n['logo'] = fotos.logo(n['logo'])

    productos = productos_de(n, fotos)
    publico = [para_tienda(p) for p in productos]
    tarjetas = []
    for p in publico[:POR_TANDA]:
        texto = f"Hola! Vi en la página de {nombre} «{p['nombre']}» y quiero hacer una consulta."
        tarjetas.append({**p, 'precio_txt': pesos(p['precio']) if p['precio'] else '', 'antes_txt': pesos(p['antes']) if p.get('antes') else '',
                         'accion': 'Elegir y pedir' if p['precio'] else 'Pedir precio' if n.get('modo') == 'consulta' else 'Consultar precio', 'wa': wa(n['wa'], texto)})

    ancha = n['heroe'] == 'portada'
    capas = n['heroe'] in ('armar', 'hamaca')  # van una encima de otra: todas del mismo tamaño
    hero = [fotos.guardar(f, 1800 if ancha else 1200, 860 if ancha else None if capas else 700, 74) for f in n.get('hero', [])]
    for v in n.get('variantes', []):
        if v.get('cuartos'):  # «entrar»: la foto de afuera y las de cada ambiente
            v['f'] = fotos.guardar(v['f'], 2600, 1500, 74)
            for c in v['cuartos']:
                c['f'] = fotos.guardar(c['f'], 1700, 1000, 72)
        if v.get('mini'):
            v['mini'] = fotos.guardar(v['mini'], 260, calidad=80)
    if n['heroe'] == 'entrar':
        hero = [n['variantes'][0]['f']]
    if n.get('escena'):  # «amanecer»: la foto y su máscara para compu (g) y celular (c); «alfombra»: sus texturas; y las dos, cómo se ven quietas
        escena = n['escena']
        for k in 'gc':
            if k in escena:
                escena[k][:2] = [fotos.copiar(f) for f in escena[k][:2]]
        for k in ('tejido', 'ramas', 'tela', 'tela90'):
            if k in escena:
                escena[k] = fotos.copiar(escena[k])
        if 'sin' in escena:
            escena['sin'] = [fotos.copiar(f) for f in escena['sin']]
        for b in escena.get('bolsas', []):  # «tumarca»: cada bolsa sin fondo, en AVIF grande y chico, y en WebP para quien no lee AVIF
            b['f'] = [fotos.copiar(f) for f in b['f']]
        for m in escena.get('modelos', []):  # «patio»: la foto de cada pileta, para quien no puede ver la escena en 3D
            m['f'] = fotos.guardar(m['f'], 800, calidad=80)['src']
            assert 'u' not in m or any(p['id'] == m['u'] for p in productos), f"{slug}: la portada nombra un producto que no está: {m['u']}"
        for f in escena.get('quieta', []):
            f['src'] = fotos.copiar(f.pop('f'))
    uno, varios = n.get('unidad', ['producto', 'productos'])
    cats = []
    for (c, f), ancho in zip(n.get('cats', []), anchos(len(n.get('cats', [])))):
        k = sum(p['categoria'] == c for p in productos)
        assert k, f'{slug}: la categoría {c} no tiene productos'
        cats.append({'n': c, 'f': fotos.guardar(f, 1000, 620, 74), 'cuantos': f'{k} {uno if k == 1 else varios}', 'ancho': ancho})
    for p in n.get('pasos', []):
        if len(p) > 2:
            p[2] = fotos.guardar(p[2], 900, 480)
    if n.get('nosotros'):
        n['nosotros']['f'] = fotos.guardar(n['nosotros']['f'], 1100, 700)
    for p in n.get('postales', {}).get('fotos', []):
        p[0] = fotos.guardar(p[0], 1400, 760)
    if n['cierre'].get('f'):
        n['cierre']['f'] = fotos.guardar(n['cierre']['f'], 1600, 800, 68)
    orden = secciones(n, fotos)
    if 'donde' in n:
        d = n['donde']
        if d.get('f'):
            d['f'] = fotos.guardar(d['f'], 1100, 700)
        if d.get('mapa'):
            q = urllib.parse.quote(d['mapa'])
            d['mapa_url'] = f'https://www.google.com/maps/dir/?api=1&destination={q}'
            d['mapa_src'] = f'https://www.google.com/maps?q={q}&output=embed'

    redes = []
    for k, base in (('ig', 'https://www.instagram.com/'), ('fb', 'https://www.facebook.com/'), ('tiktok', 'https://www.tiktok.com/@')):
        u = n.get('redes', {}).get(k)
        if u:
            redes.append((k, base + u + ('/' if k == 'ig' else ''), f'@{u}' if k != 'fb' else 'Facebook'))
    d = n['wa'][-8:]
    pref = '' if n['wa'].startswith('5411') and len(n['wa']) == 12 else '11-'
    catalogo = {'tienda': tienda_de(n), 'ajustes': ajustes_de(n), 'productos': publico}
    luz_css = ''
    if n.get('luz'):
        dia = n['luz']['dia']
        n['luz']['bg'] = dia['bg']
        luz_css = ';'.join(f"--{k.replace('_', '-')}:{v}" for k, v in dia.items())
    vistos = [s['que'] for s in orden]
    html = env.get_template('plantilla-negocio.html').render(
        n=n, t=t, luz_css=luz_css, SENALES=SENALES, url=f'https://{slug}.vercel.app/', css_vars=css_vars(t), iconos=ICONOS, hero=hero,
        hero_sizes='100vw' if ancha else '(min-width:900px) 50vw, 100vw', fuentes_url=f"https://fonts.googleapis.com/css2?{t['fuentes']}&display=swap",
        orden=orden, menu=[(MENU[k][0], n.get('menu_textos', {}).get(k, MENU[k][1])) for k in n.get('menu', ['productos', 'nosotros', 'pasos', 'preguntas', 'donde']) if k in vistos], cats=cats,
        tarjetas=tarjetas, cols=n.get('cols', 4), ar=n.get('ar', '1/1'), redes=redes,
        catalogo=json.dumps(catalogo, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c'),
        wa_general=wa(n['wa'], n.get('wa_texto') or f'Hola! Vi la página de {nombre} y quiero hacer una consulta.'), wa_fmt=n.get('wa_fmt') or (f'{pref}{d[:4]}-{d[4:]}' if pref else f'11 {d[:4]}-{d[4:]}'))
    indice.write_text(re.sub(r'\n\s*\n+', '\n', html).lstrip(), encoding='utf-8')
    if n.get('icono') == 'logo':
        datos = base64.b64encode((dest / n['logo']['src']).read_bytes()).decode()
        (dest / 'img/icono.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
                                            f'<image href="data:image/webp;base64,{datos}" width="64" height="64"/></svg>\n', encoding='utf-8')
    elif n.get('icono', '').endswith('.svg'):
        (dest / 'img/icono.svg').write_bytes((AQUI / n['icono']).read_bytes())
    else:
        (dest / 'img/icono.svg').write_text(icono_svg({'marca': [n['marca']]}, t), encoding='utf-8')
    (dest / 'productos.json').write_text(json.dumps(productos, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    (dest / 'vercel.json').write_text(vercel_json(slug), encoding='utf-8')
    (dest / '_headers').write_text('/img/*\n  Cache-Control: public, max-age=31536000, immutable\n', encoding='utf-8')
    (dest / '.vercelignore').write_text(IGNORAR + 'productos.json\n', encoding='utf-8')
    fotos.terminar()
    sobran = sorted(f.name for f in fotos.img.glob('*.webp') if f.name not in fotos.usadas)
    peso = sum(f.stat().st_size for f in dest.rglob('*') if f.is_file())
    print(f"{slug}: {len(productos)} productos, {len(fotos.usadas)} fotos, {peso // 1024} KB" + (f' · sin usar: {" ".join(sobran)}' if sobran else ''))


def main():
    args = sys.argv[1:]
    raiz = RAIZ
    if '--salida' in args:
        i = args.index('--salida')
        raiz = Path(args[i + 1])
        del args[i:i + 2]
    env = Environment(loader=FileSystemLoader(str(AQUI)), autoescape=True, trim_blocks=True, lstrip_blocks=True)
    env.filters['titulo'] = lambda t: re.sub(r'\b([A-Za-z]{1,4})-(?=[A-Za-z]*\d)', '\\1\u2011', t)  # un código como «LM-4» no se parte en dos renglones
    for slug in args or slugs():
        generar(slug, raiz, env)


if __name__ == '__main__':
    main()
