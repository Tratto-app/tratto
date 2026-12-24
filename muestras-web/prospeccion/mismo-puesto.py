# Avisa cuando un puesto de Punta Mogote ya fue contactado con otra marca (mismo pasillo,
# mismo número de puesto o local y misma planta): puede ser el mismo dueño, así que no se
# entregan dos marcas del mismo puesto (METODO.md, "Mismo puesto, otra marca").
#
# Uso (desde cualquier carpeta):
#   python3 -I mismo-puesto.py 6/2/alta 8/95/baja   candidatos: pasillo/número/planta
#   python3 -I mismo-puesto.py --reservas           cada reserva contra los ya contactados
#   python3 -I mismo-puesto.py                      puestos con más de una marca contactada
#
# Lee las líneas "pm: ..." de ya-contactados.txt y descartados.txt. Los catálogos dicen
# "local" o "puesto" para el mismo lugar según el mes, así que solo cuentan los números.
import re
import sys
from collections import defaultdict
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RX = re.compile(r'pasillo (\d+), (?:puestos?|local(?:es)?) (\d+(?:\s*(?:y|,)\s*\d+)*)(?: [A-Za-z])?, planta (baja|alta)', re.I)


def lugares(linea):
    m = RX.search(linea)
    if not m:
        return []
    pasillo, nums, planta = m.groups()
    return [(pasillo, n, planta.lower()) for n in re.findall(r'\d+', nums)]


def marca(linea):
    return linea[4:].split(' (', 1)[0].strip()


def misma(a, b):
    # "Casandra Creaciones" y "Creaciones Casandra" son la misma marca
    return set(a.lower().split()) == set(b.lower().split())


def indice():
    idx = defaultdict(list)
    for archivo in ('ya-contactados.txt', 'descartados.txt'):
        for linea in (AQUI / archivo).read_text(encoding='utf-8').splitlines():
            if linea.startswith('pm: '):
                for lugar in lugares(linea):
                    idx[lugar].append((archivo, marca(linea)))
    return idx


def mostrar(lugar, quien, avisos):
    p, n, pl = lugar
    print(f'{quien}: pasillo {p}, puesto {n}, planta {pl} ya está en ' +
          '; '.join(f'{m} ({a})' for a, m in avisos))


def main(args):
    idx = indice()
    if not args:
        hay = False
        for lugar, avisos in sorted(idx.items()):
            if any(not misma(avisos[0][1], m) for _, m in avisos[1:]):
                mostrar(lugar, 'Mismo puesto', avisos)
                hay = True
        if not hay:
            print('Ningún puesto tiene dos marcas.')
        return
    if args == ['--reservas']:
        hay = False
        for linea in (AQUI / 'reservas.txt').read_text(encoding='utf-8').splitlines():
            if linea.startswith('pm: '):
                for lugar in lugares(linea):
                    otros = [x for x in idx.get(lugar, []) if not misma(x[1], marca(linea))]
                    if otros:
                        mostrar(lugar, marca(linea), otros)
                        hay = True
        if not hay:
            print('Ninguna reserva comparte puesto con alguien ya contactado.')
        return
    for a in args:
        partes = a.split('/')
        if len(partes) != 3:
            sys.exit(f'Formato: pasillo/número/planta (por ejemplo 6/2/alta), no "{a}"')
        lugar = (partes[0], partes[1], partes[2].lower())
        if idx.get(lugar):
            mostrar(lugar, a, idx[lugar])
        else:
            print(f'{a}: libre')


if __name__ == '__main__':
    main(sys.argv[1:])
