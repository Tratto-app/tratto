/* ════════════════════════════════════════════════════════════════════
   Caja: abrir, gastos, retiros, ingresos y cierre a ciegas.
   ════════════════════════════════════════════════════════════════════ */
const turnosAbiertos = () => DB.todos('turno').filter((t) => t.estado === 'abierto').sort((a, b) => b.abiertoEn - a.abiertoEn);
// La caja donde se cobra ahora. Una caja que ya se contó para cerrar no recibe más plata.
function turnoAbierto() {
  const ts = turnosAbiertos().filter((t) => !t.conteo);
  const caja = Almacen.meta('caja');
  return ts.find((t) => t.caja === caja) || ts[0] || null;
}
const cobrosDeTurno = (t) => DB.todos('cobro').filter((c) => c.turnoId === t.id);
const movsDeTurno = (t) => DB.todos('movcaja').filter((m) => m.turnoId === t.id);
const ventasDeTurno = (t) => DB.todos('venta').filter((v) => v.turnoId === t.id);
const cuentasDe = (t) => L.cuentasTurno(t, cobrosDeTurno(t), movsDeTurno(t).map((m) => ({ ...m, tipo: m.tipoMov })), ventasAnuladas());
function ultimoCierre(caja) {
  return DB.todos('turno').filter((t) => t.estado === 'cerrado' && (!caja || t.caja === caja)).sort((a, b) => (b.cierre ? b.cierre.en : 0) - (a.cierre ? a.cierre.en : 0))[0] || null;
}

PANT.caja = () => {
  const abiertos = turnosAbiertos();
  const verEsperado = puede('esperado');
  if (!abiertos.length) {
    const u = ultimoCierre();
    return `<div class="pagina">
      <h1>Caja</h1>
      <div class="tarjeta centro pad">
        <p class="grande">La caja está cerrada</p>
        <p class="sub">Para vender o cobrar, primero abrila y contá el efectivo con el que arrancás.</p>
        <button type="button" class="btn btn-pri btn-xl" data-a="abrirCaja">Abrí la caja</button>
      </div>
      ${u ? `<div class="tarjeta"><h2>Último cierre</h2><p>${esc(u.caja)} · ${fechaLarga(u.cierre.en)} · cerró ${esc(nombreEmp(u.cierre.por))}</p>
        <p>Quedaron <strong>${fmt$(u.cierre.queda)}</strong> en la caja.${verEsperado ? ` ${etiquetaDiferencia(u.conteo.contado - u.conteo.esperado)}` : ''}</p>
        <button type="button" class="btn" data-a="verCierre" data-x="${u.id}">Ver el resumen</button></div>` : ''}
      ${verEsperado ? '<button type="button" class="btn btn-xl" data-a="ir" data-x="cierres">Cierres anteriores</button>' : ''}
    </div>`;
  }
  return `<div class="pagina">${abiertos.map((t) => vistaTurno(t, verEsperado)).join('')}
    ${verEsperado ? '<button type="button" class="btn btn-xl mt" data-a="ir" data-x="cierres">Cierres anteriores</button>' : ''}</div>`;
};
function etiquetaDiferencia(d) {
  if (d === 0) return '<span class="ok-txt">Dio justo.</span>';
  return d < 0 ? `<span class="mal-txt">Faltaron ${fmt$(-d)}.</span>` : `<span class="aviso-txt">Sobraron ${fmt$(d)}.</span>`;
}
function vistaTurno(t, verEsperado) {
  const cu = cuentasDe(t);
  const ventas = ventasDeTurno(t).filter((v) => v.estado !== 'anulada');
  const propias = puede('ventas_todas') ? null : S.usuario.id;
  const movs = movimientosTurno(t).filter((x) => !propias || x.por === propias);
  const cerrando = !!t.conteo;
  return `<div class="pagina-cab"><h1>Caja ${esc(t.caja)}</h1><span class="estado ${cerrando ? 'estado-en_proceso' : 'estado-listo'}">${cerrando ? 'Cerrándose' : 'Abierta'}</span></div>
  ${cerrando ? '<div class="banda banda-aviso"><span>Ya se contó la plata. Falta terminar el cierre.</span></div>' : ''}
  <div class="tarjeta">
    <p class="sub">Abrió ${esc(nombreEmp(t.abiertoPor))} el ${fechaLarga(t.abiertoEn)} a las ${hora(t.abiertoEn)}${verEsperado ? ` · arrancó con ${fmt$(t.inicial)}` : ''}</p>
    <div class="kpis">
      <div class="kpi"><span>Ventas y trabajos</span><strong>${ventas.length}</strong></div>
      ${verEsperado ? `<div class="kpi"><span>Vendido</span><strong>${fmt$(suma(ventas, (v) => v.total))}</strong></div>
      <div class="kpi kpi-destacado"><span>Efectivo que debería haber</span><strong>${fmt$(cu.esperado)}</strong></div>` : ''}
    </div>
    ${verEsperado ? `<div class="medios">${Object.entries(cu.porMedio).filter(([, v]) => v).map(([m, v]) => `<span class="medio">${esc(nombreMedio(m))}: <strong>${fmt$(v)}</strong></span>`).join('')}${cu.gastosEf ? `<span class="medio">Gastos: <strong>${fmt$(cu.gastosEf)}</strong></span>` : ''}${cu.retiros ? `<span class="medio">Retiros: <strong>${fmt$(cu.retiros)}</strong></span>` : ''}</div>` : '<p class="sub">Lo que debería haber en la caja se ve recién al cerrarla, después de contar la plata.</p>'}
  </div>
  ${cerrando ? '' : `<div class="botones-3">
    <button type="button" class="btn btn-grande" data-a="movCaja" data-x="gasto|${t.id}">Gasto</button>
    <button type="button" class="btn btn-grande" data-a="movCaja" data-x="ingreso|${t.id}">Ingreso</button>
    ${puede('retiro') ? `<button type="button" class="btn btn-grande" data-a="movCaja" data-x="retiro|${t.id}">Retiro</button>` : '<span></span>'}
  </div>`}
  <button type="button" class="btn btn-pri btn-xl mt" data-a="cerrarCaja" data-x="${t.id}">${cerrando ? 'Terminar el cierre' : 'Cerrar la caja'}</button>
  <h2>Movimientos${propias ? ' tuyos' : ''}</h2>
  <div class="lista">${movs.map(filaMovimiento).join('') || vacio('Todavía no hay movimientos.')}</div>`;
}
function movimientosTurno(t) {
  const items = [];
  const ventasIds = new Set();
  for (const v of ventasDeTurno(t)) {
    ventasIds.add(v.id);
    items.push({ tipo: 'venta', fecha: v.fecha, por: v.por, v });
  }
  for (const c of cobrosDeTurno(t)) {
    if (c.ventaId && ventasIds.has(c.ventaId) && c.concepto !== 'devolucion') continue;
    items.push({ tipo: 'cobro', fecha: c.fecha, por: c.por, c });
  }
  for (const m of movsDeTurno(t)) items.push({ tipo: 'mov', fecha: m.fecha, por: m.por, m });
  return items.sort((a, b) => b.fecha - a.fecha);
}
function filaMovimiento(x) {
  if (x.tipo === 'venta') {
    const v = x.v;
    const cobros = (cobrosPorVenta().get(v.id) || []).filter((c) => c.turnoId === v.turnoId && c.concepto !== 'devolucion');
    return `<button type="button" class="fila-boton ${v.estado === 'anulada' ? 'anulada' : ''}" data-a="verVenta" data-x="${v.id}">
      <span><strong>${v.trabajo ? 'Trabajo' : 'Venta'} ${esc(v.numero)}</strong><small>${hora(v.fecha)} · ${esc(nombreEmp(v.por))} · ${v.estado === 'anulada' ? 'ANULADA' : cobros.map((c) => esc(nombreMedio(c.medio))).join(' + ') || (v.aCuenta ? 'Cuenta corriente' : v.trabajo ? 'sin seña' : '')}</small></span>
      <span>${fmt$(v.trabajo ? suma(cobros, (c) => c.monto) : v.total)}${v.trabajo ? `<small>${cobros.some((c) => c.concepto === 'saldo') ? 'cobrado' : 'seña'}</small>` : ''}</span></button>`;
  }
  if (x.tipo === 'cobro') {
    const c = x.c;
    const v = c.ventaId ? DB.get(c.ventaId) : null;
    const que = c.concepto === 'devolucion' ? 'Devolución' : c.concepto === 'cuenta' ? 'Pago de cuenta' : c.concepto === 'sena' ? 'Seña' : 'Saldo de trabajo';
    return `<button type="button" class="fila-boton" ${v ? `data-a="${v.trabajo ? 'verTrabajo' : 'verVenta'}" data-x="${v.id}"` : ''}>
      <span><strong>${que}${v ? ' ' + esc(v.numero) : ''}</strong><small>${hora(c.fecha)} · ${esc(nombreEmp(c.por))} · ${esc(nombreMedio(c.medio))}${c.clienteId && DB.get(c.clienteId) ? ' · ' + esc(DB.get(c.clienteId).nombre) : ''}</small></span>
      <span class="${c.monto < 0 ? 'mal-txt' : ''}">${fmt$(c.monto)}</span></button>`;
  }
  const m = x.m;
  const nom = { gasto: 'Gasto', ingreso: 'Ingreso', retiro: 'Retiro' }[m.tipoMov];
  return `<div class="fila-boton estatica"><span><strong>${nom}${m.categoria ? ' · ' + esc(m.categoria) : ''}</strong><small>${hora(m.fecha)} · ${esc(nombreEmp(m.por))}${m.medio !== 'efectivo' ? ' · ' + esc(nombreMedio(m.medio)) : ''}${m.nota ? ' · ' + esc(m.nota) : ''}</small></span><span class="${m.tipoMov === 'ingreso' ? '' : 'mal-txt'}">${m.tipoMov === 'ingreso' ? '' : '-'}${fmt$(m.monto)}</span></div>`;
}

// ── Abrir ──
ACC.abrirCaja = () => abrir('abrirCaja', { despues: null });
MOD.abrirCaja = (m) => {
  const cajas = CFG().cajas || ['Mostrador'];
  const cerrando = turnosAbiertos().filter((t) => t.conteo);
  if (cerrando.length && cajas.every((c) => turnosAbiertos().some((t) => t.caja === c))) {
    return `${cab('La caja se está cerrando')}
    <p class="grande">Ya se contó la plata de la caja ${esc(cerrando[0].caja)}, pero falta terminar el cierre.</p>
    <p class="sub">Terminá el cierre y después abrí la caja de nuevo para seguir cobrando.</p>
    <button type="button" class="btn btn-pri btn-xl mt" data-a="terminarCierre" data-x="${cerrando[0].id}">Terminar el cierre</button>`;
  }
  const elegida = m.caja || Almacen.meta('caja') || cajas[0];
  const abiertas = new Set(turnosAbiertos().map((t) => t.caja));
  const u = ultimoCierre(elegida);
  return `${cab('Abrí la caja')}
  <form data-f="abrirCaja">
    ${cajas.length > 1 ? `<label class="campo"><span>¿Qué caja?</span><select name="caja" data-ch="elegirCajaAbrir">${cajas.map((c) => `<option ${c === elegida ? 'selected' : ''} ${abiertas.has(c) ? 'disabled' : ''}>${esc(c)}${abiertas.has(c) ? ' (ya está abierta)' : ''}</option>`).join('')}</select></label>` : `<input type="hidden" name="caja" value="${esc(cajas[0])}">`}
    <label class="campo"><span>¿Con cuánto efectivo arrancás?</span><input type="text" name="inicial" inputmode="decimal" required autofocus autocomplete="off" value="${u && u.cierre ? esc(fmt$(u.cierre.queda)) : ''}" placeholder="$"></label>
    ${u && u.cierre ? `<p class="sub">En el último cierre quedaron ${fmt$(u.cierre.queda)}. Si contás otra cosa, poné lo que contás.</p>` : '<p class="sub">Contá la plata que hay en la caja antes de empezar.</p>'}
    <button class="btn btn-pri btn-xl mt">Abrir la caja</button>
  </form>`;
};
CHG.elegirCajaAbrir = (el) => { modal().caja = el.value; renderModal(true); };
ACC.terminarCierre = (id) => { S.modales = []; S.pantalla = 'caja'; render(); ACC.cerrarCaja(id); };
FRM.abrirCaja = (fd) => {
  const m = modal();
  const caja = fd.get('caja');
  const inicial = L.parsePesos(fd.get('inicial'));
  if (inicial === null || inicial < 0) return aviso('Escribí con cuánto efectivo arrancás (puede ser 0)', 'mal');
  if (turnosAbiertos().some((t) => t.caja === caja)) return aviso('Esa caja ya está abierta', 'mal');
  const u = ultimoCierre(caja);
  DB.guardar({ id: uid(), tipo: 'turno', caja, abiertoPor: S.usuario.id, abiertoEn: Date.now(), inicial, sugerido: u && u.cierre ? u.cierre.queda : null, estado: 'abierto', conteo: null, cierre: null, correcciones: [] });
  Almacen.setMeta('caja', caja);
  cerrarModal();
  aviso(`Caja ${caja} abierta`);
  if (m.despues === 'cobrar') return ACC.cobrar();
  if (m.despues === 'volver' || m.despues === 'cerrar') return render();
  render();
};

// ── Gastos, ingresos y retiros ──
ACC.movCaja = (x) => {
  const [tipo, turnoId] = x.split('|');
  if (tipo === 'retiro' && !puede('retiro')) return aviso('No tenés permiso para registrar retiros', 'mal');
  abrir('movCaja', { tipoMov: tipo, turnoId });
};
MOD.movCaja = (m) => {
  const titulo = { gasto: 'Gasto', ingreso: 'Ingreso de plata', retiro: 'Retiro de plata' }[m.tipoMov];
  const ayuda = { gasto: 'Lo que se paga con plata del negocio: cadete, proveedor, insumos…', ingreso: 'Plata que entra a la caja y no es una venta (por ejemplo, cambio que trae el dueño).', retiro: 'Plata que se saca de la caja (por ejemplo, el dueño se lleva una parte).' }[m.tipoMov];
  return `${cab(titulo, ayuda)}
  <form data-f="movCaja">
    <label class="campo"><span>Importe</span><input type="text" name="monto" inputmode="decimal" required autofocus autocomplete="off" placeholder="$"></label>
    ${m.tipoMov === 'gasto' ? `<label class="campo"><span>¿De qué?</span><select name="categoria">${(CFG().categoriasGasto || []).map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>` : ''}
    ${m.tipoMov !== 'retiro' ? `<label class="campo"><span>¿Cómo?</span><select name="medio"><option value="efectivo">Efectivo de la caja</option>${mediosActivos().filter((x) => !['efectivo', 'cuenta'].includes(x.id)).map((x) => `<option value="${x.id}">${esc(x.nombre)} (no toca el efectivo)</option>`).join('')}</select></label>` : ''}
    <label class="campo"><span>Detalle</span><input type="text" name="nota" autocomplete="off" placeholder="${m.tipoMov === 'retiro' ? 'Ej.: se lo lleva Vane' : 'Ej.: cadete a Tolosa'}"></label>
    <button class="btn btn-pri btn-xl">Guardar</button>
  </form>`;
};
FRM.movCaja = (fd) => {
  const m = modal();
  const monto = L.parsePesos(fd.get('monto'));
  if (!monto || monto <= 0) return aviso('Escribí el importe', 'mal');
  const t = DB.get(m.turnoId);
  if (!t || t.estado !== 'abierto' || t.conteo) return aviso('La caja ya se contó para cerrar', 'mal');
  DB.guardar({ id: uid(), tipo: 'movcaja', turnoId: t.id, fecha: Date.now(), por: S.usuario.id, tipoMov: m.tipoMov, categoria: m.tipoMov === 'gasto' ? fd.get('categoria') : null, monto, medio: m.tipoMov === 'retiro' ? 'efectivo' : fd.get('medio'), nota: String(fd.get('nota') || '').trim() });
  cerrarModal();
  render();
  aviso({ gasto: 'Gasto guardado', ingreso: 'Ingreso guardado', retiro: 'Retiro guardado' }[m.tipoMov]);
};

// ── Cierre a ciegas ──
ACC.cerrarCaja = (id) => {
  const t = DB.get(id);
  if (!t || t.estado !== 'abierto') return aviso('Esa caja ya está cerrada', 'mal');
  abrir('cierre', { id, fijo: !!t.conteo, billetes: {}, sueltos: '' });
};
MOD.cierre = (m) => {
  const t = DB.get(m.id);
  if (!t) return `${cab('Cerrar la caja')}${vacio('No se encontró la caja.')}`;
  if (!t.conteo) {
    const billetes = CFG().billetes || [];
    return `${cab(`Cerrar la caja · ${esc(t.caja)}`, 'Contá la plata billete por billete')}
    <form data-f="conteo" id="form-conteo">
      <div class="conteo">${billetes.map((b) => `<div class="conteo-fila">
          <span class="conteo-billete">${fmt$(b)}</span>
          <button type="button" class="btn-cant" data-a="billete" data-x="${b}|-1" aria-label="Uno menos de ${fmt$(b)}">−</button>
          <input type="text" inputmode="numeric" name="b${b}" value="${esc(m.billetes[b] || '')}" placeholder="0" data-in="conteo" aria-label="Billetes de ${fmt$(b)}" autocomplete="off">
          <button type="button" class="btn-cant" data-a="billete" data-x="${b}|1" aria-label="Uno más de ${fmt$(b)}">+</button>
          <span class="conteo-sub" data-vivo="b${b}">${m.billetes[b] ? fmt$(b * m.billetes[b]) : ''}</span>
        </div>`).join('')}
        <label class="conteo-fila conteo-sueltos"><span class="conteo-billete">Monedas y billetes chicos</span><input type="text" inputmode="decimal" name="sueltos" value="${esc(m.sueltos || '')}" placeholder="$ 0" data-in="conteo" autocomplete="off"></label>
      </div>
      <div class="contaste"><span>Contaste</span><strong data-vivo="contado">${fmt$(totalConteo(m))}</strong></div>
      <p class="sub">Lo que debería haber lo ves recién después de confirmar.</p>
      <button class="btn btn-pri btn-xl">Confirmar el conteo</button>
    </form>`;
  }
  const c = t.conteo;
  const r = L.resultadoCierre(c.esperado, c.contado, CFG().topeDiferencia);
  const quedaSug = m.queda !== undefined ? m.queda : fmt$(Math.min(c.contado, t.inicial || 0));
  return `${cab(`Cerrar la caja · ${esc(t.caja)}`)}
  <div class="resultado resultado-${r.estado}">
    <div class="resultado-titulo">${r.estado === 'justo' ? 'DA JUSTO' : r.estado === 'falta' ? `FALTAN ${fmt$(-r.diferencia)}` : `SOBRAN ${fmt$(r.diferencia)}`}</div>
    <div class="fila"><span>Debería haber</span><strong>${fmt$(c.esperado)}</strong></div>
    <div class="fila"><span>Contaste</span><strong>${fmt$(c.contado)}</strong></div>
  </div>
  <form data-f="cerrarTurno" id="form-cierre">
    ${r.estado !== 'justo' ? `<label class="campo"><span>${r.pideExplicacion ? `La diferencia pasa los ${fmt$(CFG().topeDiferencia)}. Contá qué pasó (obligatorio)` : 'Si sabés qué pasó, contalo'}</span><textarea name="explicacion" ${r.pideExplicacion ? 'required' : ''} placeholder="Ej.: le di mal un vuelto">${esc(m.explicacion || '')}</textarea></label>` : ''}
    <label class="campo"><span>¿Cuánto queda en la caja para mañana?</span><input type="text" name="queda" inputmode="decimal" value="${esc(quedaSug)}" data-in="quedaVivo" autocomplete="off"></label>
    <div class="contaste"><span>Se retira</span><strong data-vivo="retira">${fmt$(Math.max(0, c.contado - (L.parsePesos(quedaSug) || 0)))}</strong></div>
    <button class="btn btn-pri btn-xl">Cerrar la caja</button>
  </form>`;
};
function totalConteo(m) {
  return L.sumaConteo(m.billetes, L.parsePesos(m.sueltos) || 0);
}
function leerConteo(m) {
  const f = $('#form-conteo');
  if (!f) return;
  const fd = new FormData(f);
  const b = {};
  for (const v of CFG().billetes || []) {
    const n = parseInt(String(fd.get('b' + v) || '').replace(/\D/g, ''), 10);
    if (n > 0) b[v] = n;
  }
  m.billetes = b;
  m.sueltos = String(fd.get('sueltos') || '');
}
function refrescarConteo(m) {
  for (const v of CFG().billetes || []) {
    const el = document.querySelector(`[data-vivo="b${v}"]`);
    if (el) el.textContent = m.billetes[v] ? fmt$(v * m.billetes[v]) : '';
  }
  const t = document.querySelector('[data-vivo="contado"]');
  if (t) t.textContent = fmt$(totalConteo(m));
}
INP.conteo = () => { const m = modal(); leerConteo(m); refrescarConteo(m); };
ACC.billete = (x) => {
  const [v, d] = x.split('|').map(Number);
  const m = modal();
  leerConteo(m);
  const n = Math.max(0, (m.billetes[v] || 0) + d);
  if (n) m.billetes[v] = n;
  else delete m.billetes[v];
  const inp = document.querySelector(`input[name="b${v}"]`);
  if (inp) inp.value = n || '';
  refrescarConteo(m);
};
INP.quedaVivo = (v) => {
  const t = DB.get(modal().id);
  const el = document.querySelector('[data-vivo="retira"]');
  if (el) el.textContent = fmt$(Math.max(0, t.conteo.contado - (L.parsePesos(v) || 0)));
};
FRM.conteo = async () => {
  const m = modal();
  leerConteo(m);
  const contado = totalConteo(m);
  const boton = $('#form-conteo button:not([type=button])');
  if (boton) { boton.disabled = true; boton.textContent = 'Revisando…'; }
  // Antes de calcular, trae lo vendido desde otros aparatos (si hay internet).
  if (Almacen.meta('nube')) await Promise.race([Almacen.sincronizar(), new Promise((ok) => setTimeout(ok, 5000))]);
  const t = DB.get(m.id);
  if (!t || t.estado !== 'abierto' || t.conteo) { renderModal(true); return; }
  const cu = cuentasDe(t);
  DB.editar(t.id, (x) => { x.conteo = { billetes: m.billetes, sueltos: L.parsePesos(m.sueltos) || 0, contado, esperado: cu.esperado, cuentas: cu, en: Date.now(), por: S.usuario.id, sinInternet: Almacen.estado() !== 'ok' }; });
  m.fijo = true;
  renderModal(false);
};
FRM.cerrarTurno = (fd) => {
  const m = modal();
  const t = DB.get(m.id);
  const c = t.conteo;
  const r = L.resultadoCierre(c.esperado, c.contado, CFG().topeDiferencia);
  const explicacion = String(fd.get('explicacion') || '').trim();
  if (r.pideExplicacion && !explicacion) return aviso('Contá qué pasó con la diferencia', 'mal');
  const queda = L.parsePesos(fd.get('queda'));
  if (queda === null || queda < 0 || queda > c.contado) return aviso(`Lo que queda tiene que estar entre $0 y ${fmt$(c.contado)}`, 'mal');
  DB.editar(t.id, (x) => {
    x.estado = 'cerrado';
    x.cierre = { explicacion, queda, retira: c.contado - queda, en: Date.now(), por: S.usuario.id };
  });
  S.modales = [];
  render();
  abrir('resumenCierre', { id: t.id, recien: true });
};

// ── Resumen del cierre ──
function datosCierre(t) {
  const ventas = ventasDeTurno(t);
  const validas = ventas.filter((v) => v.estado !== 'anulada');
  const cu = t.conteo && t.conteo.cuentas ? t.conteo.cuentas : cuentasDe(t);
  const trabajosTomados = validas.filter((v) => v.trabajo).length;
  const desde = t.abiertoEn;
  const hasta = t.cierre ? t.cierre.en : Date.now();
  const entregados = DB.todos('venta').filter((v) => v.trabajo && (v.trabajo.historial || []).some((h) => h.estado === 'entregado' && h.en >= desde && h.en <= hasta)).length;
  const prox = L.sumarDias(hoyISO(), 1);
  const paraManana = trabajos().filter((v) => ['recibido', 'en_proceso'].includes(v.trabajo.estado) && v.trabajo.entrega <= prox).length;
  const porAgotarse = productosActivos().filter((p) => p.clase !== 'servicio' && p.stockMin > 0 && stockDe(p.id) <= p.stockMin).map((p) => `${p.nombre} (${fmtCant(stockDe(p.id))})`);
  return { ventas, validas, anuladas: ventas.length - validas.length, cu, trabajosTomados, entregados, paraManana, porAgotarse };
}
function textoCierre(t) {
  const d = datosCierre(t);
  const c = t.conteo;
  const dif = c.contado - c.esperado;
  const l = [];
  l.push(`*Cierre ${t.caja} · ${fechaCorta(t.cierre.en)}/${new Date(t.cierre.en).getFullYear()} · ${nombreEmp(t.cierre.por)}*`);
  l.push(`Abrió ${nombreEmp(t.abiertoPor)} a las ${hora(t.abiertoEn)} · cerró a las ${hora(t.cierre.en)}`);
  l.push(`Vendido ${fmt$(suma(d.validas, (v) => v.total))} · ${d.validas.length} ventas y trabajos · ${d.anuladas} anuladas`);
  const medios = Object.entries(d.cu.porMedio).filter(([, v]) => v).map(([m, v]) => `${nombreMedio(m)} ${fmt$(v)}`);
  if (medios.length) l.push(`Cobrado: ${medios.join(' · ')}`);
  if (d.cu.gastosEf || d.cu.gastosOtros) l.push(`Gastos ${fmt$(d.cu.gastosEf + d.cu.gastosOtros)}`);
  if (d.cu.retiros) l.push(`Retiros ${fmt$(d.cu.retiros)}`);
  if (d.cu.ingresosEf) l.push(`Ingresos ${fmt$(d.cu.ingresosEf)}`);
  l.push(`Arrancó con ${fmt$(t.inicial)} · Debía haber ${fmt$(c.esperado)} · Contó ${fmt$(c.contado)}`);
  l.push(dif === 0 ? 'DIO JUSTO' : `${dif < 0 ? 'FALTAN' : 'SOBRAN'} ${fmt$(Math.abs(dif))}${t.cierre.explicacion ? `: "${t.cierre.explicacion}"` : ''}`);
  l.push(`Quedan ${fmt$(t.cierre.queda)} · Se retiran ${fmt$(t.cierre.retira)}`);
  l.push(`Trabajos: ${d.trabajosTomados} tomados · ${d.entregados} entregados · ${d.paraManana} para mañana o atrasados`);
  if (d.porAgotarse.length) l.push(`Por agotarse: ${d.porAgotarse.join(', ')}`);
  for (const corr of t.correcciones || []) l.push(`Corrección (${nombreEmp(corr.por)}): ${fmt$(corr.monto)} · ${corr.motivo}`);
  return l.join('\n');
}
ACC.verCierre = (id) => abrir('resumenCierre', { id });
MOD.resumenCierre = (m) => {
  const t = DB.get(m.id);
  const verTodo = puede('esperado') || m.recien;
  const dif = t.conteo.contado - t.conteo.esperado;
  return `${cab(m.recien ? 'Caja cerrada' : `Cierre ${esc(t.caja)}`, `${fechaLarga(t.cierre.en)} · cerró ${esc(nombreEmp(t.cierre.por))}`)}
  ${verTodo ? `<div class="resultado resultado-${dif === 0 ? 'justo' : dif < 0 ? 'falta' : 'sobra'}"><div class="resultado-titulo">${dif === 0 ? 'DIO JUSTO' : dif < 0 ? `FALTARON ${fmt$(-dif)}` : `SOBRARON ${fmt$(dif)}`}</div></div>
  <pre class="resumen-texto">${esc(textoCierre(t))}</pre>
  ${puede('esperado') && cuentasDe(t).esperado !== t.conteo.esperado ? `<p class="banda banda-aviso">Después de contar llegaron movimientos de otro aparato. Con ellos, debería haber habido ${fmt$(cuentasDe(t).esperado)}.</p>` : ''}` : '<p>Listo, la caja quedó cerrada.</p>'}
  <div class="botones-2 mt">
    <button type="button" class="btn btn-grande" data-a="mandarCierre" data-x="${t.id}">${ICON.whatsapp} Mandar al dueño</button>
    <button type="button" class="btn btn-grande" data-a="imprimirCierre" data-x="${t.id}">${ICON.imprimir} Imprimir</button>
  </div>
  ${puede('config') && !m.recien ? `<button type="button" class="btn btn-xl mt" data-a="corregirCierre" data-x="${t.id}">Agregar una corrección</button>` : ''}
  <button type="button" class="btn btn-pri btn-xl mt" data-a="cerrarModal">Listo</button>`;
};
ACC.mandarCierre = (id) => abrirWhatsApp(CFG().whatsappResumen || '', textoCierre(DB.get(id)));
ACC.imprimirCierre = (id) => imprimir(`<pre class="tk-pre">${esc(textoCierre(DB.get(id)).replace(/\*/g, ''))}</pre>`);
ACC.corregirCierre = (id) => abrir('corregirCierre', { id });
MOD.corregirCierre = () => `${cab('Corrección del cierre', 'El cierre original no se toca: la corrección queda anotada aparte.')}
  <form data-f="corregirCierre">
    <label class="campo"><span>Importe (en negativo si faltaba)</span><input type="text" name="monto" inputmode="decimal" required autofocus autocomplete="off" placeholder="Ej.: 1000 o -1000"></label>
    <label class="campo"><span>Motivo</span><input type="text" name="motivo" required autocomplete="off" placeholder="Ej.: apareció el billete en el cajón"></label>
    <button class="btn btn-pri btn-xl">Guardar la corrección</button>
  </form>`;
FRM.corregirCierre = (fd) => {
  const m = modal();
  const monto = L.parsePesos(fd.get('monto'));
  if (monto === null) return aviso('Escribí el importe', 'mal');
  DB.editar(m.id, (t) => { t.correcciones = [...(t.correcciones || []), { monto, motivo: String(fd.get('motivo') || '').trim(), en: Date.now(), por: S.usuario.id }]; });
  cerrarModal();
  renderModal(true);
  aviso('Corrección guardada');
};

PANT.cierres = () => {
  const lista = DB.todos('turno').filter((t) => t.estado === 'cerrado').sort((a, b) => b.cierre.en - a.cierre.en).slice(0, 120);
  return `<div class="pagina">
    <div class="pagina-cab"><h1>Cierres de caja</h1><button type="button" class="btn" data-a="ir" data-x="caja">Volver a la caja</button></div>
    <div class="lista">${lista.map((t) => {
      const dif = t.conteo.contado - t.conteo.esperado;
      return `<button type="button" class="fila-boton" data-a="verCierre" data-x="${t.id}"><span><strong>${fechaLarga(t.cierre.en)} · ${esc(t.caja)}</strong><small>Cerró ${esc(nombreEmp(t.cierre.por))} a las ${hora(t.cierre.en)}${(t.correcciones || []).length ? ' · con corrección' : ''}${t.cierre.explicacion ? ' · "' + esc(t.cierre.explicacion) + '"' : ''}</small></span><span class="${dif < 0 ? 'mal-txt' : dif > 0 ? 'aviso-txt' : 'ok-txt'}">${dif === 0 ? 'Justo' : (dif < 0 ? 'Faltan ' : 'Sobran ') + fmt$(Math.abs(dif))}</span></button>`;
    }).join('') || vacio('Todavía no hay cierres.')}</div>
  </div>`;
};

// ── Detalle de una venta ──
ACC.verVenta = (id) => {
  const v = DB.get(id);
  if (v && v.trabajo) return abrir('trabajo', { id });
  abrir('venta', { id });
};
MOD.venta = (m) => {
  const v = DB.get(m.id);
  const cobros = (cobrosPorVenta().get(v.id) || []).sort((a, b) => a.fecha - b.fecha);
  const t = v.turnoId ? DB.get(v.turnoId) : null;
  const turnoAbiertoAun = t && t.estado === 'abierto';
  const devuelto = L.devueltoVenta(v.id, cobros);
  return `${cab(`Venta N° ${esc(v.numero)}`, `${fechaHora(v.fecha)} · ${esc(nombreEmp(v.por))}${v.caja ? ' · ' + esc(v.caja) : ''}`)}
  ${v.estado === 'anulada' ? `<div class="banda banda-mal">ANULADA por ${esc(nombreEmp(v.anulacion.por))}: ${esc(v.anulacion.motivo)}</div>` : ''}
  <div class="resumen-items">${v.items.map((it) => `<div class="fila"><span>${esc(fmtCant(it.cant))} × ${esc(it.nombre)}<small> · ${fmt$(it.precio)} c/u</small></span><span>${fmt$(it.subtotal)}</span></div>`).join('')}
    ${v.descuento ? `<div class="fila"><span>Descuento</span><span>-${fmt$(v.descuento)}</span></div>` : ''}
    <div class="fila total"><span>Total</span><span>${fmt$(v.total)}</span></div></div>
  <h3>Pagos</h3>
  <div class="resumen-items">${cobros.map((c) => `<div class="fila"><span>${esc(nombreMedio(c.medio))}${c.concepto === 'devolucion' ? ' · devolución' : ''}${c.vuelto ? ` · pagó ${fmt$(c.entregado)}, vuelto ${fmt$(c.vuelto)}` : ''}</span><span>${fmt$(c.monto)}</span></div>`).join('') || `<div class="fila"><span>${v.aCuenta ? 'A cuenta corriente' : 'Sin pagos'}</span><span></span></div>`}</div>
  ${v.cliente && v.cliente.nombre ? `<p class="sub">Cliente: ${esc(v.cliente.nombre)}${v.aCuenta ? ' · a cuenta corriente' : ''}</p>` : ''}
  <div class="botones-2 mt">
    <button type="button" class="btn btn-grande" data-a="mandarComprobante" data-x="${v.id}">${ICON.whatsapp} Comprobante</button>
    <button type="button" class="btn btn-grande" data-a="imprimirVenta" data-x="${v.id}">${ICON.imprimir} Imprimir</button>
  </div>
  ${v.estado !== 'anulada' ? `
    ${turnoAbiertoAun && !t.conteo && puede('anular') && !devuelto ? `<button type="button" class="btn btn-peligro btn-xl mt" data-a="anularVenta" data-x="${v.id}">Anular la venta</button>` : ''}
    ${puede('cancelar') && devuelto < v.total ? `<button type="button" class="btn btn-xl mt" data-a="devolucion" data-x="${v.id}">Devolver plata</button>` : ''}
    ${!turnoAbiertoAun && puede('anular') ? '<p class="sub">Esta venta es de una caja ya cerrada: no se anula, se hace una devolución.</p>' : ''}` : ''}`;
};
ACC.anularVenta = (id) => abrir('anular', { id });
MOD.anular = (m) => {
  const v = DB.get(m.id);
  return `${cab(`Anular la venta ${esc(v.numero)}`, fmt$(v.total))}
  <form data-f="anular">
    <label class="campo"><span>¿Por qué se anula?</span><input type="text" name="motivo" required autofocus autocomplete="off" placeholder="Ej.: se cargó dos veces"></label>
    <p class="sub">La plata cobrada sale de las cuentas de esta caja y los productos vuelven al stock.</p>
    <button class="btn btn-peligro btn-xl">Anular</button>
  </form>`;
};
FRM.anular = (fd) => {
  const m = modal();
  const v = DB.get(m.id);
  const t = v.turnoId ? DB.get(v.turnoId) : null;
  if (!puede('anular')) return aviso('No tenés permiso para anular', 'mal');
  if (!t || t.estado !== 'abierto') return aviso('La caja de esa venta ya cerró: hacé una devolución', 'mal');
  if (t.conteo) return aviso('Ya se contó la plata de esa caja: hacé una devolución', 'mal');
  const motivo = String(fd.get('motivo') || '').trim();
  if (!motivo) return aviso('Escribí el motivo', 'mal');
  DB.editar(v.id, (x) => { x.estado = 'anulada'; x.anulacion = { por: S.usuario.id, en: Date.now(), motivo }; });
  for (const it of v.items) {
    const p = it.pid ? DB.get(it.pid) : null;
    if (p && p.clase === 'producto') DB.guardar({ id: uid(), tipo: 'stockmov', productoId: p.id, cantidad: it.cant, motivo: 'anulación', ventaId: v.id, por: S.usuario.id, fecha: Date.now() });
  }
  S.modales = [];
  render();
  aviso('Venta anulada');
};
ACC.devolucion = (id) => {
  if (!turnoAbierto()) return abrir('abrirCaja', { despues: 'cerrar' });
  abrir('devolucion', { id });
};
MOD.devolucion = (m) => {
  const v = DB.get(m.id);
  const cobros = cobrosPorVenta().get(v.id) || [];
  const maximo = pagadoDe(v) - L.devueltoVenta(v.id, cobros);
  return `${cab(`Devolver plata · venta ${esc(v.numero)}`, `Se puede devolver hasta ${fmt$(maximo)}`)}
  <form data-f="devolucion">
    <label class="campo"><span>¿Cuánto se devuelve?</span><input type="text" name="monto" inputmode="decimal" required autofocus value="${esc(fmt$(maximo))}" autocomplete="off"></label>
    <label class="campo"><span>¿Cómo?</span><select name="medio">${mediosActivos().filter((x) => x.id !== 'cuenta').map((x) => `<option value="${x.id}">${esc(x.nombre)}</option>`).join('')}</select></label>
    <label class="campo"><span>Motivo</span><input type="text" name="motivo" required autocomplete="off" placeholder="Ej.: la copia salió con una falla"></label>
    ${v.items.some((it) => it.pid && DB.get(it.pid) && DB.get(it.pid).clase === 'producto') ? '<label class="check"><input type="checkbox" name="stock" checked> Los productos vuelven al stock</label>' : ''}
    <button class="btn btn-pri btn-xl mt">Devolver</button>
  </form>`;
};
FRM.devolucion = (fd) => {
  const m = modal();
  const v = DB.get(m.id);
  const cobros = cobrosPorVenta().get(v.id) || [];
  const maximo = pagadoDe(v) - L.devueltoVenta(v.id, cobros);
  const monto = L.parsePesos(fd.get('monto'));
  if (!monto || monto <= 0 || monto > maximo) return aviso(`El importe tiene que ser entre $1 y ${fmt$(maximo)}`, 'mal');
  const t = turnoAbierto();
  DB.guardar({ id: uid(), tipo: 'cobro', turnoId: t.id, fecha: Date.now(), por: S.usuario.id, medio: fd.get('medio'), monto: -monto, ventaId: v.id, clienteId: v.clienteId || null, concepto: 'devolucion', nota: String(fd.get('motivo') || '').trim() });
  if (fd.get('stock')) {
    for (const it of v.items) {
      const p = it.pid ? DB.get(it.pid) : null;
      if (p && p.clase === 'producto') DB.guardar({ id: uid(), tipo: 'stockmov', productoId: p.id, cantidad: it.cant, motivo: 'devolución', ventaId: v.id, por: S.usuario.id, fecha: Date.now() });
    }
  }
  S.modales = [];
  render();
  aviso('Devolución guardada');
};
