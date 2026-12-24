#!/usr/bin/env python3
"""Da de alta (o actualiza) en la planilla los negocios de _generador/puestos.json, de paginas-a-mano.json y de _generador/negocios/.

Uso:
  PLANILLA_MAESTRA=<archivo con la clave maestra> python3 alta.py [--base URL] [--reiniciar] [slug ...]

- Si el negocio ya cambió algo en su planilla, el alta no se lo toca (salvo con --reiniciar, que vuelve todo a cero).
- La clave de edición de cada negocio sale de la clave maestra y del nombre corto: no se guarda en ningún lado.
  Para anular un link privado, subile "clave_version" al negocio y volvé a darlo de alta.
"""
import base64
import hashlib
import hmac
import json
import os
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent.parent / '_generador'))
import generar  # noqa: E402
from negocios import para_alta  # noqa: E402

A_MANO = AQUI.parent / 'paginas-a-mano.json'


def clave(maestra, slug, version=1):
    firma = hmac.new(maestra.encode(), f'{slug}:{version}'.encode(), hashlib.sha256).digest()
    return base64.urlsafe_b64encode(firma).decode().rstrip('=')


def pedir(url, maestra, cuerpo, metodo='PUT'):
    r = urllib.request.Request(url, method=metodo, data=json.dumps(cuerpo).encode() if cuerpo is not None else None,
                               headers={'Authorization': f'Bearer {maestra}', 'Content-Type': 'application/json', 'User-Agent': 'planilla-alta'})
    try:
        with urllib.request.urlopen(r, timeout=25) as f:
            return json.load(f)
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{url}: {e.code} {e.read().decode()[:300]}')


def negocios():
    for p in generar.PUESTOS:
        t = generar.tema_de(p)
        yield {'slug': p['slug'], 'version': p.get('clave_version', 1), 'productos': generar.productos_iniciales(p),
               'negocio': {'nombre': p['nombre'], 'wa': p['wa'], 'consulta': p['consulta'], 'url': f"https://{p['slug']}.vercel.app/", 'acc': t['acc']},
               'lugar': f"Punta Mogote · Pasillo {p['pasillo']} · {p.get('tipo', 'local').capitalize()} {p['local']} · Planta {p['planta']}",
               'rubro': p['rubro'], 'aviso': p.get('no_mandar', '')}
    if A_MANO.exists():
        yield from json.loads(A_MANO.read_text(encoding='utf-8'))
    yield from para_alta()


def main():
    args = sys.argv[1:]
    base = args[args.index('--base') + 1] if '--base' in args else generar.PLANILLA
    reiniciar = '--reiniciar' in args
    slugs = {a for i, a in enumerate(args) if not a.startswith('--') and (i == 0 or args[i - 1] != '--base')}
    maestra = Path(os.environ['PLANILLA_MAESTRA']).read_text().strip()
    todos = list(negocios())
    orden = {n['slug']: i for i, n in enumerate(todos)}
    lista = [n for n in todos if not slugs or n['slug'] in slugs]
    faltan = slugs - orden.keys()
    if faltan:
        raise SystemExit(f'No están en la lista: {", ".join(sorted(faltan))}')

    def uno(n):
        cuerpo = {'negocio': n['negocio'], 'productos': n['productos'], 'ajustes': n.get('ajustes', {}), 'reiniciar': reiniciar,
                  'claveHash': hashlib.sha256(clave(maestra, n['slug'], n.get('version', 1)).encode()).hexdigest()}
        return n['slug'], pedir(f"{base}/api/{n['slug']}/alta", maestra, cuerpo)['estado']

    with ThreadPoolExecutor(8) as ex:
        estados = dict(ex.map(uno, lista))
    pedir(f'{base}/api/_/negocios', maestra, {'negocios': [{
        'slug': n['slug'], 'version': n.get('version', 1), 'nombre': n['negocio']['nombre'], 'wa': n['negocio']['wa'], 'url': n['negocio']['url'],
        'lugar': n.get('lugar', ''), 'rubro': n.get('rubro', ''), 'origen': n.get('origen', ''), 'aviso': n.get('aviso', ''), 'orden': orden[n['slug']]} for n in lista]})
    for e in sorted(set(estados.values())):
        print(f"{e}: {sum(v == e for v in estados.values())}")


if __name__ == '__main__':
    main()
