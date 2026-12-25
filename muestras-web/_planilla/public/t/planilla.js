// Planilla de productos: lista, cambio rápido de precio y de stock, ficha con fotos, y ajustes.
import {
  MAX, agotado, claveFoto, conCartel, escapar, fechaCorta, hoy, leerColores, leerNumero, leerTalles, miles, normalizar,
  leerMedidas, ofertaVigente, palabras, paraTienda, pesos, quedan, redondear, seCuenta, srcFoto, textoTalles,
} from './comun.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LLAVE = 'planilla-clave';
const BORRADOR = 'planilla-borrador';
const DE_A = 60;
const EQUIS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M4 4l16 16M20 4 4 20"/></svg>';
const CAMARA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.2A1.7 1.7 0 0 1 5.7 6.5h2l1.3-2h6l1.3 2h2A1.7 1.7 0 0 1 20 8.2v9.1a1.7 1.7 0 0 1-1.7 1.7H5.7A1.7 1.7 0 0 1 4 17.3Z"/><circle cx="12" cy="12.7" r="3.4"/></svg>';

const memoria = {
  leer(k) { try { return localStorage.getItem(k); } catch { return null; } },
  poner(k, v) { try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch { return false; } },
  sacar(k) { try { localStorage.removeItem(k); } catch { /* sin memoria */ } },
};
const e = { clave: '', negocio: {}, productos: [], ajustes: {}, revision: 0, deshacer: null, filtro: '', busca: '', categoria: '', ver: DE_A, vencida: false };
const pal = () => palabras(e.negocio.medida);

/* ---------- Pedidos al servidor ---------- */
class ErrorApi extends Error {
  constructor(estado, mensaje, campo) { super(mensaje); this.estado = estado; this.campo = campo; }
}
async function api(ruta, { metodo = 'GET', cuerpo, tipo = 'application/json' } = {}) {
  let r;
  try {
    r = await fetch('/api/' + ruta, {
      method: metodo,
      cache: 'no-store',
      headers: { ...(e.clave ? { Authorization: 'Bearer ' + e.clave } : {}), ...(cuerpo ? { 'Content-Type': tipo } : {}) },
      body: cuerpo && tipo === 'application/json' ? JSON.stringify(cuerpo) : cuerpo,
      signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined,
    });
  } catch {
    throw new ErrorApi(0, 'No hay conexión. Fijate la señal y probá de nuevo.');
  }
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) throw new ErrorApi(r.status, (d && d.error) || 'No se pudo completar. Probá de nuevo en unos segundos.', d && d.campo);
  return d;
}

function aplicar(r, accion) {
  e.revision = r.revision;
  e.deshacer = r.deshacer ?? null;
  if (r.ajustes) e.ajustes = r.ajustes;
  if (r.productos) e.productos = r.productos;
  else if (r.eliminado) e.productos = e.productos.filter(p => p.id !== r.eliminado);
  else if (r.producto) {
    const resto = e.productos.filter(p => p.id !== r.producto.id);
    e.productos = r.nuevo || accion === 'primero' ? [r.producto, ...resto] : e.productos.map(p => (p.id === r.producto.id ? r.producto : p));
  }
  pintar();
}

async function recargar() {
  const d = await api('gestion');
  Object.assign(e, { negocio: d.negocio, ajustes: d.negocio.ajustes, productos: d.productos, revision: d.revision, deshacer: d.deshacer });
  pintar();
}

/* Manda un cambio desde una hoja: bloquea el botón, muestra el error al lado y devuelve la respuesta. */
async function mandar(cuerpo, hoja, boton) {
  const caja = $('[data-error]', hoja); const texto = boton.textContent;
  $$('[aria-invalid]', hoja).forEach(x => x.removeAttribute('aria-invalid'));
  if (caja) caja.textContent = '';
  boton.disabled = true; boton.textContent = 'Guardando…';
  try {
    const r = await api('gestion', { metodo: 'POST', cuerpo });
    aplicar(r, cuerpo.accion);
    return r;
  } catch (error) {
    if (error.estado === 401) { hoja.close(); claveVencida(); return null; }
    if (error.estado === 409) {
      await recargar().catch(() => {});
      if (hoja.alChocar) hoja.alChocar(); else { hoja.close(); avisar(error.message, { mal: true }); }
      return null;
    }
    marcarError(hoja, error.message, error.campo);
    return null;
  } finally { boton.disabled = false; boton.textContent = texto; }
}
function marcarError(hoja, mensaje, campo) {
  const caja = $('[data-error]', hoja);
  if (caja) caja.textContent = mensaje;
  const input = campo && $(`[name="${campo}"]`, hoja);
  if (input) {
    input.closest('details')?.setAttribute('open', '');
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  } else if (caja) caja.scrollIntoView({ block: 'nearest' });
}

/* ---------- Avisos y hojas ---------- */
let relojAviso;
function avisar(texto, { deshacer = false, mal = false } = {}) {
  const a = $('#aviso');
  clearTimeout(relojAviso);
  a.className = 'aviso ver' + (mal ? ' mal' : '');
  a.innerHTML = `<span>${escapar(texto)}</span>${deshacer && e.deshacer ? '<button type="button">Deshacer</button>' : ''}`;
  $('button', a)?.addEventListener('click', ev => deshacerUltimo(ev.currentTarget));
  relojAviso = setTimeout(() => { a.className = 'aviso' + (mal ? ' mal' : ''); }, mal ? 9000 : deshacer ? 8000 : 4000);
}

let numeroHoja = 0;
function abrirHoja({ titulo, cuerpo, pie = '', clase = '', cerrable = () => true, alCerrar }) {
  const d = document.createElement('dialog');
  const id = `hoja-${numeroHoja += 1}`;
  d.className = `hoja ${clase}`;
  d.setAttribute('aria-labelledby', id);
  d.innerHTML = `<form novalidate autocomplete="off">
    <header class="hoja-cab"><h2 id="${id}">${escapar(titulo)}</h2><button type="button" class="cerrar" data-cerrar aria-label="Cerrar">${EQUIS}</button></header>
    <div class="hoja-cuerpo">${cuerpo}</div>
    ${pie ? `<footer class="hoja-pie">${pie}</footer>` : ''}
  </form>`;
  const cerrar = () => { if (cerrable()) d.close(); };
  d.addEventListener('cancel', ev => { if (!cerrable()) ev.preventDefault(); });
  d.addEventListener('mousedown', ev => { if (ev.target === d && !clase.includes('ficha')) cerrar(); });
  d.addEventListener('click', ev => { if (ev.target.closest('[data-cerrar]')) cerrar(); });
  d.addEventListener('submit', ev => ev.preventDefault());
  d.addEventListener('input', ev => {
    if (!ev.target.hasAttribute('aria-invalid')) return;
    ev.target.removeAttribute('aria-invalid');
    const caja = $('[data-error]', d); if (caja) caja.textContent = '';
  });
  d.addEventListener('close', () => { d.remove(); if (alCerrar) alCerrar(); });
  document.body.append(d);
  $$('input[data-plata]', d).forEach(conMiles);
  d.showModal();
  return d;
}

function preguntar({ titulo, texto, si, no = 'Cancelar', peligro = false }) {
  return new Promise(resolver => {
    let respuesta = false;
    const d = abrirHoja({
      titulo,
      cuerpo: `<p>${escapar(texto)}</p>`,
      pie: `<button type="button" class="btn btn-linea" data-cerrar>${escapar(no)}</button><button type="submit" class="btn ${peligro ? 'btn-peligro' : 'btn-prim'}">${escapar(si)}</button>`,
      alCerrar: () => resolver(respuesta),
    });
    d.addEventListener('submit', () => { respuesta = true; d.close(); });
  });
}

/* Pone los puntos de los miles mientras se escribe, sin mover el cursor. */
function conMiles(input) {
  const formato = () => {
    const desde = input.value.slice(input.selectionStart ?? input.value.length).replace(/\D/g, '').length;
    const numeros = input.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 8);
    input.value = numeros ? miles(Number(numeros)) : '';
    let i = input.value.length;
    for (let faltan = desde; faltan > 0 && i > 0; i -= 1) if (/\d/.test(input.value[i - 1])) faltan -= 1;
    if (document.activeElement === input) input.setSelectionRange(i, i);
  };
  input.addEventListener('input', formato);
  if (input.value) formato();
}
const plata = (nombre, valor, extra = '') => `<span class="plata"><input name="${nombre}" data-plata inputmode="numeric" enterkeyhint="done" value="${valor == null ? '' : miles(valor)}" ${extra}></span>`;

/* ---------- Lista ---------- */
const FILTROS = {
  agotados: ['agotados', p => p.activo && agotado(p)],
  sinprecio: ['sin precio', p => p.activo && p.precio == null],
  ocultos: ['ocultos', p => !p.activo],
};

function estadoStock(p) {
  if (agotado(p)) return ['no', 'Agotado'];
  const n = quedan(p);
  const faltan = p.talles.filter(t => t.s === 0);
  if (n != null) return [n <= 3 ? 'poco' : 'hay', n === 1 ? 'Queda 1' : `Quedan ${miles(n)}`];
  if (faltan.length) return ['poco', faltan.length === 1 ? `Falta ${pal().el} ${faltan[0].t}` : `Faltan ${faltan.length} ${pal().varios}`];
  return ['hay', 'Hay stock'];
}

function visibles() {
  const palabras = normalizar(e.busca).split(/\s+/).filter(Boolean);
  return e.productos.filter(p => (!e.filtro || FILTROS[e.filtro][1](p)) && (!e.categoria || p.categoria === e.categoria)
    && palabras.every(w => normalizar(`${p.nombre} ${p.detalle} ${p.categoria}`).includes(w)));
}

function fila(p) {
  const foto = p.fotos[0]; const oferta = ofertaVigente(p); const [clase, stock] = estadoStock(p); const nombre = escapar(p.nombre);
  const datos = [p.detalle, textoTalles(p.talles, e.negocio.medida)].filter(Boolean).join(' · ');
  const precio = p.precio == null ? 'Poner precio' : (p.desde ? 'desde ' : '') + (oferta ? `${pesos(p.oferta)}<s>${pesos(p.precio)}</s>` : pesos(p.precio));
  const imagen = foto ? conCartel(foto, paraTienda(p), `<img src="${escapar(srcFoto(foto))}" alt="" width="${foto.w || 420}" height="${foto.h || 360}" loading="lazy" decoding="async">`) : 'Sin foto';
  return `<li class="fila${p.activo ? '' : ' oculta'}" data-id="${escapar(p.id)}">
    ${e.clave ? `<button type="button" class="fila-foto${foto && !foto.etq ? ' cubre' : ''}" data-que="editar" aria-hidden="true" tabindex="-1">${imagen}</button>` : `<div class="fila-foto${foto && !foto.etq ? ' cubre' : ''}">${imagen}</div>`}
    <div class="fila-txt"><h3>${nombre}</h3>${datos ? `<p>${escapar(datos)}</p>` : ''}${p.activo ? '' : '<span class="sello">No se muestra en la página</span>'}</div>
    <div class="fila-bot">${e.clave
      ? `<button type="button" class="toque${p.precio == null ? ' falta' : ''}" data-que="precio" aria-label="Precio de ${nombre}: ${p.precio == null ? 'sin cargar' : pesos(oferta ? p.oferta : p.precio)}. Cambiar">${precio}</button>
      <button type="button" class="toque ${clase}" data-que="stock" aria-label="Stock de ${nombre}: ${escapar(stock)}. Cambiar">${escapar(stock)}</button>
      <button type="button" class="toque" data-que="editar" aria-label="Editar ${nombre}">Editar</button>`
      : `<span class="toque">${p.precio == null ? 'A consultar' : precio}</span><span class="toque ${clase}">${escapar(stock)}</span>`}</div>
  </li>`;
}

function pintar() {
  $('#arranque').hidden = true; $('#tablero').hidden = false;
  const cuantos = k => e.productos.filter(FILTROS[k][1]).length;
  if (e.filtro && !cuantos(e.filtro)) e.filtro = '';
  $('#resumen').hidden = !e.clave;
  $('#resumen').innerHTML = [['', e.productos.length, e.productos.length === 1 ? 'producto' : 'productos'], ...Object.keys(FILTROS).map(k => [k, cuantos(k), FILTROS[k][0]])]
    .map(([k, n, t]) => `<button type="button" data-filtro="${k}" aria-pressed="${e.filtro === k}"${k && !n ? ' disabled' : ''}><strong>${miles(n)}</strong><span>${t}</span></button>`).join('');

  const categorias = [...new Set(e.productos.map(p => p.categoria).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  if (!categorias.includes(e.categoria)) e.categoria = '';
  $('#herramientas').hidden = e.productos.length < 7 && categorias.length < 2;
  $('#categoria').hidden = categorias.length < 2;
  $('#categoria').innerHTML = `<option value="">Todas</option>${categorias.map(c => `<option${c === e.categoria ? ' selected' : ''}>${escapar(c)}</option>`).join('')}`;

  const lista = visibles();
  $('#lista').innerHTML = lista.slice(0, e.ver).map(fila).join('');
  $('#ver-mas').hidden = lista.length <= e.ver;
  $('#vacio').hidden = lista.length > 0;
  $('#vacio').textContent = e.productos.length ? 'No hay productos con esa búsqueda.' : e.clave ? 'Todavía no hay productos. Tocá «Agregar producto» para cargar el primero.' : 'Todavía no hay productos.';
  $('#fija').hidden = !e.clave;
  pintarNota();
}

function pintarNota() {
  const n = $('#nota'); let html = '';
  const borrador = e.clave && leerBorrador();
  if (!e.clave) {
    html = e.vencida ? 'Ese link para editar ya no sirve. Pedí uno nuevo a quien te hizo la página.'
      : 'Así ve la lista cualquier persona. Para cambiar precios, stock o productos, abrí tu link privado.';
  } else if (borrador) {
    html = `<p>Tenés «${escapar(borrador.f.nombre || 'un producto')}» sin guardar.</p><button type="button" class="enlace" data-borrador="seguir">Seguir</button><button type="button" class="enlace" data-borrador="tirar">Descartar</button>`;
  }
  n.hidden = !html; n.innerHTML = html;
}

/* ---------- Precio ---------- */
function camposOferta(p) {
  return `<details class="oferta"${p.oferta != null ? ' open' : ''}><summary>Oferta</summary><div class="bloque">
    <label class="campo">Precio de oferta ${plata('oferta', p.oferta)}</label>
    <div class="dos"><label class="campo">Desde<input type="date" name="ofertaDesde" value="${p.ofertaDesde || ''}"></label>
    <label class="campo">Hasta<input type="date" name="ofertaHasta" value="${p.ofertaHasta || ''}"></label></div>
    <p class="ayuda">Las fechas son opcionales. Sin fechas, la oferta sigue hasta que borres el precio.</p></div></details>`;
}
// «desde $…» solo aparece en los negocios que venden por medida (muebles, piletas, cortinas): ahí el precio cambia con el tamaño
const campoDesde = p => (e.negocio.medida || p.desde ? `<label class="llave"><input type="checkbox" role="switch" name="desde"${p.desde ? ' checked' : ''}>Es un precio «desde»</label>` : '');
function ayudaMayor() {
  const a = e.ajustes;
  return a.mayorDesde ? `Desde ${a.mayorDesde} unidades${a.mayorComo === 'modelo' ? ' del mismo modelo' : ', surtido'}. Se cambia en «Más opciones».`
    : 'Desde cuántas unidades se elige en «Más opciones».';
}
function leerPrecios(hoja) {
  const r = {};
  for (const k of ['precio', 'precioMayor', 'oferta']) r[k] = leerNumero($(`[name=${k}]`, hoja).value) || null;
  for (const k of ['ofertaDesde', 'ofertaHasta']) r[k] = (r.oferta != null && $(`[name=${k}]`, hoja).value) || null;
  const llave = $('[name=desde]', hoja); if (llave) r.desde = llave.checked ? 1 : 0;
  return r;
}
function hojaPrecio(p) {
  const d = abrirHoja({
    titulo: p.nombre,
    cuerpo: `<label class="campo grande">Precio ${plata('precio', p.precio, 'autofocus')}</label>
      <p class="ayuda">Si lo dejás vacío, la página dice «Consultá el precio».</p>
      ${campoDesde(p)}
      <label class="campo"><span>Precio por mayor <small>(opcional)</small></span>${plata('precioMayor', p.precioMayor)}</label>
      <p class="ayuda">${escapar(ayudaMayor())}</p>
      ${camposOferta(p)}<p class="error" data-error role="alert"></p>`,
    pie: '<button type="submit" class="btn btn-prim">Guardar precio</button>',
  });
  const primero = $('[name=precio]', d);
  primero.focus(); primero.select();
  d.addEventListener('submit', async () => {
    const r = await mandar({ accion: 'cambiar', id: p.id, v: p.v, cambios: leerPrecios(d) }, d, $('[type=submit]', d));
    if (r) { d.close(); avisar('Precio guardado. Ya se ve en tu página.', { deshacer: true }); }
  });
}

/* ---------- Stock (se usa en la hoja rápida y en la ficha) ---------- */
function editorStock(caja, datos, alCambiar = () => {}) {
  let modo = seCuenta(datos) ? 'cuenta' : 'hay';
  const paso = (nombre, valor, i) => `<div class="paso"><button type="button" data-paso="-1" data-i="${i}" aria-label="Uno menos, ${escapar(nombre)}">−</button><input id="stock-${i}" name="stock" data-i="${i}" inputmode="numeric" maxlength="5" value="${valor ?? ''}" placeholder="–" aria-label="Cuántos quedan, ${escapar(nombre)}"><button type="button" data-paso="1" data-i="${i}" aria-label="Uno más, ${escapar(nombre)}">+</button></div>`;
  const pintarEditor = () => {
    const { talles } = datos;
    const partes = `<div class="partes" role="group" aria-label="Cómo llevás el stock"><button type="button" data-modo="hay" aria-pressed="${modo === 'hay'}">Hay o no hay</button><button type="button" data-modo="cuenta" aria-pressed="${modo === 'cuenta'}">Con cantidades</button></div>`;
    let cuerpo;
    if (modo === 'hay' && talles.length) {
      const nada = talles.every(t => t.s === 0);
      cuerpo = `<p class="ayuda">${e.negocio.medida ? 'Tocá la medida que se terminó. Tocala de nuevo cuando entre.' : 'Tocá el talle que se terminó. Tocalo de nuevo cuando entre.'}</p>
        <div class="talles">${talles.map((t, i) => `<button type="button" class="talle" data-talle="${i}" aria-pressed="${t.s !== 0}" aria-label="${pal().Uno} ${escapar(t.t)}: ${t.s === 0 ? 'no hay' : 'hay'}">${escapar(t.t)}</button>`).join('')}</div>
        <button type="button" class="enlace" data-todos="${nada ? 'hay' : 'no'}">${nada ? `Hay de ${pal().todos}` : e.negocio.medida ? 'Se terminaron todas' : 'Se terminaron todos'}</button>`;
    } else if (modo === 'hay') {
      cuerpo = `<div class="dos-toques"><button type="button" class="si" data-hay="1" aria-pressed="${datos.stock !== 0}">Hay</button><button type="button" class="no" data-hay="0" aria-pressed="${datos.stock === 0}">Se terminó</button></div>`;
    } else {
      cuerpo = `<ul class="contar">${talles.length ? talles.map((t, i) => `<li><label for="stock-${i}">${t.t === 'Único' ? 'Talle único' : `${pal().Uno} ${escapar(t.t)}`}</label>${paso(`${pal().uno} ${t.t}`, t.s, i)}</li>`).join('')
        : `<li><label for="stock-0">Quedan</label>${paso('este producto', datos.stock, 0)}</li>`}</ul>
        <p class="ayuda">Con 0 figura agotado. ${talles.length ? (e.negocio.medida ? 'Las que dejes vacías figuran' : 'Los que dejes vacíos figuran') : 'Si lo dejás vacío, figura'} como que hay.</p>`;
    }
    caja.innerHTML = partes + cuerpo;
  };
  const valor = i => (datos.talles.length ? datos.talles[i].s : datos.stock);
  const poner = (i, n) => { if (datos.talles.length) datos.talles[i].s = n; else datos.stock = n; alCambiar(); };
  const seguirEn = sel => $(sel, caja)?.focus();
  caja.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const { modo: m, talle, todos, hay, paso: suma, i } = b.dataset;
    if (m) {
      if (m === modo) return;
      modo = m;
      if (m === 'hay') {
        datos.talles.forEach(t => { if (t.s) t.s = null; });
        if (datos.stock) datos.stock = null;
        alCambiar();
      }
      pintarEditor(); seguirEn(`[data-modo=${m}]`);
    } else if (talle !== undefined) { poner(Number(talle), valor(Number(talle)) === 0 ? null : 0); pintarEditor(); seguirEn(`[data-talle="${talle}"]`); }
    else if (todos) { datos.talles.forEach(t => { t.s = todos === 'no' ? 0 : null; }); alCambiar(); pintarEditor(); seguirEn('[data-todos]'); }
    else if (hay !== undefined) { poner(0, hay === '1' ? null : 0); pintarEditor(); seguirEn(`[data-hay="${hay}"]`); }
    else if (suma) {
      const n = Math.min(MAX.stock, Math.max(0, (valor(Number(i)) ?? 0) + Number(suma)));
      poner(Number(i), n); $(`#stock-${i}`, caja).value = n;
    }
  });
  caja.addEventListener('input', ev => {
    if (ev.target.name !== 'stock') return;
    const t = ev.target.value.replace(/\D/g, ''); ev.target.value = t;
    poner(Number(ev.target.dataset.i), t === '' ? null : Number(t));
  });
  pintarEditor();
  return { pintar: () => { if (modo === 'hay' && seCuenta(datos)) modo = 'cuenta'; pintarEditor(); } };
}
const copiaStock = p => ({ stock: p.stock, talles: p.talles.map(t => ({ ...t })) });

function hojaStock(p) {
  const datos = copiaStock(p);
  const d = abrirHoja({
    titulo: p.nombre,
    cuerpo: `<div class="bloque" id="editor"></div>${p.talles.length ? '' : `<button type="button" class="enlace" data-talles>Cargar ${e.negocio.medida ? 'las medidas' : 'los talles'} de este producto</button>`}<p class="error" data-error role="alert"></p>`,
    pie: '<button type="submit" class="btn btn-prim">Guardar stock</button>',
  });
  editorStock($('#editor', d), datos);
  $('[data-talles]', d)?.addEventListener('click', () => { d.close(); hojaFicha(p); });
  d.addEventListener('submit', async () => {
    const cambios = p.talles.length ? { talles: datos.talles } : { stock: datos.stock };
    const r = await mandar({ accion: 'cambiar', id: p.id, v: p.v, cambios }, d, $('[type=submit]', d));
    if (r) { d.close(); avisar(agotado(r.producto) ? 'Listo: ahora figura agotado.' : 'Stock guardado.', { deshacer: true }); }
  });
}

/* ---------- Fotos ---------- */
async function abrirImagen(archivo) {
  try { return await createImageBitmap(archivo, { imageOrientation: 'from-image' }); } catch { /* prueba de la otra forma */ }
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image(); img.src = url; await img.decode(); return img;
  } catch { throw new Error('No se pudo abrir esa foto. Probá con otra o sacale una captura de pantalla.'); } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); }
}
async function achicar(img, lado, tope) {
  const ancho = img.naturalWidth || img.width; const alto = img.naturalHeight || img.height;
  const k = Math.min(1, lado / Math.max(ancho, alto));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(ancho * k)); c.height = Math.max(1, Math.round(alto * k));
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
  const exportar = (tipo, q) => new Promise(r => { c.toBlob(r, tipo, q); });
  for (const q of [0.84, 0.74, 0.62, 0.48, 0.34]) {
    let b = await exportar('image/webp', q);
    if (!b || b.type !== 'image/webp') b = await exportar('image/jpeg', q);
    if (b && b.size <= tope) return { blob: b, w: c.width, h: c.height };
  }
  throw new Error('Esa foto es demasiado pesada. Probá con otra.');
}
async function subirFoto(archivo) {
  const img = await abrirImagen(archivo);
  const grande = await achicar(img, 1280, MAX.bytesGrande); const chica = await achicar(img, 560, MAX.bytesChica);
  if (img.close) img.close();
  const cuerpo = new Blob([chica.blob, grande.blob], { type: 'application/octet-stream' });
  return (await api(`foto?w=${grande.w}&h=${grande.h}&chica=${chica.blob.size}`, { metodo: 'POST', cuerpo, tipo: 'application/octet-stream' })).foto;
}

/* ---------- Ficha completa ---------- */
function leerBorrador() {
  try {
    const b = JSON.parse(memoria.leer(BORRADOR));
    return b && Date.now() - b.cuando < 3 * 86400000 ? b : null;
  } catch { return null; }
}
const vacia = () => ({ nombre: '', detalle: '', descripcion: '', categoria: '', precio: null, precioMayor: null, desde: 0, oferta: null, ofertaDesde: null, ofertaHasta: null, talles: [], stock: null, colores: [], fotos: [], activo: true });
const ATAJOS = { numeros: ['35 al 40', '35 al 41', '39 al 44'], talles: ['S al XL', '36 al 46', '1 al 5', 'Único'] };

function hojaFicha(producto, borrador) {
  const f = borrador ? borrador.f : producto ? { ...producto, talles: producto.talles.map(t => ({ ...t })), fotos: [...producto.fotos] } : vacia();
  let id = borrador ? borrador.id : producto ? producto.id : null;
  let v = borrador ? borrador.v : producto ? producto.v : null;
  let tocado = !!borrador; let guardado = false; let subiendo = 0;
  const esCalzado = /número/.test(e.negocio.consulta || '');
  const { medida } = e.negocio; const atajos = medida ? [] : ATAJOS[esCalzado ? 'numeros' : 'talles'];
  const categorias = [...new Set(e.productos.map(p => p.categoria).filter(Boolean))];
  const ofertaP = { oferta: f.oferta, ofertaDesde: f.ofertaDesde, ofertaHasta: f.ofertaHasta };

  const d = abrirHoja({
    titulo: id ? 'Editar producto' : 'Producto nuevo',
    clase: 'ficha',
    cuerpo: `<div class="bloque"><h3 class="titulo-campo">Fotos <small>(hasta ${MAX.fotos})</small></h3><div class="fotos" id="fotos"></div><p class="error" id="error-foto" role="alert"></p></div>
      <label class="campo">Nombre<input name="nombre" maxlength="${MAX.nombre}" value="${escapar(f.nombre)}" placeholder="${esCalzado ? 'Ej.: Zapatillas urbanas' : 'Ej.: Jean mom'}" autocapitalize="sentences"></label>
      <label class="campo"><span>Detalle <small>(una línea)</small></span><input name="detalle" maxlength="${MAX.detalle}" value="${escapar(f.detalle)}" placeholder="${medida ? 'Ej.: Madera de paraíso, lustre natural' : esCalzado ? 'Ej.: Negras, con cordones' : 'Ej.: Tiro alto, azul clásico'}" autocapitalize="sentences"></label>
      <div class="dos"><label class="campo">Precio ${plata('precio', f.precio)}</label><label class="campo">Por mayor ${plata('precioMayor', f.precioMayor, 'placeholder="Opcional"')}</label></div>
      ${campoDesde(f)}
      ${camposOferta(ofertaP)}
      <div class="bloque"><h3 class="titulo-campo">${pal().Varios}</h3><div class="fichas" id="talles"></div>
        <div class="sumar"><input id="talle-nuevo" maxlength="80" placeholder="Ej.: ${medida ? '1,20 x 0,80; 1,40 x 0,80' : esCalzado ? '35 al 40' : 'S al XL, o 38, 40, 42'}" aria-label="Agregar ${pal().varios}" autocapitalize="${medida ? 'none' : 'characters'}" enterkeyhint="done"><button type="button" class="btn btn-linea" id="sumar-talle">Agregar</button></div>
        <div class="fichas" id="atajos">${atajos.map(a => `<button type="button" class="atajo" data-atajo="${a}">${a}${a === '36 al 46' ? ' (pares)' : ''}</button>`).join('')}</div></div>
      <div class="bloque"><h3 class="titulo-campo">Stock</h3><div class="bloque" id="editor"></div></div>
      <label class="campo"><span>${medida ? 'Colores o terminaciones' : 'Colores'} <small>(separados con comas)</small></span><input name="colores" maxlength="500" value="${escapar(f.colores.join(', '))}" placeholder="${medida ? 'Ej.: natural, nogal, blanco' : 'Ej.: negro, blanco, beige'}"></label>
      <label class="campo"><span>Categoría <small>(opcional)</small></span><input name="categoria" maxlength="${MAX.categoria}" list="categorias" value="${escapar(f.categoria)}" placeholder="${esCalzado ? 'Ej.: Botas' : 'Ej.: Pantalones'}"></label>
      <datalist id="categorias">${categorias.map(c => `<option value="${escapar(c)}">`).join('')}</datalist>
      <label class="campo"><span>Descripción <small>(opcional)</small></span><textarea name="descripcion" maxlength="${MAX.descripcion}" rows="4" placeholder="Tela, medidas, cómo calza…">${escapar(f.descripcion)}</textarea></label>
      <label class="llave"><input type="checkbox" role="switch" name="activo"${f.activo ? ' checked' : ''}>Mostrar en la página</label>
      ${id ? '<div class="bloque"><button type="button" class="enlace" id="primero">Ponerlo primero en la página</button><button type="button" class="enlace" id="eliminar" style="color:var(--rojo)">Eliminar producto</button></div>' : ''}`,
    pie: `<p class="error" data-error role="alert" style="flex-basis:100%"></p><button type="submit" class="btn btn-prim">${id ? 'Guardar cambios' : 'Agregar producto'}</button>`,
    cerrable: () => { if (!tocado || guardado) return true; salir(); return false; },
    alCerrar: () => pintarNota(),
  });
  $('.hoja-pie', d).style.flexWrap = 'wrap';

  const leer = () => {
    const campo = n => $(`[name=${n}]`, d);
    Object.assign(f, leerPrecios(d), {
      nombre: campo('nombre').value, detalle: campo('detalle').value, descripcion: campo('descripcion').value,
      categoria: campo('categoria').value, colores: leerColores(campo('colores').value), activo: campo('activo').checked,
    });
    return f;
  };
  // El borrador queda en el celular: si el navegador se cierra al sacar una foto, no se pierde nada.
  const anotar = () => { tocado = true; memoria.poner(BORRADOR, JSON.stringify({ id, v, f: { ...leer(), fotos: f.fotos.filter(x => !x.estado).map(({ vista, ...x }) => x) }, cuando: Date.now() })); };
  const salir = async () => {
    if (await preguntar({ titulo: '¿Salir sin guardar?', texto: 'Se pierden los cambios de este producto.', si: 'Salir sin guardar', no: 'Seguir editando', peligro: true })) {
      memoria.sacar(BORRADOR); guardado = true; d.close();
    }
  };

  const stock = editorStock($('#editor', d), f, anotar);
  const pintarTalles = () => {
    $('#talles', d).innerHTML = f.talles.map((t, i) => `<span class="quitable">${escapar(t.t)}<button type="button" data-sacar="${i}" aria-label="Quitar ${pal().el} ${pal().uno} ${escapar(t.t)}">${EQUIS}</button></span>`).join('');
    $('#talles', d).hidden = !f.talles.length; $('#atajos', d).hidden = f.talles.length > 0;
    stock.pintar();
  };
  const sumarTalles = (texto, dos) => {
    const nuevos = (medida ? leerMedidas(texto) : leerTalles(texto, dos)).filter(t => !f.talles.some(x => normalizar(x.t) === normalizar(t)));
    if (!nuevos.length) return;
    if (!f.talles.length) f.stock = null;
    f.talles.push(...nuevos.map(t => ({ t, s: null })));
    f.talles.splice(MAX.talles);
    pintarTalles(); anotar();
  };
  const tomarTalle = () => { const i = $('#talle-nuevo', d); sumarTalles(i.value); i.value = ''; };
  $('#sumar-talle', d).addEventListener('click', () => { tomarTalle(); $('#talle-nuevo', d).focus(); });
  $('#talle-nuevo', d).addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); tomarTalle(); } });
  $('#atajos', d).addEventListener('click', ev => { const a = ev.target.closest('[data-atajo]'); if (a) sumarTalles(a.dataset.atajo, a.dataset.atajo === '36 al 46'); });
  $('#talles', d).addEventListener('click', ev => {
    const b = ev.target.closest('[data-sacar]'); if (!b) return;
    f.talles.splice(Number(b.dataset.sacar), 1); pintarTalles(); anotar();
  });

  const pintarFotos = () => {
    $('#fotos', d).innerHTML = f.fotos.map((x, i) => `<div class="foto${x.estado ? ' subiendo' : ''}"><img src="${escapar(x.vista || srcFoto(x))}" alt="Foto ${i + 1}">
      ${x.estado ? `<span class="estado">${escapar(x.estado)}</span>` : i === 0 ? '<b class="portada">Portada</b>' : `<button type="button" class="portada" data-portada="${i}">Usar de portada</button>`}
      <button type="button" class="quitar" data-quitar="${i}" aria-label="Quitar la foto ${i + 1}"><span>${EQUIS}</span></button></div>`).join('')
      + (f.fotos.length < MAX.fotos ? `<label class="nueva-foto">${CAMARA}Agregar fotos<input type="file" class="sr" id="archivo" accept="image/*" multiple></label>` : '');
  };
  $('#fotos', d).addEventListener('click', ev => {
    const q = ev.target.closest('[data-quitar]'); const p = ev.target.closest('[data-portada]');
    if (q) f.fotos.splice(Number(q.dataset.quitar), 1);
    if (p) f.fotos.unshift(...f.fotos.splice(Number(p.dataset.portada), 1));
    if (q || p) { pintarFotos(); anotar(); }
  });
  $('#fotos', d).addEventListener('change', async ev => {
    if (ev.target.id !== 'archivo') return;
    const archivos = [...ev.target.files].slice(0, MAX.fotos - f.fotos.length); const caja = $('#error-foto', d); caja.textContent = '';
    const nuevas = archivos.map(archivo => ({ archivo, estado: 'Subiendo…', vista: URL.createObjectURL(archivo) }));
    f.fotos.push(...nuevas); subiendo += nuevas.length; pintarFotos();
    for (const n of nuevas) {
      try {
        const lista = await subirFoto(n.archivo);
        const i = f.fotos.indexOf(n); if (i >= 0) f.fotos[i] = { ...lista, vista: n.vista };
      } catch (error) {
        const i = f.fotos.indexOf(n); if (i >= 0) f.fotos.splice(i, 1);
        caja.textContent = error.message;
      }
      subiendo -= 1; pintarFotos(); anotar();
    }
  });

  d.addEventListener('input', ev => { if (ev.target.name && ev.target.name !== 'stock') anotar(); });
  $('#primero', d)?.addEventListener('click', async ev => {
    if (tocado) return marcarError(d, 'Primero guardá los cambios y después movelo.');
    const r = await mandar({ accion: 'primero', id, v }, d, ev.currentTarget);
    if (r) { d.close(); avisar('Ahora aparece primero.', { deshacer: true }); }
  });
  $('#eliminar', d)?.addEventListener('click', async ev => {
    const boton = ev.currentTarget;
    if (!(await preguntar({ titulo: '¿Eliminar este producto?', texto: 'Se saca de la página y de la planilla. Si es por un tiempo, conviene apagar «Mostrar en la página».', si: 'Eliminar', peligro: true }))) return;
    const r = await mandar({ accion: 'eliminar', id, v }, d, boton);
    if (r) { guardado = true; memoria.sacar(BORRADOR); d.close(); avisar('Producto eliminado.', { deshacer: true }); }
  });
  d.alChocar = () => {
    const ahora = e.productos.find(p => p.id === id);
    v = ahora ? ahora.v : null;
    if (!ahora) id = null;
    marcarError(d, ahora ? 'Este producto se cambió desde otro celular mientras lo editabas. Si guardás de nuevo, queda como lo ves acá.' : 'Este producto ya no estaba en la planilla. Si guardás de nuevo, se agrega.');
  };
  d.addEventListener('submit', async () => {
    if ($('#talle-nuevo', d).value.trim()) tomarTalle();
    leer();
    if (f.nombre.trim().length < 2) return marcarError(d, 'Escribí el nombre del producto.', 'nombre');
    if (subiendo) return marcarError(d, 'Esperá un momento: todavía se están subiendo las fotos.');
    const r = await mandar({ accion: 'guardar', producto: { ...f, id: id || undefined, v, fotos: f.fotos.map(claveFoto) } }, d, $('[type=submit]', d));
    if (!r) return;
    guardado = true; memoria.sacar(BORRADOR); d.close();
    if (r.nuevo) { Object.assign(e, { filtro: '', busca: '', categoria: '' }); $('#buscar').value = ''; pintar(); scrollTo({ top: 0 }); }
    avisar(r.nuevo ? 'Producto agregado. Ya se ve en tu página.' : r.producto.activo ? 'Cambios guardados. Ya se ven en tu página.' : 'Guardado. No se muestra en tu página.', { deshacer: true });
  });
  pintarFotos(); pintarTalles();
}

/* ---------- Más opciones ---------- */
async function deshacerUltimo(boton) {
  boton.disabled = true;
  try {
    aplicar(await api('gestion', { metodo: 'POST', cuerpo: { accion: 'deshacer', revision: e.revision } }));
    avisar('Listo, quedó como antes.');
  } catch (error) {
    if (error.estado === 409) await recargar().catch(() => {});
    avisar(error.message, { mal: true });
  }
}

function hojaMas() {
  const op = (que, titulo, texto) => `<li><button type="button" data-op="${que}">${titulo}<small>${escapar(texto)}</small></button></li>`;
  const conPrecio = e.productos.some(p => p.precio != null);
  const d = abrirHoja({
    titulo: 'Más opciones',
    cuerpo: `<ul class="opciones">
      ${e.deshacer ? op('deshacer', 'Deshacer lo último', e.deshacer) : ''}
      ${conPrecio ? op('precios', 'Cambiar todos los precios', 'Subí o bajá por porcentaje, de una sola vez') : ''}
      ${op('ajustes', e.negocio.promos ? 'Promos, venta por mayor y aviso' : e.negocio.surtido ? 'Venta por mayor y aviso' : 'Venta por mayor, mínimo y aviso', e.negocio.promos ? 'Cuánto sale llevando 2 o 3, y un cartel para tu página' : `Desde cuántas unidades${e.negocio.surtido ? '' : ', compra mínima'} y un cartel para tu página`)}
      ${op('compartir', 'Compartir mi página', 'Para mandársela a tus clientes')}
      ${op('inicio', 'Poner la planilla en el inicio', 'Para abrirla como una aplicación')}
      ${op('privado', 'Copiar mi link privado', 'Para entrar desde otro celular o la computadora')}
      ${op('excel', 'Descargar la lista', 'Un archivo para abrir con Excel')}
      ${op('cerrar', 'Salir de la planilla', 'En este celular; tus productos no se tocan')}</ul>`,
  });
  d.addEventListener('click', ev => {
    const b = ev.target.closest('[data-op]'); if (!b) return;
    d.close();
    ({ deshacer: () => deshacerUltimo(b), precios: hojaPrecios, ajustes: hojaAjustes, compartir, inicio: hojaInicio, privado: hojaPrivado, excel: descargar, cerrar: salirDeLaPlanilla })[b.dataset.op]();
  });
}

function hojaPrecios() {
  const lista = visibles(); const parcial = lista.length < e.productos.length;
  let sube = true; let paso = 100;
  const d = abrirHoja({
    titulo: 'Cambiar todos los precios',
    cuerpo: `<div class="partes" role="group" aria-label="Qué hacer"><button type="button" data-sube="1" aria-pressed="true">Aumentar</button><button type="button" data-sube="0" aria-pressed="false">Bajar</button></div>
      <label class="campo grande">Porcentaje<input name="porcentaje" inputmode="decimal" maxlength="5" placeholder="10" style="padding-left:16px"></label>
      <label class="campo">Redondear a<select name="paso"><option value="1">Sin redondear</option><option value="10">$10</option><option value="50">$50</option><option value="100" selected>$100</option><option value="500">$500</option><option value="1000">$1.000</option></select></label>
      ${parcial ? `<label class="radio"><input type="radio" name="cuales" value="lista" checked>Solo los ${lista.length} que estoy viendo</label><label class="radio"><input type="radio" name="cuales" value="todos">Todos los productos</label>` : ''}
      <ul class="previa" id="previa" hidden></ul><p class="error" data-error role="alert"></p>`,
    pie: '<button type="submit" class="btn btn-prim">Cambiar precios</button>',
  });
  const porcentaje = () => { const n = Number($('[name=porcentaje]', d).value.replace(',', '.')); return Number.isFinite(n) && n > 0 ? n * (sube ? 1 : -1) : 0; };
  const cuales = () => ($('[name=cuales]:checked', d)?.value === 'lista' ? lista : e.productos).filter(p => p.precio != null || p.precioMayor != null);
  const ver = () => {
    const x = porcentaje(); const con = cuales().filter(p => p.precio != null); const caja = $('#previa', d);
    caja.hidden = !x || !con.length;
    caja.innerHTML = con.slice(0, 4).map(p => `<li><span>${escapar(p.nombre)}</span><b>${pesos(p.precio)} → ${pesos(redondear(p.precio * (1 + x / 100), paso))}</b></li>`).join('') + (con.length > 4 ? `<li>y ${con.length - 4} más</li>` : '');
  };
  d.addEventListener('click', ev => {
    const b = ev.target.closest('[data-sube]'); if (!b) return;
    sube = b.dataset.sube === '1'; $$('[data-sube]', d).forEach(x => x.setAttribute('aria-pressed', String(x === b))); ver();
  });
  d.addEventListener('input', () => { paso = Number($('[name=paso]', d).value); ver(); });
  $('[name=porcentaje]', d).focus();
  d.addEventListener('submit', async () => {
    const x = porcentaje();
    if (!x || x < -90 || x > 500) return marcarError(d, sube ? 'Poné un porcentaje entre 1 y 500.' : 'Poné un porcentaje entre 1 y 90.', 'porcentaje');
    const r = await mandar({ accion: 'precios', porcentaje: x, paso, ids: cuales().map(p => p.id) }, d, $('[type=submit]', d));
    if (r) { d.close(); avisar(r.tocados === 1 ? 'Se cambió 1 precio.' : `Se cambiaron ${r.tocados} precios.`, { deshacer: true }); }
  });
}

function hojaAjustes() {
  const a = e.ajustes; const conPromos = !!e.negocio.promos; const conMinimo = !conPromos && !e.negocio.surtido;
  const d = abrirHoja({
    titulo: conPromos ? 'Promos, venta por mayor y aviso' : conMinimo ? 'Venta por mayor, mínimo y aviso' : 'Venta por mayor y aviso',
    cuerpo: `${conPromos ? `<fieldset class="bloque"><legend class="titulo-campo">Promos por cantidad</legend>
      ${[0, 1, 2].map(i => `<div class="promo"><label>Llevando<input name="cant${i}" inputmode="numeric" maxlength="2" value="${a.promos?.[i]?.[0] ?? ''}"></label><label>pagás${plata('pago' + i, a.promos?.[i]?.[1])}</label></div>`).join('')}
      <p class="ayuda">Se pueden combinar productos distintos. Dejá en blanco la que no uses.</p></fieldset>` : ''}
      <label class="campo">Precio por mayor desde<input name="mayorDesde" inputmode="numeric" maxlength="3" value="${a.mayorDesde ?? ''}" placeholder="Ej.: 6 unidades"></label>
      <div class="bloque"${e.negocio.surtido ? ' hidden' : ''}><label class="radio"><input type="radio" name="mayorComo" value="surtido"${a.mayorComo !== 'modelo' ? ' checked' : ''}>Surtido: suma modelos distintos</label>
      <label class="radio"><input type="radio" name="mayorComo" value="modelo"${a.mayorComo === 'modelo' ? ' checked' : ''}>Todas del mismo modelo</label></div>
      <p class="ayuda">Cuando el pedido llega a esa cantidad${e.negocio.surtido ? ', aunque sean productos distintos' : ''}, la página cobra el precio por mayor de los productos que lo tengan cargado.</p>
      ${conMinimo ? `<label class="campo"><span>Compra mínima <small>(opcional)</small></span>${plata('minimo', a.minimo)}</label>
      <p class="ayuda">Si la cargás, tu página le avisa al cliente cuánto le falta para llegar.</p>` : ''}
      <label class="campo"><span>Aviso para tu página <small>(opcional)</small></span><input name="aviso" maxlength="${MAX.aviso}" value="${escapar(a.aviso || '')}" placeholder="Ej.: El lunes entra mercadería nueva" autocapitalize="sentences"></label>
      <p class="error" data-error role="alert"></p>`,
    pie: '<button type="submit" class="btn btn-prim">Guardar</button>',
  });
  d.addEventListener('submit', async () => {
    const texto = $('[name=mayorDesde]', d).value.trim(); const n = leerNumero(texto);
    if (texto && (!n || n < 2 || n > 999)) return marcarError(d, 'Poné un número desde 2, o dejalo vacío.', 'mayorDesde');
    const minimo = conMinimo ? leerNumero($('[name=minimo]', d).value) : null;
    if (minimo === undefined || minimo === 0) return marcarError(d, 'Escribí la compra mínima en pesos, o dejala vacía.', 'minimo');
    const ajustes = { mayorDesde: n, mayorComo: $('[name=mayorComo]:checked', d).value, aviso: $('[name=aviso]', d).value, minimo };
    if (conPromos) {
      ajustes.promos = [];
      for (const i of [0, 1, 2]) {
        const cuantos = leerNumero($(`[name=cant${i}]`, d).value); const pagas = leerNumero($(`[name=pago${i}]`, d).value);
        if (!cuantos && !pagas) continue;
        if (!cuantos || cuantos < 2) return marcarError(d, 'Poné desde cuántas unidades vale la promo (2 o más).', `cant${i}`);
        if (!pagas) return marcarError(d, 'Poné cuánto se paga en total con la promo.', `pago${i}`);
        ajustes.promos.push([cuantos, pagas]);
      }
    }
    const r = await mandar({ accion: 'ajustes', ajustes }, d, $('[type=submit]', d));
    if (r) { d.close(); avisar('Guardado. Ya se ve en tu página.', { deshacer: true }); }
  });
}

async function copiar(texto, listo) {
  try { await navigator.clipboard.writeText(texto); avisar(listo); return true; } catch { return false; }
}
async function compartir() {
  const url = location.origin + '/';
  if (navigator.share) {
    try { await navigator.share({ title: e.negocio.nombre, url }); return; } catch (error) { if (error.name === 'AbortError') return; }
  }
  if (!(await copiar(url, 'Link de tu página copiado.'))) hojaLink('Tu página', url, 'Mantené apretado el link para copiarlo.');
}
const linkPrivado = () => `${location.origin}/gestion#editar=${e.clave}`;
function hojaLink(titulo, link, texto) {
  const d = abrirHoja({
    titulo,
    cuerpo: `<p>${escapar(texto)}</p><input class="linea-link" readonly value="${escapar(link)}" aria-label="Link">`,
    pie: '<button type="submit" class="btn btn-prim">Copiar link</button>',
  });
  d.addEventListener('submit', async () => { $('input', d).select(); if (await copiar(link, 'Link copiado.')) d.close(); });
}
const hojaPrivado = () => hojaLink('Mi link privado', linkPrivado(), 'Con este link se pueden cambiar tus productos. Pasáselo solo a quien trabaje con vos.');

function hojaInicio() {
  const iphone = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Mientras se ven los pasos, la dirección lleva la clave: así el ícono abre la planilla ya lista para editar.
  history.replaceState(null, '', '/gestion#editar=' + e.clave);
  abrirHoja({
    titulo: 'Poner la planilla en el inicio',
    cuerpo: `<ol class="instrucciones">${(iphone ? ['Tocá el botón de compartir, abajo en Safari.', 'Elegí «Agregar a inicio».', 'Tocá «Agregar».'] : ['Tocá los tres puntitos del navegador, arriba a la derecha.', 'Elegí «Agregar a la pantalla principal».', 'Tocá «Agregar».']).map(t => `<li>${t}</li>`).join('')}</ol>
      <p class="ayuda">Dejá este cartel abierto mientras lo hacés. Si entraste desde WhatsApp y no aparece la opción, primero abrí la página en ${iphone ? 'Safari' : 'Chrome'}.</p>`,
    alCerrar: () => history.replaceState(null, '', '/gestion'),
  });
}

function descargar() {
  const celda = v => { let t = String(v ?? '').replace(/\r?\n/g, ' '); if (/^[=+\-@\t]/.test(t)) t = "'" + t; return /[;"]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const filas = [['Nombre', 'Detalle', 'Categoría', 'Precio', 'Precio por mayor', 'Precio de oferta', pal().Varios, 'Stock', 'Colores', 'Se muestra', 'Descripción'],
    ...e.productos.map(p => [p.nombre, p.detalle, p.categoria, p.precio, p.precioMayor, p.oferta == null ? '' : `${p.oferta}${p.ofertaHasta ? ` (hasta el ${fechaCorta(p.ofertaHasta)})` : ''}`,
      p.talles.map(t => t.t + (t.s === 0 ? ' (no hay)' : t.s ? ` (${t.s})` : '')).join(', '), estadoStock(p)[1], p.colores.join(', '), p.activo ? 'Sí' : 'No', p.descripcion])];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + filas.map(f => f.map(celda).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  a.download = `productos-${hoy()}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

async function salirDeLaPlanilla() {
  if (!(await preguntar({ titulo: '¿Salir de la planilla?', texto: 'Para volver a entrar desde este celular vas a necesitar tu link privado.', si: 'Salir' }))) return;
  memoria.sacar(LLAVE); memoria.sacar(BORRADOR); location.replace('/gestion'); location.reload();
}

/* ---------- Arranque ---------- */
function luz(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function vestir(n) {
  $('#nombre').textContent = n.nombre; document.title = `Planilla de ${n.nombre}`;
  if (!/^#[0-9a-f]{6}$/i.test(n.acc || '')) return;
  const s = document.documentElement.style;
  s.setProperty('--acc', n.acc);
  s.setProperty('--acc-ink', 1.05 / (luz(n.acc) + 0.05) >= 4.5 ? '#FFFFFF' : '#15181A');
}
/* La vista pública llega resumida: se pasa a la misma forma que usa la lista. */
const desdePublico = p => ({
  ...p, precio: p.antes ?? p.precio, oferta: p.antes ? p.precio : null, colores: p.colores || [], categoria: p.categoria || '',
  talles: p.talles.map(t => ({ t: t.t, s: t.no ? 0 : t.q ?? null })), stock: p.agotado ? 0 : p.quedan ?? null, activo: true,
});
function claveVencida() {
  memoria.sacar(LLAVE); Object.assign(e, { clave: '', vencida: true }); arrancar();
}
function tomarClave() {
  const m = /^#editar=([A-Za-z0-9_-]{43})$/.exec(location.hash);
  if (!m) return memoria.leer(LLAVE) || '';
  // Se guarda en el celular y se saca de la dirección, para que nadie comparta sin querer el link de edición.
  if (memoria.poner(LLAVE, m[1])) history.replaceState(null, '', location.pathname);
  return m[1];
}
async function arrancar() {
  try {
    if (e.clave) { await recargar(); vestir(e.negocio); return; }
    const d = await api('catalogo');
    Object.assign(e, { negocio: d.negocio, ajustes: d.ajustes, productos: d.productos.map(desdePublico) });
    vestir(d.negocio); pintar();
  } catch (error) {
    if (error.estado === 401) return claveVencida();
    const a = $('#arranque'); $('#tablero').hidden = true; a.hidden = false;
    a.innerHTML = `${escapar(error.message)}<br><button type="button" class="btn btn-linea">Probar de nuevo</button>`;
    $('button', a).addEventListener('click', () => { a.textContent = 'Abriendo tu planilla…'; arrancar(); });
  }
}

$('#resumen').addEventListener('click', ev => { const b = ev.target.closest('[data-filtro]'); if (b) { e.filtro = b.dataset.filtro; e.ver = DE_A; pintar(); $(`[data-filtro="${e.filtro}"]`).focus(); } });
$('#buscar').addEventListener('input', ev => { e.busca = ev.target.value; e.ver = DE_A; pintar(); });
$('#categoria').addEventListener('change', ev => { e.categoria = ev.target.value; e.ver = DE_A; pintar(); });
$('#ver-mas').addEventListener('click', () => { e.ver += DE_A; pintar(); });
$('#nuevo').addEventListener('click', () => { const b = leerBorrador(); if (b && !b.id) hojaFicha(null, b); else hojaFicha(); });
$('#mas').addEventListener('click', hojaMas);
$('#nota').addEventListener('click', ev => {
  const b = ev.target.closest('[data-borrador]'); if (!b) return;
  if (b.dataset.borrador === 'tirar') { memoria.sacar(BORRADOR); pintarNota(); } else hojaFicha(null, leerBorrador());
});
$('#lista').addEventListener('click', ev => {
  const b = ev.target.closest('[data-que]'); if (!b) return;
  const p = e.productos.find(x => x.id === b.closest('.fila').dataset.id);
  if (p) ({ precio: hojaPrecio, stock: hojaStock, editar: hojaFicha })[b.dataset.que](p);
});
addEventListener('hashchange', () => { if (/^#editar=/.test(location.hash)) location.reload(); });
// Al volver a la pestaña, trae lo último, salvo que haya algo abierto.
let visto = Date.now();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) visto = Date.now();
  else if (e.clave && Date.now() - visto > 60000 && !$('dialog[open]')) recargar().catch(() => {});
});
// Con el teclado abierto, las hojas quedan arriba del teclado (en iPhone no se acomodan solas).
if (window.visualViewport) {
  const acomodar = () => document.documentElement.style.setProperty('--teclado', `${Math.max(0, Math.round(innerHeight - visualViewport.height - visualViewport.offsetTop))}px`);
  visualViewport.addEventListener('resize', acomodar); visualViewport.addEventListener('scroll', acomodar);
}

e.clave = tomarClave();
arrancar();
