/* ════════════════════════════════════════════════════════════════════
   Más: productos y precios, clientes, números, configuración, equipo,
   copias de seguridad, instalar y ayuda.
   ════════════════════════════════════════════════════════════════════ */
PANT.mas = () => {
  const items = [
    ['productos', 'Productos y precios', 'etiqueta', 'precios', 'Precios, precios por cantidad, aumentos y Excel'],
    ['clientes', 'Clientes', 'personas', null, 'Teléfonos y cuentas corrientes'],
    ['numeros', 'Números', 'grafico', 'numeros', 'Cuánto se vendió, lo más vendido y la ganancia'],
    ['cierres', 'Cierres de caja', 'caja', 'esperado', 'Todos los cierres con sus diferencias'],
    ['equipo', 'Equipo', 'equipo', 'equipo', 'Quién usa la caja y qué puede hacer cada uno'],
    ['config', 'Configuración', 'engranaje', 'config', 'Datos del negocio, logo, medios de pago y reglas'],
    ['copias', 'Copias y conexión', 'nube', 'copias', 'Link del negocio, Excel y copia de seguridad'],
    ['ayuda', 'Ayuda', 'ayuda', null, 'Cómo se usa cada cosa'],
  ];
  return `<div class="pagina"><h1>Más</h1>
    <div class="menu-mas">${items.filter(([, , , p]) => !p || puede(p)).map(([id, n, ic, , d]) => `<button type="button" class="menu-item" data-a="ir" data-x="${id}">${ICON[ic]}<span><strong>${n}</strong><small>${d}</small></span></button>`).join('')}
      <button type="button" class="menu-item" data-a="instalarApp">${ICON.instalar}<span><strong>Instalar en este aparato</strong><small>Para abrirla como una aplicación, también sin internet</small></span></button>
      <button type="button" class="menu-item" data-a="bloquear">${ICON.candado}<span><strong>Cambiar de usuario</strong><small>${esc(S.usuario.nombre)} · ${ROLES[S.usuario.rol]}</small></span></button>
    </div>
    <p class="sub centro mt">${esc(CFG().negocio.nombre)} · Caja y stock · versión ${VERSION}</p>
  </div>`;
};

/* ── Productos y precios ── */
const CLASES = { servicio: 'Servicio (no lleva stock)', producto: 'Producto con stock', insumo: 'Insumo (no se vende, se controla)' };
const CLASES_CORTO = { servicio: 'Servicio', producto: 'Con stock', insumo: 'Insumo' };
const hayPrecio = (x) => x !== null && x !== undefined;
const tienePrecio = (p) => hayPrecio(p.precio) || (p.escalas || []).some((e) => hayPrecio(e.precio));
const textoEscalas = (p) => (p.escalas || []).map((e) => `desde ${fmtCant(e.desde)}: ${fmt$(e.precio)}`).join(' · ');
function listaProductosAdmin() {
  const q = sinTildes(S.busquedaProductos.trim());
  const c = S.categoriaProductos;
  const todos = DB.todos('producto').slice().sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || a.nombre.localeCompare(b.nombre));
  return todos.filter((p) => {
    const oculto = p.activo === false;
    if (q) return !oculto && sinTildes(`${p.nombre} ${p.categoria || ''} ${p.codigo || ''}`).includes(q);
    if (c === '__ocultos') return oculto;
    if (oculto) return false;
    if (c === '__falta') return p.clase !== 'insumo' && !tienePrecio(p);
    return !c || (p.categoria || 'Otros') === c;
  });
}
PANT.productos = () => {
  const faltan = productosActivos().filter((p) => p.clase !== 'insumo' && !tienePrecio(p)).length;
  const ultimo = DB.todos('aumento').filter((a) => !a.deshecho).sort((a, b) => b.fecha - a.fecha)[0];
  const hayOcultos = DB.todos('producto').some((p) => p.activo === false);
  const chips = [['', 'Todos'], ...categoriasProductos().map((c) => [c, c]), ['__falta', 'Sin precio'], ...(hayOcultos ? [['__ocultos', 'Ocultos']] : [])];
  return `<div class="pagina">
    <div class="pagina-cab"><h1>Productos y precios</h1><button type="button" class="btn btn-pri" data-a="nuevoProducto">+ Nuevo</button></div>
    ${faltan && !S.modoPrecios ? `<div class="banda banda-aviso"><span>Faltan precios en ${faltan} ${faltan === 1 ? 'producto' : 'productos'}. Igual se pueden vender: la caja pregunta el precio la primera vez.</span><button type="button" class="btn" data-a="cargarFaltantes">Cargarlos ahora</button></div>` : ''}
    <div class="botones-fila">
      <button type="button" class="btn ${S.modoPrecios ? 'btn-pri' : ''}" data-a="modoPrecios">${S.modoPrecios ? 'Listo, terminé' : 'Cargar precios rápido'}</button>
      <button type="button" class="btn" data-a="aumentarPrecios">Aumentar precios</button>
      <button type="button" class="btn" data-a="exportarProductos">${ICON.bajar} Bajar en Excel</button>
      <button type="button" class="btn" data-a="importarProductos">Subir un Excel</button>
    </div>
    ${ultimo ? `<p class="sub">Último aumento: ${ultimo.porcentaje > 0 ? '+' : ''}${esc(fmtCant(ultimo.porcentaje))} % el ${fechaCorta(ultimo.fecha)}, a ${ultimo.cambios.length} ${ultimo.cambios.length === 1 ? 'producto' : 'productos'}. <button type="button" class="link" data-a="deshacerAumento" data-x="${ultimo.id}">Deshacerlo</button></p>` : ''}
    <div class="buscador"><input id="buscar-producto" type="search" placeholder="Buscar producto" value="${esc(S.busquedaProductos)}" data-in="buscarProducto" autocomplete="off"></div>
    <div class="chips">${chips.map(([id, n]) => `<button type="button" class="chip ${S.categoriaProductos === id && !S.busquedaProductos.trim() ? 'activo' : ''}" data-a="categoriaProductos" data-x="${esc(id)}">${esc(n)}</button>`).join('')}</div>
    <div class="lista" id="lista-productos">${vistaListaProductos(listaProductosAdmin())}</div>
  </div>`;
};
function vistaListaProductos(lista) {
  if (!lista.length) return vacio('No hay productos acá.');
  if (S.modoPrecios) {
    return `<p class="sub">Escribí el precio y pasá al siguiente con Enter. Se guarda solo. Si lo dejás vacío, la caja lo pregunta al vender.</p>
      ${lista.filter((p) => p.clase !== 'insumo').map((p) => `<label class="fila-precio"><span><strong>${esc(p.nombre)}</strong><small>${esc(p.categoria || '')}${(p.escalas || []).length ? ' · ' + esc(textoEscalas(p)) : ''}</small></span>
        <input type="text" inputmode="decimal" class="precio-rapido" data-ch="precioRapido" data-x="${p.id}" value="${hayPrecio(p.precio) ? esc(fmt$(p.precio)) : ''}" placeholder="$" autocomplete="off" aria-label="Precio de ${esc(p.nombre)}"></label>`).join('')}`;
  }
  return lista.map((p) => `<button type="button" class="fila-boton" data-a="editarProducto" data-x="${p.id}">
    <span><strong>${p.favorito ? '<span class="estrella" aria-label="En más vendidos">★</span> ' : ''}${esc(p.nombre)}</strong><small>${esc(p.categoria || 'Sin categoría')} · ${CLASES_CORTO[p.clase] || 'Servicio'}${p.codigo ? ' · cód. ' + esc(p.codigo) : ''}</small></span>
    <span class="derecha">${p.clase === 'insumo' ? `<small>${esc(fmtCant(stockDe(p.id)))} ${esc(unidadDe(p))}</small>` : hayPrecio(p.precio) ? fmt$(p.precio) : tienePrecio(p) ? '' : '<span class="falta">Falta precio</span>'}${(p.escalas || []).length ? `<small>${esc(textoEscalas(p))}</small>` : ''}</span>
  </button>`).join('');
}
INP.buscarProducto = (v) => {
  S.busquedaProductos = v;
  const el = $('#lista-productos');
  if (el) el.innerHTML = vistaListaProductos(listaProductosAdmin());
  document.querySelectorAll('.chips .chip').forEach((ch) => ch.classList.toggle('activo', !v.trim() && ch.dataset.x === S.categoriaProductos));
};
ACC.categoriaProductos = (x) => { S.categoriaProductos = x; S.busquedaProductos = ''; render(); };
function enfocarPrimerPrecio() {
  setTimeout(() => {
    const ins = [...document.querySelectorAll('.precio-rapido')];
    const i = ins.find((x) => !x.value) || ins[0];
    if (i) { i.focus(); i.scrollIntoView({ block: 'center' }); }
  }, 60);
}
ACC.modoPrecios = () => {
  S.modoPrecios = !S.modoPrecios;
  if (S.categoriaProductos === '__ocultos') S.categoriaProductos = '';
  render();
  if (S.modoPrecios) enfocarPrimerPrecio();
};
ACC.cargarFaltantes = () => { S.modoPrecios = true; S.categoriaProductos = '__falta'; S.busquedaProductos = ''; render(); enfocarPrimerPrecio(); };
CHG.precioRapido = (el) => {
  const p = DB.get(el.dataset.x);
  if (!p) return;
  const t = el.value.trim();
  if (!t) {
    if (hayPrecio(p.precio)) { cambiarPrecio(p.id, null); aviso(`${p.nombre}: sin precio`); }
    return;
  }
  const pr = L.parsePesos(t);
  if (pr === null || pr < 0) { aviso(`El precio de ${p.nombre} no se entiende`, 'mal'); return; }
  cambiarPrecio(p.id, pr);
  el.value = fmt$(pr);
  aviso(`${p.nombre}: ${fmt$(pr)}`);
};

ACC.nuevoProducto = () => abrir('producto', { id: null });
ACC.editarProducto = (id) => abrir('producto', { id });
function filasEscalas(m, p) {
  const b = m.borrador;
  if (b) {
    const out = [];
    for (let i = 0; i < 8; i++) if (b['desde' + i] !== undefined) out[i] = { d: b['desde' + i], p: b['precioEsc' + i] };
    return out;
  }
  return (p ? p.escalas || [] : []).map((e) => ({ d: fmtCant(e.desde), p: fmt$(e.precio) }));
}
MOD.producto = (m) => {
  const p = m.id ? DB.get(m.id) : null;
  const b = m.borrador || {};
  const val = (k, def) => (b[k] !== undefined ? b[k] : def);
  const clase = val('clase', p ? p.clase || 'servicio' : m.claseInicial || 'servicio');
  const filas = filasEscalas(m, p);
  let ultima = -1;
  filas.forEach((f, i) => { if (f && (String(f.d || '').trim() || String(f.p || '').trim())) ultima = i; });
  const nFilas = Math.min(8, Math.max(m.nFilas || 2, ultima + 2));
  const cats = [...new Set([...(CFG().categorias || []), ...DB.todos('producto').map((x) => x.categoria).filter(Boolean)])];
  const ver = (k, x) => (hayPrecio(x) ? fmt$(x) : '');
  return `${cab(p ? 'Editar producto' : 'Producto nuevo')}
  <form data-f="producto" id="form-producto">
    <label class="campo"><span>Nombre</span><input type="text" name="nombre" required maxlength="80" value="${esc(val('nombre', p ? p.nombre : m.nombreInicial || ''))}" autocomplete="off" ${p ? '' : 'autofocus'}></label>
    <div class="botones-2">
      <label class="campo"><span>Categoría</span><input type="text" name="categoria" list="lista-categorias" value="${esc(val('categoria', p ? p.categoria || '' : m.categoriaInicial || ''))}" autocomplete="off"></label>
      <label class="campo"><span>Clase</span><select name="clase" data-ch="claseProducto">${Object.entries(CLASES).map(([k, n]) => `<option value="${k}" ${clase === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    </div>
    <datalist id="lista-categorias">${cats.map((c) => `<option value="${esc(c)}"></option>`).join('')}</datalist>
    ${clase !== 'insumo' ? `<label class="campo"><span>Precio por unidad</span><input type="text" name="precio" inputmode="decimal" value="${esc(val('precio', ver('precio', p && p.precio)))}" placeholder="$ (si lo dejás vacío, se pregunta al vender)" autocomplete="off"></label>
    <fieldset class="escalas"><legend>Precio por cantidad (opcional)</legend>
      <p class="sub">Por ejemplo: desde 50 copias, $900 cada una. La caja lo aplica sola.</p>
      ${Array.from({ length: nFilas }, (_, i) => {
        const f = filas[i] || {};
        return `<div class="escala-fila"><span>Desde</span><input type="text" name="desde${i}" inputmode="decimal" value="${esc(f.d || '')}" placeholder="cant." autocomplete="off" aria-label="Desde qué cantidad (fila ${i + 1})"><span>a</span><input type="text" name="precioEsc${i}" inputmode="decimal" value="${esc(f.p || '')}" placeholder="$ c/u" autocomplete="off" aria-label="Precio por unidad (fila ${i + 1})"></div>`;
      }).join('')}
      ${nFilas < 8 ? '<button type="button" class="link" data-a="masEscalas">+ Agregar otra cantidad</button>' : ''}
    </fieldset>` : ''}
    <div class="botones-2">
      <label class="campo"><span>Costo por unidad (opcional)</span><input type="text" name="costo" inputmode="decimal" value="${esc(val('costo', ver('costo', p && p.costo)))}" placeholder="$" autocomplete="off"></label>
      <label class="campo"><span>Unidad</span><input type="text" name="unidad" list="lista-unidades" value="${esc(val('unidad', p && p.unidad && p.unidad !== 'u' ? p.unidad : ''))}" placeholder="unidades" autocomplete="off"></label>
    </div>
    <datalist id="lista-unidades"><option value="hojas"></option><option value="metros"></option><option value="rollos"></option><option value="litros"></option><option value="cajas"></option><option value="cartuchos"></option></datalist>
    ${clase !== 'servicio' ? `<label class="campo"><span>Avisar cuando queden (stock mínimo)</span><input type="text" name="stockMin" inputmode="decimal" value="${esc(val('stockMin', p && p.stockMin ? fmtCant(p.stockMin) : ''))}" placeholder="Ej.: 2" autocomplete="off"></label>` : ''}
    <label class="campo"><span>Código de barras (opcional)</span><input type="text" name="codigo" value="${esc(val('codigo', p ? p.codigo || '' : ''))}" autocomplete="off" inputmode="numeric"></label>
    ${clase !== 'insumo' ? `<label class="check"><input type="checkbox" name="favorito" ${val('favorito', p && p.favorito ? 'on' : '') ? 'checked' : ''}> Mostrarlo siempre en "Más vendidos"</label>` : ''}
    <button class="btn btn-pri btn-xl mt">Guardar</button>
  </form>
  ${p ? (p.activo === false ? `<button type="button" class="btn btn-xl mt" data-a="mostrarProducto" data-x="${p.id}">Volver a mostrarlo</button>`
    : `<button type="button" class="btn btn-peligro btn-xl mt" data-a="ocultarProducto" data-x="${p.id}">Ocultar este producto</button><p class="sub">Ocultarlo no borra las ventas viejas: deja de aparecer para vender.</p>`) : ''}
  ${p && (p.historial || []).length ? `<details class="mt"><summary>Cambios de precio</summary><div class="resumen-items">${p.historial.slice().reverse().map((h) => `<div class="fila"><span>${fechaHora(h.f)} · ${esc(nombreEmp(h.por))}</span><span>${hayPrecio(h.antes) ? fmt$(h.antes) : '—'} → ${hayPrecio(h.despues) ? fmt$(h.despues) : '—'}</span></div>`).join('')}</div></details>` : ''}`;
};
CHG.claseProducto = () => { const m = modal(); m.borrador = leerBorrador('form-producto'); m.borrador.favorito = m.borrador.favorito || ''; renderModal(true); };
ACC.masEscalas = () => { const m = modal(); m.borrador = leerBorrador('form-producto'); m.borrador.favorito = m.borrador.favorito || ''; m.nFilas = Math.min(8, (m.nFilas || 2) + 1); renderModal(true); };
FRM.producto = (fd) => {
  const m = modal();
  const nombre = String(fd.get('nombre') || '').trim();
  if (!nombre) return aviso('Escribí el nombre', 'mal');
  const clase = fd.get('clase') || 'servicio';
  let precio = null;
  if (clase !== 'insumo' && String(fd.get('precio') || '').trim()) {
    precio = L.parsePesos(fd.get('precio'));
    if (precio === null || precio < 0) return aviso('El precio no se entiende', 'mal');
  }
  const escalas = [];
  if (clase !== 'insumo') {
    for (let i = 0; i < 8; i++) {
      const d = String(fd.get('desde' + i) || '').trim();
      const pr = String(fd.get('precioEsc' + i) || '').trim();
      if (!d && !pr) continue;
      const desde = L.parseCant(d);
      const pe = L.parsePesos(pr);
      if (!desde || desde < 2 || pe === null || pe < 0) return aviso(`Revisá el precio por cantidad de la fila ${i + 1}: la cantidad tiene que ser 2 o más`, 'mal');
      escalas.push({ desde, precio: pe });
    }
  }
  escalas.sort((a, b) => a.desde - b.desde);
  if (new Set(escalas.map((e) => e.desde)).size !== escalas.length) return aviso('Hay dos precios para la misma cantidad', 'mal');
  let costo = null;
  if (String(fd.get('costo') || '').trim()) {
    costo = L.parsePesos(fd.get('costo'));
    if (costo === null || costo < 0) return aviso('El costo no se entiende', 'mal');
  }
  const codigo = String(fd.get('codigo') || '').trim();
  if (codigo) {
    const otro = DB.todos('producto').find((x) => x.codigo === codigo && x.id !== m.id);
    if (otro) return aviso(`Ese código ya lo tiene "${otro.nombre}"`, 'mal');
  }
  const datos = {
    nombre,
    categoria: String(fd.get('categoria') || '').trim() || 'Otros',
    clase,
    escalas,
    costo,
    unidad: String(fd.get('unidad') || '').trim() || 'u',
    codigo,
    stockMin: clase !== 'servicio' ? L.parseCant(fd.get('stockMin')) || 0 : 0,
    favorito: clase !== 'insumo' && !!fd.get('favorito'),
  };
  let p;
  if (m.id) {
    p = DB.editar(m.id, (x) => {
      Object.assign(x, datos);
      if (x.precio !== precio) {
        x.historial = [...(x.historial || []), { f: Date.now(), antes: x.precio, despues: precio, por: S.usuario.id }].slice(-30);
        x.precio = precio;
      }
    });
  } else {
    const orden = Math.max(0, ...DB.todos('producto').map((x) => x.orden || 0)) + 1;
    p = DB.guardar({ id: uid(), tipo: 'producto', ...datos, precio, activo: true, orden, historial: [] });
  }
  cerrarModal();
  if (!m.id && m.nombreInicial !== undefined && S.pantalla === 'vender' && clase !== 'insumo') {
    S.busqueda = '';
    render();
    ACC.agregar(p.id);
    return;
  }
  render();
  aviso('Guardado');
};
ACC.ocultarProducto = (id) => confirmar('¿Ocultar este producto?', () => { DB.editar(id, (p) => { p.activo = false; }); S.modales = []; render(); aviso('Producto oculto'); }, { boton: 'Ocultar', detalle: 'Lo podés volver a mostrar desde Productos → Ocultos.' });
ACC.mostrarProducto = (id) => { DB.editar(id, (p) => { p.activo = true; }); S.modales = []; render(); aviso('Se muestra de nuevo'); };

// ── Aumento de precios ──
ACC.aumentarPrecios = () => abrir('aumento', { ancha: true });
function leerAumento() {
  const f = $('#form-aumento');
  if (!f) return null;
  const fd = new FormData(f);
  const t = String(fd.get('pct') || '').trim().replace(',', '.').replace('%', '');
  const pct = Number(t);
  if (!t || !Number.isFinite(pct) || pct === 0 || pct <= -90 || pct > 500) return null;
  const paso = Number(fd.get('paso')) || 0;
  const cat = fd.get('cat') || '';
  const cambios = L.calcularAumento(productosActivos().filter((p) => p.clase !== 'insumo'), pct, paso, cat ? (p) => (p.categoria || 'Otros') === cat : null)
    .filter((c) => c.antes.precio !== c.despues.precio || JSON.stringify(c.antes.escalas) !== JSON.stringify(c.despues.escalas));
  return { pct, paso, cat, cambios };
}
function vistaAumento() {
  const a = leerAumento();
  if (!a) return '<p class="sub">Escribí el porcentaje para ver cómo quedan los precios.</p>';
  if (!a.cambios.length) return '<p class="sub">No hay productos con precio para cambiar.</p>';
  return `<p><strong>${a.cambios.length} ${a.cambios.length === 1 ? 'producto cambia' : 'productos cambian'}</strong>. Algunos ejemplos:</p>
    <div class="resumen-items">${a.cambios.slice(0, 12).map((c) => `<div class="fila"><span>${esc(c.nombre)}</span><span>${hayPrecio(c.antes.precio) ? fmt$(c.antes.precio) : '—'} → <strong>${hayPrecio(c.despues.precio) ? fmt$(c.despues.precio) : '—'}</strong></span></div>`).join('')}</div>`;
}
MOD.aumento = () => `${cab('Aumentar precios', 'Sube todos los precios juntos (también los precios por cantidad)')}
  <form data-f="aumento" id="form-aumento">
    <div class="botones-3">
      <label class="campo"><span>Porcentaje</span><input type="text" name="pct" inputmode="decimal" placeholder="Ej.: 10" autofocus autocomplete="off" data-in="vistaAumento"></label>
      <label class="campo"><span>Redondear a</span><select name="paso" data-ch="vistaAumento"><option value="0">Sin redondear</option><option value="1000">$10</option><option value="5000">$50</option><option value="10000" selected>$100</option><option value="50000">$500</option><option value="100000">$1.000</option></select></label>
      <label class="campo"><span>¿A cuáles?</span><select name="cat" data-ch="vistaAumento"><option value="">Todos</option>${categoriasProductos().filter((c) => c !== 'Insumos').map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
    </div>
    <p class="sub">Para bajar precios, poné el porcentaje con un menos adelante (ej.: -5). Siempre se redondea para arriba.</p>
    <div id="vista-aumento">${vistaAumento()}</div>
    <button class="btn btn-pri btn-xl mt">Aplicar el aumento</button>
  </form>`;
INP.vistaAumento = () => { const el = $('#vista-aumento'); if (el) el.innerHTML = vistaAumento(); };
CHG.vistaAumento = INP.vistaAumento;
FRM.aumento = () => {
  const a = leerAumento();
  if (!a) return aviso('Escribí un porcentaje (por ejemplo 10)', 'mal');
  if (!a.cambios.length) return aviso('No hay precios para cambiar', 'mal');
  DB.guardar({ id: uid(), tipo: 'aumento', fecha: Date.now(), por: S.usuario.id, porcentaje: a.pct, paso: a.paso, categoria: a.cat, cambios: a.cambios, deshecho: false });
  for (const c of a.cambios) {
    DB.editar(c.pid, (p) => {
      p.historial = [...(p.historial || []), { f: Date.now(), antes: p.precio, despues: c.despues.precio, por: S.usuario.id }].slice(-30);
      p.precio = c.despues.precio;
      p.escalas = c.despues.escalas;
    });
  }
  S.modales = [];
  render();
  aviso(`Listo: ${a.cambios.length} precios actualizados`);
};
ACC.deshacerAumento = (id) => {
  const a = DB.get(id);
  confirmar(`¿Volver los precios a como estaban antes del aumento del ${fechaCorta(a.fecha)}?`, () => {
    let n = 0;
    let saltados = 0;
    for (const c of a.cambios) {
      const p = DB.get(c.pid);
      if (!p) continue;
      if (p.precio !== c.despues.precio || JSON.stringify(p.escalas || []) !== JSON.stringify(c.despues.escalas)) { saltados++; continue; }
      DB.editar(c.pid, (x) => {
        x.historial = [...(x.historial || []), { f: Date.now(), antes: x.precio, despues: c.antes.precio, por: S.usuario.id }].slice(-30);
        x.precio = c.antes.precio;
        x.escalas = c.antes.escalas;
      });
      n++;
    }
    DB.editar(id, (x) => { x.deshecho = true; });
    render();
    aviso(`Se volvieron ${n} precios${saltados ? ` (${saltados} no, porque se cambiaron después)` : ''}`);
  }, { boton: 'Sí, deshacer' });
};

// ── Excel de productos ──
const pesosX = (c) => (hayPrecio(c) ? c / 100 : '');
const fechaX = (ms) => new Date(ms).toLocaleDateString('es-AR');
function hojaProductos() {
  return {
    nombre: 'Productos',
    filas: [['Nombre', 'Categoría', 'Clase', 'Precio', 'Precios por cantidad', 'Costo', 'Unidad', 'Código', 'Stock', 'Stock mínimo', 'Más vendidos', 'Se muestra', 'ID'],
      ...DB.todos('producto').slice().sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999)).map((p) => [p.nombre, p.categoria || '', CLASES_CORTO[p.clase] || 'Servicio', pesosX(p.precio), (p.escalas || []).map((e) => `${fmtCant(e.desde)}: ${fmt$(e.precio)}`).join('; '), pesosX(p.costo), p.unidad && p.unidad !== 'u' ? p.unidad : '', p.codigo || '', p.clase === 'servicio' ? '' : stockDe(p.id), p.stockMin || '', p.favorito ? 'Sí' : '', p.activo === false ? 'No' : 'Sí', p.id])],
  };
}
ACC.exportarProductos = () => descargar(Excel.crear([hojaProductos()]), nombreArchivo('productos', 'xlsx'));
ACC.importarProductos = () => abrir('importar', { ancha: true });
MOD.importar = (m) => {
  if (!m.analisis) {
    return `${cab('Subir un Excel de productos')}
    <ol class="pasos"><li>Tocá <strong>Bajar en Excel</strong> para tener la lista de productos.</li><li>Cambiá los precios (o agregá productos al final) en Excel y guardalo.</li><li>Subilo acá: antes de cambiar nada te muestra qué va a hacer.</li></ol>
    <p class="sub">También sirve un Excel o CSV propio con columnas <strong>Nombre</strong> y <strong>Precio</strong> (y si querés Categoría, Código y Costo).</p>
    <label class="btn btn-pri btn-xl subir">Elegir el archivo<input type="file" accept=".xlsx,.csv,.txt" data-ch="archivoProductos" hidden></label>`;
  }
  const a = m.analisis;
  return `${cab('Revisá antes de aplicar', esc(m.archivo))}
  <div class="kpis"><div class="kpi"><span class="kpi-label">Cambian</span><strong class="kpi-valor">${a.cambios.length}</strong></div><div class="kpi"><span class="kpi-label">Nuevos</span><strong class="kpi-valor">${a.nuevos.length}</strong></div><div class="kpi"><span class="kpi-label">Sin cambios</span><strong class="kpi-valor">${a.iguales}</strong></div></div>
  ${a.errores.length ? `<div class="banda banda-mal"><span>${a.errores.length} ${a.errores.length === 1 ? 'fila no se entiende' : 'filas no se entienden'} y no se van a cargar: ${esc(a.errores.slice(0, 5).join(' · '))}${a.errores.length > 5 ? '…' : ''}</span></div>` : ''}
  ${a.cambios.length ? `<h3>Cambian</h3><div class="resumen-items">${a.cambios.slice(0, 40).map((c) => `<div class="fila"><span>${esc(c.p.nombre)}</span><span>${esc(c.resumen)}</span></div>`).join('')}${a.cambios.length > 40 ? `<div class="fila"><span>y ${a.cambios.length - 40} más</span><span></span></div>` : ''}</div>` : ''}
  ${a.nuevos.length ? `<h3>Productos nuevos</h3><div class="resumen-items">${a.nuevos.slice(0, 40).map((n) => `<div class="fila"><span>${esc(n.nombre)}</span><span>${hayPrecio(n.precio) ? fmt$(n.precio) : 'sin precio'}</span></div>`).join('')}</div>` : ''}
  <button type="button" class="btn btn-pri btn-xl mt" data-a="aplicarImportacion" ${a.cambios.length + a.nuevos.length ? '' : 'disabled'}>Aplicar</button>
  <button type="button" class="btn btn-xl mt" data-a="otraImportacion">Elegir otro archivo</button>`;
};
ACC.otraImportacion = () => { const m = modal(); m.analisis = null; renderModal(false); };
const normTit = (t) => sinTildes(t).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const ALIAS_COL = {
  id: ['id'],
  nombre: ['nombre', 'producto', 'descripcion', 'articulo', 'item', 'detalle', 'servicio'],
  precio: ['precio', 'precio unitario', 'precio venta', 'precio de venta', 'pvp', 'importe', 'valor', 'precio final'],
  categoria: ['categoria', 'rubro', 'grupo', 'seccion'],
  codigo: ['codigo', 'cod', 'codigo de barras', 'ean', 'sku'],
  costo: ['costo', 'costo unitario', 'precio de costo', 'precio compra'],
  escalas: ['precios por cantidad', 'escalas'],
};
function leerEscalasTexto(t) {
  const out = [];
  for (const parte of String(t || '').split(/[;\n]/)) {
    if (!parte.trim()) continue;
    const [a, b] = parte.split(':');
    const desde = L.parseCant(String(a || '').replace(/[^\d.,]/g, ''));
    const pr = L.parsePesos(b);
    if (!desde || desde < 2 || pr === null) return null;
    out.push({ desde, precio: pr });
  }
  return out.sort((x, y) => x.desde - y.desde);
}
function analizarImportacion(filas) {
  if (filas.length < 2) throw new Error('El archivo está vacío');
  const tit = filas[0].map((t) => normTit(t));
  const col = {};
  for (const [k, alias] of Object.entries(ALIAS_COL)) {
    const i = tit.findIndex((t) => alias.includes(t));
    if (i >= 0) col[k] = i;
  }
  if (col.nombre === undefined) throw new Error('Falta una columna que se llame "Nombre"');
  const productos = DB.todos('producto');
  const porId = new Map(productos.map((p) => [p.id, p]));
  const porNombre = new Map(productos.map((p) => [sinTildes(p.nombre).trim(), p]));
  const res = { cambios: [], nuevos: [], iguales: 0, errores: [] };
  const vistos = new Set();
  filas.slice(1).forEach((f, i) => {
    const celda = (k) => (col[k] === undefined ? '' : String(f[col[k]] === undefined ? '' : f[col[k]]).trim());
    const nombre = celda('nombre');
    if (!nombre && !celda('precio')) return;
    const fila = `fila ${i + 2}`;
    if (!nombre) return res.errores.push(`${fila}: sin nombre`);
    let precio;
    if (celda('precio')) {
      precio = L.parsePesos(celda('precio'));
      if (precio === null || precio < 0) return res.errores.push(`${fila}: precio "${celda('precio')}"`);
    }
    let costo;
    if (celda('costo')) {
      costo = L.parsePesos(celda('costo'));
      if (costo === null || costo < 0) return res.errores.push(`${fila}: costo "${celda('costo')}"`);
    }
    let escalas;
    if (col.escalas !== undefined) {
      escalas = leerEscalasTexto(celda('escalas'));
      if (escalas === null) return res.errores.push(`${fila}: precios por cantidad "${celda('escalas')}"`);
    }
    const codigo = celda('codigo');
    let p = (celda('id') && porId.get(celda('id'))) || (codigo && productos.find((x) => x.codigo === codigo)) || porNombre.get(sinTildes(nombre).trim());
    if (p && vistos.has(p.id)) return res.errores.push(`${fila}: "${nombre}" está repetido`);
    if (p) {
      vistos.add(p.id);
      const cambio = {};
      const partes = [];
      if (precio !== undefined && precio !== p.precio) { cambio.precio = precio; partes.push(`${hayPrecio(p.precio) ? fmt$(p.precio) : '—'} → ${fmt$(precio)}`); }
      if (nombre !== p.nombre) { cambio.nombre = nombre; partes.push('nombre'); }
      if (celda('categoria') && celda('categoria') !== p.categoria) { cambio.categoria = celda('categoria'); partes.push('categoría'); }
      if (codigo && codigo !== p.codigo) { cambio.codigo = codigo; partes.push('código'); }
      if (costo !== undefined && costo !== p.costo) { cambio.costo = costo; partes.push('costo'); }
      if (escalas !== undefined && JSON.stringify(escalas) !== JSON.stringify(p.escalas || [])) { cambio.escalas = escalas; partes.push('precios por cantidad'); }
      if (partes.length) res.cambios.push({ p, cambio, resumen: partes.join(' · ') });
      else res.iguales++;
    } else {
      res.nuevos.push({ nombre, precio: precio === undefined ? null : precio, categoria: celda('categoria') || 'Otros', codigo, costo: costo === undefined ? null : costo, escalas: escalas || [] });
    }
  });
  return res;
}
CHG.archivoProductos = async (el) => {
  const f = el.files && el.files[0];
  if (!f) return;
  const m = modal();
  try {
    const filas = await Excel.leerArchivo(f);
    m.analisis = analizarImportacion(filas);
    m.archivo = f.name;
    renderModal(false);
  } catch (e) {
    aviso(e.message || 'No se pudo leer el archivo', 'mal');
  }
};
ACC.aplicarImportacion = () => {
  const a = modal().analisis;
  for (const c of a.cambios) {
    DB.editar(c.p.id, (x) => {
      if (c.cambio.precio !== undefined) x.historial = [...(x.historial || []), { f: Date.now(), antes: x.precio, despues: c.cambio.precio, por: S.usuario.id }].slice(-30);
      Object.assign(x, c.cambio);
    });
  }
  let orden = Math.max(0, ...DB.todos('producto').map((x) => x.orden || 0));
  for (const n of a.nuevos) {
    DB.guardar({ id: uid(), tipo: 'producto', clase: 'servicio', unidad: 'u', stockMin: 0, favorito: false, activo: true, orden: ++orden, historial: [], ...n });
  }
  S.modales = [];
  render();
  aviso(`Listo: ${a.cambios.length} cambiados y ${a.nuevos.length} nuevos`);
};

/* ── Clientes y cuentas corrientes ── */
const saldosClientes = memo(() => {
  const m = new Map();
  for (const v of DB.todos('venta')) {
    if (!v.clienteId || !v.aCuenta || v.estado === 'anulada' || (v.trabajo && v.trabajo.estado === 'cancelado')) continue;
    m.set(v.clienteId, (m.get(v.clienteId) || 0) + v.total - pagadoDe(v));
  }
  for (const c of DB.todos('cobro')) if (c.concepto === 'cuenta' && c.clienteId) m.set(c.clienteId, (m.get(c.clienteId) || 0) - c.monto);
  return m;
});
const saldoCliente = (id) => saldosClientes().get(id) || 0;
function textoSaldo(c) {
  const s = saldoCliente(c.id);
  if (s > 0) return `<span class="mal-txt">Debe ${fmt$(s)}</span>`;
  if (s < 0) return `<span class="ok-txt">A favor ${fmt$(-s)}</span>`;
  return '';
}
function clientesFiltrados() {
  const q = sinTildes(S.busquedaClientes.trim());
  return DB.todos('cliente').filter((c) => c.activo !== false && (!q || sinTildes(`${c.nombre} ${c.tel || ''}`).includes(q)))
    .sort((a, b) => (saldoCliente(b.id) > 0) - (saldoCliente(a.id) > 0) || a.nombre.localeCompare(b.nombre));
}
PANT.clientes = () => {
  const deudores = DB.todos('cliente').filter((c) => saldoCliente(c.id) > 0);
  return `<div class="pagina">
    <div class="pagina-cab"><h1>Clientes</h1><button type="button" class="btn btn-pri" data-a="nuevoCliente">+ Nuevo</button></div>
    ${deudores.length ? `<p class="sub">Te deben en total <strong>${fmt$(suma(deudores, (c) => saldoCliente(c.id)))}</strong> (${deudores.length} ${deudores.length === 1 ? 'cliente' : 'clientes'} con cuenta corriente).</p>` : '<p class="sub">Los clientes se guardan solos cuando tomás un trabajo o cobrás a cuenta corriente.</p>'}
    <div class="buscador"><input id="buscar-clientes" type="search" placeholder="Buscar por nombre o teléfono" value="${esc(S.busquedaClientes)}" data-in="buscarClientes" autocomplete="off"></div>
    <div class="lista" id="lista-clientes">${vistaListaClientes()}</div>
  </div>`;
};
function vistaListaClientes() {
  const lista = clientesFiltrados().slice(0, 200);
  if (!lista.length) return vacio(S.busquedaClientes.trim() ? 'No hay clientes con esa búsqueda.' : 'Todavía no hay clientes.');
  return lista.map((c) => `<button type="button" class="fila-boton" data-a="verCliente" data-x="${c.id}"><span><strong>${esc(c.nombre)}</strong><small>${esc(c.tel || 'Sin teléfono')}</small></span><span>${textoSaldo(c)}</span></button>`).join('');
}
INP.buscarClientes = (v) => { S.busquedaClientes = v; const el = $('#lista-clientes'); if (el) el.innerHTML = vistaListaClientes(); };
ACC.nuevoCliente = () => abrir('cliente', { id: null });
ACC.verCliente = (id) => abrir('cliente', { id });
MOD.cliente = (m) => {
  const c = m.id ? DB.get(m.id) : null;
  const form = `<form data-f="cliente">
    <div class="botones-2">
      <label class="campo"><span>Nombre</span><input type="text" name="nombre" required value="${esc(c ? c.nombre : '')}" autocomplete="off" ${c ? '' : 'autofocus'}></label>
      <label class="campo"><span>Teléfono</span><input type="tel" name="tel" value="${esc(c ? c.tel || '' : '')}" autocomplete="off"></label>
    </div>
    <label class="campo"><span>Nota</span><input type="text" name="nota" value="${esc(c ? c.nota || '' : '')}" autocomplete="off" placeholder="Ej.: escuela, fotógrafo, pide factura"></label>
    <button class="btn ${c ? '' : 'btn-pri'} btn-xl">Guardar</button>
  </form>`;
  if (!c) return `${cab('Cliente nuevo')}${form}`;
  const s = saldoCliente(c.id);
  const ventas = DB.todos('venta').filter((v) => v.clienteId === c.id).sort((a, b) => b.fecha - a.fecha).slice(0, 30);
  const pagos = DB.todos('cobro').filter((x) => x.concepto === 'cuenta' && x.clienteId === c.id).sort((a, b) => b.fecha - a.fecha).slice(0, 30);
  return `${cab(esc(c.nombre), esc(c.tel || 'Sin teléfono'))}
  ${s ? `<div class="contaste"><span>${s > 0 ? 'Debe' : 'Tiene a favor'}</span><strong class="${s > 0 ? 'mal-txt' : 'ok-txt'}">${fmt$(Math.abs(s))}</strong></div>` : ''}
  <div class="botones-2">
    ${s > 0 ? `<button type="button" class="btn btn-pri btn-grande" data-a="pagoCuenta" data-x="${c.id}">Registrar un pago</button>` : ''}
    ${s > 0 && c.tel ? `<button type="button" class="btn btn-grande" data-a="mandarSaldo" data-x="${c.id}">${ICON.whatsapp} Mandar el saldo</button>` : ''}
    ${c.tel ? `<button type="button" class="btn btn-grande" data-a="escribirCliente" data-x="${c.id}">${ICON.whatsapp} Escribirle</button>` : ''}
  </div>
  <h3>Compras y trabajos</h3>
  <div class="lista">${ventas.map((v) => `<button type="button" class="fila-boton" data-a="verVenta" data-x="${v.id}"><span><strong>${v.trabajo ? 'Trabajo' : 'Venta'} ${esc(v.numero)}</strong><small>${fechaCorta(v.fecha)} · ${esc(descTrabajo(v))}${v.aCuenta ? ' · cuenta corriente' : ''}${v.estado === 'anulada' ? ' · ANULADA' : ''}</small></span><span>${fmt$(v.total)}</span></button>`).join('') || vacio('Todavía no compró nada.')}</div>
  ${pagos.length ? `<h3>Pagos de la cuenta</h3><div class="resumen-items">${pagos.map((x) => `<div class="fila"><span>${fechaCorta(x.fecha)} · ${esc(nombreMedio(x.medio))}</span><span>${fmt$(x.monto)}</span></div>`).join('')}</div>` : ''}
  <h3>Datos</h3>${form}
  ${s === 0 ? `<button type="button" class="btn btn-xl mt" data-a="ocultarCliente" data-x="${c.id}">Sacar de la lista</button>` : ''}`;
};
FRM.cliente = (fd) => {
  const m = modal();
  const nombre = String(fd.get('nombre') || '').trim();
  const tel = String(fd.get('tel') || '').trim();
  const nota = String(fd.get('nota') || '').trim();
  if (!nombre) return aviso('Escribí el nombre', 'mal');
  if (m.id) DB.editar(m.id, (c) => { c.nombre = nombre; c.tel = tel; c.nota = nota; });
  else DB.guardar({ id: uid(), tipo: 'cliente', nombre, tel, nota, activo: true });
  cerrarModal();
  render();
  aviso('Guardado');
};
ACC.ocultarCliente = (id) => { DB.editar(id, (c) => { c.activo = false; }); S.modales = []; render(); aviso('Listo'); };
ACC.escribirCliente = (id) => { const c = DB.get(id); abrirWhatsApp(c.tel, `¡Hola ${c.nombre.split(' ')[0]}! Te escribimos de ${CFG().negocio.nombre}.`); };
function textoSaldoCliente(c) {
  const n = CFG().negocio;
  const ventas = DB.todos('venta').filter((v) => v.clienteId === c.id && v.aCuenta && v.estado !== 'anulada' && saldoDe(v) > 0).sort((a, b) => a.fecha - b.fecha);
  const l = [`¡Hola ${c.nombre.split(' ')[0]}! Te escribimos de ${n.nombre}.`, `Te queda un saldo de ${fmt$(saldoCliente(c.id))} en tu cuenta.`];
  if (ventas.length) {
    l.push('Detalle:');
    for (const v of ventas.slice(-10)) l.push(`• ${fechaCorta(v.fecha)} · N° ${v.numero} · ${descTrabajo(v)}: ${fmt$(saldoDe(v))}`);
  }
  l.push('Podés pagarlo cuando pases por el local. ¡Gracias!');
  return l.join('\n');
}
ACC.mandarSaldo = (id) => { const c = DB.get(id); abrirWhatsApp(c.tel, textoSaldoCliente(c)); };
ACC.pagoCuenta = (id) => {
  if (!turnoAbierto()) return abrir('abrirCaja', { despues: 'volver' });
  abrir('pagoCuenta', { id });
};
MOD.pagoCuenta = (m) => {
  const c = DB.get(m.id);
  return `${cab('Pago de la cuenta', esc(c.nombre))}
  <form data-f="pagoCuenta">
    <label class="campo"><span>¿Cuánto paga?</span><input type="text" name="monto" inputmode="decimal" required autofocus autocomplete="off" value="${esc(fmt$(Math.max(0, saldoCliente(c.id))))}"></label>
    <p class="sub">Debe ${fmt$(saldoCliente(c.id))}. Puede pagar una parte.</p>
    <button class="btn btn-pri btn-xl">Seguir</button>
  </form>`;
};
FRM.pagoCuenta = (fd) => {
  const m = modal();
  const c = DB.get(m.id);
  const monto = L.parsePesos(fd.get('monto'));
  if (!monto || monto <= 0) return aviso('Escribí cuánto paga', 'mal');
  S.modales.pop();
  abrir('cobrar', { destino: 'cuenta', clienteId: c.id, total: monto, pagos: [], titulo: 'Pago de la cuenta', sub: c.nombre });
};

/* ── Números ── */
const PERIODOS = [['hoy', 'Hoy'], ['ayer', 'Ayer'], ['semana', 'Esta semana'], ['mes', 'Este mes'], ['mespasado', 'El mes pasado'], ['30dias', 'Últimos 30 días']];
const ANTES = { hoy: 'ayer a esta hora', ayer: 'anteayer', semana: 'la semana pasada', mes: 'el mes pasado', mespasado: 'el mes anterior', '30dias': 'los 30 días anteriores' };
function rangoNumeros() {
  const ahora = Date.now();
  const r = L.rangoPeriodo(S.periodo, ahora);
  if (S.periodo === 'hoy') r.anterior = { desde: r.anterior.desde, hasta: r.anterior.desde + (ahora - r.desde) };
  return r;
}
function numerosDe(desde, hasta) {
  const anuladas = ventasAnuladas();
  const ventas = DB.todos('venta').filter((v) => v.fecha >= desde && v.fecha < hasta && v.estado !== 'anulada' && !(v.trabajo && v.trabajo.estado === 'cancelado'));
  const cobros = DB.todos('cobro').filter((c) => c.fecha >= desde && c.fecha < hasta && !(c.ventaId && anuladas.has(c.ventaId)));
  const movs = DB.todos('movcaja').filter((m) => m.fecha >= desde && m.fecha < hasta);
  const vendido = suma(ventas, (v) => v.total);
  const gastos = suma(movs.filter((m) => m.tipoMov === 'gasto'), (m) => m.monto);
  let costo = 0;
  const sinCosto = new Map();
  for (const v of ventas) {
    for (const it of v.items) {
      if (hayPrecio(it.costo)) costo += Math.round(it.costo * it.cant);
      else sinCosto.set(it.nombre, (sinCosto.get(it.nombre) || 0) + 1);
    }
  }
  return { ventas, cobros, movs, vendido, cobrado: suma(cobros, (c) => c.monto), gastos, costo, sinCosto, ganancia: vendido - costo - gastos, n: ventas.length, ticket: ventas.length ? Math.round(vendido / ventas.length) : 0 };
}
// Comparación con el período anterior: flecha y palabras, no solo color.
function delta(valor, antes, fmtV, subeBien) {
  if (antes === null || antes === undefined || (!valor && !antes)) return '';
  const contra = ANTES[S.periodo];
  if (!antes) return `<span class="delta">${contra.charAt(0).toUpperCase() + contra.slice(1)}: ${fmtV(0)}</span>`;
  const pct = Math.round(((valor - antes) * 100) / Math.abs(antes));
  if (pct === 0) return `<span class="delta">Igual que ${contra}</span>`;
  const bien = (pct > 0) === subeBien;
  return `<span class="delta ${bien ? 'delta-bien' : 'delta-mal'}">${pct > 0 ? `▲ ${pct} % más` : `▼ ${-pct} % menos`} que ${contra}</span>`;
}
function kpi(label, valor, antes, fmtV, subeBien, extra) {
  return `<div class="kpi"><span class="kpi-label">${label}</span><strong class="kpi-valor">${fmtV(valor)}</strong>${delta(valor, antes, fmtV, subeBien)}${extra ? `<small>${extra}</small>` : ''}</div>`;
}
function barras(items, fmtV) {
  const lista = items.filter((i) => i.valor > 0);
  if (!lista.length) return vacio('Sin datos en este período.');
  const max = Math.max(...lista.map((i) => i.valor));
  const total = suma(lista, (i) => i.valor);
  return `<div class="barras">${lista.map((i) => `<div class="barra-fila" title="${esc(i.nombre)}: ${esc(fmtV(i.valor))} (${Math.round((i.valor * 100) / total)} % del total)">
    <span class="barra-nombre">${esc(i.nombre)}${i.extra ? `<small>${esc(i.extra)}</small>` : ''}</span>
    <span class="barra-pista" aria-hidden="true"><span class="barra-relleno" style="width:${((i.valor * 100) / max).toFixed(1)}%"></span></span>
    <span class="barra-valor">${esc(fmtV(i.valor))}</span>
  </div>`).join('')}</div>`;
}
const ordenar = (m) => [...m.entries()].map(([nombre, valor]) => ({ nombre, valor })).sort((a, b) => b.valor - a.valor);
PANT.numeros = () => {
  const r = rangoNumeros();
  const d = numerosDe(r.desde, r.hasta);
  const a = numerosDe(r.anterior.desde, r.anterior.hasta);
  const porMedio = new Map();
  for (const c of d.cobros) porMedio.set(nombreMedio(c.medio), (porMedio.get(nombreMedio(c.medio)) || 0) + c.monto);
  const porCat = new Map();
  const porProd = new Map();
  for (const v of d.ventas) {
    const k = v.subtotal ? v.total / v.subtotal : 1;
    for (const it of v.items) {
      const monto = Math.round(it.subtotal * k);
      const cat = it.categoria || (v.trabajo && !it.pid ? 'Trabajos a medida' : 'Otros');
      porCat.set(cat, (porCat.get(cat) || 0) + monto);
      const x = porProd.get(it.nombre) || { valor: 0, cant: 0 };
      x.valor += monto;
      x.cant = L.r3(x.cant + it.cant);
      porProd.set(it.nombre, x);
    }
  }
  const porPersona = new Map();
  for (const v of d.ventas) porPersona.set(nombreEmp(v.por), (porPersona.get(nombreEmp(v.por)) || 0) + v.total);
  const porGasto = new Map();
  for (const m of d.movs.filter((x) => x.tipoMov === 'gasto')) porGasto.set(m.categoria || 'Otros', (porGasto.get(m.categoria || 'Otros') || 0) + m.monto);
  const retiros = suma(d.movs.filter((m) => m.tipoMov === 'retiro'), (m) => m.monto);
  const top = [...porProd.entries()].map(([nombre, x]) => ({ nombre, valor: x.valor, extra: `${fmtCant(x.cant)} ${x.cant === 1 ? 'vendido' : 'vendidos'}` })).sort((x, y) => y.valor - x.valor).slice(0, 10);
  const trab = trabajos();
  const tomados = d.ventas.filter((v) => v.trabajo).length;
  const entregados = trab.filter((v) => (v.trabajo.historial || []).some((h) => h.estado === 'entregado' && h.en >= r.desde && h.en < r.hasta)).length;
  const pendientes = trab.filter(abierto);
  const deudaCuentas = suma(DB.todos('cliente').filter((c) => saldoCliente(c.id) > 0), (c) => saldoCliente(c.id));
  const sinCosto = [...d.sinCosto.keys()];
  return `<div class="pagina">
    <div class="pagina-cab"><h1>Números</h1><button type="button" class="btn" data-a="exportarPeriodo">${ICON.bajar} Bajar en Excel</button></div>
    <div class="chips">${PERIODOS.map(([id, n]) => `<button type="button" class="chip ${S.periodo === id ? 'activo' : ''}" data-a="periodo" data-x="${id}">${n}</button>`).join('')}</div>
    <div class="kpi-heroe"><span class="kpi-label">Vendido · ${esc(r.etiqueta.toLowerCase())}</span><strong class="heroe">${fmt$(d.vendido)}</strong>${delta(d.vendido, a.vendido, fmt$, true)}</div>
    <div class="kpis kpis-6">
      ${kpi('Cobrado', d.cobrado, a.cobrado, fmt$, true, 'Lo que entró, por todos los medios')}
      ${kpi('Ventas y trabajos', d.n, a.n, (x) => String(x), true)}
      ${kpi('Ticket promedio', d.ticket, a.ticket, fmt$, true)}
      ${kpi('Gastos', d.gastos, a.gastos, fmt$, false)}
      ${kpi('Ganancia aproximada', d.ganancia, a.ganancia, fmt$, true, 'Vendido, menos costos cargados y gastos')}
      ${kpi('Retiros', retiros, null, fmt$, true)}
    </div>
    ${sinCosto.length && d.vendido ? `<p class="sub">Para que la ganancia sea más exacta, cargá el costo de: ${esc(sinCosto.slice(0, 6).join(', '))}${sinCosto.length > 6 ? ` y ${sinCosto.length - 6} más` : ''} (en Productos).</p>` : ''}
    <div class="dos-columnas">
      <section class="tarjeta"><h2>Cobrado por medio de pago</h2>${barras(ordenar(porMedio), fmt$)}</section>
      <section class="tarjeta"><h2>Vendido por categoría</h2>${barras(ordenar(porCat), fmt$)}</section>
      <section class="tarjeta"><h2>Lo más vendido</h2>${barras(top, fmt$)}</section>
      ${porPersona.size > 1 ? `<section class="tarjeta"><h2>Por persona</h2>${barras(ordenar(porPersona), fmt$)}</section>` : ''}
      <section class="tarjeta"><h2>Gastos</h2>${barras(ordenar(porGasto), fmt$)}</section>
      <section class="tarjeta"><h2>Trabajos</h2>
        <div class="resumen-items">
          <div class="fila"><span>Tomados en el período</span><strong>${tomados}</strong></div>
          <div class="fila"><span>Entregados en el período</span><strong>${entregados}</strong></div>
          <div class="fila"><span>Pendientes ahora</span><strong>${pendientes.length}</strong></div>
          <div class="fila"><span>Atrasados ahora</span><strong class="${trab.filter(atrasado).length ? 'mal-txt' : ''}">${trab.filter(atrasado).length}</strong></div>
          <div class="fila"><span>Saldo por cobrar de trabajos pendientes</span><strong>${fmt$(suma(pendientes, (v) => saldoDe(v)))}</strong></div>
          <div class="fila"><span>Te deben en cuentas corrientes</span><strong>${fmt$(deudaCuentas)}</strong></div>
        </div>
      </section>
    </div>
  </div>`;
};
ACC.periodo = (x) => { S.periodo = x; render(); };

// ── Hojas de Excel ──
const cajaDe = (turnoId) => { const t = turnoId ? DB.get(turnoId) : null; return t ? t.caja : ''; };
function hojaVentas(ventas) {
  return {
    nombre: 'Ventas',
    filas: [['Fecha', 'Hora', 'Número', 'Tipo', 'Atendió', 'Caja', 'Cliente', 'Teléfono', 'Subtotal', 'Descuento', 'Total', 'Pagado', 'Saldo', 'Cómo pagó', 'Estado'],
      ...ventas.slice().sort((a, b) => a.fecha - b.fecha).map((v) => {
        const cobros = (cobrosPorVenta().get(v.id) || []).filter((c) => c.concepto !== 'devolucion');
        const estado = v.estado === 'anulada' ? 'Anulada' : v.trabajo ? `Trabajo ${ESTADOS[v.trabajo.estado].toLowerCase()}` : 'Válida';
        return [fechaX(v.fecha), hora(v.fecha), v.numero, v.trabajo ? 'Trabajo' : 'Venta', nombreEmp(v.por), v.caja || '', v.cliente ? v.cliente.nombre || '' : '', v.cliente ? v.cliente.tel || '' : '', pesosX(v.subtotal), pesosX(v.descuento), pesosX(v.total), pesosX(pagadoDe(v)), v.estado === 'anulada' ? 0 : pesosX(saldoDe(v)), [...new Set(cobros.map((c) => nombreMedio(c.medio)))].join(' + ') || (v.aCuenta ? 'Cuenta corriente' : ''), estado];
      })],
  };
}
function hojaDetalle(ventas) {
  const filas = [['Fecha', 'Número', 'Producto', 'Categoría', 'Cantidad', 'Precio por unidad', 'Subtotal', 'Costo por unidad', 'Estado']];
  for (const v of ventas.slice().sort((a, b) => a.fecha - b.fecha)) {
    for (const it of v.items) filas.push([fechaX(v.fecha), v.numero, it.nombre, it.categoria || '', it.cant, pesosX(it.precio), pesosX(it.subtotal), pesosX(it.costo), v.estado === 'anulada' ? 'Anulada' : '']);
  }
  return { nombre: 'Detalle', filas };
}
function hojaCobros(cobros) {
  const conc = { venta: 'Venta', sena: 'Seña', saldo: 'Saldo de trabajo', cuenta: 'Pago de cuenta corriente', devolucion: 'Devolución' };
  return {
    nombre: 'Cobros',
    filas: [['Fecha', 'Hora', 'Concepto', 'Número', 'Cliente', 'Medio', 'Importe', 'Atendió', 'Caja'],
      ...cobros.slice().sort((a, b) => a.fecha - b.fecha).map((c) => {
        const v = c.ventaId ? DB.get(c.ventaId) : null;
        const cli = c.clienteId ? DB.get(c.clienteId) : null;
        return [fechaX(c.fecha), hora(c.fecha), conc[c.concepto] || c.concepto, v ? v.numero : '', cli ? cli.nombre : v && v.cliente ? v.cliente.nombre || '' : '', nombreMedio(c.medio), pesosX(c.monto), nombreEmp(c.por), cajaDe(c.turnoId)];
      })],
  };
}
function hojaMovimientos(movs) {
  return {
    nombre: 'Gastos y retiros',
    filas: [['Fecha', 'Hora', 'Tipo', 'Categoría', 'Medio', 'Importe', 'Detalle', 'Quién', 'Caja'],
      ...movs.slice().sort((a, b) => a.fecha - b.fecha).map((m) => [fechaX(m.fecha), hora(m.fecha), { gasto: 'Gasto', ingreso: 'Ingreso', retiro: 'Retiro' }[m.tipoMov], m.categoria || '', nombreMedio(m.medio), pesosX(m.monto), m.nota || '', nombreEmp(m.por), cajaDe(m.turnoId)])],
  };
}
function hojaCierres() {
  return {
    nombre: 'Cierres',
    filas: [['Caja', 'Abrió', 'Apertura', 'Arrancó con', 'Cerró', 'Cierre', 'Debía haber', 'Contó', 'Diferencia', 'Explicación', 'Quedó', 'Se retiró', 'Correcciones'],
      ...DB.todos('turno').filter((t) => t.estado === 'cerrado').sort((a, b) => a.abiertoEn - b.abiertoEn).map((t) => [t.caja, nombreEmp(t.abiertoPor), `${fechaX(t.abiertoEn)} ${hora(t.abiertoEn)}`, pesosX(t.inicial), nombreEmp(t.cierre.por), `${fechaX(t.cierre.en)} ${hora(t.cierre.en)}`, pesosX(t.conteo.esperado), pesosX(t.conteo.contado), pesosX(t.conteo.contado - t.conteo.esperado), t.cierre.explicacion || '', pesosX(t.cierre.queda), pesosX(t.cierre.retira), (t.correcciones || []).map((c) => `${fmt$(c.monto)}: ${c.motivo}`).join(' · ')])],
  };
}
function hojaTrabajos() {
  return {
    nombre: 'Trabajos',
    filas: [['Número', 'Tomado', 'Cliente', 'Teléfono', 'Qué', 'Para', 'Estado', 'Total', 'Pagado', 'Saldo', 'Detalle'],
      ...trabajos().sort((a, b) => a.fecha - b.fecha).map((v) => [v.numero, fechaX(v.fecha), v.cliente ? v.cliente.nombre || '' : '', v.cliente ? v.cliente.tel || '' : '', descTrabajo(v), v.trabajo.entrega ? L.desdeIso(v.trabajo.entrega).toLocaleDateString('es-AR') : '', ESTADOS[v.trabajo.estado], pesosX(v.total), pesosX(pagadoDe(v)), v.trabajo.estado === 'cancelado' ? 0 : pesosX(saldoDe(v)), v.trabajo.notas || ''])],
  };
}
function hojaClientes() {
  return { nombre: 'Clientes', filas: [['Nombre', 'Teléfono', 'Nota', 'Saldo'], ...DB.todos('cliente').filter((c) => c.activo !== false).sort((a, b) => a.nombre.localeCompare(b.nombre)).map((c) => [c.nombre, c.tel || '', c.nota || '', pesosX(saldoCliente(c.id))])] };
}
function hojaStock() {
  return {
    nombre: 'Movimientos de stock',
    filas: [['Fecha', 'Hora', 'Producto', 'Movimiento', 'Cantidad', 'Detalle', 'Quién'],
      ...DB.todos('stockmov').slice().sort((a, b) => a.fecha - b.fecha).map((s) => [fechaX(s.fecha), hora(s.fecha), (DB.get(s.productoId) || { nombre: '—' }).nombre, MOTIVOS_STOCK[s.motivo] || s.motivo, s.cantidad, s.nota || '', nombreEmp(s.por)])],
  };
}
ACC.exportarPeriodo = () => {
  const r = rangoNumeros();
  const ventas = DB.todos('venta').filter((v) => v.fecha >= r.desde && v.fecha < r.hasta);
  const cobros = DB.todos('cobro').filter((c) => c.fecha >= r.desde && c.fecha < r.hasta);
  const movs = DB.todos('movcaja').filter((m) => m.fecha >= r.desde && m.fecha < r.hasta);
  descargar(Excel.crear([hojaVentas(ventas), hojaDetalle(ventas), hojaCobros(cobros), hojaMovimientos(movs)]), nombreArchivo(`numeros-${S.periodo}`, 'xlsx'));
};
ACC.exportarTodo = () => {
  const ventas = DB.todos('venta');
  descargar(Excel.crear([hojaVentas(ventas), hojaDetalle(ventas), hojaCobros(DB.todos('cobro')), hojaMovimientos(DB.todos('movcaja')), hojaCierres(), hojaTrabajos(), hojaClientes(), hojaProductos(), hojaStock()]), nombreArchivo('caja-completa', 'xlsx'));
};

/* ── Configuración ── */
PANT.config = () => {
  const c = CFG();
  const n = c.negocio;
  const campo = (k, t, extra) => `<label class="campo"><span>${t}</span><input type="text" name="${k}" value="${esc(n[k] || '')}" autocomplete="off" ${extra || ''}></label>`;
  return `<div class="pagina pagina-angosta">
    <h1>Configuración</h1>
    <section class="tarjeta"><h2>Datos del negocio</h2><p class="sub">Salen en los comprobantes, los presupuestos y los mensajes de WhatsApp.</p>
      <form data-f="cfgNegocio">
        ${campo('nombre', 'Nombre', 'required')}
        <div class="botones-2">${campo('direccion', 'Dirección')}${campo('ciudad', 'Ciudad')}</div>
        <div class="botones-2">${campo('whatsapp', 'WhatsApp', 'inputmode="tel"')}${campo('caracteristica', 'Característica (código de área sin 0)', 'inputmode="numeric" maxlength="4"')}</div>
        <div class="botones-2">${campo('email', 'Email', 'inputmode="email"')}${campo('instagram', 'Instagram')}</div>
        ${campo('horario', 'Horario')}
        ${campo('pie', 'Texto al pie del comprobante')}
        <button class="btn btn-pri btn-xl">Guardar</button>
      </form>
    </section>
    <section class="tarjeta"><h2>Logo y color</h2>
      <div class="logo-vista"><img src="${logo()}" alt="Logo actual"></div>
      <div class="botones-2">
        <label class="btn btn-grande subir">Cambiar el logo<input type="file" accept="image/*" data-ch="subirLogo" hidden></label>
        ${c.logo ? '<button type="button" class="btn btn-grande" data-a="logoOriginal">Volver al logo original</button>' : '<span></span>'}
      </div>
      <label class="campo mt"><span>Color de los botones</span><input type="color" value="${esc(c.color || INICIAL.color)}" data-ch="colorNegocio"></label>
    </section>
    <section class="tarjeta"><h2>Reglas de la caja</h2>
      <form data-f="cfgReglas">
        <label class="campo"><span>Diferencia en el cierre que pide explicación (más de…)</span><input type="text" name="topeDiferencia" inputmode="decimal" value="${esc(fmt$(c.topeDiferencia))}" autocomplete="off"></label>
        <label class="campo"><span>Descuento máximo para cajeros y encargados (%)</span><input type="text" name="topeDescuento" inputmode="decimal" value="${esc(fmtCant(c.topeDescuento))}" autocomplete="off"></label>
        <label class="campo"><span>Bloquear la caja si nadie la toca durante (minutos, 0 = nunca)</span><input type="text" name="bloqueoMin" inputmode="numeric" value="${esc(c.bloqueoMin)}" autocomplete="off"></label>
        <label class="campo"><span>WhatsApp del dueño para el resumen del cierre</span><input type="tel" name="whatsappResumen" value="${esc(c.whatsappResumen || '')}" placeholder="Si queda vacío, elegís el contacto" autocomplete="off"></label>
        <label class="campo"><span>Impresora</span><select name="ticket">${[['58', 'Ticket de 58 mm'], ['80', 'Ticket de 80 mm'], ['a4', 'Hoja A4 común']].map(([k, t]) => `<option value="${k}" ${c.ticket === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <button class="btn btn-pri btn-xl">Guardar</button>
      </form>
    </section>
    <section class="tarjeta"><h2>Medios de pago</h2>
      <div class="lista-checks">${(c.medios || []).map((m) => `<label class="check"><input type="checkbox" data-ch="medioActivo" data-x="${esc(m.id)}" ${m.activo ? 'checked' : ''} ${m.id === 'efectivo' ? 'disabled' : ''}> ${esc(m.nombre)}</label>`).join('')}</div>
      <form data-f="medioNuevo" class="en-linea mt"><input type="text" name="nombre" placeholder="Agregar otro (ej.: Cuenta DNI)" autocomplete="off" aria-label="Nombre del medio de pago nuevo"><button class="btn">Agregar</button></form>
    </section>
    <section class="tarjeta"><h2>Listas</h2>
      <form data-f="cfgListas">
        <label class="campo"><span>Billetes para contar al cerrar (separados por coma)</span><input type="text" name="billetes" value="${esc((c.billetes || []).map((b) => b / 100).join(', '))}" autocomplete="off"></label>
        <label class="campo"><span>Cajas (una por renglón)</span><textarea name="cajas" rows="2">${esc((c.cajas || []).join('\n'))}</textarea></label>
        <label class="campo"><span>Tipos de gasto (uno por renglón)</span><textarea name="gastos" rows="6">${esc((c.categoriasGasto || []).join('\n'))}</textarea></label>
        <label class="campo"><span>Orden de las categorías en Vender (una por renglón)</span><textarea name="categorias" rows="8">${esc((c.categorias || []).join('\n'))}</textarea></label>
        <button class="btn btn-pri btn-xl">Guardar</button>
      </form>
    </section>
  </div>`;
};
FRM.cfgNegocio = (fd) => {
  const nombre = String(fd.get('nombre') || '').trim();
  if (!nombre) return aviso('El nombre no puede quedar vacío', 'mal');
  DB.editar('config', (c) => {
    for (const k of ['nombre', 'direccion', 'ciudad', 'whatsapp', 'caracteristica', 'email', 'instagram', 'horario', 'pie']) c.negocio[k] = String(fd.get(k) || '').trim();
    c.negocio.caracteristica = c.negocio.caracteristica.replace(/\D/g, '').replace(/^0/, '');
  });
  render();
  aviso('Guardado');
};
function achicarImagen(archivo, maxW, maxH) {
  return new Promise((ok, mal) => {
    const img = new Image();
    const u = URL.createObjectURL(archivo);
    img.onload = () => {
      const k = Math.min(1, maxW / img.width, maxH / img.height);
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.width * k));
      cv.height = Math.max(1, Math.round(img.height * k));
      const g = cv.getContext('2d');
      g.drawImage(img, 0, 0, cv.width, cv.height);
      let d = cv.toDataURL('image/png');
      if (d.length > 220000) {
        g.globalCompositeOperation = 'destination-over';
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, cv.width, cv.height);
        d = cv.toDataURL('image/jpeg', 0.86);
      }
      URL.revokeObjectURL(u);
      ok(d);
    };
    img.onerror = () => { URL.revokeObjectURL(u); mal(new Error('imagen')); };
    img.src = u;
  });
}
CHG.subirLogo = async (el) => {
  const f = el.files && el.files[0];
  if (!f) return;
  try {
    const d = await achicarImagen(f, 600, 200);
    DB.editar('config', (c) => { c.logo = d; });
    render();
    aviso('Logo cambiado');
  } catch (e) {
    aviso('No se pudo leer esa imagen', 'mal');
  }
};
ACC.logoOriginal = () => { DB.editar('config', (c) => { c.logo = null; }); render(); aviso('Volvió el logo original'); };
CHG.colorNegocio = (el) => { DB.editar('config', (c) => { c.color = el.value; }); render(); aviso('Color cambiado'); };
FRM.cfgReglas = (fd) => {
  const tope = L.parsePesos(fd.get('topeDiferencia'));
  const desc = L.parseCant(fd.get('topeDescuento'));
  const bloq = parseInt(String(fd.get('bloqueoMin') || '0'), 10);
  if (tope === null || tope < 0) return aviso('Revisá la diferencia del cierre', 'mal');
  if (desc === null || desc > 100) return aviso('El descuento máximo va de 0 a 100', 'mal');
  if (!(bloq >= 0) || bloq > 600) return aviso('Los minutos para bloquear van de 0 a 600', 'mal');
  DB.editar('config', (c) => {
    c.topeDiferencia = tope;
    c.topeDescuento = desc;
    c.bloqueoMin = bloq;
    c.whatsappResumen = String(fd.get('whatsappResumen') || '').trim();
    c.ticket = fd.get('ticket') || '80';
  });
  render();
  aviso('Guardado');
};
CHG.medioActivo = (el) => {
  DB.editar('config', (c) => { const m = c.medios.find((x) => x.id === el.dataset.x); if (m) m.activo = el.checked; });
  aviso('Guardado');
};
FRM.medioNuevo = (fd) => {
  const nombre = String(fd.get('nombre') || '').trim();
  if (!nombre) return aviso('Escribí el nombre del medio de pago', 'mal');
  const c = CFG();
  if (c.medios.some((m) => sinTildes(m.nombre) === sinTildes(nombre))) return aviso('Ese medio ya está', 'mal');
  let id = sinTildes(nombre).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'medio';
  while (c.medios.some((m) => m.id === id)) id += '-2';
  DB.editar('config', (x) => { x.medios.splice(Math.max(0, x.medios.length - 1), 0, { id, nombre, activo: true }); });
  render();
  aviso('Medio de pago agregado');
};
FRM.cfgListas = (fd) => {
  const renglones = (k) => String(fd.get(k) || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const billetes = String(fd.get('billetes') || '').split(/[,;\s]+/).map((x) => L.parsePesos(x)).filter((x) => x && x > 0);
  const cajas = [...new Set(renglones('cajas'))];
  if (!billetes.length) return aviso('Poné al menos un billete', 'mal');
  if (!cajas.length) return aviso('Tiene que haber al menos una caja', 'mal');
  const abiertas = turnosAbiertos().map((t) => t.caja).filter((c) => !cajas.includes(c));
  if (abiertas.length) return aviso(`La caja ${abiertas[0]} está abierta: cerrala antes de sacarla`, 'mal');
  DB.editar('config', (c) => {
    c.billetes = [...new Set(billetes)].sort((a, b) => b - a);
    c.cajas = cajas;
    c.categoriasGasto = renglones('gastos').length ? renglones('gastos') : ['Otros'];
    c.categorias = renglones('categorias');
  });
  render();
  aviso('Guardado');
};

/* ── Equipo ── */
PANT.equipo = () => {
  const todos = DB.todos('empleado').slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
  const activos = todos.filter((e) => e.activo !== false);
  const bajas = todos.filter((e) => e.activo === false);
  const extra = CFG().permisosExtra || {};
  const fila = (e) => `<button type="button" class="fila-boton" data-a="editarEmpleado" data-x="${e.id}"><span><strong>${esc(e.nombre)}${e.id === S.usuario.id ? ' (vos)' : ''}</strong><small>${ROLES[e.rol]}</small></span><span class="sub">Editar</span></button>`;
  const permisos = (rol, siempre) => `<div class="tarjeta"><h3>${ROLES[rol]}</h3><p class="sub">Siempre puede: ${siempre}</p>
    <div class="lista-checks">${OPCIONALES[rol].map(([k, t]) => `<label class="check"><input type="checkbox" data-ch="permiso" data-x="${rol}|${k}" ${(extra[rol] || []).includes(k) ? 'checked' : ''}> ${t}</label>`).join('')}</div></div>`;
  return `<div class="pagina pagina-angosta">
    <div class="pagina-cab"><h1>Equipo</h1><button type="button" class="btn btn-pri" data-a="nuevoEmpleado">+ Agregar</button></div>
    <p class="sub">Cada persona entra con su nombre y su clave de 4 números. Así queda anotado quién vendió, quién cobró y quién cerró la caja.</p>
    <div class="lista">${activos.map(fila).join('')}</div>
    ${bajas.length ? `<details class="mt"><summary>Dados de baja (${bajas.length})</summary><div class="lista">${bajas.map(fila).join('')}</div></details>` : ''}
    <h2>Qué puede hacer cada uno</h2>
    <p class="sub">El dueño puede todo. Para los demás, marcá lo que les querés permitir:</p>
    ${permisos('encargado', 'vender, cobrar, trabajos, gastos, retiros, devoluciones, cancelar trabajos, stock y ver las ventas de todos.')}
    ${permisos('cajero', 'vender, cobrar, tomar trabajos y anotar gastos e ingresos. Ve solo sus propios movimientos y cierra la caja sin ver cuánto debería haber.')}
  </div>`;
};
CHG.permiso = (el) => {
  const [rol, p] = el.dataset.x.split('|');
  DB.editar('config', (c) => {
    const pe = { encargado: [], cajero: [], ...(c.permisosExtra || {}) };
    const set = new Set(pe[rol] || []);
    if (el.checked) set.add(p);
    else set.delete(p);
    pe[rol] = [...set];
    c.permisosExtra = pe;
  });
  aviso('Guardado');
};
ACC.nuevoEmpleado = () => abrir('empleado', { id: null });
ACC.editarEmpleado = (id) => abrir('empleado', { id });
MOD.empleado = (m) => {
  const e = m.id ? DB.get(m.id) : null;
  return `${cab(e ? esc(e.nombre) : 'Persona nueva')}
  <form data-f="empleado">
    <label class="campo"><span>Nombre</span><input type="text" name="nombre" required maxlength="40" value="${esc(e ? e.nombre : '')}" autocomplete="off" ${e ? '' : 'autofocus'}></label>
    <label class="campo"><span>Puesto</span><select name="rol">${Object.entries(ROLES).map(([k, t]) => `<option value="${k}" ${(e ? e.rol : 'cajero') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="campo"><span>${e ? 'Clave nueva (dejala vacía para no cambiarla)' : 'Clave de 4 números (opcional)'}</span><input type="password" name="pin" inputmode="numeric" maxlength="4" pattern="\\d{4}" autocomplete="off"></label>
    ${e ? '' : '<p class="sub">Sin clave, entra tocando su nombre.</p>'}
    <button class="btn btn-pri btn-xl">Guardar</button>
  </form>
  ${e && e.id !== S.usuario.id ? (e.activo === false ? `<button type="button" class="btn btn-xl mt" data-a="altaEmpleado" data-x="${e.id}">Volver a darle acceso</button>` : `<button type="button" class="btn btn-peligro btn-xl mt" data-a="bajaEmpleado" data-x="${e.id}">Dar de baja</button><p class="sub">Deja de poder entrar. Lo que vendió queda guardado con su nombre.</p>`) : ''}`;
};
const duenosActivos = () => DB.todos('empleado').filter((e) => e.rol === 'dueno' && e.activo !== false);
FRM.empleado = (fd) => {
  const m = modal();
  const nombre = String(fd.get('nombre') || '').trim();
  const rol = fd.get('rol');
  const pin = String(fd.get('pin') || '');
  if (!nombre) return aviso('Escribí el nombre', 'mal');
  if (pin && !/^\d{4}$/.test(pin)) return aviso('La clave tiene que ser de 4 números', 'mal');
  if (DB.todos('empleado').some((x) => x.activo !== false && x.id !== m.id && sinTildes(x.nombre) === sinTildes(nombre))) return aviso('Ya hay alguien con ese nombre: agregale el apellido', 'mal');
  if (m.id) {
    const e = DB.get(m.id);
    if (e.rol === 'dueno' && rol !== 'dueno' && duenosActivos().length < 2) return aviso('Tiene que quedar al menos un dueño', 'mal');
    const sal = pin ? Almacen.codigoAzar(12) : null;
    const nuevo = DB.editar(m.id, (x) => { x.nombre = nombre; x.rol = rol; if (pin) { x.sal = sal; x.pin = hashPin(pin, sal); } });
    if (nuevo.id === S.usuario.id) S.usuario = nuevo;
  } else {
    const sal = Almacen.codigoAzar(12);
    DB.guardar({ id: uid(), tipo: 'empleado', nombre, rol, sal, pin: pin ? hashPin(pin, sal) : null, activo: true });
  }
  cerrarModal();
  render();
  aviso('Guardado');
};
ACC.bajaEmpleado = (id) => {
  const e = DB.get(id);
  if (e.rol === 'dueno' && duenosActivos().length < 2) return aviso('Tiene que quedar al menos un dueño', 'mal');
  confirmar(`¿Dar de baja a ${e.nombre}?`, () => { DB.editar(id, (x) => { x.activo = false; }); S.modales = []; render(); aviso('Dado de baja'); }, { boton: 'Dar de baja', peligro: true });
};
ACC.altaEmpleado = (id) => { DB.editar(id, (x) => { x.activo = true; }); S.modales = []; render(); aviso('Puede entrar de nuevo'); };

/* ── Copias y conexión ── */
PANT.copias = () => {
  const n = Almacen.meta('nube');
  const e = Almacen.estado();
  const ult = Almacen.meta('ultimaSync');
  const pend = Almacen.pendientes();
  const textoEstado = {
    ok: pend ? `Hay ${pend} cambios esperando para subir.` : 'Todo guardado en la nube.',
    sincronizando: 'Guardando en la nube…',
    'sin-conexion': 'Sin internet. Se sigue guardando en este aparato y se sube solo cuando vuelve la conexión.',
    error: 'No se pudo conectar con la nube. Se sigue guardando en este aparato; se vuelve a probar sola.',
    clave: 'El link del negocio ya no es válido en este aparato. Volvé a abrir el link del negocio.',
  }[e] || 'Todo guardado.';
  return `<div class="pagina pagina-angosta">
    <h1>Copias y conexión</h1>
    <section class="tarjeta"><h2>Nube</h2>
      ${n ? `<p>${textoEstado}</p>${ult ? `<p class="sub">Última vez: ${diaIso(L.isoLocal(new Date(ult)))} a las ${hora(ult)}.</p>` : ''}
        <button type="button" class="btn btn-xl" data-a="sincronizarYa">Guardar en la nube ahora</button>`
      : Almacen.nubeDisponible() ? `<p>Esta caja está guardada <strong>solo en este aparato</strong>. Conectala a la nube para usarla también en el celular o en otra compu, y para no perder nada si se rompe este aparato.</p>
        <button type="button" class="btn btn-pri btn-xl" data-a="activarNube">Conectar a la nube</button>`
      : '<p>Esta copia de la caja funciona solo en este aparato.</p>'}
    </section>
    ${n ? `<section class="tarjeta"><h2>Link del negocio</h2>
      <p>Abrí este link en otro celular o compu para usar la misma caja. También sirve para recuperar todo si se rompe o se pierde este aparato.</p>
      <p class="sub"><strong>No se lo pases a nadie de afuera</strong>: con el link se entra a los datos del negocio (después cada persona igual necesita su clave).</p>
      <div class="botones-2"><button type="button" class="btn btn-grande" data-a="mandarmeLink">${ICON.whatsapp} Mandármelo</button><button type="button" class="btn btn-grande" data-a="copiarLink">Copiar el link</button></div>
    </section>` : ''}
    <section class="tarjeta"><h2>Excel</h2><p class="sub">Todas las ventas, cobros, gastos, cierres, trabajos, clientes, productos y stock en un archivo de Excel.</p>
      <button type="button" class="btn btn-xl" data-a="exportarTodo">${ICON.bajar} Bajar todo en Excel</button>
    </section>
    <section class="tarjeta"><h2>Copia de seguridad</h2><p class="sub">Un archivo con todos los datos, para guardar en un pendrive o en el mail. Si alguna vez hace falta, se recupera desde acá.</p>
      <div class="botones-2"><button type="button" class="btn btn-grande" data-a="bajarCopia">${ICON.bajar} Bajar copia</button><label class="btn btn-grande subir">Recuperar una copia<input type="file" accept=".json,application/json" data-ch="recuperarCopia" hidden></label></div>
    </section>
    <section class="tarjeta"><h2>Conectar este aparato a otro negocio</h2>
      <form data-f="conectar"><label class="campo"><span>Link del negocio</span><input type="text" name="link" required autocomplete="off" placeholder="https://…#conectar=…"></label><button class="btn btn-xl">Conectar</button></form>
    </section>
    <section class="tarjeta"><h2>Borrar los datos de este aparato</h2>
      <p class="sub">${n ? 'Lo que ya está en la nube no se pierde: se recupera con el link del negocio.' : 'Cuidado: como la caja no está en la nube, se pierde todo. Antes bajá una copia de seguridad.'}</p>
      <button type="button" class="btn btn-peligro btn-xl" data-a="borrarAparato">Borrar los datos de este aparato</button>
    </section>
  </div>`;
};
ACC.activarNube = () => {
  Almacen.nuevaNube(CFG().negocio.nombre);
  render();
  aviso('Conectando con la nube…');
};
ACC.bajarCopia = () => descargar(new Blob([JSON.stringify(Almacen.exportar())], { type: 'application/json' }), nombreArchivo('copia', 'json'));
CHG.recuperarCopia = async (el) => {
  const f = el.files && el.files[0];
  if (!f) return;
  let datos;
  try { datos = JSON.parse(await f.text()); } catch (e) { return aviso('Ese archivo no es una copia de la caja', 'mal'); }
  confirmar('¿Recuperar los datos de esta copia?', () => {
    try {
      const n = Almacen.importar(datos);
      render();
      aviso(n ? `Listo: se recuperaron ${n} datos` : 'La copia no tenía nada nuevo');
    } catch (e) {
      aviso(e.message, 'mal');
    }
  }, { boton: 'Recuperar', detalle: 'Se suma a lo que ya hay. Si un dato está en los dos lados, queda el más nuevo.' });
};
ACC.borrarAparato = () => confirmar('¿Borrar todos los datos de este aparato?', async () => {
  await Almacen.borrarTodo();
  location.reload();
}, { boton: 'Sí, borrar', peligro: true, detalle: Almacen.meta('nube') ? 'Lo que está en la nube no se borra.' : 'No está en la nube: se pierde todo.' });

/* ── Instalar ── */
ACC.instalarApp = async () => {
  if ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone) return aviso('Ya está instalada en este aparato');
  if (S.instalar) {
    const ev = S.instalar;
    S.instalar = null;
    ev.prompt();
    try {
      const r = await ev.userChoice;
      if (r && r.outcome === 'accepted') aviso('¡Listo! Ya la tenés como aplicación');
    } catch (e) { /* nada */ }
    return;
  }
  abrir('instalar');
};
MOD.instalar = () => {
  const ua = navigator.userAgent;
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /android/i.test(ua);
  if (location.protocol === 'file:') {
    return `${cab('Instalar en este aparato')}
    <p>Esta es la caja en un archivo: ya funciona así, con doble clic, también sin internet.</p>
    <p>Para tenerla como aplicación en el celular o en la compu, abrí <strong>${esc(URL_PUBLICA)}</strong> en el navegador (o el link del negocio) y tocá "Instalar".</p>
    <button type="button" class="btn btn-xl mt" data-a="cerrarModal">Entendido</button>`;
  }
  return `${cab('Instalar en este aparato')}
  ${ios ? '<ol class="pasos"><li>Abrila en <strong>Safari</strong>.</li><li>Tocá el botón <strong>Compartir</strong> (el cuadrado con la flecha para arriba).</li><li>Elegí <strong>Agregar a inicio</strong> y después <strong>Agregar</strong>.</li></ol>'
    : android ? '<ol class="pasos"><li>Abrila en <strong>Chrome</strong>.</li><li>Tocá los <strong>tres puntitos</strong> de arriba a la derecha.</li><li>Elegí <strong>Instalar aplicación</strong> (o <strong>Agregar a la pantalla principal</strong>).</li></ol>'
    : '<ol class="pasos"><li>Abrila en <strong>Chrome</strong> o <strong>Edge</strong>.</li><li>Tocá el ícono de <strong>instalar</strong> que aparece a la derecha de la barra de direcciones (una pantallita con una flecha).</li><li>Confirmá con <strong>Instalar</strong>.</li></ol>'}
  <p class="sub">Queda un ícono como cualquier aplicación. Funciona también sin internet.</p>
  <h3>En la compu, también como archivo</h3>
  <p class="sub">Un solo archivo que se abre con doble clic. Tiene los mismos datos que acá.</p>
  <a class="btn btn-xl" href="Caja-Fotografia-Digital-LP.html" download>Bajar el archivo</a>
  <button type="button" class="btn btn-xl mt" data-a="cerrarModal">Entendido</button>`;
};

/* ── Ayuda ── */
const AYUDA = [
  ['¿Cómo hago una venta?', 'En <strong>Vender</strong> tocá los productos. Para varias copias iguales, escribí la cantidad (por ejemplo 36) y tocá el producto. Después tocá <strong>Cobrar</strong> y elegí cómo paga: con efectivo te dice el vuelto.'],
  ['Un producto no tiene precio', 'La primera vez que lo vendés, la caja te pregunta el precio. Si marcás "Guardar este precio", queda para las próximas. También podés cargarlos todos juntos en <strong>Productos → Cargar precios rápido</strong>.'],
  ['Precio por cantidad', 'Cada producto puede bajar de precio desde cierta cantidad (por ejemplo, desde 50 copias, $900 cada una). Se carga en <strong>Productos</strong>. La caja lo aplica sola y avisa cuántas faltan para el precio más barato.'],
  ['Trabajos con seña', 'Agregá lo que encarga y tocá <strong>Trabajo con seña</strong>: nombre, teléfono, para cuándo y la seña. En <strong>Trabajos</strong> lo pasás a "En proceso", después a "Listo" (y le avisás por WhatsApp) y al final a "Entregado", cobrando el saldo.'],
  ['Presupuestos', 'Agregá los productos y tocá <strong>Presupuesto</strong>: se manda por WhatsApp y queda guardado en Trabajos → Presupuestos. Si el cliente acepta, tocás "Aceptado: cobrar".'],
  ['Abrir y cerrar la caja', 'Al empezar, abrí la caja con el efectivo que hay. Para cerrar, contá los billetes: recién después la caja te dice si da justo, si falta o si sobra. El resumen se puede mandar por WhatsApp al dueño.'],
  ['Gastos, ingresos y retiros', 'En <strong>Caja</strong>: Gasto (cadete, proveedor, insumos…), Ingreso (plata que entra y no es una venta) y Retiro (plata que se saca de la caja).'],
  ['Devoluciones y anulaciones', 'Tocá la venta en Caja → Movimientos. Mientras la caja está abierta, se puede anular. Si ya se cerró, se hace una devolución.'],
  ['Cuenta corriente', 'Al cobrar, elegí "Cuenta corriente" y el cliente. Cuando paga, en <strong>Clientes</strong> tocás su nombre y "Registrar un pago".'],
  ['Stock de insumos', 'En <strong>Stock</strong> anotás lo que entra (papel, químicos, tintas, lonas) y lo que se usa. Con un stock mínimo cargado, avisa cuándo hay que reponer.'],
  ['Sin internet', 'Funciona igual. Todo se guarda en el aparato y se sube solo a la nube cuando vuelve la conexión. Arriba a la derecha ves si está todo guardado.'],
  ['Usarla en el celular y en la compu', 'Abrí el <strong>link del negocio</strong> en el otro aparato (está en Más → Copias y conexión). Los dos ven lo mismo.'],
  ['Me olvidé la clave', 'Si sos empleado, el dueño te pone una clave nueva en <strong>Equipo</strong>. Si sos el dueño, abrí el link del negocio en este aparato: te deja ponerte una clave nueva.'],
  ['Imprimir tickets', 'Tocá <strong>Imprimir</strong> y elegí la impresora. Para una impresora de tickets, elegí el ancho en Configuración (58 u 80 mm) y en la ventana de impresión poné los márgenes en "Ninguno".'],
  ['Facturas', 'Esta caja no hace facturas electrónicas de ARCA: el comprobante dice "no válido como factura". Nunca te va a pedir la clave fiscal ni las claves del banco o de Mercado Pago.'],
];
PANT.ayuda = () => `<div class="pagina pagina-angosta"><h1>Ayuda</h1>
  <div class="ayuda">${AYUDA.map(([p, r]) => `<details class="tarjeta"><summary>${p}</summary><p>${r}</p></details>`).join('')}</div>
  <p class="sub mt">Si algo no funciona, recargá la página: no se pierde nada de lo guardado.</p>
</div>`;
