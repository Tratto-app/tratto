# Uso: python3 -I actividad.py <carpeta_html> [usuario ...]
# Estima cuándo el dueño agregó su último link: los id de los links de Linktree crecen con el tiempo.
# La fecha "tocada" (updatedAt) no sirve sola: Linktree tocó casi todas las cuentas entre el 20/08 y el 30/09/2026.
import sys, os, re, json, datetime as dt
CAL = [  # (fecha, id aproximado del contador de links ese día), sacado de cuentas con fecha de creación conocida
 ('2020-05-20', 28.6e6), ('2021-03-31', 72.8e6), ('2021-10-08', 106.2e6), ('2022-01-02', 119.7e6),
 ('2022-06-24', 239.5e6), ('2022-11-11', 264.7e6), ('2023-02-27', 289.9e6), ('2023-07-31', 322.8e6),
 ('2023-11-27', 347.6e6), ('2024-02-01', 361.5e6), ('2024-07-26', 402.6e6), ('2024-11-14', 431.2e6),
 ('2025-02-03', 450.2e6), ('2025-06-09', 481.3e6), ('2025-09-19', 507.1e6), ('2025-11-07', 519.2e6),
 ('2026-04-14', 557.2e6), ('2026-06-14', 571.5e6), ('2026-10-19', 607.5e6), ('2026-12-02', 644.0e6)]
CAL = [(dt.date.fromisoformat(a), b) for a, b in CAL]
def fecha(i):
    if i <= CAL[0][1]: return CAL[0][0]
    for (d0, v0), (d1, v1) in zip(CAL, CAL[1:]):
        if i <= v1: return d0 + dt.timedelta(days=(i - v0) / (v1 - v0) * (d1 - d0).days)
    d0, v0 = CAL[-1]; return d0 + dt.timedelta(days=(i - v0) / 0.8e6)
def ms(x): return dt.datetime.fromtimestamp(x / 1000, dt.timezone.utc).date() if x else None
d = sys.argv[1]
users = sys.argv[2:] or [f[:-5] for f in sorted(os.listdir(d)) if f.endswith('.html')]
for u in users:
    p = os.path.join(d, u + '.html')
    if not os.path.exists(p): print(u, '| sin html'); continue
    t = open(p, encoding='utf-8', errors='ignore').read()
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', t, re.S)
    if not m: print(u, '| sin datos'); continue
    pp = json.loads(m.group(1))['props']['pageProps']; acc = pp.get('account') or {}
    ids = [int(l['id']) for l in (pp.get('links') or []) + (pp.get('socialLinks') or []) if str(l.get('id', '')).isdigit()]
    up = ms(acc.get('updatedAt')); cr = ms(acc.get('createdAt'))
    masiva = bool(up and dt.date(2026, 8, 20) <= up <= dt.date(2026, 9, 30))
    ult = fecha(max(ids)) if ids else None
    print(f"{u} | último link ~{ult} | tocada {up}{' (masiva de Linktree)' if masiva else ''} | creada {cr} | links {len(ids)}")
