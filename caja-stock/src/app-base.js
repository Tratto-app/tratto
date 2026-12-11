/* ════════════════════════════════════════════════════════════════════
   Base de la aplicación: estado, pantallas, ventanas, permisos e ingreso.
   ════════════════════════════════════════════════════════════════════ */
const S = {
  usuario: null,
  pantalla: 'vender',
  modales: [],
  carrito: { lineas: [], desc: null, presupuestoId: null },
  busqueda: '',
  categoria: 'favoritos',
  filtroTrabajos: 'pendientes',
  busquedaTrabajos: '',
  filtroStock: 'todo',
  busquedaStock: '',
  busquedaProductos: '',
  categoriaProductos: '',
  modoPrecios: false,
  busquedaClientes: '',
  periodo: 'hoy',
  pin: '',
  pinPara: null,
  pinError: '',
  bienvenida: 'inicio',
  instalar: null,
  ultimaActividad: Date.now(),
  recuperar: false,
};
const ACC = {};
const INP = {};
const CHG = {};
const FRM = {};
const MOD = {};
const PANT = {};

// ── Atajos ──
const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, raiz) => (raiz || document).querySelector(sel);
const fmt$ = L.fmtPesos;
const fmtCant = L.fmtCant;
const pesosAc = (n) => Math.round(n * 100);
const hoyISO = () => L.isoLocal(new Date());
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const dos = (n) => String(n).padStart(2, '0');
function fechaCorta(ms) { const d = new Date(ms); return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}`; }
function hora(ms) { const d = new Date(ms); return `${dos(d.getHours())}:${dos(d.getMinutes())}`; }
function fechaHora(ms) { return `${fechaCorta(ms)} ${hora(ms)}`; }
function fechaLarga(ms) { const d = new Date(ms); return `${DIAS[d.getDay()]} ${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`; }
function diaIso(iso) {
  if (!iso) return '';
  const d = L.desdeIso(iso);
  const hoy = hoyISO();
  if (iso === hoy) return 'hoy';
  if (iso === L.sumarDias(hoy, 1)) return 'mañana';
  if (iso === L.sumarDias(hoy, -1)) return 'ayer';
  return `${DIAS[d.getDay()]} ${dos(d.getDate())}/${dos(d.getMonth() + 1)}`;
}
const suma = (arr, f) => arr.reduce((a, x) => a + (f ? f(x) : x), 0);
function agrupar(arr, f) {
  const m = new Map();
  for (const x of arr) {
    const k = f(x);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  return m;
}
const iniciales = (n) => String(n || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
const cab = (titulo, sub) => `<div class="hoja-cab"><div><h2>${titulo}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div><button type="button" class="cerrar" data-a="cerrarModal" aria-label="Cerrar">×</button></div>`;
const vacio = (txt) => `<div class="vacio">${txt}</div>`;
function vibrar() { try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* nada */ } }

// ── Datos ──
const DB = {
  get: (id) => Almacen.get(id),
  todos: (tipo) => Almacen.lista(tipo),
  guardar: (r) => Almacen.guardar(r),
  editar(id, fn) {
    const r = Almacen.get(id);
    if (!r) return null;
    const c = JSON.parse(JSON.stringify(r));
    fn(c);
    return Almacen.guardar(c);
  },
};
const CFG = () => Almacen.get('config');
function memo(fn) {
  let v = -1;
  let val;
  return () => {
    if (v !== Almacen.version()) {
      val = fn();
      v = Almacen.version();
    }
    return val;
  };
}
const empleados = () => DB.todos('empleado').filter((e) => e.activo !== false).sort((a, b) => (a.rol === 'dueno' ? -1 : 0) - (b.rol === 'dueno' ? -1 : 0) || a.nombre.localeCompare(b.nombre));
const nombreEmp = (id) => (Almacen.get(id) || { nombre: '—' }).nombre;
const productosActivos = memo(() => DB.todos('producto').filter((p) => p.activo !== false).sort((a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || a.nombre.localeCompare(b.nombre)));
const stockMap = memo(() => {
  const m = new Map();
  for (const s of DB.todos('stockmov')) m.set(s.productoId, L.r3((m.get(s.productoId) || 0) + s.cantidad));
  return m;
});
const stockDe = (pid) => stockMap().get(pid) || 0;
const cobrosPorVenta = memo(() => agrupar(DB.todos('cobro').filter((c) => c.ventaId), (c) => c.ventaId));
const ventasAnuladas = memo(() => new Set(DB.todos('venta').filter((v) => v.estado === 'anulada').map((v) => v.id)));
const pagadoDe = (v) => L.pagadoVenta(v.id, cobrosPorVenta().get(v.id) || []);
const saldoDe = (v) => Math.max(0, v.total - pagadoDe(v));
const mediosActivos = () => (CFG().medios || []).filter((m) => m.activo);
const nombreMedio = (id) => ((CFG().medios || []).find((m) => m.id === id) || { nombre: id }).nombre;
function categoriasProductos() {
  const orden = CFG().categorias || [];
  const set = new Set(productosActivos().map((p) => p.categoria || 'Otros'));
  return [...set].sort((a, b) => {
    const ia = orden.indexOf(a);
    const ib = orden.indexOf(b);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.localeCompare(b);
  });
}

// ── Permisos ──
const ROLES = { dueno: 'Dueño/a', encargado: 'Encargado/a', cajero: 'Cajero/a' };
const PARA_TODOS = ['vender', 'caja', 'gasto', 'ingreso', 'trabajos', 'clientes'];
const PERMISOS_ROL = { encargado: ['retiro', 'cancelar', 'stock', 'ventas_todas'], cajero: [] };
const OPCIONALES = {
  encargado: [['anular', 'Anular ventas'], ['descuento_libre', 'Hacer descuentos sin tope'], ['precios', 'Cambiar precios y productos'], ['esperado', 'Ver cuánto debería haber en la caja']],
  cajero: [['retiro', 'Registrar retiros de la caja'], ['cancelar', 'Devolver plata y cancelar trabajos'], ['stock', 'Cargar mercadería y ajustar stock']],
};
function puede(p) {
  const u = S.usuario;
  if (!u) return false;
  if (u.rol === 'dueno') return true;
  if (PARA_TODOS.includes(p)) return true;
  if ((PERMISOS_ROL[u.rol] || []).includes(p)) return true;
  return ((CFG().permisosExtra || {})[u.rol] || []).includes(p);
}
const PERMISO_PANTALLA = { productos: 'precios', numeros: 'numeros', config: 'config', equipo: 'equipo', copias: 'copias', cierres: 'esperado' };

// ── Íconos ──
const sv = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
  vender: sv('<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>'),
  trabajos: sv('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 13l2 2 4-4"/>'),
  caja: sv('<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 11h18"/><path d="M7 15h3"/><path d="M8 7V4h8v3"/>'),
  stock: sv('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>'),
  mas: sv('<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'),
  etiqueta: sv('<path d="M20 12l-8 8-9-9V3h8l9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),
  personas: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M22 20c0-3-2-5-5-5.7"/>'),
  grafico: sv('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>'),
  engranaje: sv('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
  camara: sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  whatsapp: sv('<path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.3-4.4A9 9 0 1 1 21 12z"/><path d="M9 9.5c.5 2 2 3.5 4 4.3l1.2-1.1 2 .9-.4 1.6c-3.6.2-7.6-3.6-7.6-7.4l1.6-.4.9 2z"/>'),
  imprimir: sv('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'),
  candado: sv('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  bajar: sv('<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>'),
  ayuda: sv('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17.5v.5"/>'),
  instalar: sv('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 7v7"/><path d="M9 11l3 3 3-3"/>'),
  nube: sv('<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 7.9H7z"/>'),
  equipo: sv('<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>'),
};

// ── Colores del negocio ──
function hexRgb(hex) {
  const h = String(hex || '').replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(v, 16);
  return Number.isNaN(n) ? [209, 0, 108] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function luminancia(rgb) {
  const [r, g, b] = rgb.map((x) => {
    const c = x / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contraste = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const aHex = (rgb) => '#' + rgb.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
function aplicarTema(c) {
  const color = (c && c.color) || INICIAL.color;
  const rgb = hexRgb(color);
  const lum = luminancia(rgb);
  const st = document.documentElement.style;
  st.setProperty('--pri', aHex(rgb));
  st.setProperty('--pri-txt', contraste(lum, 1) >= contraste(lum, 0) ? '#ffffff' : '#111111');
  let link = rgb.slice();
  for (let i = 0; i < 20 && contraste(luminancia(link), 1) < 4.6; i++) link = link.map((x) => x * 0.88);
  st.setProperty('--pri-link', aHex(link));
  st.setProperty('--pri-suave', aHex(rgb.map((x) => x + (255 - x) * 0.9)));
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.setAttribute('content', aHex(rgb));
}
const logo = () => (CFG() && CFG().logo) || LOGO_INICIAL;

// ── Pantalla y ventanas ──
function guardarScroll() {
  const h = $('#modal .hoja');
  return { pantalla: S.pantalla, y: window.scrollY, carrito: ($('#carrito') || {}).scrollTop || 0, modalK: h ? h.dataset.k : null, modalY: h ? h.scrollTop : 0 };
}
function guardarFoco() {
  const a = document.activeElement;
  if (!a || !a.id || !('value' in a)) return null;
  let pos = null;
  try { pos = a.selectionStart; } catch (e) { pos = null; }
  return { id: a.id, pos };
}
function restaurarFoco(f) {
  if (!f) return;
  const el = document.getElementById(f.id);
  if (!el || el === document.activeElement) return;
  el.focus({ preventScroll: true });
  try { if (f.pos !== null) el.setSelectionRange(f.pos, f.pos); } catch (e) { /* tipo sin cursor */ }
}

function render() {
  const app = document.getElementById('app');
  const sc = guardarScroll();
  const foco = guardarFoco();
  const c = CFG();
  aplicarTema(c);
  if (!c || !empleados().length || S.bienvenida === 'listo') app.innerHTML = vistaBienvenida();
  else if (!S.usuario) app.innerHTML = vistaQuienSos();
  else app.innerHTML = vistaApp();
  renderModal(true, sc);
  if (sc.pantalla === S.pantalla) {
    window.scrollTo(0, sc.y);
    const car = $('#carrito');
    if (car) car.scrollTop = sc.carrito;
  }
  restaurarFoco(foco);
}

function abrir(tipo, datos) {
  S.modales.push({ tipo, _k: uid(), ...(datos || {}) });
  renderModal(false);
}
function cerrarModal() {
  S.modales.pop();
  renderModal(false);
}
function cerrarTodos() {
  S.modales = [];
  renderModal(false);
}
const modal = () => S.modales[S.modales.length - 1];
function renderModal(conservar, sc) {
  const cont = document.getElementById('modal');
  const m = modal();
  if (!m) {
    cont.innerHTML = '';
    document.body.classList.remove('con-modal');
    return;
  }
  const previa = sc || guardarScroll();
  const fn = MOD[m.tipo];
  if (!fn) {
    console.error('Falta la ventana', m.tipo);
    return;
  }
  cont.innerHTML = `<div class="velo" data-a="tocarVelo"></div><div class="hoja${m.ancha ? ' ancha' : ''}" data-k="${m._k}" role="dialog" aria-modal="true">${fn(m)}</div>`;
  document.body.classList.add('con-modal');
  const hoja = $('.hoja', cont);
  if (conservar && previa.modalK === m._k) hoja.scrollTop = previa.modalY;
  if (!conservar) {
    const f = $('[autofocus]', hoja);
    if (f) setTimeout(() => { f.focus(); try { f.select(); } catch (e) { /* nada */ } }, 40);
  }
}
ACC.tocarVelo = () => { const m = modal(); if (m && !m.fijo) cerrarModal(); };
ACC.cerrarModal = () => cerrarModal();

let avisoTimer = null;
function aviso(txt, tipo) {
  const a = $('#aviso');
  if (!a) return;
  a.innerHTML = `<div class="t ${tipo || 'ok'}">${esc(txt)}</div>`;
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => { a.innerHTML = ''; }, tipo === 'mal' ? 3800 : 2400);
}

function confirmar(texto, accion, op) {
  const o = op || {};
  abrir('confirmar', { texto, accion, boton: o.boton || 'Sí', peligro: !!o.peligro, detalle: o.detalle || '' });
}
MOD.confirmar = (m) => `${cab('¿Seguro?')}<p class="grande">${esc(m.texto)}</p>${m.detalle ? `<p class="sub">${esc(m.detalle)}</p>` : ''}
  <div class="botones-2 mt"><button type="button" class="btn" data-a="cerrarModal">No</button><button type="button" class="btn ${m.peligro ? 'btn-peligro' : 'btn-pri'}" data-a="confirmarSi">${esc(m.boton)}</button></div>`;
ACC.confirmarSi = () => {
  const m = modal();
  cerrarModal();
  m.accion();
};

function abrirWhatsApp(tel, texto) {
  const n = L.telWhatsApp(tel, CFG().negocio.caracteristica);
  window.open(`https://wa.me/${n}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
}
function descargar(blob, nombre) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
}
function imprimir(html) {
  const z = $('#impresion');
  z.className = 'ticket-' + (CFG().ticket || '80');
  z.innerHTML = html;
  setTimeout(() => window.print(), 60);
}
async function copiarTexto(t) {
  try {
    await navigator.clipboard.writeText(t);
    aviso('Copiado');
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = t;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); aviso('Copiado'); } catch (e2) { aviso('No se pudo copiar', 'mal'); }
    ta.remove();
  }
}
function nombreArchivo(base, ext) {
  const n = (CFG().negocio.nombre || 'caja').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  return `${base}-${n}-${hoyISO()}.${ext}`;
}

// ── Marco de la aplicación ──
const NAV = [
  ['vender', 'Vender', 'vender'],
  ['trabajos', 'Trabajos', 'trabajos'],
  ['caja', 'Caja', 'caja'],
  ['stock', 'Stock', 'stock'],
  ['productos', 'Productos', 'etiqueta', 'compu'],
  ['clientes', 'Clientes', 'personas', 'compu'],
  ['numeros', 'Números', 'grafico', 'compu'],
  ['config', 'Configuración', 'engranaje', 'compu'],
  ['mas', 'Más', 'mas'],
];
function vistaApp() {
  const fn = PANT[S.pantalla] || PANT.vender;
  return `<div class="marco">
    <header class="cabecera">${vistaCabecera()}</header>
    <nav class="nav" aria-label="Secciones">${vistaNav()}</nav>
    <main class="principal" id="principal">${fn()}</main>
  </div>`;
}
function vistaCabecera() {
  const c = CFG();
  return `<button type="button" class="marca" data-a="ir" data-x="vender" aria-label="${esc(c.negocio.nombre)}: ir a vender"><img src="${logo()}" alt=""></button>
    <span class="cab-espacio"></span>
    <span id="estado-nube">${vistaNube()}</span>
    <button type="button" class="usuario" data-a="menuUsuario" aria-label="Usuario: ${esc(S.usuario.nombre)}"><span class="iniciales">${esc(iniciales(S.usuario.nombre))}</span><span class="solo-compu">${esc(S.usuario.nombre)}</span></button>`;
}
function vistaNube() {
  if (!Almacen.meta('nube')) {
    return S.usuario && S.usuario.rol === 'dueno' ? `<button type="button" class="nube off" data-a="ir" data-x="copias"><i></i><span>Solo en este aparato</span></button>` : '';
  }
  const e = Almacen.estado();
  const pend = Almacen.pendientes();
  const txt = {
    ok: pend ? `${pend} por subir` : 'Guardado',
    sincronizando: 'Guardando…',
    'sin-conexion': pend ? `Sin internet · ${pend} por subir` : 'Sin internet',
    error: pend ? `Sin conexión · ${pend} por subir` : 'Sin conexión',
    clave: 'Revisar conexión',
    local: 'Guardado',
  }[e] || 'Guardado';
  const cls = { ok: pend ? 'sinc' : 'ok', sincronizando: 'sinc', 'sin-conexion': 'off', error: 'error', clave: 'error' }[e] || 'ok';
  const accion = S.usuario && puede('copias') ? 'data-a="ir" data-x="copias"' : 'data-a="sincronizarYa"';
  return `<button type="button" class="nube ${cls}" ${accion} title="Estado de la conexión"><i></i><span>${txt}</span></button>`;
}
ACC.sincronizarYa = () => { Almacen.sincronizar(); aviso('Guardando en la nube…'); };
function refrescarNube() {
  const el = $('#estado-nube');
  if (el) el.innerHTML = vistaNube();
  const pie = $('.bloqueo-pie');
  if (pie) pie.innerHTML = vistaNube();
}
function avisosTrabajos() {
  const hoy = hoyISO();
  return DB.todos('venta').filter((v) => v.trabajo && v.estado !== 'anulada' && ['recibido', 'en_proceso'].includes(v.trabajo.estado) && v.trabajo.entrega && v.trabajo.entrega <= hoy).length;
}
function vistaNav() {
  const nAv = avisosTrabajos();
  return NAV.map(([id, nombre, icono, donde]) => {
    const perm = PERMISO_PANTALLA[id];
    if (perm && !puede(perm)) return '';
    const activo = S.pantalla === id || (id === 'mas' && ['equipo', 'copias', 'ayuda', 'cierres'].includes(S.pantalla)) || (id === 'mas' && ['productos', 'clientes', 'numeros', 'config'].includes(S.pantalla) && window.innerWidth < 960);
    return `<button type="button" class="${activo ? 'activo' : ''} ${donde === 'compu' ? 'solo-compu' : ''}" data-a="ir" data-x="${id}" ${activo ? 'aria-current="page"' : ''}>${ICON[icono]}<span>${nombre}</span>${id === 'trabajos' && nAv ? `<b class="globo">${nAv}</b>` : ''}</button>`;
  }).join('');
}
ACC.ir = (x) => {
  const p = PERMISO_PANTALLA[x];
  if (p && !puede(p)) return aviso('Solo el dueño puede entrar ahí', 'mal');
  const cambia = S.pantalla !== x;
  S.pantalla = x;
  S.modales = [];
  render();
  if (cambia) window.scrollTo(0, 0);
};
ACC.menuUsuario = () => abrir('usuario');
MOD.usuario = () => `${cab(esc(S.usuario.nombre), ROLES[S.usuario.rol])}
  <div class="lista-botones">
    <button type="button" class="btn btn-xl" data-a="bloquear">${ICON.candado} Cambiar de usuario</button>
    <button type="button" class="btn btn-xl" data-a="cambiarMiClave">${S.usuario.pin ? 'Cambiar mi clave' : 'Ponerme una clave'}</button>
  </div>`;
ACC.bloquear = () => bloquear();
ACC.cambiarMiClave = () => { cerrarModal(); abrir('miClave'); };
MOD.miClave = () => `${cab(S.usuario.pin ? 'Cambiar mi clave' : 'Ponerme una clave', S.usuario.pin ? '' : 'Ahora entrás sin clave. Con una clave, nadie más puede entrar con tu nombre.')}
  <form data-f="miClave">
    ${S.usuario.pin ? `<label class="campo"><span>Clave actual</span><input type="password" name="actual" inputmode="numeric" maxlength="4" pattern="\\d{4}" required autofocus autocomplete="off"></label>` : ''}
    <label class="campo"><span>Clave nueva (4 números)</span><input type="password" name="nueva" inputmode="numeric" maxlength="4" pattern="\\d{4}" required autocomplete="off"></label>
    <label class="campo"><span>Repetí la clave nueva</span><input type="password" name="nueva2" inputmode="numeric" maxlength="4" pattern="\\d{4}" required autocomplete="off"></label>
    <button class="btn btn-pri btn-xl">Guardar</button>
  </form>
  ${S.usuario.pin ? '<button type="button" class="btn btn-xl mt" data-a="sacarMiClave">Entrar sin clave</button>' : ''}`;
ACC.sacarMiClave = () => {
  S.usuario = DB.editar(S.usuario.id, (e) => { e.pin = null; });
  cerrarModal();
  aviso('Listo, ahora entrás sin clave');
};
FRM.miClave = (fd) => {
  const u = DB.get(S.usuario.id);
  if (u.pin && hashPin(fd.get('actual'), u.sal) !== u.pin) return aviso('La clave actual no es esa', 'mal');
  if (!/^\d{4}$/.test(fd.get('nueva'))) return aviso('La clave nueva tiene que ser de 4 números', 'mal');
  if (fd.get('nueva') !== fd.get('nueva2')) return aviso('Las dos claves nuevas no son iguales', 'mal');
  const sal = Almacen.codigoAzar(12);
  S.usuario = DB.editar(u.id, (e) => { e.sal = sal; e.pin = hashPin(fd.get('nueva'), sal); });
  cerrarModal();
  aviso('Listo, tu clave cambió');
};

// ── Ingreso con clave ──
function hashPin(pin, sal) { return sha256(String(sal) + ':' + String(pin)); }
function vistaQuienSos() {
  const c = CFG();
  const emp = S.pinPara ? DB.get(S.pinPara) : null;
  return `<div class="bloqueo">
    <img class="bloqueo-logo" src="${logo()}" alt="${esc(c.negocio.nombre)}">
    ${emp ? vistaPin(emp) : `<h1>¿Quién sos?</h1>
      <div class="personas">${empleados().map((e) => `<button type="button" class="persona" data-a="elegirPersona" data-x="${e.id}"><span class="iniciales grande">${esc(iniciales(e.nombre))}</span><strong>${esc(e.nombre)}</strong><small>${ROLES[e.rol]}</small></button>`).join('')}</div>
      ${S.recuperar ? `<button type="button" class="btn mt" data-a="recuperarDueno">Ponerle una clave nueva al dueño</button>` : ''}`}
    <div class="bloqueo-pie">${vistaNube()}</div>
  </div>`;
}
function vistaPin(emp) {
  return `<div class="pin">
    <p class="pin-hola">Hola, <strong>${esc(emp.nombre)}</strong>. Poné tu clave:</p>
    <div class="pin-puntos" aria-label="${S.pin.length} de 4 números">${[0, 1, 2, 3].map((i) => `<span class="${S.pin.length > i ? 'lleno' : ''}"></span>`).join('')}</div>
    <div class="pin-error" role="alert">${esc(S.pinError)}</div>
    <div class="teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-a="tecla" data-x="${n}">${n}</button>`).join('')}
      <button type="button" class="tecla-chica" data-a="pinVolver">Volver</button><button type="button" data-a="tecla" data-x="0">0</button><button type="button" class="tecla-chica" data-a="tecla" data-x="borrar" aria-label="Borrar">Borrar</button></div>
    <button type="button" class="link mt" data-a="olvideClave">Me olvidé la clave</button>
  </div>`;
}
ACC.elegirPersona = (id) => {
  const e = DB.get(id);
  if (e && !e.pin) return entrar(e);
  S.pinPara = id; S.pin = ''; S.pinError = ''; render();
};
// Si hay una sola persona y no tiene clave, se entra sin pasar por "¿Quién sos?".
function usuarioSinClave() {
  const t = empleados();
  return t.length === 1 && !t[0].pin ? t[0] : null;
}
ACC.pinVolver = () => { S.pinPara = null; S.pin = ''; S.pinError = ''; render(); };
ACC.tecla = (x) => {
  if (x === 'borrar') S.pin = S.pin.slice(0, -1);
  else if (S.pin.length < 4) S.pin += x;
  S.pinError = '';
  if (S.pin.length === 4) return verificarPin();
  render();
};
ACC.olvideClave = () => {
  const e = DB.get(S.pinPara);
  abrir('ayudaClave', { dueno: e && e.rol === 'dueno' });
};
MOD.ayudaClave = (m) => `${cab('Me olvidé la clave')}
  ${m.dueno ? `<p>Abrí en este aparato el <strong>link del negocio</strong> (el que te mandaste por WhatsApp cuando empezaste a usar la caja). Al abrirlo te deja ponerle una clave nueva al dueño.</p>`
    : `<p>Pedile al dueño que entre en <strong>Más → Equipo</strong> y te ponga una clave nueva.</p>`}
  <button type="button" class="btn btn-xl mt" data-a="cerrarModal">Entendido</button>`;
function verificarPin() {
  const e = DB.get(S.pinPara);
  if (!e) return ACC.pinVolver();
  const intentos = { ...(Almacen.meta('intentos') || {}) };
  const it = intentos[e.id] || { n: 0, hasta: 0 };
  if (it.hasta > Date.now()) {
    S.pin = '';
    S.pinError = `Está trabada. Probá de nuevo en ${Math.ceil((it.hasta - Date.now()) / 60000)} min.`;
    return render();
  }
  if (hashPin(S.pin, e.sal) === e.pin) {
    delete intentos[e.id];
    Almacen.setMeta('intentos', intentos);
    return entrar(e);
  }
  it.n += 1;
  if (it.n % 5 === 0) {
    const min = [5, 15, 60][Math.min(2, it.n / 5 - 1)];
    it.hasta = Date.now() + min * 60000;
    S.pinError = `Clave incorrecta. Se trabó por ${min} minutos.`;
  } else {
    S.pinError = `Clave incorrecta. Te quedan ${5 - (it.n % 5)} intentos.`;
  }
  intentos[e.id] = it;
  Almacen.setMeta('intentos', intentos);
  S.pin = '';
  render();
  const p = $('.pin-puntos');
  if (p) { p.classList.add('sacude'); vibrar(); }
}
function entrar(e) {
  S.usuario = e;
  S.pin = '';
  S.pinPara = null;
  S.pinError = '';
  S.recuperar = false;
  S.ultimaActividad = Date.now();
  Almacen.setMeta('sesion', { id: e.id, ultima: Date.now() });
  S.pantalla = 'vender';
  render();
  window.scrollTo(0, 0);
}
function bloquear() {
  S.usuario = null;
  S.pinPara = null;
  S.pin = '';
  Almacen.setMeta('sesion', undefined);
  S.modales = [];
  render();
}
ACC.recuperarDueno = () => abrir('recuperar');
MOD.recuperar = () => {
  const duenos = DB.todos('empleado').filter((e) => e.rol === 'dueno' && e.activo !== false);
  return `${cab('Clave nueva para el dueño')}
  <form data-f="recuperar">
    <label class="campo"><span>¿Quién?</span><select name="id">${duenos.map((d) => `<option value="${d.id}">${esc(d.nombre)}</option>`).join('')}</select></label>
    <label class="campo"><span>Clave nueva (4 números)</span><input type="password" name="pin" inputmode="numeric" maxlength="4" pattern="\\d{4}" required autofocus autocomplete="off"></label>
    <label class="campo"><span>Repetila</span><input type="password" name="pin2" inputmode="numeric" maxlength="4" pattern="\\d{4}" required autocomplete="off"></label>
    <button class="btn btn-pri btn-xl">Guardar la clave nueva</button>
  </form>`;
};
FRM.recuperar = (fd) => {
  if (!/^\d{4}$/.test(fd.get('pin')) || fd.get('pin') !== fd.get('pin2')) return aviso('Las claves tienen que ser de 4 números e iguales', 'mal');
  const sal = Almacen.codigoAzar(12);
  const e = DB.editar(fd.get('id'), (x) => { x.sal = sal; x.pin = hashPin(fd.get('pin'), sal); });
  const intentos = { ...(Almacen.meta('intentos') || {}) };
  delete intentos[e.id];
  Almacen.setMeta('intentos', intentos);
  S.recuperar = false;
  cerrarTodos();
  entrar(e);
  aviso('Listo, clave nueva guardada');
};

// ── Primera vez: crear el negocio o conectarse ──
function vistaBienvenida() {
  const n = INICIAL.negocio;
  if (S.bienvenida === 'listo') {
    const link = linkNegocio();
    return `<div class="bienvenida">
      <img class="bloqueo-logo" src="${logo()}" alt="${esc(n.nombre)}">
      <h1>¡Listo!</h1>
      ${link ? `<div class="tarjeta">
        <h2>Guardá el link del negocio</h2>
        <p>Con este link conectás otro celular o compu a la misma caja, y si se rompe este aparato recuperás todo. <strong>No se lo pases a nadie más.</strong></p>
        <button type="button" class="btn btn-xl" data-a="mandarmeLink">${ICON.whatsapp} Mandármelo por WhatsApp</button>
        <button type="button" class="btn btn-xl mt" data-a="copiarLink">Copiar el link</button>
      </div>` : `<div class="tarjeta"><p>La caja quedó guardada en este aparato.</p></div>`}
      <button type="button" class="btn btn-pri btn-xl mt" data-a="entrarAhora">Entrar a la caja</button>
    </div>`;
  }
  return `<div class="bienvenida">
    <img class="bloqueo-logo" src="${logo()}" alt="${esc(n.nombre)}">
    <h1>Caja y stock</h1>
    <p class="sub centro">${esc(n.nombre)} · ${esc(n.direccion)}</p>
    <div class="tarjeta">
      <h2>Es la primera vez</h2>
      <p class="sub">Empezá acá si nunca usaste la caja en ningún aparato.</p>
      <form data-f="empezar">
        <label class="campo"><span>Tu nombre</span><input type="text" name="nombre" required maxlength="40" autocomplete="name" placeholder="Por ejemplo: Vane"></label>
        <button class="btn btn-pri btn-xl">Empezar</button>
      </form>
    </div>
    <div class="tarjeta">
      <h2>Ya la uso en otro aparato</h2>
      <p class="sub">Abrí acá el link del negocio que te mandaste por WhatsApp, o pegalo:</p>
      <form data-f="conectar">
        <label class="campo"><span>Link del negocio</span><input type="text" name="link" required autocomplete="off" placeholder="https://…#conectar=…"></label>
        <button class="btn btn-xl">Conectar este aparato</button>
      </form>
    </div>
  </div>`;
}
FRM.empezar = (fd) => {
  const nombre = String(fd.get('nombre') || '').trim();
  if (!nombre) return aviso('Escribí tu nombre', 'mal');
  const dueno = crearNegocioInicial(nombre);
  S.duenoNuevo = dueno.id;
  S.bienvenida = 'listo';
  render();
};
ACC.entrarAhora = () => {
  const e = DB.get(S.duenoNuevo);
  S.bienvenida = 'inicio';
  if (e) entrar(e);
  else render();
};
ACC.mandarmeLink = () => { Almacen.setMeta('linkVisto', true); abrirWhatsApp('', `Link de la caja de ${CFG().negocio.nombre} (no lo compartas): ${linkNegocio()}`); render(); };
ACC.copiarLink = () => { Almacen.setMeta('linkVisto', true); copiarTexto(linkNegocio()); render(); };
ACC.linkVisto = () => { Almacen.setMeta('linkVisto', true); render(); };
function crearNegocioInicial(nombreDueno, pin) {
  const I = INICIAL;
  DB.guardar({
    id: 'config',
    tipo: 'config',
    negocio: { ...I.negocio },
    logo: null,
    color: I.color,
    cajas: [...I.cajas],
    medios: I.medios.map((m) => ({ ...m })),
    billetes: I.billetes.map(pesosAc),
    topeDiferencia: pesosAc(I.topeDiferencia),
    topeDescuento: I.topeDescuento,
    bloqueoMin: I.bloqueoMin,
    ticket: I.ticket,
    categoriasGasto: [...I.categoriasGasto],
    categorias: [...I.categorias],
    permisosExtra: { encargado: [], cajero: [] },
    whatsappResumen: '',
    creado: Date.now(),
  });
  const sal = Almacen.codigoAzar(12);
  const dueno = DB.guardar({ id: uid(), tipo: 'empleado', nombre: nombreDueno, rol: 'dueno', sal, pin: pin ? hashPin(pin, sal) : null, activo: true });
  I.productos.forEach(([nombre, categoria, clase, fav], i) => {
    DB.guardar({ id: uid(), tipo: 'producto', clase, nombre, categoria, precio: null, escalas: [], costo: null, unidad: 'u', codigo: '', stockMin: 0, favorito: fav, activo: true, orden: i, historial: [] });
  });
  if (Almacen.nubeDisponible()) Almacen.nuevaNube(I.negocio.nombre);
  return dueno;
}
function linkNegocio() {
  const n = Almacen.meta('nube');
  if (!n) return '';
  const base = location.protocol.startsWith('http') ? location.origin + location.pathname : URL_PUBLICA;
  return `${base}#conectar=${n.negocio}.${n.clave}`;
}
function leerLink(txt) {
  const m = String(txt || '').match(/conectar=([0-9a-f-]{36})\.([A-Za-z0-9]{24,})/i);
  return m ? { negocio: m[1].toLowerCase(), clave: m[2] } : null;
}
FRM.conectar = (fd) => conectarCon(leerLink(fd.get('link')));
async function conectarCon(datos, op) {
  if (!datos) return aviso('Ese link no sirve. Copialo entero desde WhatsApp.', 'mal');
  if (!Almacen.nubeDisponible()) return aviso('Esta copia de la caja no tiene la nube configurada', 'mal');
  const actual = Almacen.meta('nube');
  if (actual && actual.negocio === datos.negocio) {
    S.recuperar = true;
    render();
    aviso('Este aparato ya está conectado a ese negocio');
    return;
  }
  if (CFG() && !(op && op.reemplazar)) {
    confirmar('Este aparato ya tiene una caja con datos. ¿Cambiarla por la del link?', () => conectarCon(datos, { reemplazar: true }), {
      boton: 'Sí, cambiarla',
      peligro: true,
      detalle: 'Los datos que están solo en este aparato se borran. Si están en la nube, no se pierden.',
    });
    return;
  }
  abrir('conectando', { fijo: true });
  try {
    await Almacen.probarConexion(datos.negocio, datos.clave);
  } catch (e) {
    cerrarModal();
    return aviso(/clave/.test(String(e.message)) ? 'El link no es válido' : 'No hay conexión con la nube. Probá de nuevo con internet.', 'mal');
  }
  if (op && op.reemplazar) await Almacen.borrarTodo();
  Almacen.conectarNube(datos.negocio, datos.clave);
  await Almacen.sincronizar();
  S.usuario = null;
  S.modales = [];
  S.bienvenida = 'inicio';
  Almacen.setMeta('linkVisto', true);
  const libre = CFG() ? usuarioSinClave() : null;
  if (libre) entrar(libre);
  else render();
  aviso(CFG() ? 'Conectado. Ya tenés todos los datos.' : 'Conectado, pero todavía no llegaron los datos. Esperá un momento.');
}
MOD.conectando = () => `<div class="centro pad"><div class="girando"></div><p class="grande">Conectando y bajando los datos…</p></div>`;
