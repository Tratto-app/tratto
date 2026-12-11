/* ════════════════════════════════════════════════════════════════════
   Trabajos con seña (lo que se retira otro día) y presupuestos.
   ════════════════════════════════════════════════════════════════════ */
const ESTADOS = { recibido: 'Recibido', en_proceso: 'En proceso', listo: 'Listo', entregado: 'Entregado', cancelado: 'Cancelado' };
const trabajos = () => DB.todos('venta').filter((v) => v.trabajo && v.estado !== 'anulada');
const abierto = (v) => ['recibido', 'en_proceso', 'listo'].includes(v.trabajo.estado);
const atrasado = (v) => ['recibido', 'en_proceso'].includes(v.trabajo.estado) && v.trabajo.entrega && v.trabajo.entrega < hoyISO();
function descTrabajo(v) {
  const it = v.items || [];
  const txt = it.slice(0, 2).map((x) => (x.cant !== 1 ? `${fmtCant(x.cant)} × ` : '') + x.nombre).join(', ');
  return it.length > 2 ? `${txt} y ${it.length - 2} más` : txt || 'Trabajo';
}
function trabajosFiltrados() {
  const hoy = hoyISO();
  const q = sinTildes(S.busquedaTrabajos.trim());
  let lista = trabajos();
  if (q) {
    lista = lista.filter((v) => sinTildes(`${v.numero} ${v.cliente ? v.cliente.nombre + ' ' + v.cliente.tel : ''} ${descTrabajo(v)} ${v.trabajo.notas || ''}`).includes(q));
  } else {
    const f = S.filtroTrabajos;
    lista = lista.filter((v) => {
      if (f === 'pendientes') return abierto(v);
      if (f === 'hoy') return abierto(v) && v.trabajo.estado !== 'listo' && v.trabajo.entrega === hoy;
      if (f === 'atrasados') return atrasado(v);
      if (f === 'listos') return v.trabajo.estado === 'listo';
      if (f === 'entregados') return ['entregado', 'cancelado'].includes(v.trabajo.estado);
      return true;
    });
  }
  const orden = (v) => (v.trabajo.estado === 'listo' ? '0' : '1') + (v.trabajo.entrega || '9999');
  if (S.filtroTrabajos === 'entregados' && !q) return lista.sort((a, b) => b.actualizado - a.actualizado).slice(0, 100);
  return lista.sort((a, b) => (orden(a) < orden(b) ? -1 : orden(a) > orden(b) ? 1 : a.fecha - b.fecha));
}
PANT.trabajos = () => {
  const todos = trabajos();
  const hoy = hoyISO();
  const n = {
    pendientes: todos.filter(abierto).length,
    hoy: todos.filter((v) => abierto(v) && v.trabajo.estado !== 'listo' && v.trabajo.entrega === hoy).length,
    atrasados: todos.filter(atrasado).length,
    listos: todos.filter((v) => v.trabajo.estado === 'listo').length,
    presupuestos: DB.todos('presupuesto').filter((p) => p.estado === 'enviado').length,
  };
  const filtros = [['pendientes', 'Pendientes'], ['hoy', 'Para hoy'], ['atrasados', 'Atrasados'], ['listos', 'Listos para retirar'], ['entregados', 'Entregados'], ['presupuestos', 'Presupuestos']];
  const lista = S.filtroTrabajos === 'presupuestos' && !S.busquedaTrabajos.trim() ? null : trabajosFiltrados();
  return `<div class="pagina">
    <div class="pagina-cab"><h1>Trabajos</h1><button type="button" class="btn btn-pri" data-a="trabajoManual">+ Nuevo trabajo</button></div>
    <p class="sub">Lo que se encarga y se retira otro día: fotolibros, ampliaciones, gran formato, restauraciones… También se toman desde Vender con el botón "Trabajo con seña".</p>
    <div class="buscador"><input id="buscar-trabajo" type="search" placeholder="Buscar por cliente, teléfono o número" value="${esc(S.busquedaTrabajos)}" data-in="buscarTrabajo" autocomplete="off"></div>
    <div class="chips">${filtros.map(([id, nom]) => `<button type="button" class="chip ${S.filtroTrabajos === id && !S.busquedaTrabajos.trim() ? 'activo' : ''}" data-a="filtroTrabajos" data-x="${id}">${nom}${n[id] ? ` <b class="cuenta${id === 'atrasados' ? ' mal' : ''}">${n[id]}</b>` : ''}</button>`).join('')}</div>
    <div id="lista-trabajos">${lista ? vistaListaTrabajos(lista) : vistaPresupuestos()}</div>
  </div>`;
};
function vistaListaTrabajos(lista) {
  if (!lista.length) return vacio(S.busquedaTrabajos.trim() ? 'No hay trabajos con esa búsqueda.' : 'No hay trabajos acá.');
  return `<div class="tarjetas">${lista.map(tarjetaTrabajo).join('')}</div>`;
}
function tarjetaTrabajo(v) {
  const t = v.trabajo;
  const saldo = saldoDe(v);
  const atr = atrasado(v);
  let acciones = '';
  if (t.estado === 'recibido') acciones = `<button type="button" class="btn btn-chico" data-a="estadoTrabajo" data-x="${v.id}|en_proceso">En proceso</button><button type="button" class="btn btn-chico" data-a="estadoTrabajo" data-x="${v.id}|listo">Listo</button>`;
  else if (t.estado === 'en_proceso') acciones = `<button type="button" class="btn btn-chico" data-a="estadoTrabajo" data-x="${v.id}|listo">Listo</button>`;
  else if (t.estado === 'listo') acciones = `<button type="button" class="btn btn-chico" data-a="avisarTrabajo" data-x="${v.id}">${ICON.whatsapp} Avisar</button><button type="button" class="btn btn-chico btn-pri" data-a="entregarTrabajo" data-x="${v.id}">Entregar</button>`;
  return `<article class="tarjeta tarjeta-trabajo">
    <button type="button" class="tarjeta-toque" data-a="verTrabajo" data-x="${v.id}">
      <span class="tarjeta-cab"><strong>${esc(descTrabajo(v))}</strong><span class="estado estado-${t.estado}">${ESTADOS[t.estado]}</span></span>
      <span class="tarjeta-sub">${esc(v.cliente ? v.cliente.nombre : 'Sin nombre')}${v.cliente && v.cliente.tel ? ' · ' + esc(v.cliente.tel) : ''} · N° ${esc(v.numero)}</span>
      <span class="tarjeta-sub ${atr ? 'atrasado' : ''}">${t.estado === 'entregado' || t.estado === 'cancelado' ? `${ESTADOS[t.estado]} el ${fechaCorta(ultimoCambio(v))}` : `Para ${esc(diaIso(t.entrega))}${atr ? ' · ATRASADO' : ''}`}${t.avisado && t.estado === 'listo' ? ` · avisado ${fechaCorta(t.avisado)}` : ''}</span>
    </button>
    <div class="tarjeta-pie"><span class="${saldo && !(v.aCuenta && t.estado === 'entregado') ? 'saldo' : 'pagado'}">${t.estado === 'cancelado' ? '' : saldo ? (v.aCuenta && t.estado === 'entregado' ? 'En cuenta corriente' : `Saldo ${fmt$(saldo)}`) : 'Pagado'}</span><span class="botones">${acciones}</span></div>
  </article>`;
}
const ultimoCambio = (v) => { const h = v.trabajo.historial || []; return h.length ? h[h.length - 1].en : v.fecha; };
INP.buscarTrabajo = (v) => {
  S.busquedaTrabajos = v;
  const el = $('#lista-trabajos');
  if (el) el.innerHTML = v.trim() ? vistaListaTrabajos(trabajosFiltrados()) : (S.filtroTrabajos === 'presupuestos' ? vistaPresupuestos() : vistaListaTrabajos(trabajosFiltrados()));
};
ACC.filtroTrabajos = (x) => { S.filtroTrabajos = x; S.busquedaTrabajos = ''; render(); };

function cambiarEstadoTrabajo(id, estado, silencioso) {
  const v = DB.editar(id, (x) => {
    x.trabajo.estado = estado;
    x.trabajo.historial = [...(x.trabajo.historial || []), { estado, en: Date.now(), por: S.usuario.id }];
  });
  if (!silencioso) {
    render();
    aviso(`${descTrabajo(v)}: ${ESTADOS[estado].toLowerCase()}`);
  }
  return v;
}
ACC.estadoTrabajo = (x) => {
  const [id, estado] = x.split('|');
  const v = cambiarEstadoTrabajo(id, estado, true);
  if (estado === 'listo' && v.cliente && v.cliente.tel) {
    render();
    abrir('preguntaAviso', { id });
    return;
  }
  render();
  aviso(`${descTrabajo(v)}: ${ESTADOS[estado].toLowerCase()}`);
};
MOD.preguntaAviso = (m) => {
  const v = DB.get(m.id);
  return `${cab('¡Listo!', esc(descTrabajo(v)))}
  <p class="grande">¿Le avisás a ${esc(v.cliente.nombre)} por WhatsApp que ya puede pasar a buscarlo?</p>
  <div class="botones-2 mt"><button type="button" class="btn" data-a="cerrarModal">Después</button><button type="button" class="btn btn-pri" data-a="avisarTrabajo" data-x="${v.id}">${ICON.whatsapp} Avisar</button></div>`;
};
function textoListo(v) {
  const n = CFG().negocio;
  const saldo = saldoDe(v);
  const nombre = v.cliente && v.cliente.nombre ? v.cliente.nombre.split(' ')[0] : '';
  return [
    `¡Hola${nombre ? ' ' + nombre : ''}! Te escribimos de ${n.nombre}.`,
    `Tu pedido (${descTrabajo(v)}) ya está listo para retirar.`,
    saldo ? `Saldo a pagar: ${fmt$(saldo)}.` : 'Ya está todo pagado.',
    `Te esperamos en ${[n.direccion, n.ciudad].filter(Boolean).join(', ')}.`,
    n.horario ? `Horario: ${n.horario}.` : '',
  ].filter(Boolean).join('\n');
}
ACC.avisarTrabajo = (id) => {
  const v = DB.get(id);
  if (modal() && modal().tipo === 'preguntaAviso') cerrarModal();
  abrirWhatsApp(v.cliente ? v.cliente.tel : '', textoListo(v));
  DB.editar(id, (x) => { x.trabajo.avisado = Date.now(); });
  render();
};
ACC.entregarTrabajo = (id) => {
  const v = DB.get(id);
  const saldo = saldoDe(v);
  if (saldo > 0) {
    if (!turnoAbierto()) return abrir('abrirCaja', { despues: 'cerrar' });
    S.modales = [];
    abrir('cobrar', { destino: 'saldo', ventaId: v.id, total: saldo, pagos: [], entregar: true, titulo: 'Cobrar el saldo y entregar', sub: descTrabajo(v) });
    return;
  }
  cerrarTodos();
  cambiarEstadoTrabajo(id, 'entregado');
};
ACC.cobrarSaldo = (id) => {
  const v = DB.get(id);
  const saldo = saldoDe(v);
  if (!saldo) return aviso('No tiene saldo', 'mal');
  if (!turnoAbierto()) return abrir('abrirCaja', { despues: 'cerrar' });
  S.modales = [];
  abrir('cobrar', { destino: 'saldo', ventaId: v.id, total: saldo, pagos: [], entregar: false, titulo: 'Cobrar saldo', sub: descTrabajo(v) });
};

ACC.verTrabajo = (id) => abrir('trabajo', { id });
MOD.trabajo = (m) => {
  const v = DB.get(m.id);
  if (!v) return `${cab('Trabajo')}${vacio('No se encontró.')}`;
  const t = v.trabajo;
  const cobros = (cobrosPorVenta().get(v.id) || []).sort((a, b) => a.fecha - b.fecha);
  const saldo = saldoDe(v);
  const ab = abierto(v);
  return `${cab(`Trabajo N° ${esc(v.numero)}`, `Tomado el ${fechaHora(v.fecha)} por ${esc(nombreEmp(v.por))}`)}
  <div class="ficha">
    <div class="fila"><span>Estado</span><span class="estado estado-${t.estado}">${ESTADOS[t.estado]}</span></div>
    <div class="fila"><span>Cliente</span><strong>${esc(v.cliente ? v.cliente.nombre : '—')}</strong></div>
    ${v.cliente && v.cliente.tel ? `<div class="fila"><span>Teléfono</span><span>${esc(v.cliente.tel)}</span></div>` : ''}
    <div class="fila"><span>Para</span><span class="${atrasado(v) ? 'atrasado' : ''}">${esc(diaIso(t.entrega))} (${L.desdeIso(t.entrega).toLocaleDateString('es-AR')})</span></div>
    ${t.notas ? `<div class="nota-ficha">${esc(t.notas)}</div>` : ''}
  </div>
  <h3>Qué encargó</h3>
  <div class="resumen-items">${v.items.map((it) => `<div class="fila"><span>${esc(fmtCant(it.cant))} × ${esc(it.nombre)}</span><span>${fmt$(it.subtotal)}</span></div>`).join('')}
    ${v.descuento ? `<div class="fila"><span>Descuento</span><span>-${fmt$(v.descuento)}</span></div>` : ''}
    <div class="fila total"><span>Total</span><span>${fmt$(v.total)}</span></div></div>
  <h3>Pagos</h3>
  <div class="resumen-items">${cobros.map((c) => `<div class="fila"><span>${fechaCorta(c.fecha)} · ${esc(nombreMedio(c.medio))} · ${c.concepto === 'sena' ? 'seña' : c.concepto === 'devolucion' ? 'devolución' : 'saldo'}</span><span>${fmt$(c.monto)}</span></div>`).join('') || '<div class="fila"><span>Sin pagos todavía</span><span></span></div>'}
    <div class="fila total"><span>${t.estado === 'cancelado' ? 'Cancelado' : 'Saldo'}</span><span>${t.estado === 'cancelado' ? '' : fmt$(saldo)}</span></div></div>
  ${ab ? `<h3>Cambiar estado</h3><div class="botones-3">${['recibido', 'en_proceso', 'listo'].map((e) => `<button type="button" class="btn ${t.estado === e ? 'btn-pri' : ''}" data-a="estadoDesdeFicha" data-x="${v.id}|${e}">${ESTADOS[e]}</button>`).join('')}</div>` : ''}
  <div class="botones-2 mt">
    ${ab && saldo ? `<button type="button" class="btn btn-grande" data-a="cobrarSaldo" data-x="${v.id}">Cobrar saldo</button>` : ''}
    ${ab ? `<button type="button" class="btn btn-grande btn-pri" data-a="entregarTrabajo" data-x="${v.id}">Entregar</button>` : ''}
    ${ab && v.cliente && v.cliente.tel ? `<button type="button" class="btn btn-grande" data-a="avisarTrabajo" data-x="${v.id}">${ICON.whatsapp} Avisar que está listo</button>` : ''}
    <button type="button" class="btn btn-grande" data-a="mandarComprobante" data-x="${v.id}">${ICON.whatsapp} Comprobante</button>
    <button type="button" class="btn btn-grande" data-a="imprimirVenta" data-x="${v.id}">${ICON.imprimir} Imprimir</button>
    ${ab ? `<button type="button" class="btn btn-grande" data-a="editarTrabajo" data-x="${v.id}">Cambiar fecha o detalle</button>` : ''}
  </div>
  ${ab ? `<button type="button" class="btn btn-peligro btn-xl mt" data-a="cancelarTrabajo" data-x="${v.id}">Cancelar el trabajo</button>` : ''}
  ${(t.historial || []).length ? `<details class="mt"><summary>Historial</summary><div class="resumen-items">${t.historial.map((h) => `<div class="fila"><span>${fechaHora(h.en)} · ${esc(nombreEmp(h.por))}</span><span>${ESTADOS[h.estado]}</span></div>`).join('')}</div></details>` : ''}`;
};
ACC.estadoDesdeFicha = (x) => {
  const [id, estado] = x.split('|');
  cambiarEstadoTrabajo(id, estado, true);
  renderModal(true);
  render();
};
ACC.editarTrabajo = (id) => abrir('editarTrabajo', { id });
MOD.editarTrabajo = (m) => {
  const v = DB.get(m.id);
  return `${cab('Cambiar fecha o detalle')}
  <form data-f="editarTrabajo">
    <label class="campo"><span>¿Para cuándo?</span><input type="date" name="entrega" required value="${esc(v.trabajo.entrega)}"></label>
    <div class="botones-2">
      <label class="campo"><span>Nombre del cliente</span><input type="text" name="nombre" value="${esc(v.cliente ? v.cliente.nombre : '')}" autocomplete="off"></label>
      <label class="campo"><span>Teléfono</span><input type="tel" name="tel" value="${esc(v.cliente ? v.cliente.tel : '')}" autocomplete="off"></label>
    </div>
    <label class="campo"><span>Detalle</span><textarea name="notas">${esc(v.trabajo.notas || '')}</textarea></label>
    <button class="btn btn-pri btn-xl">Guardar</button>
  </form>`;
};
FRM.editarTrabajo = (fd) => {
  const m = modal();
  const nombre = String(fd.get('nombre') || '').trim();
  const tel = String(fd.get('tel') || '').trim();
  const cli = nombre || tel ? guardarCliente(nombre, tel) : null;
  DB.editar(m.id, (x) => {
    x.trabajo.entrega = fd.get('entrega');
    x.trabajo.notas = String(fd.get('notas') || '').trim();
    x.cliente = { nombre, tel };
    if (cli) x.clienteId = cli.id;
  });
  cerrarModal();
  render();
  aviso('Guardado');
};
ACC.cancelarTrabajo = (id) => abrir('cancelarTrabajo', { id });
MOD.cancelarTrabajo = (m) => {
  const v = DB.get(m.id);
  const pagado = pagadoDe(v);
  const puedeDevolver = puede('cancelar');
  return `${cab('Cancelar el trabajo', esc(descTrabajo(v)))}
  <form data-f="cancelarTrabajo">
    <label class="campo"><span>¿Por qué se cancela?</span><input type="text" name="motivo" required autocomplete="off" autofocus placeholder="Ej.: el cliente no lo quiso más"></label>
    ${pagado ? (puedeDevolver ? `
      <p>Dejó pagados <strong>${fmt$(pagado)}</strong>.</p>
      <label class="check"><input type="checkbox" name="devolver" data-ch="mostrarDevolucion"> Devolverle la plata</label>
      <div id="devolucion" class="oculto">
        <label class="campo"><span>¿Cuánto se devuelve?</span><input type="text" name="monto" inputmode="decimal" value="${esc(fmt$(pagado))}" autocomplete="off"></label>
        <label class="campo"><span>¿Cómo?</span><select name="medio">${mediosActivos().filter((x) => x.id !== 'cuenta').map((x) => `<option value="${x.id}">${esc(x.nombre)}</option>`).join('')}</select></label>
      </div>` : `<p class="sub">Dejó pagados ${fmt$(pagado)}. Para devolverle la plata tiene que hacerlo el encargado o el dueño.</p>`) : ''}
    <button class="btn btn-peligro btn-xl mt">Cancelar el trabajo</button>
  </form>`;
};
CHG.mostrarDevolucion = (el) => { const d = $('#devolucion'); if (d) d.classList.toggle('oculto', !el.checked); };
FRM.cancelarTrabajo = (fd) => {
  const m = modal();
  const v = DB.get(m.id);
  const motivo = String(fd.get('motivo') || '').trim();
  if (!motivo) return aviso('Escribí por qué se cancela', 'mal');
  if (fd.get('devolver')) {
    if (!puede('cancelar')) return aviso('No tenés permiso para devolver plata', 'mal');
    const monto = L.parsePesos(fd.get('monto'));
    if (!monto || monto <= 0 || monto > pagadoDe(v)) return aviso('Revisá el importe a devolver', 'mal');
    const t = turnoAbierto();
    if (!t) return abrir('abrirCaja', { despues: 'cerrar' });
    DB.guardar({ id: uid(), tipo: 'cobro', turnoId: t.id, fecha: Date.now(), por: S.usuario.id, medio: fd.get('medio'), monto: -monto, ventaId: v.id, clienteId: v.clienteId || null, concepto: 'devolucion', nota: motivo });
  }
  DB.editar(v.id, (x) => {
    x.trabajo.estado = 'cancelado';
    x.trabajo.motivo = motivo;
    x.trabajo.historial = [...(x.trabajo.historial || []), { estado: 'cancelado', en: Date.now(), por: S.usuario.id }];
  });
  for (const it of v.items) {
    const p = it.pid ? DB.get(it.pid) : null;
    if (p && p.clase === 'producto') DB.guardar({ id: uid(), tipo: 'stockmov', productoId: p.id, cantidad: it.cant, motivo: 'cancelación', ventaId: v.id, por: S.usuario.id, fecha: Date.now() });
  }
  S.modales = [];
  render();
  aviso('Trabajo cancelado');
};

// ── Presupuestos ──
function vistaPresupuestos() {
  const hoy = hoyISO();
  const lista = DB.todos('presupuesto').filter((p) => p.estado === 'enviado').sort((a, b) => b.fecha - a.fecha);
  const viejos = DB.todos('presupuesto').filter((p) => p.estado !== 'enviado').sort((a, b) => b.fecha - a.fecha).slice(0, 20);
  if (!lista.length && !viejos.length) return vacio('Todavía no hay presupuestos. Se arman desde Vender: agregás los productos y tocás "Presupuesto".');
  const tarjeta = (p) => `<article class="tarjeta">
      <div class="tarjeta-cab"><strong>${esc(p.cliente && p.cliente.nombre ? p.cliente.nombre : 'Sin nombre')}</strong><span class="estado ${p.estado === 'aceptado' ? 'estado-listo' : p.estado === 'descartado' ? 'estado-cancelado' : p.validoHasta < hoy ? 'estado-cancelado' : 'estado-en_proceso'}">${p.estado === 'aceptado' ? 'Aceptado' : p.estado === 'descartado' ? 'Descartado' : p.validoHasta < hoy ? 'Vencido' : 'Enviado'}</span></div>
      <div class="tarjeta-sub">N° ${esc(p.numero)} · ${fechaCorta(p.fecha)} · ${p.items.length} ${p.items.length === 1 ? 'producto' : 'productos'} · vale hasta ${esc(diaIso(p.validoHasta))}</div>
      <div class="tarjeta-pie"><strong>${fmt$(p.total)}</strong>${p.estado === 'enviado' ? `<span class="botones">
        <button type="button" class="btn btn-chico" data-a="reenviarPresupuesto" data-x="${p.id}">${ICON.whatsapp} Reenviar</button>
        <button type="button" class="btn btn-chico btn-pri" data-a="presupuestoACarrito" data-x="${p.id}">Aceptado: cobrar</button>
        <button type="button" class="btn btn-chico" data-a="descartarPresupuesto" data-x="${p.id}">Descartar</button></span>` : ''}</div>
    </article>`;
  return `<div class="tarjetas">${lista.map(tarjeta).join('')}</div>${viejos.length ? `<h2>Anteriores</h2><div class="tarjetas">${viejos.map(tarjeta).join('')}</div>` : ''}`;
}
ACC.reenviarPresupuesto = (id) => { const p = DB.get(id); abrirWhatsApp(p.cliente ? p.cliente.tel : '', textoPresupuesto(p)); };
ACC.descartarPresupuesto = (id) => confirmar('¿Descartar este presupuesto?', () => { DB.editar(id, (p) => { p.estado = 'descartado'; }); render(); }, { boton: 'Descartar' });
ACC.presupuestoACarrito = (id) => {
  const p = DB.get(id);
  S.carrito = { lineas: p.items.map((it) => ({ id: uid(), pid: it.pid && DB.get(it.pid) ? it.pid : null, nombre: it.pid && DB.get(it.pid) ? undefined : it.nombre, cant: it.cant, manual: it.precio })), desc: p.descuento ? { tipo: '$', valor: p.descuento } : null, presupuestoId: p.id };
  guardarCarrito();
  S.pantalla = 'vender';
  S.modales = [];
  render();
  aviso('Presupuesto cargado: cobralo o tomalo como trabajo con seña');
};
