#!/usr/bin/env python3
"""Conecta a la planilla las seis perfumerías hechas a mano (las que tienen su propia tienda) y
arma con sus datos paginas-a-mano.json, que es lo que lee alta.py. Se puede correr las veces que haga falta."""
import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent.parent
WEB = AQUI.parent
sys.path.insert(0, str(WEB / '_generador'))
import generar  # noqa: E402

CODIGO = (AQUI / 'conexion-perfumerias.js').read_text(encoding='utf-8')
NEGOCIOS = {
    'arabia-perfum': 'Lanús, zona sur', 'jye-internacional': 'Once, CABA', 'bendito-perfume': '', 'elzar-perfumeria': '',
    'santos-perfumes': 'Rosario', 'adonai-parfum': 'Lanús Este',
}
AVISOS = {'santos-perfumes': 'No mandar todavía: falta su WhatsApp. La página tiene un número de relleno.'}
CSS = '''
/* planilla del negocio */
.precios__antes { font-size: .82em; font-weight: 400; color: var(--tinta-2); text-decoration: line-through; }
.tarjeta.agotada .tarjeta__media img { opacity: .45; }
.sin-foto { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--letra-titulo); font-size: 4rem; color: var(--marca-texto); background: var(--marca-suave); }
.galeria__pista .sin-foto { position: static; flex: 0 0 100%; }
.sin-stock { padding: 9px 12px; font-size: .86rem; color: var(--tinta-2); }
.aviso-negocio { margin: 0 0 20px; padding: 13px 18px; border-radius: var(--radio-chico); background: var(--marca-suave); color: var(--marca-texto); font-weight: 600; }
.aviso-negocio[hidden] { display: none; }
'''
CAMBIOS = [
    ("  const tarjetas = grilla ? $$('[data-producto]', grilla) : [];", "  let tarjetas = grilla ? $$('[data-producto]', grilla) : [];"),
    ("  let lineas = leer(CLAVE, []).filter((l) => PROD.has(l.id));",
     "  const guardadas = leer(CLAVE, []);\n"
     "  let lineas = guardadas.filter((l) => PROD.has(l.id));\n"
     "  let enEspera = guardadas.filter((l) => !PROD.has(l.id)); // productos que agregó el negocio: aparecen cuando llega la planilla"),
    ("  function agregar(id, color, cant, { reemplazar = false } = {}) {",
     "  const alActualizar = []; // lo que hay que rehacer cuando cambia la planilla\n"
     "  const tope = (p, k) => p?.topes?.[k] ?? 9999; // cuántas quedan de cada opción\n"
     "  const antesDe = (p) => (p.antes ? `<s class=\"precios__antes\">${plata(p.antes)}</s>` : '');\n"
     "  const sinFoto = (p) => `<span class=\"sin-foto\" aria-hidden=\"true\">${esc(p.nombre.charAt(0))}</span>`;\n"
     "  function agregar(id, color, cant, { reemplazar = false } = {}) {"),
    ("if (v > 0) l.cant[k] = (l.cant[k] || 0) + v;", "if (v > 0) l.cant[k] = Math.min(tope(PROD.get(id), k), (l.cant[k] || 0) + v);"),
    ("      l.cant[k] = (l.cant[k] || 0) + (mas ? 1 : -1);\n      if (l.cant[k] <= 0)", "      l.cant[k] = Math.min(tope(PROD.get(l.id), k), (l.cant[k] || 0) + (mas ? 1 : -1));\n      if (l.cant[k] <= 0)"),
    ("porColor[color] = { _: Math.max(1, unidades) };", "porColor[color] = p.agotado ? {} : { _: Math.min(tope(p, '_'), Math.max(1, unidades)) };"),
    ("${i ? 'loading=\"lazy\"' : ''}>`).join('')}</div>", "${i ? 'loading=\"lazy\"' : ''}>`).join('') || sinFoto(p)}</div>"),
    ("vActual.editando ? 'Actualizar el pedido' : 'Agregar al pedido';", "p.agotado ? 'Agotado por ahora' : vActual.editando ? 'Actualizar el pedido' : 'Agregar al pedido';"),
    ("${plata(p.precio)}</span><span class=\"precios__mayor\"><span class=\"precios__mayor-et\">Por mayor</span> ${plata(p.mayor)}</span></p>${min",
     "${plata(p.precio)}</span>${antesDe(p)}<span class=\"precios__mayor\"><span class=\"precios__mayor-et\">Por mayor</span> ${plata(p.mayor)}</span></p>${min"),
    ("    return `<p class=\"precios\"><span class=\"precios__principal\">${plata(p.precio || p.mayor)}</span></p>`;", "    return `<p class=\"precios\"><span class=\"precios__principal\">${plata(p.precio || p.mayor)}</span>${antesDe(p)}</p>`;"),
    ("    if (V.modo === 'ambos' && p.mayor) return", "    if (V.modo === 'ambos' && p.mayor && p.precio) return"),
    ("    const oEl = $('[data-v-opciones]', vista);\n    if (p.opciones) {",
     "    const oEl = $('[data-v-opciones]', vista);\n"
     "    if (p.agotado) { oEl.innerHTML = `<p class=\"selector__ayuda\">Se terminó. <a class=\"enlace\" href=\"https://wa.me/${T.whatsapp}?text=${encodeURIComponent(`Hola! ¿Cuándo vuelve a entrar ${p.nombre}?`)}\" target=\"_blank\" rel=\"noopener\">Preguntar cuándo entra</a></p>`; return; }\n"
     "    if (p.opciones) {"),
    ("<span class=\"opcion-cant__nombre\">${esc(v)}</span>${stepper(v, cant[v] || 0)}</div>", "<span class=\"opcion-cant__nombre\">${esc(v)}</span>${tope(p, v) ? stepper(v, cant[v] || 0) : '<span class=\"sin-stock\">No hay</span>'}</div>"),
    ("$('[data-v-agregar]', vista).disabled = u === 0 && !vActual.editando;", "$('[data-v-agregar]', vista).disabled = p.agotado || (u === 0 && !vActual.editando);"),
    ("      const menos = inp.previousElementSibling; if (menos) menos.disabled = n === 0;", "      const menos = inp.previousElementSibling; if (menos) menos.disabled = n === 0;\n      const mas = inp.nextElementSibling; if (mas) mas.disabled = n >= tope(p, k);"),
    ("      vActual.cant[k] = Math.max(0, (vActual.cant[k] || 0) + (mas ? 1 : -1));", "      vActual.cant[k] = Math.min(tope(vActual.p, k), Math.max(0, (vActual.cant[k] || 0) + (mas ? 1 : -1)));"),
    ("    const n = Math.max(0, Math.floor(+inp.value || 0));", "    const n = Math.min(tope(vActual.p, inp.dataset.vCant), Math.max(0, Math.floor(+inp.value || 0)));"),
    ("    arrancar();\n  }\n",
     "    arrancar();\n"
     "    alActualizar.push(() => {\n"
     "      const antes = selP.value, sirven = [...PROD.values()].filter((p) => costoDe(p) && !p.agotado);\n"
     "      calcu.closest('section').style.display = sirven.length ? '' : 'none';\n"
     "      if (!sirven.length) return;\n"
     "      selP.innerHTML = sirven.map((p) => `<option value=\"${esc(p.id)}\">${esc(p.nombre)}</option>`).join('');\n"
     "      if (sirven.some((p) => p.id === antes)) selP.value = antes;\n"
     "      arrancar();\n"
     "    });\n"
     "  }\n"),
]
ADONAI = [
    ("    if (V.promos) return `<p class=\"precios\"><span class=\"precios__principal\">${plata(p.precio)}</span></p>", "    if (V.promos) return `<p class=\"precios\"><span class=\"precios__principal\">${plata(p.precio)}</span>${antesDe(p)}</p>"),
    ('<em>2 por $35.000</em> · 3 por $50.000</p>', '<em data-promos="corta">2 por $35.000 · 3 por $50.000</em></p>'),
    ('<p class="bajada">$20.000 cada uno, 2 por $35.000 o 3 por $50.000. Elegí', '<p class="bajada"><span data-promos="frase">$20.000 cada uno, 2 por $35.000 o 3 por $50.000</span>. Elegí'),
    ('Todos son de 50 ml: $20.000 cada uno, 2 por $35.000 o 3 por $50.000. Combiná', 'Todos son de 50 ml: <span data-promos="sigue">$20.000 cada uno, 2 por $35.000 o 3 por $50.000</span>. Combiná'),
    ('<h3 class="beneficio__titulo">2 por $35.000 · 3 por $50.000</h3>', '<h3 class="beneficio__titulo" data-promos="corta">2 por $35.000 · 3 por $50.000</h3>'),
    ('<p>Cada extracto sale $20.000. Llevando 2 pagás $35.000 y llevando 3, $50.000. Podés', '<p><span data-promos="faq">Cada extracto sale $20.000. Llevando 2 pagás $35.000 y llevando 3, $50.000.</span> Podés'),
    ('<p class="pie__min">2 por $35.000 · 3 por $50.000</p>', '<p class="pie__min" data-promos="corta">2 por $35.000 · 3 por $50.000</p>'),
]


def cambiar(s, a, b, slug):
    if b is None or b in s:
        return s
    assert s.count(a) == 1, f'{slug}: {s.count(a)} veces: {a[:80]}'
    return s.replace(a, b)


def main():
    salida = []
    for slug, lugar in NEGOCIOS.items():
        f = WEB / slug / 'index.html'
        h = f.read_text(encoding='utf-8')
        datos = json.loads(re.search(r'id="datos-tienda">(.*?)</script>', h, re.S).group(1))
        for a, b in CAMBIOS + (ADONAI if slug == 'adonai-parfum' else []):
            h = cambiar(h, a, b, slug)
        h = re.sub(r'  // >>> planilla\n.*?  // <<< planilla\n', '', h, flags=re.S)
        fin = '  // ---------------- arranque ----------------\n  pintarTodo();\n  aplicarFiltros();\n'
        assert h.count(fin) == 1, slug
        h = h.replace(fin, fin + '\n' + CODIGO)
        if '/* planilla del negocio */' not in h:
            i = h.index('</style>')
            h = h[:i].rstrip() + CSS + h[i:]
        pie = 'te confirmamos el valor final al tomar el pedido.</p>'
        if 'href="/gestion"' not in h:
            assert h.count(pie) == 1, slug
            h = h.replace(pie, pie + '\n    <p><a href="/gestion" rel="nofollow">Acceso del local</a></p>')
        h = h.replace('Disponible hasta el 16 de diciembre', 'Disponible hasta el 15 de enero')
        h = h.replace('erfumería por menor y por mayor por mayor y menor', 'erfumería por menor y por mayor')
        f.write_text(h, encoding='utf-8')

        v = WEB / slug / 'vercel.json'
        c = json.loads(v.read_text(encoding='utf-8'))
        c['rewrites'] = json.loads(generar.vercel_json(slug))['rewrites'] if isinstance(generar.vercel_json(slug), str) else generar.vercel_json(slug)['rewrites']
        v.write_text(json.dumps(c, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

        venta = datos['venta']
        minimo = (venta.get('minimo') or {}).get('valor')
        negocio = {'nombre': datos['marca'], 'wa': datos['whatsapp'], 'consulta': 'precio y stock', 'url': f'https://{slug}.vercel.app/',
                   'acc': re.search(r'--marca:\s*(#[0-9a-fA-F]{6})', h).group(1), 'surtido': 1}
        ajustes = {'mayorDesde': minimo, 'mayorComo': 'surtido', 'aviso': ''}
        if venta.get('promos'):
            negocio['promos'] = 1
            ajustes['promos'] = sorted(venta['promos'])
        salida.append({
            'slug': slug, 'negocio': negocio, 'lugar': lugar, 'rubro': 'Perfumería', 'aviso': AVISOS.get(slug, ''), 'ajustes': ajustes,
            'productos': [{'id': p['id'], 'nombre': p['nombre'], 'detalle': p['subtitulo'], 'descripcion': p['descripcion'], 'categoria': p['categoria'],
                           'precio': p['precio'] or None, 'precioMayor': p['mayor'] or None, 'talles': [], 'stock': None, 'colores': [],
                           'fotos': [{'src': i['m'], 'w': i['w'], 'h': i['h']} for i in p['img']]} for p in datos['productos']]})
        print(f'{slug}: {len(datos["productos"])} productos, {len(h) // 1024} KB')
    (AQUI / 'paginas-a-mano.json').write_text(json.dumps(salida, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
