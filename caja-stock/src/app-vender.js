/* ════════════════════════════════════════════════════════════════════
   Vender: productos, carrito, cobrar, trabajos con seña y presupuestos.
   ════════════════════════════════════════════════════════════════════ */
const sinTildes = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/×/g, 'x').toLowerCase();
const calcular = () => L.calcularCarrito(S.carrito.lineas, (id) => DB.get(id), S.carrito.desc);
function guardarCarrito() { Almacen.setMeta('carrito', S.carrito); }
const cantEnCarrito = (pid) => suma(S.carrito.lineas.filter((l) => l.pid === pid), (l) => l.cant);
const masVendidos = memo(() => {
  const desde = Date.now() - 30 * 86400000;
  const m = new Map();
  for (const v of DB.todos('venta')) {
    if (v.fecha < desde || v.estado === 'anulada') continue;
    for (const it of v.items) if (it.pid) m.set(it.pid, (m.get(it.pid) || 0) + 1);
  }
  return m;
});
const modoCantidad = () => /^\d{1,4}([.,]\d{1,3})?$/.test(S.busqueda.trim()) && L.parseCant(S.busqueda.trim()) > 0;

function productosVenta() {
  const q = S.busqueda.trim();
  let lista = productosActivos().filter((p) => p.clase !== 'insumo');
  if (q && !modoCantidad()) {
    const palabras = sinTildes(q).split(/\s+/).filter(Boolean);
    return lista.filter((p) => {
      const t = sinTildes(`${p.nombre} ${p.categoria || ''} ${p.codigo || ''}`);
      return palabras.every((w) => t.includes(w));
    }).slice(0, 60);
  }
  if (S.categoria === 'favoritos') {
    const top = masVendidos();
    const favs = lista.filter((p) => p.favorito || top.has(p.id));
    favs.sort((a, b) => (top.get(b.id) || 0) - (top.get(a.id) || 0) || (a.orden ?? 0) - (b.orden ?? 0));
    return (favs.length ? favs : lista).slice(0, 18);
  }
  if (S.categoria === 'todos') return lista;
  return lista.filter((p) => (p.categoria || 'Otros') === S.categoria);
}

PANT.vender = () => {
  const turno = turnoAbierto();
  const cats = categoriasProductos().filter((c) => productosActivos().some((p) => p.categoria === c && p.clase !== 'insumo'));
  return `<div class="vender">
    <section class="catalogo">
      ${turno ? '' : `<div class="banda banda-aviso"><span>La caja está cerrada.</span><button type="button" class="btn btn-pri" data-a="abrirCaja">Abrí la caja</button></div>`}
      ${S.usuario.rol === 'dueno' && Almacen.meta('nube') && !Almacen.meta('linkVisto') ? `<div class="banda"><span>Guardá el link del negocio: con él usás la caja en otro celu o en la compu, y recuperás todo si se rompe este.</span><span class="botones"><button type="button" class="btn btn-pri" data-a="mandarmeLink">${ICON.whatsapp} Mandármelo</button><button type="button" class="btn" data-a="linkVisto">Ahora no</button></span></div>` : ''}
      ${S.carrito.presupuestoId ? `<div class="banda"><span>Estás cobrando un presupuesto.</span><button type="button" class="link" data-a="vaciar">Cancelar</button></div>` : ''}
      <div class="buscador">
        <input id="buscar" type="search" placeholder="Buscar, escanear o escribir una cantidad" value="${esc(S.busqueda)}" data-in="buscar" autocomplete="off" enterkeyhint="search" aria-label="Buscar producto">
        ${'BarcodeDetector' in window ? `<button type="button" class="btn-icono" data-a="escanear" aria-label="Leer un código con la cámara">${ICON.camara}</button>` : ''}
      </div>
      <div id="pista-cantidad">${vistaPistaCantidad()}</div>
      <div class="chips" role="tablist" aria-label="Categorías">
        ${[['favoritos', 'Más vendidos'], ...cats.map((c) => [c, c]), ['todos', 'Todo']].map(([id, n]) => `<button type="button" class="chip ${S.categoria === id && !S.busqueda.trim() ? 'activo' : ''}" data-a="categoria" data-x="${esc(id)}">${esc(n)}</button>`).join('')}
      </div>
      <div class="grilla" id="grilla">${vistaGrilla()}</div>
    </section>
    <aside class="carrito solo-compu-bloque" id="carrito" aria-label="Venta actual">${vistaCarrito()}</aside>
  </div>
  <div id="barra-carrito">${vistaBarraCarrito()}</div>`;
};
function vistaPistaCantidad() {
  return modoCantidad() ? `<div class="pista-cantidad">Cantidad: <strong>${esc(fmtCant(L.parseCant(S.busqueda.trim())))}</strong>. Tocá el producto.</div>` : '';
}
function vistaGrilla() {
  const lista = productosVenta();
  if (!lista.length) {
    return vacio(S.busqueda.trim() ? `No hay productos con "${esc(S.busqueda.trim())}". ${puede('precios') ? '<button type="button" class="link" data-a="nuevoProductoDesdeBusqueda">Crear ese producto</button>' : ''}` : 'No hay productos en esta categoría.');
  }
  return lista.map((p) => {
    const n = cantEnCarrito(p.id);
    const conEscalas = (p.escalas || []).length > 0;
    const precio = p.precio !== null && p.precio !== undefined ? fmt$(p.precio) : '<span class="falta">Falta precio</span>';
    const st = p.clase === 'producto' ? stockDe(p.id) : null;
    return `<button type="button" class="tile${n ? ' con' : ''}" data-a="agregar" data-x="${p.id}">
      <span class="tile-nombre">${esc(p.nombre)}</span>
      <span class="tile-precio">${precio}${conEscalas ? '<small> · baja por cantidad</small>' : ''}${st !== null && st <= 0 ? '<small class="falta"> · sin stock</small>' : ''}</span>
      ${n ? `<span class="tile-cant">${esc(fmtCant(n))}</span>` : ''}
    </button>`;
  }).join('');
}
function vistaBarraCarrito() {
  const c = calcular();
  if (!c.lineas.length) return '';
  return `<div class="barra-carrito">
    <button type="button" class="barra-info" data-a="verCarrito"><span>${c.lineas.length} ${c.lineas.length === 1 ? 'producto' : 'productos'} · Ver</span><strong>${fmt$(c.total)}</strong></button>
    <button type="button" class="btn btn-pri btn-grande" data-a="cobrar">Cobrar</button>
  </div>`;
}
function vistaCarrito(enVentana) {
  const c = calcular();
  if (!c.lineas.length) return `<div class="vacio">Tocá un producto para empezar la venta.<br><small>Para vender varias, escribí la cantidad (por ejemplo 36) y tocá el producto.</small></div>`;
  return `<h2 class="${enVentana ? 'oculto' : ''}">Venta</h2>
  <div class="carrito-lista">${c.lineas.map((l) => `
    <div class="linea">
      <button type="button" class="linea-info" data-a="editarLinea" data-x="${l.id}">
        <span class="linea-nombre">${esc(l.nombre)}</span>
        <span class="linea-precio">${l.falta ? '<span class="falta">Falta precio · tocá para ponerlo</span>' : `${fmt$(l.precio)} c/u${l.escala ? ' · precio por cantidad' : ''}${l.manual !== null && l.manual !== undefined ? ' · precio a mano' : ''}`}</span>
        ${l.siguiente ? `<span class="pista">Con ${esc(fmtCant(l.siguiente.faltan))} más, baja a ${fmt$(l.siguiente.precio)} c/u</span>` : ''}
      </button>
      <div class="linea-cant">
        <button type="button" class="btn-cant" data-a="menos" data-x="${l.id}" aria-label="Uno menos">−</button>
        <button type="button" class="cant" data-a="editarLinea" data-x="${l.id}" aria-label="Cantidad">${esc(fmtCant(l.cant))}</button>
        <button type="button" class="btn-cant" data-a="mas" data-x="${l.id}" aria-label="Uno más">+</button>
      </div>
      <div class="linea-sub">${l.falta ? '—' : fmt$(l.subtotal)}</div>
    </div>`).join('')}</div>
  <div class="carrito-pie">
    ${c.descuento ? `<div class="fila"><span>Subtotal</span><span>${fmt$(c.subtotal)}</span></div><div class="fila"><span>Descuento${S.carrito.desc.tipo === '%' ? ` (${S.carrito.desc.valor} %)` : ''}</span><span>-${fmt$(c.descuento)}</span></div>` : ''}
    <div class="fila total"><span>Total</span><span>${fmt$(c.total)}</span></div>
    <div class="botones-2"><button type="button" class="btn" data-a="descuento">Descuento</button><button type="button" class="btn" data-a="vaciar">Vaciar</button></div>
    <div class="botones-2"><button type="button" class="btn" data-a="nuevoTrabajo">Trabajo con seña</button><button type="button" class="btn" data-a="nuevoPresupuesto">Presupuesto</button></div>
    <button type="button" class="btn btn-pri btn-xl" data-a="cobrar">Cobrar ${fmt$(c.total)}</button>
  </div>`;
}
function refrescarVenta() {
  if (S.pantalla !== 'vender' || !S.usuario) return render();
  const g = $('#grilla');
  if (!g) return render();
  g.innerHTML = vistaGrilla();
  $('#carrito').innerHTML = vistaCarrito();
  $('#barra-carrito').innerHTML = vistaBarraCarrito();
  $('#pista-cantidad').innerHTML = vistaPistaCantidad();
  document.querySelectorAll('.chips .chip').forEach((ch) => ch.classList.toggle('activo', !S.busqueda.trim() && ch.dataset.x === S.categoria));
  if (modal()) renderModal(true);
}

INP.buscar = (v) => {
  S.busqueda = v;
  const g = $('#grilla');
  if (g) {
    g.innerHTML = vistaGrilla();
    $('#pista-cantidad').innerHTML = vistaPistaCantidad();
    document.querySelectorAll('.chips .chip').forEach((ch) => ch.classList.toggle('activo', !v.trim() && ch.dataset.x === S.categoria));
  }
};
ACC.categoria = (x) => { S.categoria = x; S.busqueda = ''; refrescarVenta(); };
ACC.nuevoProductoDesdeBusqueda = () => abrir('producto', { id: null, nombreInicial: S.busqueda.trim() });

// Enter en el buscador: código exacto o único resultado.
function buscarPorCodigo(codigo) {
  const c = String(codigo || '').trim();
  if (!c) return false;
  const p = productosActivos().find((x) => x.codigo && x.codigo === c && x.clase !== 'insumo');
  if (!p) return false;
  S.busqueda = '';
  ACC.agregar(p.id);
  return true;
}
function enterBuscador() {
  const q = S.busqueda.trim();
  if (!q || modoCantidad()) return;
  if (buscarPorCodigo(q)) return;
  const lista = productosVenta();
  if (lista.length === 1) {
    S.busqueda = '';
    ACC.agregar(lista[0].id);
  } else if (/^\d{5,}$/.test(q)) {
    aviso(`No hay ningún producto con el código ${q}`, 'mal');
  }
}

ACC.agregar = (pid) => {
  const p = DB.get(pid);
  if (!p) return;
  let cant = 1;
  if (modoCantidad()) {
    cant = L.parseCant(S.busqueda.trim());
    S.busqueda = '';
    const b = $('#buscar');
    if (b) b.value = '';
  }
  const ln = S.carrito.lineas.find((l) => l.pid === pid);
  const sinPrecio = (p.precio === null || p.precio === undefined) && !(p.escalas || []).some((e) => e.precio !== null && e.precio !== undefined);
  if (sinPrecio && !(ln && ln.manual !== null && ln.manual !== undefined)) {
    abrir('precio', { pid, cant });
    return;
  }
  sumarAlCarrito(pid, cant);
};
function sumarAlCarrito(pid, cant, manual) {
  const ln = S.carrito.lineas.find((l) => l.pid === pid);
  if (ln) {
    ln.cant = L.r3(ln.cant + cant);
    if (manual !== undefined && manual !== null) ln.manual = manual;
  } else {
    S.carrito.lineas.push({ id: uid(), pid, cant, manual: manual === undefined ? null : manual });
  }
  guardarCarrito();
  vibrar();
  refrescarVenta();
}
ACC.mas = (id) => {
  const ln = S.carrito.lineas.find((l) => l.id === id);
  if (!ln) return;
  ln.cant = L.r3(ln.cant + 1);
  guardarCarrito();
  refrescarVenta();
};
ACC.menos = (id) => {
  const ln = S.carrito.lineas.find((l) => l.id === id);
  if (!ln) return;
  if (ln.cant <= 1) S.carrito.lineas = S.carrito.lineas.filter((l) => l.id !== id);
  else ln.cant = L.r3(ln.cant - 1);
  guardarCarrito();
  if (!S.carrito.lineas.length && modal() && modal().tipo === 'carrito') cerrarModal();
  refrescarVenta();
};
ACC.vaciar = () => {
  S.carrito = { lineas: [], desc: null, presupuestoId: null };
  guardarCarrito();
  if (modal() && modal().tipo === 'carrito') cerrarModal();
  refrescarVenta();
};
ACC.verCarrito = () => abrir('carrito');
MOD.carrito = () => `${cab('Venta')}${vistaCarrito(true)}`;

MOD.precio = (m) => {
  const p = DB.get(m.pid);
  const guarda = puede('precios');
  return `${cab(`¿Cuánto sale?`, esc(p.nombre))}
  <form data-f="precio">
    <label class="campo"><span>Precio por unidad</span><input type="text" name="precio" inputmode="decimal" required autofocus placeholder="$" autocomplete="off"></label>
    <label class="campo"><span>Cantidad</span><input type="text" name="cant" inputmode="decimal" value="${esc(fmtCant(m.cant || 1))}" autocomplete="off"></label>
    ${guarda ? `<label class="check"><input type="checkbox" name="guardar" checked> Guardar este precio para las próximas ventas</label>` : `<p class="sub">El precio vale solo para esta venta. El dueño lo puede guardar en Productos.</p>`}
    <button class="btn btn-pri btn-xl mt">Agregar</button>
  </form>`;
};
FRM.precio = (fd) => {
  const m = modal();
  const precio = L.parsePesos(fd.get('precio'));
  const cant = L.parseCant(fd.get('cant')) || 1;
  if (precio === null || precio < 0) return aviso('Escribí el precio', 'mal');
  const guarda = puede('precios') && fd.get('guardar');
  if (guarda) cambiarPrecio(m.pid, precio);
  cerrarModal();
  sumarAlCarrito(m.pid, cant, guarda ? null : precio);
};
function cambiarPrecio(pid, precio) {
  return DB.editar(pid, (p) => {
    if (p.precio === precio) return;
    p.historial = [...(p.historial || []), { f: Date.now(), antes: p.precio, despues: precio, por: S.usuario.id }].slice(-30);
    p.precio = precio;
  });
}

ACC.editarLinea = (id) => abrir('linea', { id });
MOD.linea = (m) => {
  const ln = S.carrito.lineas.find((l) => l.id === m.id);
  if (!ln) return `${cab('Producto')}${vacio('Ya no está en la venta.')}`;
  const c = calcular().lineas.find((l) => l.id === m.id);
  const p = ln.pid ? DB.get(ln.pid) : null;
  const sinPrecio = !p || p.precio === null || p.precio === undefined;
  const cambiaPrecio = puede('precios') || sinPrecio;
  return `${cab(esc(c.nombre))}
  <form data-f="linea">
    <label class="campo"><span>Cantidad</span><input type="text" name="cant" inputmode="decimal" value="${esc(fmtCant(ln.cant))}" autofocus autocomplete="off"></label>
    ${cambiaPrecio ? `<label class="campo"><span>Precio por unidad en esta venta</span><input type="text" name="precio" inputmode="decimal" value="${ln.manual !== null && ln.manual !== undefined ? esc(fmt$(ln.manual)) : ''}" placeholder="${c.precio !== null ? esc(fmt$(c.precio)) + ' (el de la lista)' : 'Falta el precio'}" autocomplete="off"></label>` : ''}
    <button class="btn btn-pri btn-xl">Listo</button>
  </form>
  <button type="button" class="btn btn-peligro btn-xl mt" data-a="sacarLinea" data-x="${ln.id}">Sacar de la venta</button>`;
};
FRM.linea = (fd) => {
  const m = modal();
  const ln = S.carrito.lineas.find((l) => l.id === m.id);
  if (!ln) return cerrarModal();
  const cant = L.parseCant(fd.get('cant'));
  if (!cant) return aviso('La cantidad tiene que ser mayor a cero', 'mal');
  ln.cant = cant;
  if (fd.has('precio')) {
    const t = String(fd.get('precio') || '').trim();
    if (t) {
      const pr = L.parsePesos(t);
      if (pr === null || pr < 0) return aviso('Ese precio no se entiende', 'mal');
      ln.manual = pr;
    } else ln.manual = null;
  }
  guardarCarrito();
  cerrarModal();
  refrescarVenta();
};
ACC.sacarLinea = (id) => {
  S.carrito.lineas = S.carrito.lineas.filter((l) => l.id !== id);
  guardarCarrito();
  cerrarModal();
  if (!S.carrito.lineas.length && modal() && modal().tipo === 'carrito') cerrarModal();
  refrescarVenta();
};

ACC.descuento = () => abrir('descuento', { tipoDesc: (S.carrito.desc && S.carrito.desc.tipo) || '%' });
MOD.descuento = (m) => {
  const c = calcular();
  const tope = CFG().topeDescuento;
  const libre = puede('descuento_libre');
  const d = S.carrito.desc;
  return `${cab('Descuento', `Subtotal ${fmt$(c.subtotal)}`)}
  <div class="segmentado"><button type="button" class="${m.tipoDesc === '%' ? 'activo' : ''}" data-a="tipoDesc" data-x="%">Porcentaje (%)</button><button type="button" class="${m.tipoDesc === '$' ? 'activo' : ''}" data-a="tipoDesc" data-x="$">Pesos ($)</button></div>
  <form data-f="descuento">
    <label class="campo"><span>${m.tipoDesc === '%' ? 'Porcentaje' : 'Importe'}</span><input type="text" name="valor" inputmode="decimal" autofocus autocomplete="off" value="${d && d.tipo === m.tipoDesc ? esc(d.tipo === '%' ? d.valor : fmt$(d.valor)) : ''}" placeholder="${m.tipoDesc === '%' ? 'Ej.: 10' : '$'}"></label>
    ${libre ? '' : `<p class="sub">Podés hacer hasta ${tope} % de descuento.</p>`}
    <button class="btn btn-pri btn-xl">Aplicar</button>
  </form>
  ${d ? '<button type="button" class="btn btn-xl mt" data-a="sacarDescuento">Sacar el descuento</button>' : ''}`;
};
ACC.tipoDesc = (x) => { modal().tipoDesc = x; renderModal(true); };
FRM.descuento = (fd) => {
  const m = modal();
  const c = calcular();
  const txt = String(fd.get('valor') || '').trim();
  let desc;
  if (m.tipoDesc === '%') {
    const v = L.parseCant(txt);
    if (!v || v > 100) return aviso('Escribí un porcentaje entre 1 y 100', 'mal');
    desc = { tipo: '%', valor: v };
  } else {
    const v = L.parsePesos(txt);
    if (!v || v <= 0) return aviso('Escribí el importe del descuento', 'mal');
    desc = { tipo: '$', valor: v };
  }
  const pct = c.subtotal ? (L.descuentoEnPesos(desc, c.subtotal) * 100) / c.subtotal : 0;
  if (!puede('descuento_libre') && pct > CFG().topeDescuento + 1e-9) return aviso(`Tu tope de descuento es ${CFG().topeDescuento} %`, 'mal');
  S.carrito.desc = desc;
  guardarCarrito();
  cerrarModal();
  refrescarVenta();
};
ACC.sacarDescuento = () => { S.carrito.desc = null; guardarCarrito(); cerrarModal(); refrescarVenta(); };

// ── Cobrar ──
ACC.cobrar = () => {
  const c = calcular();
  if (!c.lineas.length) return aviso('Primero tocá algún producto', 'mal');
  if (c.faltaPrecio) return aviso('Hay productos sin precio: tocalos en la venta para ponérselo', 'mal');
  if (!turnoAbierto()) return abrir('abrirCaja', { despues: 'cobrar' });
  if (modal() && modal().tipo === 'carrito') S.modales.pop();
  abrir('cobrar', { destino: 'venta', total: c.total, pagos: [] });
};
MOD.cobrar = (m) => {
  const pagado = suma(m.pagos, (p) => p.monto);
  const resta = m.total - pagado;
  const medios = mediosActivos().filter((x) => x.id !== 'efectivo' && (x.id !== 'cuenta' || m.destino === 'venta' || m.destino === 'saldo'));
  const sug = L.sugerenciasEfectivo(resta);
  const efectivo = mediosActivos().some((x) => x.id === 'efectivo');
  return `${cab(esc(m.titulo || 'Cobrar'), m.sub ? esc(m.sub) : '')}
  <div class="cobrar-total"><span>${m.pagos.length ? 'Falta cobrar' : 'Total'}</span><strong>${fmt$(resta)}</strong></div>
  ${m.pagos.length ? `<div class="pagos-hechos">${m.pagos.map((p, i) => `<div class="fila"><span>${esc(nombreMedio(p.medio))}</span><span>${fmt$(p.monto)} <button type="button" class="link" data-a="quitarPago" data-x="${i}">Quitar</button></span></div>`).join('')}</div>` : ''}
  ${efectivo ? `<h3>Efectivo: ¿con cuánto paga?</h3>
  <div class="botones-2">
    <button type="button" class="btn btn-grande" data-a="pagoEfectivo" data-x="${resta}">Justo</button>
    ${sug.map((v) => `<button type="button" class="btn btn-grande" data-a="pagoEfectivo" data-x="${v}">${fmt$(v)}</button>`).join('')}
    <button type="button" class="btn btn-grande" data-a="pagoOtroMonto">Otro monto</button>
  </div>` : ''}
  <h3>Otros medios</h3>
  <div class="botones-2">${medios.map((x) => `<button type="button" class="btn btn-grande" data-a="pagoMedio" data-x="${x.id}">${esc(x.nombre)}</button>`).join('')}</div>
  <button type="button" class="btn btn-xl mt" data-a="dividirPago">Dividir el pago (dos medios)</button>
  ${m.destino === 'saldo' && m.entregar ? '<button type="button" class="btn btn-xl mt" data-a="entregarDebiendo">Entregar sin cobrar (queda en su cuenta)</button>' : ''}`;
};
ACC.quitarPago = (i) => { modal().pagos.splice(Number(i), 1); renderModal(true); };
ACC.pagoEfectivo = (x) => {
  const m = modal();
  const resta = m.total - suma(m.pagos, (p) => p.monto);
  const entregado = Number(x);
  if (entregado >= resta) {
    m.pagos.push({ medio: 'efectivo', monto: resta, entregado, vuelto: entregado - resta });
    return terminarCobro();
  }
  m.pagos.push({ medio: 'efectivo', monto: entregado, entregado, vuelto: 0 });
  renderModal(true);
};
ACC.pagoOtroMonto = () => abrir('otroMonto');
MOD.otroMonto = () => {
  const m = S.modales[S.modales.length - 2];
  const resta = m.total - suma(m.pagos, (p) => p.monto);
  return `${cab('Efectivo', `Falta cobrar ${fmt$(resta)}`)}
  <form data-f="otroMonto">
    <label class="campo"><span>¿Con cuánto paga?</span><input type="text" name="monto" inputmode="decimal" required autofocus autocomplete="off" placeholder="$" data-in="vueltoVivo"></label>
    <p class="vuelto-vivo" id="vuelto-vivo"></p>
    <p class="sub">Si paga una parte en efectivo y el resto con otro medio, poné solo lo que da en efectivo.</p>
    <button class="btn btn-pri btn-xl">Listo</button>
  </form>`;
};
INP.vueltoVivo = (v) => {
  const m = S.modales[S.modales.length - 2];
  const resta = m.total - suma(m.pagos, (p) => p.monto);
  const x = L.parsePesos(v);
  const el = $('#vuelto-vivo');
  if (!el) return;
  el.textContent = x === null ? '' : x >= resta ? `Vuelto: ${fmt$(x - resta)}` : `Queda por cobrar: ${fmt$(resta - x)}`;
};
FRM.otroMonto = (fd) => {
  const x = L.parsePesos(fd.get('monto'));
  if (!x || x <= 0) return aviso('Escribí cuánto te da', 'mal');
  cerrarModal();
  ACC.pagoEfectivo(String(x));
};
ACC.pagoMedio = (id) => {
  const m = modal();
  const resta = m.total - suma(m.pagos, (p) => p.monto);
  if (id === 'cuenta' && m.destino === 'saldo') {
    const v = DB.get(m.ventaId);
    if (!v.clienteId) return aviso('Para dejarlo en la cuenta, el trabajo tiene que tener el nombre del cliente', 'mal');
    m.pagos.push({ medio: 'cuenta', monto: resta });
    return terminarCobro();
  }
  if (id === 'cuenta') {
    abrir('elegirCliente', { alElegir: (cli) => { cerrarModal(); const mm = modal(); mm.cuenta = cli; mm.pagos.push({ medio: 'cuenta', monto: resta }); terminarCobro(); } });
    return;
  }
  m.pagos.push({ medio: id, monto: resta });
  terminarCobro();
};
ACC.dividirPago = () => abrir('pagoParcial');
MOD.pagoParcial = () => {
  const m = S.modales[S.modales.length - 2];
  const resta = m.total - suma(m.pagos, (p) => p.monto);
  return `${cab('Dividir el pago', `Falta cobrar ${fmt$(resta)}`)}
  <form data-f="pagoParcial">
    <label class="campo"><span>Medio de pago</span><select name="medio">${mediosActivos().filter((x) => x.id !== 'cuenta').map((x) => `<option value="${x.id}">${esc(x.nombre)}</option>`).join('')}</select></label>
    <label class="campo"><span>¿Cuánto paga con ese medio?</span><input type="text" name="monto" inputmode="decimal" required autofocus autocomplete="off" placeholder="$"></label>
    <button class="btn btn-pri btn-xl">Agregar este pago</button>
  </form>`;
};
FRM.pagoParcial = (fd) => {
  const m = S.modales[S.modales.length - 2];
  const resta = m.total - suma(m.pagos, (p) => p.monto);
  const monto = L.parsePesos(fd.get('monto'));
  const medio = fd.get('medio');
  if (!monto || monto <= 0) return aviso('Escribí el importe', 'mal');
  if (monto > resta && medio !== 'efectivo') return aviso(`No puede pagar más de ${fmt$(resta)} con ese medio`, 'mal');
  cerrarModal();
  if (medio === 'efectivo') return ACC.pagoEfectivo(String(monto));
  m.pagos.push({ medio, monto });
  if (monto >= resta) return terminarCobro();
  renderModal(true);
};
ACC.entregarDebiendo = () => {
  const m = modal();
  const v = DB.get(m.ventaId);
  if (!v.clienteId) return aviso('Para dejarlo en la cuenta, el trabajo tiene que tener cliente con nombre', 'mal');
  DB.editar(v.id, (x) => { x.aCuenta = true; });
  cerrarModal();
  cambiarEstadoTrabajo(v.id, 'entregado');
  aviso('Entregado. El saldo quedó en la cuenta del cliente.');
};

function terminarCobro() {
  const m = modal();
  const resta = m.total - suma(m.pagos, (p) => p.monto);
  if (resta > 0) return renderModal(true);
  if (m.destino === 'venta') {
    const c = calcular();
    const cuenta = m.cuenta || null;
    const pagos = m.pagos.filter((p) => p.medio !== 'cuenta');
    const venta = registrarVenta(c, pagos, { clienteId: cuenta ? cuenta.id : null, cliente: cuenta ? { nombre: cuenta.nombre, tel: cuenta.tel } : null, aCuenta: !!cuenta });
    const vuelto = suma(pagos, (p) => p.vuelto || 0);
    S.carrito = { lineas: [], desc: null, presupuestoId: null };
    guardarCarrito();
    S.modales = [];
    abrir('listo', { ventaId: venta.id, vuelto });
    refrescarVenta();
  } else if (m.destino === 'saldo') {
    const v = DB.get(m.ventaId);
    const t = turnoAbierto();
    const pagos = m.pagos.filter((p) => p.medio !== 'cuenta');
    for (const p of pagos) {
      DB.guardar({ id: uid(), tipo: 'cobro', turnoId: t.id, fecha: Date.now(), por: S.usuario.id, medio: p.medio, monto: p.monto, entregado: p.entregado || null, vuelto: p.vuelto || null, ventaId: v.id, clienteId: v.clienteId || null, concepto: 'saldo' });
    }
    if (m.pagos.some((p) => p.medio === 'cuenta')) DB.editar(v.id, (x) => { x.aCuenta = true; });
    const vuelto = suma(pagos, (p) => p.vuelto || 0);
    S.modales = [];
    if (m.entregar) cambiarEstadoTrabajo(v.id, 'entregado', true);
    abrir('listo', { ventaId: v.id, vuelto, titulo: m.entregar ? 'Cobrado y entregado' : 'Saldo cobrado' });
    render();
  } else if (m.destino === 'cuenta') {
    const t = turnoAbierto();
    for (const p of m.pagos) {
      DB.guardar({ id: uid(), tipo: 'cobro', turnoId: t.id, fecha: Date.now(), por: S.usuario.id, medio: p.medio, monto: p.monto, entregado: p.entregado || null, vuelto: p.vuelto || null, ventaId: null, clienteId: m.clienteId, concepto: 'cuenta' });
    }
    const vuelto = suma(m.pagos, (p) => p.vuelto || 0);
    S.modales = [];
    render();
    abrir('listoSimple', { titulo: 'Pago registrado', vuelto });
  }
}

function siguienteNumero(prefijo) {
  const d = { ...(Almacen.meta('dispositivo') || nuevoDispositivo()) };
  const campo = prefijo ? 'np' : 'n';
  d[campo] = (d[campo] || 0) + 1;
  Almacen.setMeta('dispositivo', d);
  return `${prefijo ? prefijo + '-' : ''}${d.tag}-${String(d[campo]).padStart(4, '0')}`;
}

function registrarVenta(c, pagos, extra) {
  const x = extra || {};
  const t = turnoAbierto();
  const ahora = Date.now();
  const venta = {
    id: uid(),
    tipo: 'venta',
    numero: siguienteNumero(),
    turnoId: t ? t.id : null,
    caja: t ? t.caja : null,
    por: S.usuario.id,
    fecha: ahora,
    items: c.lineas.map((l) => ({ pid: l.pid || null, nombre: l.nombre, cant: l.cant, precio: l.precio, base: l.base, costo: l.costo, subtotal: l.subtotal, escala: l.escala ? l.escala.desde : null, categoria: l.pid && DB.get(l.pid) ? DB.get(l.pid).categoria : null })),
    subtotal: c.subtotal,
    descuento: c.descuento,
    total: c.total,
    estado: 'valida',
    clienteId: x.clienteId || null,
    cliente: x.cliente || null,
    aCuenta: !!x.aCuenta,
    presupuestoId: S.carrito.presupuestoId || null,
  };
  if (x.trabajo) venta.trabajo = x.trabajo;
  DB.guardar(venta);
  for (const p of pagos) {
    if (!p.monto) continue;
    DB.guardar({ id: uid(), tipo: 'cobro', turnoId: t.id, fecha: ahora, por: S.usuario.id, medio: p.medio, monto: p.monto, entregado: p.entregado || null, vuelto: p.vuelto || null, ventaId: venta.id, clienteId: venta.clienteId, concepto: x.concepto || 'venta' });
  }
  for (const l of c.lineas) {
    const p = l.pid ? DB.get(l.pid) : null;
    if (p && p.clase === 'producto') DB.guardar({ id: uid(), tipo: 'stockmov', productoId: p.id, cantidad: -l.cant, motivo: 'venta', ventaId: venta.id, por: S.usuario.id, fecha: ahora });
  }
  if (S.carrito.presupuestoId) DB.editar(S.carrito.presupuestoId, (pr) => { pr.estado = 'aceptado'; pr.ventaId = venta.id; });
  return venta;
}

// ── Venta lista ──
MOD.listo = (m) => {
  const v = DB.get(m.ventaId);
  return `<div class="listo">
    <div class="listo-ok" aria-hidden="true">✓</div>
    <h2>${esc(m.titulo || (v.trabajo ? 'Trabajo guardado' : 'Venta guardada'))}</h2>
    <p class="sub">N° ${esc(v.numero)} · ${fmt$(v.total)}${v.trabajo ? ` · Saldo ${fmt$(saldoDe(v))}` : ''}</p>
    ${m.vuelto ? `<div class="vuelto-caja"><span>Vuelto</span><strong class="vuelto">${fmt$(m.vuelto)}</strong></div>` : ''}
    <div class="botones-2 mt">
      <button type="button" class="btn btn-grande" data-a="mandarComprobante" data-x="${v.id}">${ICON.whatsapp} WhatsApp</button>
      <button type="button" class="btn btn-grande" data-a="imprimirVenta" data-x="${v.id}">${ICON.imprimir} Imprimir</button>
    </div>
    <button type="button" class="btn btn-pri btn-xl mt" data-a="cerrarModal" autofocus>${S.pantalla === 'vender' ? 'Nueva venta' : 'Listo'}</button>
  </div>`;
};
MOD.listoSimple = (m) => `<div class="listo"><div class="listo-ok" aria-hidden="true">✓</div><h2>${esc(m.titulo)}</h2>
  ${m.vuelto ? `<div class="vuelto-caja"><span>Vuelto</span><strong class="vuelto">${fmt$(m.vuelto)}</strong></div>` : ''}
  <button type="button" class="btn btn-pri btn-xl mt" data-a="cerrarModal" autofocus>Listo</button></div>`;

function textoComprobante(v) {
  const n = CFG().negocio;
  const cobros = (cobrosPorVenta().get(v.id) || []).filter((c) => c.concepto !== 'devolucion');
  const l = [];
  l.push(`*${n.nombre}*`);
  l.push([n.direccion, n.ciudad].filter(Boolean).join(' · '));
  l.push('');
  l.push(`${v.trabajo ? 'Trabajo' : 'Comprobante'} N° ${v.numero} · ${fechaHora(v.fecha)}`);
  if (v.cliente && v.cliente.nombre) l.push(`Cliente: ${v.cliente.nombre}`);
  l.push('');
  for (const it of v.items) l.push(`${fmtCant(it.cant)} × ${it.nombre}: ${fmt$(it.subtotal)}`);
  if (v.descuento) l.push(`Descuento: -${fmt$(v.descuento)}`);
  l.push(`*Total: ${fmt$(v.total)}*`);
  if (cobros.length) l.push('Pagado: ' + cobros.map((p) => `${nombreMedio(p.medio)} ${fmt$(p.monto)}`).join(' · '));
  const vuelto = suma(cobros, (p) => p.vuelto || 0);
  if (vuelto) l.push(`Vuelto: ${fmt$(vuelto)}`);
  if (v.trabajo) {
    const saldo = saldoDe(v);
    l.push(saldo ? `*Saldo a pagar al retirar: ${fmt$(saldo)}*` : 'Está todo pagado.');
    if (v.trabajo.entrega) l.push(`Para retirar: ${diaIso(v.trabajo.entrega)} (${L.desdeIso(v.trabajo.entrega).toLocaleDateString('es-AR')})`);
    if (v.trabajo.notas) l.push(`Detalle: ${v.trabajo.notas}`);
  } else if (v.aCuenta) {
    l.push(`Queda en la cuenta corriente: ${fmt$(saldoDe(v))}`);
  }
  if (v.estado === 'anulada') l.push('*VENTA ANULADA*');
  l.push('');
  l.push(n.pie || 'Documento no válido como factura.');
  if (n.horario) l.push(`Horario: ${n.horario}`);
  return l.join('\n');
}
function htmlComprobante(v) {
  const n = CFG().negocio;
  const cobros = (cobrosPorVenta().get(v.id) || []).filter((c) => c.concepto !== 'devolucion');
  const vuelto = suma(cobros, (p) => p.vuelto || 0);
  return `<div class="tk-centro"><strong>${esc(n.nombre)}</strong><br>${esc(n.direccion)}${n.ciudad ? ' · ' + esc(n.ciudad) : ''}<br>${esc(n.whatsapp || '')}</div>
  <hr><div>${v.trabajo ? 'Trabajo' : 'Comprobante'} N° ${esc(v.numero)}<br>${fechaHora(v.fecha)} · ${esc(nombreEmp(v.por))}${v.cliente && v.cliente.nombre ? `<br>Cliente: ${esc(v.cliente.nombre)}` : ''}</div><hr>
  ${v.items.map((it) => `<div>${esc(fmtCant(it.cant))} × ${esc(it.nombre)}</div><div class="tk-der">${fmt$(it.subtotal)}</div>`).join('')}
  <hr>${v.descuento ? `<div class="tk-fila"><span>Descuento</span><span>-${fmt$(v.descuento)}</span></div>` : ''}
  <div class="tk-fila tk-total"><span>TOTAL</span><span>${fmt$(v.total)}</span></div>
  ${cobros.map((p) => `<div class="tk-fila"><span>${esc(nombreMedio(p.medio))}</span><span>${fmt$(p.entregado || p.monto)}</span></div>`).join('')}
  ${vuelto ? `<div class="tk-fila"><span>Vuelto</span><span>${fmt$(vuelto)}</span></div>` : ''}
  ${v.trabajo ? `<hr><div class="tk-fila"><span>Saldo</span><span>${fmt$(saldoDe(v))}</span></div><div>Retirar: ${esc(diaIso(v.trabajo.entrega))}</div>${v.trabajo.notas ? `<div>${esc(v.trabajo.notas)}</div>` : ''}` : ''}
  ${v.estado === 'anulada' ? '<hr><div class="tk-centro"><strong>ANULADA</strong></div>' : ''}
  <hr><div class="tk-centro">${esc(n.pie || 'Documento no válido como factura.')}</div>`;
}
ACC.mandarComprobante = (id) => {
  const v = DB.get(id);
  abrir('whatsapp', { texto: textoComprobante(v), tel: v.cliente ? v.cliente.tel : '', titulo: 'Mandar el comprobante' });
};
ACC.imprimirVenta = (id) => imprimir(htmlComprobante(DB.get(id)));
MOD.whatsapp = (m) => `${cab(esc(m.titulo || 'Mandar por WhatsApp'))}
  <form data-f="whatsapp">
    <label class="campo"><span>Número de WhatsApp</span><input type="tel" name="tel" value="${esc(m.tel || '')}" autofocus autocomplete="off" placeholder="Ej.: 221 456-7890"></label>
    <p class="sub">Si lo dejás vacío, elegís el contacto en WhatsApp.</p>
    <details class="vista-previa"><summary>Ver el mensaje</summary><pre>${esc(m.texto)}</pre></details>
    <button class="btn btn-pri btn-xl mt">${ICON.whatsapp} Abrir WhatsApp</button>
  </form>`;
FRM.whatsapp = (fd) => {
  const m = modal();
  abrirWhatsApp(fd.get('tel'), m.texto);
  if (m.alMandar) m.alMandar();
  cerrarModal();
};

// ── Clientes en la venta ──
function guardarCliente(nombre, tel) {
  const nom = String(nombre || '').trim();
  const t = String(tel || '').trim();
  if (!nom && !t) return null;
  const car = CFG().negocio.caracteristica;
  const tw = L.telWhatsApp(t, car);
  const clientes = DB.todos('cliente');
  let c = tw ? clientes.find((x) => L.telWhatsApp(x.tel, car) === tw) : null;
  if (!c && nom) c = clientes.find((x) => sinTildes(x.nombre) === sinTildes(nom) && (!t || !x.tel));
  if (c) {
    if ((nom && c.nombre !== nom) || (t && c.tel !== t)) c = DB.editar(c.id, (x) => { if (nom) x.nombre = nom; if (t) x.tel = t; });
    return c;
  }
  return DB.guardar({ id: uid(), tipo: 'cliente', nombre: nom || t, tel: t, nota: '', activo: true });
}
MOD.elegirCliente = (m) => {
  const q = sinTildes(m.q || '');
  const lista = DB.todos('cliente').filter((c) => c.activo !== false && (!q || sinTildes(`${c.nombre} ${c.tel}`).includes(q))).sort((a, b) => a.nombre.localeCompare(b.nombre)).slice(0, 30);
  return `${cab('¿A qué cliente?')}
  <input type="search" id="buscar-cliente" placeholder="Buscar por nombre o teléfono" value="${esc(m.q || '')}" data-in="buscarClienteModal" autocomplete="off" autofocus>
  <div class="lista mt" id="lista-clientes-modal">${lista.map((c) => `<button type="button" class="fila-boton" data-a="elegirCliente" data-x="${c.id}"><span><strong>${esc(c.nombre)}</strong><small>${esc(c.tel || '')}</small></span><span>${saldoCliente(c.id) ? `Debe ${fmt$(saldoCliente(c.id))}` : ''}</span></button>`).join('') || vacio('No hay clientes con ese nombre.')}</div>
  <h3>Cliente nuevo</h3>
  <form data-f="clienteRapido">
    <div class="botones-2"><input type="text" name="nombre" placeholder="Nombre" required autocomplete="off"><input type="tel" name="tel" placeholder="Teléfono" autocomplete="off"></div>
    <button class="btn btn-xl mt">Crear y elegir</button>
  </form>`;
};
INP.buscarClienteModal = (v) => {
  modal().q = v;
  renderModal(true);
  const b = $('#buscar-cliente');
  if (b) { b.focus(); b.setSelectionRange(v.length, v.length); }
};
ACC.elegirCliente = (id) => { const m = modal(); m.alElegir(DB.get(id)); };
FRM.clienteRapido = (fd) => {
  const m = modal();
  const c = guardarCliente(fd.get('nombre'), fd.get('tel'));
  if (!c) return aviso('Escribí el nombre', 'mal');
  m.alElegir(c);
};

// ── Trabajos con seña ──
ACC.nuevoTrabajo = () => {
  const c = calcular();
  if (!c.lineas.length) return aviso('Primero agregá lo que encarga', 'mal');
  if (c.faltaPrecio) return aviso('Hay productos sin precio: tocalos en la venta para ponérselo', 'mal');
  if (modal() && modal().tipo === 'carrito') S.modales.pop();
  abrir('trabajoNuevo', { desdeCarrito: true, total: c.total, entrega: L.sumarDias(hoyISO(), 7), sena: null, medio: 'efectivo' });
};
ACC.trabajoManual = () => abrir('trabajoNuevo', { desdeCarrito: false, total: null, entrega: L.sumarDias(hoyISO(), 7), sena: null, medio: 'efectivo' });
MOD.trabajoNuevo = (m) => {
  const b = m.borrador || {};
  const c = m.desdeCarrito ? calcular() : null;
  const hoy = hoyISO();
  const atajos = [['Hoy', hoy], ['Mañana', L.sumarDias(hoy, 1)], ['En 7 días', L.sumarDias(hoy, 7)], ['15 días hábiles', L.sumarHabiles(hoy, 15)], ['20 días hábiles', L.sumarHabiles(hoy, 20)]];
  const medios = mediosActivos().filter((x) => x.id !== 'cuenta');
  return `${cab('Trabajo con seña', m.desdeCarrito ? `${c.lineas.length} ${c.lineas.length === 1 ? 'producto' : 'productos'} · ${fmt$(c.total)}` : 'Para lo que se entrega otro día')}
  <form data-f="trabajoNuevo" id="form-trabajo">
    ${m.desdeCarrito ? `<div class="resumen-items">${c.lineas.map((l) => `<div class="fila"><span>${esc(fmtCant(l.cant))} × ${esc(l.nombre)}</span><span>${fmt$(l.subtotal)}</span></div>`).join('')}</div>`
    : `<label class="campo"><span>¿Qué encargó?</span><input type="text" name="desc" required value="${esc(b.desc || '')}" placeholder="Ej.: Fotolibro 20×30, 20 hojas" autocomplete="off"></label>
       <label class="campo"><span>Precio total</span><input type="text" name="total" inputmode="decimal" required value="${esc(b.total || '')}" placeholder="$" autocomplete="off"></label>`}
    <div class="botones-2">
      <label class="campo"><span>Nombre del cliente</span><input type="text" name="nombre" required value="${esc(b.nombre || '')}" autocomplete="off" ${m.desdeCarrito ? 'autofocus' : ''}></label>
      <label class="campo"><span>Teléfono</span><input type="tel" name="tel" value="${esc(b.tel || '')}" autocomplete="off" placeholder="Para avisarle"></label>
    </div>
    <label class="campo"><span>¿Para cuándo?</span><input type="date" name="entrega" required value="${esc(b.entrega || m.entrega)}" min="${hoy}"></label>
    <div class="chips envolver">${atajos.map(([n, f]) => `<button type="button" class="chip ${(b.entrega || m.entrega) === f ? 'activo' : ''}" data-a="atajoEntrega" data-x="${f}">${n}</button>`).join('')}</div>
    <label class="campo"><span>Detalle (papel, terminación, lo que haga falta)</span><textarea name="notas" placeholder="Ej.: papel mate, sin borde, tapa rígida">${esc(b.notas || '')}</textarea></label>
    <label class="campo"><span>Seña</span><input type="text" name="sena" inputmode="decimal" value="${esc(b.sena !== undefined ? b.sena : '')}" placeholder="$ (vacío = sin seña)" autocomplete="off"></label>
    ${m.desdeCarrito ? `<div class="chips envolver"><button type="button" class="chip" data-a="atajoSena" data-x="0">Sin seña</button><button type="button" class="chip" data-a="atajoSena" data-x="${Math.round(c.total / 2)}">La mitad (${fmt$(Math.round(c.total / 2))})</button><button type="button" class="chip" data-a="atajoSena" data-x="${c.total}">Todo</button></div>` : ''}
    <label class="campo"><span>¿Cómo paga la seña?</span><select name="medio">${medios.map((x) => `<option value="${x.id}" ${(b.medio || m.medio) === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label>
    <button class="btn btn-pri btn-xl mt">Guardar el trabajo</button>
  </form>`;
};
function leerBorrador(id) {
  const f = document.getElementById(id);
  if (!f) return {};
  const o = {};
  new FormData(f).forEach((v, k) => { o[k] = v; });
  return o;
}
ACC.atajoEntrega = (f) => { const m = modal(); m.borrador = { ...leerBorrador('form-trabajo'), entrega: f }; renderModal(true); };
ACC.atajoSena = (x) => { const m = modal(); m.borrador = { ...leerBorrador('form-trabajo'), sena: Number(x) ? fmt$(Number(x)) : '' }; renderModal(true); };
FRM.trabajoNuevo = (fd) => {
  const m = modal();
  const nombre = String(fd.get('nombre') || '').trim();
  const tel = String(fd.get('tel') || '').trim();
  const entrega = fd.get('entrega');
  const sena = L.parsePesos(fd.get('sena')) || 0;
  const medio = fd.get('medio');
  let c;
  if (m.desdeCarrito) {
    c = calcular();
  } else {
    const desc = String(fd.get('desc') || '').trim();
    const total = L.parsePesos(fd.get('total'));
    if (!desc) return aviso('Escribí qué encargó', 'mal');
    if (total === null || total < 0) return aviso('Escribí el precio total', 'mal');
    c = { lineas: [{ pid: null, nombre: desc, cant: 1, precio: total, base: total, costo: null, subtotal: total, escala: null }], subtotal: total, descuento: 0, total };
  }
  if (!nombre) return aviso('Escribí el nombre del cliente', 'mal');
  if (!entrega) return aviso('Elegí para cuándo es', 'mal');
  if (sena < 0 || sena > c.total) return aviso('La seña no puede ser más que el total', 'mal');
  if (sena > 0 && !turnoAbierto()) {
    m.borrador = leerBorrador('form-trabajo');
    return abrir('abrirCaja', { despues: 'volver' });
  }
  const cli = guardarCliente(nombre, tel);
  const venta = registrarVenta(c, sena > 0 ? [{ medio, monto: sena }] : [], {
    clienteId: cli ? cli.id : null,
    cliente: { nombre, tel },
    concepto: 'sena',
    trabajo: { estado: 'recibido', entrega, notas: String(fd.get('notas') || '').trim(), avisado: null, historial: [{ estado: 'recibido', en: Date.now(), por: S.usuario.id }] },
  });
  if (m.desdeCarrito) {
    S.carrito = { lineas: [], desc: null, presupuestoId: null };
    guardarCarrito();
  }
  S.modales = [];
  render();
  abrir('listo', { ventaId: venta.id, vuelto: 0, titulo: 'Trabajo guardado' });
};

// ── Presupuestos ──
ACC.nuevoPresupuesto = () => {
  const c = calcular();
  if (!c.lineas.length) return aviso('Primero agregá lo que querés presupuestar', 'mal');
  if (c.faltaPrecio) return aviso('Hay productos sin precio: tocalos en la venta para ponérselo', 'mal');
  if (modal() && modal().tipo === 'carrito') S.modales.pop();
  abrir('presupuestoNuevo');
};
MOD.presupuestoNuevo = () => {
  const c = calcular();
  return `${cab('Presupuesto', fmt$(c.total))}
  <form data-f="presupuestoNuevo">
    <div class="resumen-items">${c.lineas.map((l) => `<div class="fila"><span>${esc(fmtCant(l.cant))} × ${esc(l.nombre)}</span><span>${fmt$(l.subtotal)}</span></div>`).join('')}</div>
    <div class="botones-2">
      <label class="campo"><span>Para (nombre)</span><input type="text" name="nombre" autocomplete="off" autofocus></label>
      <label class="campo"><span>Teléfono</span><input type="tel" name="tel" autocomplete="off"></label>
    </div>
    <label class="campo"><span>Vale por</span><select name="dias"><option value="3">3 días</option><option value="7" selected>7 días</option><option value="15">15 días</option><option value="30">30 días</option></select></label>
    <label class="campo"><span>Detalle</span><textarea name="notas" placeholder="Ej.: incluye diseño y 3 correcciones"></textarea></label>
    <button class="btn btn-pri btn-xl">${ICON.whatsapp} Guardar y mandar por WhatsApp</button>
  </form>`;
};
FRM.presupuestoNuevo = (fd) => {
  const c = calcular();
  const nombre = String(fd.get('nombre') || '').trim();
  const tel = String(fd.get('tel') || '').trim();
  const cli = nombre || tel ? guardarCliente(nombre, tel) : null;
  const p = DB.guardar({
    id: uid(),
    tipo: 'presupuesto',
    numero: siguienteNumero('P'),
    fecha: Date.now(),
    por: S.usuario.id,
    items: c.lineas.map((l) => ({ pid: l.pid || null, nombre: l.nombre, cant: l.cant, precio: l.precio, subtotal: l.subtotal })),
    subtotal: c.subtotal,
    descuento: c.descuento,
    total: c.total,
    cliente: { nombre, tel },
    clienteId: cli ? cli.id : null,
    validoHasta: L.sumarDias(hoyISO(), Number(fd.get('dias')) || 7),
    notas: String(fd.get('notas') || '').trim(),
    estado: 'enviado',
  });
  abrirWhatsApp(tel, textoPresupuesto(p));
  S.carrito = { lineas: [], desc: null, presupuestoId: null };
  guardarCarrito();
  S.modales = [];
  render();
  aviso('Presupuesto guardado. Lo ves en Trabajos → Presupuestos.');
};
function textoPresupuesto(p) {
  const n = CFG().negocio;
  const l = [`*${n.nombre}*`, `Presupuesto N° ${p.numero} · ${fechaCorta(p.fecha)}/${new Date(p.fecha).getFullYear()}`];
  if (p.cliente && p.cliente.nombre) l.push(`Para: ${p.cliente.nombre}`);
  l.push('');
  for (const it of p.items) l.push(`${fmtCant(it.cant)} × ${it.nombre}: ${fmt$(it.subtotal)}`);
  if (p.descuento) l.push(`Descuento: -${fmt$(p.descuento)}`);
  l.push(`*Total: ${fmt$(p.total)}*`);
  if (p.notas) l.push(`Detalle: ${p.notas}`);
  l.push(`Vale hasta el ${diaIso(p.validoHasta)}.`);
  l.push('');
  l.push([n.direccion, n.ciudad].filter(Boolean).join(' · '));
  if (n.whatsapp) l.push(`WhatsApp ${n.whatsapp}`);
  return l.join('\n');
}

// ── Leer códigos con la cámara ──
ACC.escanear = () => abrir('escanear', { alLeer: (cod) => { cerrarModal(); if (!buscarPorCodigo(cod)) aviso(`No hay ningún producto con el código ${cod}`, 'mal'); } });
let camara = null;
MOD.escanear = () => {
  setTimeout(iniciarCamara, 60);
  return `${cab('Leer un código')}
  <div class="camara"><video id="video-codigo" playsinline muted></video><div class="marco-codigo"></div></div>
  <p class="sub centro">Apuntá al código de barras.</p>
  <button type="button" class="btn btn-xl" data-a="cerrarCamara">Cancelar</button>`;
};
async function iniciarCamara() {
  const video = $('#video-codigo');
  if (!video || camara) return;
  try {
    const formatos = await BarcodeDetector.getSupportedFormats();
    const det = new BarcodeDetector({ formats: formatos.filter((f) => ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'].includes(f)) });
    camara = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    video.srcObject = camara;
    await video.play();
    const loop = async () => {
      if (!camara || !document.body.contains(video)) return pararCamara();
      try {
        const res = await det.detect(video);
        if (res.length) {
          const cod = res[0].rawValue;
          const m = modal();
          pararCamara();
          if (m && m.alLeer) m.alLeer(cod);
          return;
        }
      } catch (e) { /* sigue intentando */ }
      setTimeout(loop, 250);
    };
    loop();
  } catch (e) {
    pararCamara();
    aviso('No se pudo usar la cámara. Revisá el permiso del navegador.', 'mal');
  }
}
function pararCamara() {
  if (camara) camara.getTracks().forEach((t) => t.stop());
  camara = null;
}
ACC.cerrarCamara = () => { pararCamara(); cerrarModal(); };
