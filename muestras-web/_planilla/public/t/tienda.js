// Lo que hace viva a cada página: muestra lo que el negocio cargó en su planilla
// y arma el pedido para mandarlo por WhatsApp. Sin este archivo, la página igual funciona:
// quedan los productos con los que se hizo y el botón de WhatsApp de cada uno.
import { cartel, conCartel, escapar, fechaCorta, miles, normalizar, palabras, pesos, srcFoto, textoTalles, titulo } from './comun.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inicial = JSON.parse($('#catalogo').textContent);
const { tienda } = inicial;
const pal = palabras(tienda.medida); const opcion = tienda.opcion || 'Color'; // en una mesa se elige la terminación
// Los que venden a pedido (muebles, fábricas) no cierran la compra acá: juntan lo que quieren y piden precio.
const TXT = tienda.modo === 'consulta'
  ? { sinPrecio: 'Pedir precio', sumar: 'Sumar a mi consulta', sumado: 'Sumado a tu consulta', ver: 'Ver mi consulta', titulo: 'Mi consulta', mandar: 'Mandar consulta por WhatsApp', hola: `Hola! Quiero pedir precio de esto en ${tienda.nombre}:`, chau: '¿Me pasan precio y tiempo de entrega?', nota: 'Tu nombre, la zona o la medida que buscás…' }
  : { sinPrecio: 'Consultar precio', sumar: 'Sumar al pedido', sumado: 'Sumado a tu pedido', ver: 'Ver mi pedido', titulo: 'Mi pedido', mandar: 'Mandar pedido por WhatsApp', hola: `Hola! Quiero hacer este pedido en ${tienda.nombre}:`, chau: '¿Me confirman si está todo?', nota: 'Tu nombre, si pasás por el local o necesitás envío…' };
const grilla = $('#grilla');
const colsIniciales = grilla.style.getPropertyValue('--cols'); const arInicial = grilla.style.getPropertyValue('--ar');
const DE_A = 24;
const EQUIS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
const WA = '<svg class="ico" aria-hidden="true"><use href="#i-wa"/></svg>';

const memoria = {
  leer(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  poner(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin memoria: sigue igual */ } },
};
let cat = inicial; let traido = 0; let ver = DE_A; let busca = ''; let categoria = '';
let pedido = (memoria.leer('pedido') || []).filter(l => l && typeof l.id === 'string' && l.n > 0);
let nota = memoria.leer('pedido-nota') || '';
const producto = id => cat.productos.find(p => p.id === id);
const wa = texto => `https://wa.me/${tienda.wa}?text=${encodeURIComponent(texto)}`;

const estilos = new Promise(listo => {
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = '/t/tienda.css'; l.onload = listo; l.onerror = listo;
  document.head.append(l);
});

/* ---------- Tarjetas ---------- */
function foto(p, i) {
  const f = p.fotos[0]; const e = cartel(p); const urgente = i < 2 ? '' : ' loading="lazy"';
  if (!f) return `<div class="prod-foto prod-sin">${e && e[1] ? `<span class="insignia ${e[1]}">${e[0]}</span>` : ''}<span>${escapar(p.nombre)}</span></div>`;
  const img = `<img src="${escapar(srcFoto(f))}" width="${f.w || 420}" height="${f.h || 360}" alt="${escapar(p.nombre)}"${urgente} decoding="async">`;
  if (f.etq) return `<div class="prod-foto">${conCartel(f, p, img)}</div>`;
  return `<div class="prod-foto${f.id || f.cubre ? ' cubre' : ''}">${img}${e && e[1] ? `<span class="insignia ${e[1]}">${e[0]}</span>` : ''}</div>`;
}
const desde = p => (p.desde ? 'desde ' : ''); // el precio más bajo: cambia según la medida o el modelo
function precio(p) {
  if (p.precio == null && p.mayor == null) return '';
  const partes = p.precio == null ? `<strong>${pesos(p.mayor)}</strong> <small>por mayor</small>` : `${p.desde ? '<small>desde</small> ' : ''}<strong>${pesos(p.precio)}</strong>${p.antes ? ` <s>${pesos(p.antes)}</s>` : ''}`;
  return `<p class="prod-precio">${partes}</p>`;
}
function tarjeta(p, i) {
  const talles = textoTalles(p.talles.filter(t => !t.no), tienda.medida);
  const accion = p.agotado ? 'Preguntar cuándo entra' : p.precio == null && p.mayor == null ? TXT.sinPrecio : 'Elegir y pedir';
  return `<article class="prod${p.agotado ? ' agotado' : ''}">${foto(p, i)}<div class="prod-info">
    <h3><a class="prod-abrir" href="#p-${escapar(p.id)}" data-abrir="${escapar(p.id)}">${titulo(p.nombre)}</a></h3>
    ${p.detalle ? `<p>${escapar(p.detalle)}</p>` : ''}${talles && !p.agotado ? `<p>${escapar(talles)}</p>` : ''}${precio(p)}
    <span class="prod-link" aria-hidden="true">${accion}<svg class="ico"><use href="#i-flecha"/></svg></span></div></article>`;
}

/* Con fotos nuevas, la grilla toma la forma que tiene la mayoría (parada, cuadrada o acostada). */
function forma(productos) {
  const fotos = productos.map(p => p.fotos[0]).filter(f => f && f.w && f.h);
  if (!fotos.some(f => f.id)) return arInicial;
  const r = fotos.map(f => f.w / f.h).sort((a, b) => a - b)[Math.floor(fotos.length / 2)];
  return String(Math.min(7 / 6, Math.max(0.75, r)).toFixed(3));
}
function elegidos() {
  const palabras = normalizar(busca).split(/\s+/).filter(Boolean);
  return cat.productos.filter(p => (!categoria || p.categoria === categoria) && palabras.every(w => normalizar(`${p.nombre} ${p.detalle} ${p.categoria || ''} ${(p.colores || []).join(' ')}`).includes(w)));
}
function pintar() {
  const lista = elegidos(); const n = cat.productos.length;
  grilla.style.setProperty('--ar', forma(cat.productos));
  grilla.style.setProperty('--cols', n === inicial.productos.length ? colsIniciales : n === 3 ? 3 : Math.min(4, Math.max(2, n)));
  grilla.classList.toggle('pocos', n < 3);
  grilla.innerHTML = lista.slice(0, ver).map(tarjeta).join('') || `<p class="t-vacio">${n ? 'No encontramos productos con esa búsqueda.' : 'Estamos cargando los productos. Escribinos y te contamos qué hay.'}</p>`;
  pintarArriba(); pintarCategorias();
  let mas = $('#t-mas');
  if (lista.length > ver) {
    if (!mas) { mas = document.createElement('button'); mas.id = 't-mas'; mas.type = 'button'; mas.className = 'btn btn-linea t-mas'; grilla.after(mas); mas.addEventListener('click', () => { ver += DE_A; pintar(); }); }
    mas.textContent = `Ver más productos (${lista.length - ver})`;
  } else if (mas) mas.remove();
}
/* Los cuadros de categoría de la página llevan al catálogo ya filtrado. Si una quedó sin productos, no se muestra. */
function pintarCategorias() {
  for (const a of $$('[data-ir-cat]')) {
    const n = cat.productos.filter(p => p.categoria === a.dataset.irCat).length; const c = $('small', a);
    a.hidden = !n; if (c) c.textContent = `${n} ${n === 1 ? tienda.unidad?.[0] || 'producto' : tienda.unidad?.[1] || 'productos'}`;
  }
}
/* Aviso del negocio, compra mínima, venta por mayor, buscador y categorías: cada cosa aparece solo si hace falta. */
function pintarArriba() {
  const a = cat.ajustes || {}; const categorias = [...new Set(cat.productos.map(p => p.categoria).filter(Boolean))];
  let caja = $('#t-arriba');
  const hayMayor = a.mayorDesde && cat.productos.some(p => p.mayor != null); const buscador = cat.productos.length > 8;
  if (!a.aviso && !a.minimo && !hayMayor && !buscador && categorias.length < 2) { if (caja) caja.remove(); return; }
  if (!caja) {
    caja = document.createElement('div'); caja.id = 't-arriba'; caja.innerHTML = '<div id="t-avisos"></div><div id="t-filtros"></div>'; grilla.before(caja);
    caja.addEventListener('input', ev => { if (ev.target.type === 'search') { busca = ev.target.value; ver = DE_A; pintar(); } });
    caja.addEventListener('click', ev => { const b = ev.target.closest('[data-cat]'); if (b) { categoria = b.dataset.cat; ver = DE_A; pintar(); $(`[data-cat="${CSS.escape(categoria)}"]`)?.focus(); } });
  }
  $('#t-avisos').innerHTML = (a.aviso ? `<p class="t-aviso">${escapar(a.aviso)}</p>` : '')
    + (a.minimo ? `<p class="t-aviso t-aviso-minimo">Compra mínima: ${pesos(a.minimo)}.</p>` : '')
    + (hayMayor ? `<p class="t-aviso t-aviso-mayor">Precio por mayor desde ${a.mayorDesde} unidades${a.mayorComo === 'modelo' ? ' del mismo modelo' : ', surtido'}.</p>` : '');
  const f = $('#t-filtros');
  if (buscador && !$('input', f)) f.insertAdjacentHTML('afterbegin', '<input type="search" placeholder="Buscar un producto" aria-label="Buscar un producto" autocomplete="off" enterkeyhint="search">');
  $('.t-cats', f)?.remove();
  if (categorias.length > 1) f.insertAdjacentHTML('beforeend', `<div class="t-cats" role="group" aria-label="Categorías">${['', ...categorias].map(c => `<button type="button" data-cat="${escapar(c)}" aria-pressed="${c === categoria}">${c ? escapar(c) : 'Todo'}</button>`).join('')}</div>`);
}

/* ---------- Pedido ---------- */
const tope = (p, t) => { const x = t ? p.talles.find(y => y.t === t) : null; return (x ? x.q : !p.talles.length ? p.quedan : null) || 999; };
const mismo = (a, b) => a.id === b.id && (a.t || '') === (b.t || '') && (a.c || '') === (b.c || '');
function guardarPedido() { memoria.poner('pedido', pedido); pintarBarra(); }

/* Cada línea con su precio de hoy: si llega a la cantidad, toma el precio por mayor. */
function cuenta() {
  const a = cat.ajustes || {};
  const lineas = pedido.map(l => {
    const p = producto(l.id); const talle = p && l.t ? p.talles.find(t => t.t === l.t) : null;
    const falta = !p || p.agotado || (talle && talle.no) ? true : false;
    return { l, p, falta, n: falta ? 0 : Math.min(l.n, tope(p, talle ? l.t : '')) };
  });
  const total = lineas.reduce((s, x) => s + x.n, 0);
  for (const x of lineas) {
    if (x.falta) continue;
    const juntas = a.mayorComo === 'modelo' ? lineas.filter(y => y.p === x.p).reduce((s, y) => s + y.n, 0) : total;
    x.mayor = !!(a.mayorDesde && x.p.mayor != null && juntas >= a.mayorDesde);
    x.precio = x.mayor ? Math.min(x.p.mayor, x.p.precio ?? x.p.mayor) : x.p.precio;
  }
  const buenas = lineas.filter(x => !x.falta);
  const faltanParaMayor = a.mayorDesde && a.mayorComo !== 'modelo' && total > 0 && total < a.mayorDesde && buenas.some(x => x.p.mayor != null) ? a.mayorDesde - total : 0;
  const plata = buenas.reduce((s, x) => s + (x.precio ?? 0) * x.n, 0); const sinPrecio = buenas.some(x => x.precio == null);
  // Con algo a consultar no se sabe el total: ahí no se avisa que falta.
  const faltaMinimo = a.minimo && plata > 0 && !sinPrecio && plata < a.minimo ? a.minimo - plata : 0;
  return { lineas, buenas, unidades: total, plata, sinPrecio, conPrecio: buenas.some(x => x.precio != null), desde: buenas.some(x => x.p.desde && !x.mayor && x.precio != null), faltanParaMayor, faltaMinimo };
}
/* Si el producto no tiene talles, lo que viene es lo que escribió el cliente: va tal cual. */
const conTalle = (l, p) => [l.t && (p && !p.talles.length ? l.t : /^(talle|medida)/i.test(l.t) || l.t === 'Único' ? l.t.replace('Único', 'talle único') : tienda.medida ? l.t : `talle ${l.t}`), l.c].filter(Boolean).join(', ');
const cuantas = n => `${miles(n)} ${n === 1 ? 'unidad' : 'unidades'}`;
function mensaje() {
  const k = cuenta();
  const lineas = k.buenas.map(x => `• ${x.n} x ${x.p.nombre}${conTalle(x.l, x.p) ? ` (${conTalle(x.l, x.p)})` : ''}: ${x.precio == null ? 'consultar precio' : `${x.mayor ? '' : desde(x.p)}${pesos(x.precio * x.n)}${x.mayor ? ' por mayor' : ''}`}`);
  const total = k.conPrecio ? `\n\nTotal: ${k.desde ? 'desde ' : ''}${pesos(k.plata)}${k.sinPrecio ? ' + lo que está a consultar' : ''}` : '';
  return `${TXT.hola}\n\n${lineas.join('\n')}${total}${nota.trim() ? `\n\n${nota.trim()}` : ''}\n\n${TXT.chau}`;
}
function pintarBarra() {
  const k = cuenta(); let b = $('#t-barra');
  document.body.classList.toggle('con-pedido', k.unidades > 0);
  if (!k.unidades) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 't-barra'; b.type = 'button'; b.className = 't-barra'; b.addEventListener('click', abrirPedido); document.body.append(b); }
  b.innerHTML = `<span><strong>${TXT.ver}</strong><small>${cuantas(k.unidades)}</small></span><b>${k.conPrecio ? (k.desde ? 'desde ' : '') + pesos(k.plata) + (k.sinPrecio ? ' +' : '') : 'A consultar'}</b>`;
}

/* ---------- Ventanas ---------- */
function ventana(clase, html, alCerrar) {
  const d = document.createElement('dialog');
  d.className = `t-hoja ${clase}`; d.innerHTML = html;
  d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('[data-cerrar]')) d.close(); });
  d.addEventListener('close', () => { d.remove(); if (alCerrar) alCerrar(); });
  document.body.append(d); d.showModal();
  return d;
}
const paso = (n, max, id, que) => `<span class="t-paso"><button type="button" data-suma="-1" data-de="${id}" aria-label="Uno menos, ${escapar(que)}"${n ? '' : ' disabled'}>−</button><output>${n}</output><button type="button" data-suma="1" data-de="${id}" aria-label="Uno más, ${escapar(que)}"${n >= max ? ' disabled' : ''}>+</button></span>`;

let ficha = null;
function abrirFicha(id, desdeLink = false) {
  const p = producto(id);
  if (ficha) { ficha.irse = true; ficha.close(); }
  if (!p) { if (desdeLink) history.replaceState(null, '', location.pathname); return; }
  if (!desdeLink) history.pushState({ ficha: id }, '', `#p-${id}`);
  const cant = new Map(); let color = p.colores && p.colores.length === 1 ? p.colores[0] : '';
  const a = cat.ajustes || {}; const sinTalles = !p.talles.length;
  const d = ventana('t-ficha', '', () => {
    const { irse } = d; if (ficha === d) ficha = null;
    if (!irse && location.hash === `#p-${id}`) { if (history.state && history.state.ficha) history.back(); else history.replaceState(null, '', location.pathname); }
  });
  ficha = d; d.setAttribute('aria-labelledby', 't-nombre');
  const { fotos } = p;
  d.innerHTML = `<button type="button" class="t-cerrar" data-cerrar aria-label="Cerrar">${EQUIS}</button>
    <div class="t-cuerpo">
      <div class="t-galeria${fotos.length ? '' : ' vacia'}"><div class="t-fotos" ${fotos.length > 1 ? 'tabindex="0" role="group" aria-label="Fotos"' : ''}>${fotos.map((f, i) => {
    const img = `<img src="${escapar(srcFoto(f, true))}" alt="${escapar(p.nombre)}${fotos.length > 1 ? `, foto ${i + 1} de ${fotos.length}` : ''}" width="${f.w || 420}" height="${f.h || 360}"${i ? ' loading="lazy"' : ''}>`;
    return `<div class="t-foto">${conCartel(f, p, img, true)}</div>`;
  }).join('')}</div>${fotos.length > 1 ? `<div class="t-puntos">${fotos.map((_, i) => `<button type="button" data-foto="${i}" aria-label="Ver la foto ${i + 1}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div>` : ''}</div>
      <div class="t-datos">
        <h2 id="t-nombre">${titulo(p.nombre)}</h2>${p.detalle ? `<p class="t-detalle">${escapar(p.detalle)}</p>` : ''}
        ${p.precio != null ? `<p class="t-precio">${p.desde ? '<small>Desde</small>' : ''}<strong>${pesos(p.precio)}</strong>${p.antes ? `<s>${pesos(p.antes)}</s>` : ''}${p.hasta ? `<small>Hasta el ${fechaCorta(p.hasta)}</small>` : ''}</p>` : p.mayor == null ? '<p class="t-consulta">Te pasamos el precio por WhatsApp.</p>' : ''}
        ${p.mayor != null ? `<p class="t-mayor">Por mayor <strong>${pesos(p.mayor)}</strong> cada uno${a.mayorDesde ? `, desde ${a.mayorDesde} unidades${a.mayorComo === 'modelo' ? ' del mismo modelo' : ' surtidas'}` : ''}</p>` : ''}
        ${p.agotado ? '<p class="t-agotado">Por ahora no queda. Escribinos y te decimos cuándo entra.</p>' : `
        ${p.colores && p.colores.length > 1 ? `<fieldset class="t-colores"><legend>${escapar(opcion)}</legend>${p.colores.map((c, i) => `<label><input type="radio" name="t-color" value="${i}"><span>${escapar(c)}</span></label>`).join('')}</fieldset>` : p.colores && p.colores.length ? `<p class="t-detalle">${escapar(opcion)}: ${escapar(p.colores[0])}</p>` : ''}
        <div class="t-cantidades" id="t-cantidades"></div>`}
        ${p.descripcion ? `<p class="t-descripcion">${escapar(p.descripcion)}</p>` : ''}
      </div>
    </div>
    <div class="t-pie"><p class="t-error" role="alert"></p>
      ${p.agotado ? '' : '<button type="button" class="btn btn-wa" id="t-sumar"></button>'}
      <a class="btn btn-linea${p.agotado ? ' sola' : ''}" target="_blank" rel="noopener" href="${escapar(wa(p.agotado ? `Hola! Vi en la página de ${tienda.nombre} «${p.nombre}», que figura agotado. ¿Cuándo vuelve a entrar?` : `Hola! Vi en la página de ${tienda.nombre} el producto «${p.nombre}» y quiero hacer una consulta.`))}">${WA}${p.agotado ? 'Preguntar cuándo entra' : 'Consultar'}</a>
    </div>`;
  d.scrollTop = 0;
  d.addEventListener('click', ev => {
    const punto = ev.target.closest('[data-foto]'); if (!punto) return;
    const f = $('.t-fotos', d); f.scrollTo({ left: f.clientWidth * Number(punto.dataset.foto), behavior: 'smooth' });
  });
  $('.t-fotos', d).addEventListener('scroll', ev => {
    const i = Math.round(ev.target.scrollLeft / Math.max(1, ev.target.clientWidth));
    $$('.t-puntos button', d).forEach((x, k) => (k === i ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')));
  }, { passive: true });
  if (p.agotado) return;

  const cuerpo = $('#t-cantidades', d); const sumar = $('#t-sumar', d);
  if (sinTalles) cant.set('', 1);
  const pintarCantidades = () => {
    if (sinTalles) {
      if (!cuerpo.firstChild) cuerpo.innerHTML = `<label class="t-escribir"><span>${escapar(tienda.pide)} <small>(opcional)</small></span><input id="t-libre" maxlength="60" placeholder="${escapar(tienda.ejemplo)}" autocomplete="off"></label><div class="t-renglon"><span>Cantidad</span><span id="t-una"></span></div>`;
      $('#t-una', cuerpo).innerHTML = paso(cant.get(''), tope(p, ''), '', p.nombre);
    } else {
      cuerpo.innerHTML = `<p class="t-titulo">Elegí ${pal.uno} y cantidad</p><div class="t-talles">${p.talles.map((t, i) => `<div class="t-renglon${t.no ? ' no' : cant.get(t.t) ? ' si' : ''}"><span>${escapar(t.t)}${t.q && !t.no ? `<small>${t.q === 1 ? 'queda 1' : `quedan ${t.q}`}</small>` : ''}</span>${t.no ? '<small>No hay</small>' : paso(cant.get(t.t) || 0, tope(p, t.t), i, `${pal.uno} ${t.t}`)}</div>`).join('')}</div>`;
    }
    const n = [...cant.values()].reduce((s, x) => s + x, 0);
    sumar.innerHTML = `<span>${TXT.sumar}${n && p.precio != null ? `<small>${desde(p)}${pesos(p.precio * n)}</small>` : ''}</span>`;
  };
  pintarCantidades();
  d.addEventListener('change', ev => { if (ev.target.name === 't-color') { color = p.colores[Number(ev.target.value)]; $('.t-error', d).textContent = ''; } });
  d.addEventListener('click', ev => {
    const b = ev.target.closest('[data-suma]'); if (!b) return;
    const t = sinTalles ? '' : p.talles[Number(b.dataset.de)].t;
    cant.set(t, Math.min(tope(p, t), Math.max(sinTalles ? 1 : 0, (cant.get(t) || 0) + Number(b.dataset.suma))));
    $('.t-error', d).textContent = '';
    const { suma, de } = b.dataset; pintarCantidades();
    const otra = $(`[data-suma="${suma}"][data-de="${de}"]`, d); (otra && !otra.disabled ? otra : $(`[data-suma="${-suma}"][data-de="${de}"]`, d))?.focus();
  });
  sumar.addEventListener('click', () => {
    const elegidas = [...cant].filter(([, n]) => n > 0); const caja = $('.t-error', d);
    if (!elegidas.length) { caja.textContent = `Elegí al menos ${tienda.medida ? 'una medida' : 'un talle'} con el botón +.`; return; }
    if (p.colores && p.colores.length > 1 && !color) { caja.textContent = opcion === 'Color' ? 'Elegí un color.' : `Elegí la ${opcion.toLowerCase()}.`; $('.t-colores', d).scrollIntoView({ block: 'center' }); return; }
    const libre = sinTalles ? $('#t-libre', d).value.trim().slice(0, 60) : '';
    for (const [t, n] of elegidas) {
      const l = { id: p.id, t: t || libre, c: color, n }; const ya = pedido.find(x => mismo(x, l));
      if (ya) ya.n = Math.min(tope(p, t), ya.n + n); else pedido.push(l);
    }
    guardarPedido(); d.close(); decir(TXT.sumado);
  });
}

function abrirPedido() {
  const d = ventana('t-pedido', `<button type="button" class="t-cerrar" data-cerrar aria-label="Cerrar">${EQUIS}</button><div class="t-cuerpo"><h2 id="t-titulo-pedido">${TXT.titulo}</h2><div id="t-lineas"></div>
    <label class="t-escribir"><span>¿Algo más? <small>(opcional)</small></span><textarea id="t-nota" rows="2" maxlength="300" placeholder="${TXT.nota}">${escapar(nota)}</textarea></label></div>
    <div class="t-pie"><div class="t-total"></div><a class="btn btn-wa" id="t-enviar" target="_blank" rel="noopener">${WA}${TXT.mandar}</a><button type="button" class="t-enlace" data-cerrar>Seguir mirando</button></div>`);
  d.setAttribute('aria-labelledby', 't-titulo-pedido');
  const ver1 = () => {
    const k = cuenta();
    if (!pedido.length) { d.close(); return; }
    $('#t-lineas', d).innerHTML = k.lineas.map((x, i) => {
      const f = x.p && x.p.fotos[0];
      return `<div class="t-linea${x.falta ? ' falta' : ''}"><span class="t-mini${f && !f.etq ? ' cubre' : ''}">${f ? conCartel(f, x.p, `<img src="${escapar(srcFoto(f))}" alt="" width="${f.w || 420}" height="${f.h || 360}">`) : ''}</span>
        <div><strong>${titulo(x.p ? x.p.nombre : 'Producto')}</strong><small>${escapar(conTalle(x.l, x.p))}</small>${x.falta ? '<small class="t-mal">Ya no está disponible</small>' : `<small>${x.precio == null ? 'Precio a consultar' : `${x.mayor ? '' : desde(x.p)}${pesos(x.precio)} cada uno${x.mayor ? ' (por mayor)' : ''}`}</small>`}</div>
        ${x.falta ? `<button type="button" class="t-enlace" data-sacar="${i}">Quitar</button>` : `<div class="t-der"><b>${x.precio == null ? '' : pesos(x.precio * x.n)}</b>${paso(x.n, tope(x.p, x.p.talles.length ? x.l.t : ''), i, x.p.nombre)}</div>`}</div>`;
    }).join('');
    $('.t-total', d).innerHTML = `${k.faltaMinimo ? `<p class="t-falta-mayor">La compra mínima es de ${pesos(cat.ajustes.minimo)}. Te faltan ${pesos(k.faltaMinimo)}.</p>` : ''}${k.faltanParaMayor ? `<p class="t-falta-mayor">Sumá ${cuantas(k.faltanParaMayor)} más y pagás precio por mayor.</p>` : ''}<p><span>${cuantas(k.unidades)}</span><strong>${k.conPrecio ? (k.desde ? 'desde ' : '') + pesos(k.plata) : 'Precio a consultar'}</strong></p>${k.conPrecio && k.sinPrecio ? '<small>Falta sumar lo que está a consultar.</small>' : ''}`;
    const b = $('#t-enviar', d); b.href = wa(mensaje()); b.toggleAttribute('hidden', !k.unidades);
  };
  d.addEventListener('click', ev => {
    const s = ev.target.closest('[data-suma]'); const q = ev.target.closest('[data-sacar]'); if (!s && !q) return;
    const i = Number(s ? s.dataset.de : q.dataset.sacar);
    if (s) pedido[i].n = Math.min(cuenta().lineas[i].n + Number(s.dataset.suma), 999);
    if (q || pedido[i].n < 1) pedido.splice(i, 1);
    guardarPedido(); ver1();
    if (s) $(`[data-suma="${s.dataset.suma}"][data-de="${i}"]`, d)?.focus();
  });
  $('#t-nota', d).addEventListener('input', ev => { nota = ev.target.value; memoria.poner('pedido-nota', nota); $('#t-enviar', d).href = wa(mensaje()); });
  ver1();
  if (Date.now() - traido > 20000) traer().then(() => { if (d.open) ver1(); });
}

let reloj;
function decir(texto) {
  let a = $('#t-decir');
  if (!a) { a = document.createElement('div'); a.id = 't-decir'; a.setAttribute('role', 'status'); document.body.append(a); }
  a.textContent = texto; a.classList.add('ver'); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('ver'), 2600);
}

/* ---------- Catálogo al día ---------- */
const huella = c => JSON.stringify([c.productos, c.ajustes || {}]);
let mostrado = '';
async function mostrar(nuevo) {
  if (huella(nuevo) === mostrado) return;
  cat = nuevo; mostrado = huella(nuevo);
  await estilos; pintar(); pintarBarra();
  document.dispatchEvent(new CustomEvent('catalogo', { detail: cat.productos })); // para las portadas que muestran un precio
}
async function traer() {
  try {
    const r = await fetch('/api/catalogo', { cache: 'no-store' });
    if (!r.ok) return;
    const d = await r.json();
    if (!Array.isArray(d.productos)) return;
    traido = Date.now();
    if (d.editado) memoria.poner('catalogo', { ...d, cuando: traido }); else memoria.poner('catalogo', null);
    await mostrar(d);
  } catch { /* sin conexión: queda lo que ya se ve */ }
}

for (const a of $$('[data-ir-cat]')) a.addEventListener('click', ev => {
  if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  ev.preventDefault(); categoria = a.dataset.irCat; busca = ''; const b = $('#t-filtros input'); if (b) b.value = '';
  ver = DE_A; pintar(); $('#productos').scrollIntoView(); $(`[data-cat="${CSS.escape(categoria)}"]`)?.focus({ preventScroll: true });
});
grilla.addEventListener('click', ev => {
  const a = ev.target.closest('[data-abrir]');
  if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  ev.preventDefault(); abrirFicha(a.dataset.abrir);
});
const deLink = () => /^#p-([a-z0-9-]{1,40})$/.exec(location.hash);
addEventListener('popstate', () => {
  const m = deLink();
  if (m) abrirFicha(m[1], true); else if (ficha) { ficha.irse = true; ficha.close(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - traido > 60000) traer(); });

const previo = memoria.leer('catalogo');
await mostrar(previo && Array.isArray(previo.productos) ? previo : inicial);
await traer();
if (deLink()) abrirFicha(deLink()[1], true);
