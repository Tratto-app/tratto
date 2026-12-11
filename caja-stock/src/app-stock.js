/* ════════════════════════════════════════════════════════════════════
   Stock: insumos (papel, químicos, tintas, lonas…) y productos que se
   venden con stock. Los servicios (copias, fotolibros) no llevan stock.
   ════════════════════════════════════════════════════════════════════ */
const MOTIVOS_STOCK = { entrada: 'Entró', uso: 'Se usó', rotura: 'Se rompió o venció', conteo: 'Conteo', venta: 'Venta', anulación: 'Venta anulada', devolución: 'Devolución', cancelación: 'Trabajo cancelado', error: 'Corrección' };
const conStock = () => productosActivos().filter((p) => p.clase === 'producto' || p.clase === 'insumo');
function estadoStock(p) {
  const s = stockDe(p.id);
  if (s <= 0) return 'sin';
  if (p.stockMin > 0 && s <= p.stockMin) return 'poco';
  return 'ok';
}
const unidadDe = (p) => (p.unidad && p.unidad !== 'u' ? p.unidad : 'u.');
const movsDeProducto = (pid) => DB.todos('stockmov').filter((m) => m.productoId === pid).sort((a, b) => b.fecha - a.fecha);

PANT.stock = () => {
  const todos = conStock();
  const q = sinTildes(S.busquedaStock.trim());
  const f = S.filtroStock;
  const lista = todos.filter((p) => {
    if (q) return sinTildes(`${p.nombre} ${p.categoria || ''} ${p.codigo || ''}`).includes(q);
    if (f === 'poco') return estadoStock(p) !== 'ok';
    if (f === 'insumos') return p.clase === 'insumo';
    if (f === 'productos') return p.clase === 'producto';
    return true;
  }).sort((a, b) => ({ sin: 0, poco: 1, ok: 2 }[estadoStock(a)] - { sin: 0, poco: 1, ok: 2 }[estadoStock(b)]) || a.nombre.localeCompare(b.nombre));
  const nPoco = todos.filter((p) => estadoStock(p) !== 'ok').length;
  const sinCargar = todos.length && !DB.todos('stockmov').some((m) => todos.some((p) => p.id === m.productoId));
  return `<div class="pagina">
    <div class="pagina-cab"><h1>Stock</h1>${puede('precios') ? '<button type="button" class="btn" data-a="nuevoConStock">+ Agregar</button>' : ''}</div>
    <p class="sub">Lo que se gasta y hay que reponer: papel, químicos, tintas, lonas… Las copias y los demás servicios no llevan stock.</p>
    ${sinCargar ? `<div class="banda banda-aviso"><span>Para empezar, cargá cuánto hay de cada cosa: tocá una fila y elegí <strong>Conté</strong>.</span></div>` : ''}
    <div class="buscador"><input id="buscar-stock" type="search" placeholder="Buscar" value="${esc(S.busquedaStock)}" data-in="buscarStock" autocomplete="off"></div>
    <div class="chips">${[['todo', 'Todo'], ['poco', 'Por reponer'], ['insumos', 'Insumos'], ['productos', 'Productos']].map(([id, n]) => `<button type="button" class="chip ${f === id && !q ? 'activo' : ''}" data-a="filtroStock" data-x="${id}">${n}${id === 'poco' && nPoco ? ` <b class="cuenta mal">${nPoco}</b>` : ''}</button>`).join('')}</div>
    <div class="lista" id="lista-stock">${vistaListaStock(lista, todos.length)}</div>
  </div>`;
};
function vistaListaStock(lista, hay) {
  if (!hay) return vacio('Todavía no hay nada con stock. En Productos, cambiale el tipo a "Insumo" o "Producto con stock" a lo que quieras controlar.');
  if (!lista.length) return vacio('No hay nada acá.');
  const cambia = puede('stock');
  return lista.map((p) => {
    const e = estadoStock(p);
    return `<div class="fila-stock">
      <button type="button" class="fila-stock-info" data-a="verStock" data-x="${p.id}">
        <span><strong>${esc(p.nombre)}</strong><small>${p.clase === 'insumo' ? 'Insumo' : 'Producto'}${p.stockMin ? ` · mínimo ${esc(fmtCant(p.stockMin))}` : ''}</small></span>
        <span class="stock-cant stock-${e}">${esc(fmtCant(stockDe(p.id)))} ${esc(unidadDe(p))}<small>${{ sin: 'Sin stock', poco: 'Reponer', ok: '' }[e]}</small></span>
      </button>
      ${cambia ? `<div class="fila-stock-botones"><button type="button" class="btn btn-chico" data-a="stockMov" data-x="${p.id}|entrada">+ Entró</button><button type="button" class="btn btn-chico" data-a="stockMov" data-x="${p.id}|uso">− Salió</button></div>` : ''}
    </div>`;
  }).join('');
}
INP.buscarStock = (v) => {
  S.busquedaStock = v;
  const el = $('#lista-stock');
  if (!el) return;
  const q = sinTildes(v.trim());
  const todos = conStock();
  el.innerHTML = vistaListaStock(q ? todos.filter((p) => sinTildes(`${p.nombre} ${p.categoria || ''} ${p.codigo || ''}`).includes(q)) : todos, todos.length);
};
ACC.filtroStock = (x) => { S.filtroStock = x; S.busquedaStock = ''; render(); };
ACC.nuevoConStock = () => abrir('producto', { id: null, claseInicial: 'insumo', categoriaInicial: 'Insumos' });

ACC.verStock = (id) => abrir('historialStock', { id });
MOD.historialStock = (m) => {
  const p = DB.get(m.id);
  if (!p) return `${cab('Stock')}${vacio('No se encontró.')}`;
  const movs = movsDeProducto(p.id).slice(0, 60);
  const e = estadoStock(p);
  return `${cab(esc(p.nombre), p.clase === 'insumo' ? 'Insumo' : 'Producto con stock')}
  <div class="contaste"><span>Hay ahora</span><strong class="stock-${e}">${esc(fmtCant(stockDe(p.id)))} ${esc(unidadDe(p))}</strong></div>
  ${p.stockMin ? `<p class="sub">Avisa cuando quedan ${esc(fmtCant(p.stockMin))} o menos.</p>` : `<p class="sub">No tiene mínimo: ${puede('precios') ? 'ponéselo en Productos para que avise cuando hay que reponer.' : 'el dueño se lo puede poner en Productos.'}</p>`}
  ${puede('stock') ? `<div class="botones-3">
    <button type="button" class="btn btn-grande" data-a="stockMov" data-x="${p.id}|entrada">+ Entró</button>
    <button type="button" class="btn btn-grande" data-a="stockMov" data-x="${p.id}|uso">− Salió</button>
    <button type="button" class="btn btn-grande" data-a="stockMov" data-x="${p.id}|conteo">Conté</button>
  </div>` : ''}
  <h3>Movimientos</h3>
  <div class="resumen-items">${movs.map((x) => `<div class="fila"><span>${fechaHora(x.fecha)} · ${esc(MOTIVOS_STOCK[x.motivo] || x.motivo)}${x.nota ? ' · ' + esc(x.nota) : ''}<small> · ${esc(nombreEmp(x.por))}</small></span><span class="${x.cantidad < 0 ? 'mal-txt' : ''}">${x.cantidad > 0 ? '+' : ''}${esc(fmtCant(x.cantidad))}</span></div>`).join('') || '<div class="fila"><span>Todavía no hay movimientos.</span><span></span></div>'}</div>`;
};

ACC.stockMov = (x) => {
  const [id, que] = x.split('|');
  if (!puede('stock')) return aviso('No tenés permiso para cambiar el stock', 'mal');
  abrir('stockMov', { id, que });
};
MOD.stockMov = (m) => {
  const p = DB.get(m.id);
  const u = unidadDe(p);
  const verCosto = S.usuario.rol !== 'cajero';
  if (m.que === 'entrada') {
    return `${cab('Entró mercadería', esc(p.nombre))}
    <form data-f="stockMov">
      <label class="campo"><span>¿Cuánto entró? (${esc(u)})</span><input type="text" name="cant" inputmode="decimal" required autofocus autocomplete="off"></label>
      ${verCosto ? `<label class="campo"><span>Costo por ${esc(u === 'u.' ? 'unidad' : u)} (opcional)</span><input type="text" name="costo" inputmode="decimal" autocomplete="off" placeholder="$" value="${p.costo !== null && p.costo !== undefined ? esc(fmt$(p.costo)) : ''}"></label><p class="sub">Con el costo, la caja calcula la ganancia aproximada.</p>` : ''}
      <label class="campo"><span>Proveedor o detalle (opcional)</span><input type="text" name="nota" autocomplete="off" placeholder="Ej.: factura 0001-2345"></label>
      <button class="btn btn-pri btn-xl mt">Guardar</button>
    </form>`;
  }
  if (m.que === 'uso') {
    return `${cab('Salió del stock', esc(p.nombre))}
    <form data-f="stockMov">
      <label class="campo"><span>¿Cuánto? (${esc(u)})</span><input type="text" name="cant" inputmode="decimal" required autofocus autocomplete="off"></label>
      <label class="campo"><span>¿Por qué?</span><select name="motivo"><option value="uso">Se usó</option><option value="rotura">Se rompió o venció</option><option value="error">Estaba mal cargado</option></select></label>
      <label class="campo"><span>Detalle (opcional)</span><input type="text" name="nota" autocomplete="off"></label>
      <button class="btn btn-pri btn-xl mt">Guardar</button>
    </form>`;
  }
  return `${cab('Conté lo que hay', esc(p.nombre))}
  <form data-f="stockMov">
    <label class="campo"><span>¿Cuánto hay ahora? (${esc(u)})</span><input type="text" name="cant" inputmode="decimal" required autofocus autocomplete="off"></label>
    <p class="sub">Según la caja, debería haber ${esc(fmtCant(stockDe(p.id)))} ${esc(u)}. Se corrige con lo que contaste.</p>
    <button class="btn btn-pri btn-xl mt">Guardar</button>
  </form>`;
};
FRM.stockMov = (fd) => {
  const m = modal();
  const p = DB.get(m.id);
  const cant = L.parseCant(fd.get('cant'));
  if (cant === null || (m.que !== 'conteo' && cant <= 0)) return aviso('Escribí la cantidad', 'mal');
  const nota = String(fd.get('nota') || '').trim();
  const base = { id: uid(), tipo: 'stockmov', productoId: p.id, por: S.usuario.id, fecha: Date.now(), nota };
  if (m.que === 'entrada') {
    const costo = fd.has('costo') ? L.parsePesos(fd.get('costo')) : null;
    DB.guardar({ ...base, cantidad: cant, motivo: 'entrada', costo: costo !== null && costo >= 0 ? costo : null });
    if (costo !== null && costo >= 0 && costo !== p.costo) DB.editar(p.id, (x) => { x.costo = costo; });
  } else if (m.que === 'uso') {
    DB.guardar({ ...base, cantidad: -cant, motivo: fd.get('motivo') || 'uso' });
  } else {
    const dif = L.r3(cant - stockDe(p.id));
    if (dif === 0) {
      cerrarModal();
      return aviso('Coincide con lo que dice la caja');
    }
    DB.guardar({ ...base, cantidad: dif, motivo: 'conteo', nota: `Había ${fmtCant(stockDe(p.id))}, se contaron ${fmtCant(cant)}` });
  }
  cerrarModal();
  render();
  aviso(`${p.nombre}: ahora hay ${fmtCant(stockDe(p.id))} ${unidadDe(p)}`);
};
