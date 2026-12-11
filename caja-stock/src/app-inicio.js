/* ════════════════════════════════════════════════════════════════════
   Arranque: carga los datos, conecta los botones y queda escuchando.
   ════════════════════════════════════════════════════════════════════ */
const VERSION = '__VERSION__';

function nuevoDispositivo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const b = new Uint8Array(2);
  crypto.getRandomValues(b);
  return { tag: letras[b[0] % letras.length] + letras[b[1] % letras.length], n: 0, np: 0 };
}

function mostrarError(e) {
  console.error(e);
  aviso('Algo no anduvo. Si se repite, recargá la página: no se pierde nada.', 'mal');
}

// ── Datos que llegan de otro aparato: se redibuja sin pisar lo que se está escribiendo ──
const BUSCADORES = new Set(['buscar', 'buscar-trabajo', 'buscar-stock', 'buscar-producto', 'buscar-clientes']);
let redibujoPendiente = false;
function escribiendoAhora() {
  const a = document.activeElement;
  if (!a || !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;
  if (['checkbox', 'radio', 'button', 'submit', 'file', 'color'].includes(a.type)) return false;
  return !BUSCADORES.has(a.id);
}
function refrescarFondo() {
  const app = document.getElementById('app');
  const y = window.scrollY;
  const foco = guardarFoco();
  const c = CFG();
  aplicarTema(c);
  if (!c || !empleados().length || S.bienvenida === 'listo') app.innerHTML = vistaBienvenida();
  else if (!S.usuario) app.innerHTML = vistaQuienSos();
  else app.innerHTML = vistaApp();
  window.scrollTo(0, y);
  restaurarFoco(foco);
}
function redibujarPorCambios() {
  if (S.usuario) {
    const u = DB.get(S.usuario.id);
    if (!u || u.activo === false) return bloquear();
    S.usuario = u;
  }
  if (escribiendoAhora()) {
    redibujoPendiente = true;
    return;
  }
  redibujoPendiente = false;
  if (modal()) refrescarFondo();
  else render();
}

// ── Bloqueo automático ──
let sesionGuardada = 0;
function actividad() {
  S.ultimaActividad = Date.now();
  if (S.usuario && S.ultimaActividad - sesionGuardada > 30000) {
    sesionGuardada = S.ultimaActividad;
    Almacen.setMeta('sesion', { id: S.usuario.id, ultima: S.ultimaActividad });
  }
}
function comprobarBloqueo() {
  const c = CFG();
  if (!S.usuario || !S.usuario.pin || !c || !c.bloqueoMin) return;
  if (Date.now() - S.ultimaActividad > c.bloqueoMin * 60000) {
    pararCamara();
    bloquear();
  }
}

// ── Botones, campos y formularios ──
const PROTEGIDAS = new Set(['pagoEfectivo', 'pagoMedio', 'entregarDebiendo', 'confirmarSi', 'aplicarImportacion', 'estadoTrabajo', 'entregarTrabajo', 'activarNube', 'cobrar']);
let ultimoToque = { k: '', t: 0 };
function repetido(k) {
  const ahora = Date.now();
  const r = ultimoToque.k === k && ahora - ultimoToque.t < 600;
  ultimoToque = { k, t: ahora };
  return r;
}
function correr(fn, args) {
  try {
    const r = fn(...args);
    if (r && typeof r.catch === 'function') r.catch(mostrarError);
  } catch (e) {
    mostrarError(e);
  }
}
function alTeclear(ev) {
  const t = ev.target;
  if (ev.key === 'Escape') {
    const m = modal();
    if (m && !m.fijo) {
      if (m.tipo === 'escanear') pararCamara();
      cerrarModal();
      ev.preventDefault();
    }
    return;
  }
  if (ev.key === 'Enter') {
    if (t.id === 'buscar') {
      ev.preventDefault();
      enterBuscador();
      return;
    }
    if (t.classList && t.classList.contains('precio-rapido')) {
      ev.preventDefault();
      const todos = [...document.querySelectorAll('.precio-rapido')];
      const sig = todos[todos.indexOf(t) + 1];
      if (sig) sig.focus();
      else t.blur();
      return;
    }
  }
  // En Vender, si se escribe (o pasa el lector de códigos) sin nada elegido, va al buscador.
  if (S.usuario && S.pantalla === 'vender' && !modal() && ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
    const a = document.activeElement;
    if (!a || a === document.body || a.tagName === 'BUTTON') {
      const b = $('#buscar');
      if (b) b.focus();
    }
  }
}
function conectarEventos() {
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const fn = ACC[el.dataset.a];
    if (!fn) return console.error('Falta la acción', el.dataset.a);
    ev.preventDefault();
    if (PROTEGIDAS.has(el.dataset.a) && repetido(el.dataset.a + '|' + (el.dataset.x || ''))) return;
    correr(fn, [el.dataset.x, el, ev]);
  });
  document.addEventListener('input', (ev) => {
    const el = ev.target;
    const k = el.dataset && el.dataset.in;
    if (k && INP[k]) correr(INP[k], [el.value, el]);
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    const k = el.dataset && el.dataset.ch;
    if (k && CHG[k]) correr(CHG[k], [el, el.value]);
  });
  document.addEventListener('submit', (ev) => {
    const f = ev.target;
    const k = f.dataset && f.dataset.f;
    if (!k) return;
    ev.preventDefault();
    if (!FRM[k]) return console.error('Falta el formulario', k);
    if (repetido('form|' + k)) return;
    correr(FRM[k], [new FormData(f), f]);
  });
  document.addEventListener('keydown', alTeclear);
  ['pointerdown', 'keydown'].forEach((t) => document.addEventListener(t, actividad, { passive: true }));
  document.addEventListener('focusout', () => {
    if (!redibujoPendiente) return;
    setTimeout(() => { if (redibujoPendiente && !escribiendoAhora()) redibujarPorCambios(); }, 60);
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') comprobarBloqueo(); });
  window.addEventListener('online', refrescarNube);
  window.addEventListener('offline', refrescarNube);
  window.addEventListener('hashchange', () => {
    const l = leerLink(location.hash);
    if (!l) return;
    limpiarHash();
    conectarCon(l);
  });
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    S.instalar = e;
  });
  window.addEventListener('unhandledrejection', (e) => console.error(e.reason));
  setInterval(comprobarBloqueo, 15000);
}
function limpiarHash() {
  try {
    history.replaceState(null, '', location.pathname + location.search);
  } catch (e) {
    location.hash = '';
  }
}

async function iniciar() {
  // fotografiadigitallp.com/caja (sin la barra del final) se pasa a /caja/ para que encuentre sus archivos
  if (location.protocol.startsWith('http') && /\/[^/.]+$/.test(location.pathname)) {
    location.replace(location.pathname + '/' + location.search + location.hash);
    return;
  }
  conectarEventos();
  try {
    await Almacen.cargar();
  } catch (e) {
    console.error(e);
  }
  if (!Almacen.meta('dispositivo')) Almacen.setMeta('dispositivo', nuevoDispositivo());
  const car = Almacen.meta('carrito');
  if (car && Array.isArray(car.lineas)) S.carrito = { lineas: car.lineas, desc: car.desc || null, presupuestoId: car.presupuestoId || null };
  const link = leerLink(location.hash);
  if (link) limpiarHash();
  // La primera vez (sin link de otro aparato) la caja arranca sola, sin clave.
  if (!CFG() && !link) {
    const d = crearNegocioInicial(INICIAL.dueno || 'Dueño/a');
    Almacen.setMeta('sesion', { id: d.id, ultima: Date.now() });
  }
  const c = CFG();
  const ses = Almacen.meta('sesion');
  if (c && ses) {
    const e = DB.get(ses.id);
    const vence = c.bloqueoMin ? ses.ultima + c.bloqueoMin * 60000 : Infinity;
    if (e && e.activo !== false && Date.now() < vence) {
      S.usuario = e;
      S.ultimaActividad = Date.now();
    }
  }
  if (c && !S.usuario && usuarioSinClave()) {
    S.usuario = usuarioSinClave();
    S.ultimaActividad = Date.now();
  }
  render();
  Almacen.alCambiarEstado(() => refrescarNube());
  Almacen.alRecibir(() => redibujarPorCambios());
  if (link) conectarCon(link);
  else if (Almacen.meta('nube')) Almacen.sincronizar();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Sin modo sin conexión', e));
  }
}
iniciar();
