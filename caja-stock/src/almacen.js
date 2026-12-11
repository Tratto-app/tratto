/* ════════════════════════════════════════════════════════════════════
   Dónde se guardan los datos.
   1) En el aparato (IndexedDB): todo funciona sin internet.
   2) En la nube (Supabase): cuando hay conexión, cada aparato sube lo
      suyo y baja lo de los demás. Así la compu y el celular ven lo mismo
      y nada se pierde si se rompe un aparato.
   Cada registro tiene id, tipo y "actualizado" (milisegundos). Si dos
   aparatos cambian lo mismo, gana el cambio más nuevo.
   ════════════════════════════════════════════════════════════════════ */
const Almacen = (() => {
  const NOMBRE_DB = 'caja-y-stock';
  let db = null;
  const recs = new Map();
  const meta = {};
  let version = 0;
  let porEscribir = new Map();
  let metaPorEscribir = new Map();
  let escrituraProgramada = false;
  let indice = null;
  let indiceVersion = -1;
  let pendientes = new Set();
  let sincronizando = false;
  let syncTimer = null;
  const oyentes = { estado: [], remotos: [] };
  let estadoNube = 'local';
  let ultimoError = '';

  const reqP = (req) => new Promise((ok, mal) => {
    req.onsuccess = () => ok(req.result);
    req.onerror = () => mal(req.error);
  });

  function abrirDB() {
    return new Promise((ok) => {
      let r;
      try {
        r = indexedDB.open(NOMBRE_DB, 1);
      } catch (e) {
        return ok(null);
      }
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('registros')) d.createObjectStore('registros', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ok(null);
      r.onblocked = () => ok(null);
    });
  }

  async function cargar() {
    db = await abrirDB();
    if (db) {
      const todos = await reqP(db.transaction('registros').objectStore('registros').getAll());
      for (const x of todos) recs.set(x.id, x);
      const st = db.transaction('meta').objectStore('meta');
      const claves = await reqP(st.getAllKeys());
      const valores = await reqP(st.getAll());
      claves.forEach((k, i) => { meta[k] = valores[i]; });
    } else {
      try {
        JSON.parse(localStorage.getItem('caja-registros') || '[]').forEach((x) => recs.set(x.id, x));
        Object.assign(meta, JSON.parse(localStorage.getItem('caja-meta') || '{}'));
      } catch (e) { /* sin datos guardados */ }
    }
    pendientes = new Set(meta.pendientes || []);
    version++;
    if (meta.nube) estadoNube = navigator.onLine ? 'ok' : 'sin-conexion';
  }

  function programarEscritura() {
    if (escrituraProgramada) return;
    escrituraProgramada = true;
    setTimeout(escribir, 0);
  }

  async function escribir() {
    escrituraProgramada = false;
    const regs = porEscribir;
    const metas = metaPorEscribir;
    porEscribir = new Map();
    metaPorEscribir = new Map();
    if (!regs.size && !metas.size) return;
    if (db) {
      try {
        const tx = db.transaction(['registros', 'meta'], 'readwrite');
        const sr = tx.objectStore('registros');
        const sm = tx.objectStore('meta');
        for (const r of regs.values()) sr.put(r);
        for (const [k, v] of metas) {
          if (v === undefined) sm.delete(k);
          else sm.put(v, k);
        }
        await new Promise((ok, mal) => {
          tx.oncomplete = ok;
          tx.onerror = () => mal(tx.error);
          tx.onabort = () => mal(tx.error);
        });
      } catch (e) {
        console.error('No se pudo guardar', e);
        for (const [k, v] of regs) if (!porEscribir.has(k)) porEscribir.set(k, v);
        for (const [k, v] of metas) if (!metaPorEscribir.has(k)) metaPorEscribir.set(k, v);
        setTimeout(programarEscritura, 1000);
      }
    } else {
      try {
        localStorage.setItem('caja-registros', JSON.stringify([...recs.values()]));
        localStorage.setItem('caja-meta', JSON.stringify(meta));
      } catch (e) {
        console.error('No se pudo guardar', e);
      }
    }
  }

  function setMeta(k, v) {
    if (v === undefined) delete meta[k];
    else meta[k] = v;
    metaPorEscribir.set(k, v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
    programarEscritura();
  }

  function guardarPendientes() {
    setMeta('pendientes', [...pendientes]);
  }

  // Guarda un registro (nuevo o cambiado) y lo deja listo para subir.
  function guardar(rec) {
    if (!rec.id || !rec.tipo) throw new Error('Registro sin id o tipo');
    const previo = recs.get(rec.id);
    rec.actualizado = Math.max(Date.now(), previo ? (previo.actualizado || 0) + 1 : 0);
    const copia = JSON.parse(JSON.stringify(rec));
    recs.set(rec.id, copia);
    porEscribir.set(rec.id, copia);
    pendientes.add(rec.id);
    guardarPendientes();
    version++;
    programarEscritura();
    programarSync(1500);
    return copia;
  }

  function get(id) {
    const r = recs.get(id);
    return r && !r.borrado ? r : null;
  }

  function lista(tipo) {
    if (indiceVersion !== version) {
      indice = {};
      for (const r of recs.values()) {
        if (r.borrado) continue;
        (indice[r.tipo] = indice[r.tipo] || []).push(r);
      }
      indiceVersion = version;
    }
    return indice[tipo] || [];
  }

  function aplicarRemotos(lista) {
    let cambios = 0;
    for (const r of lista) {
      if (!r || !r.id) continue;
      const loc = recs.get(r.id);
      if (loc && (loc.actualizado || 0) >= (r.actualizado || 0)) continue;
      recs.set(r.id, r);
      porEscribir.set(r.id, r);
      cambios++;
    }
    if (cambios) {
      version++;
      programarEscritura();
    }
    return cambios;
  }

  // ── Nube ──
  const NUBE = { url: '__NUBE_URL__', clave: '__NUBE_CLAVE__' };
  const nubeDisponible = () => NUBE.url.startsWith('https://');

  async function rpc(fn, args, ms = 20000) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
    try {
      const headers = { 'Content-Type': 'application/json', apikey: NUBE.clave };
      if (NUBE.clave.startsWith('ey')) headers.Authorization = 'Bearer ' + NUBE.clave;
      const r = await fetch(`${NUBE.url}/rest/v1/rpc/${fn}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(args),
        signal: ctrl ? ctrl.signal : undefined,
      });
      const texto = await r.text();
      if (!r.ok) {
        let msg = texto;
        try { msg = JSON.parse(texto).message || texto; } catch (e) { /* texto plano */ }
        throw new Error(msg || 'Error ' + r.status);
      }
      return texto ? JSON.parse(texto) : null;
    } finally {
      if (t) clearTimeout(t);
    }
  }

  function setEstado(e, error) {
    estadoNube = e;
    ultimoError = error || '';
    oyentes.estado.forEach((f) => f(e));
  }

  function programarSync(ms) {
    if (!meta.nube) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => sincronizar(), ms);
  }

  async function sincronizar() {
    const nube = meta.nube;
    if (!nube || !nubeDisponible()) return false;
    if (sincronizando) {
      programarSync(3000);
      return false;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setEstado('sin-conexion');
      return false;
    }
    sincronizando = true;
    setEstado('sincronizando');
    try {
      if (!nube.creado) {
        await rpc('caja_crear_negocio', { p_negocio: nube.negocio, p_clave: nube.clave, p_nombre: nube.nombre || '' });
        nube.creado = true;
        setMeta('nube', nube);
      }
      for (let vuelta = 0; vuelta < 100 && pendientes.size; vuelta++) {
        const ids = [...pendientes].slice(0, 200);
        const lote = ids.map((id) => recs.get(id)).filter(Boolean);
        const sellos = new Map(lote.map((r) => [r.id, r.actualizado]));
        if (lote.length) await rpc('caja_subir', { p_negocio: nube.negocio, p_clave: nube.clave, p_registros: lote }, 30000);
        for (const id of ids) {
          const r = recs.get(id);
          if (!r || r.actualizado === sellos.get(id)) pendientes.delete(id);
        }
        guardarPendientes();
      }
      let cambios = 0;
      for (let vuelta = 0; vuelta < 200; vuelta++) {
        const res = await rpc('caja_bajar', { p_negocio: nube.negocio, p_clave: nube.clave, p_desde: nube.desde || '', p_limite: 1000 }, 30000);
        cambios += aplicarRemotos(res.registros || []);
        nube.desde = res.hasta;
        setMeta('nube', nube);
        if (!res.mas) break;
      }
      setMeta('ultimaSync', Date.now());
      setEstado('ok');
      if (cambios) oyentes.remotos.forEach((f) => f(cambios));
      return true;
    } catch (e) {
      const msg = String((e && e.message) || e);
      setEstado(/clave incorrecta|ya existe/.test(msg) ? 'clave' : navigator.onLine === false ? 'sin-conexion' : 'error', msg);
      return false;
    } finally {
      sincronizando = false;
    }
  }

  function codigoAzar(n) {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    const b = new Uint8Array(n);
    crypto.getRandomValues(b);
    let s = '';
    for (const x of b) s += abc[x % abc.length];
    return s;
  }

  // Prepara la nube para un negocio nuevo (se crea en la próxima sincronización).
  function nuevaNube(nombre) {
    const nube = { negocio: uid(), clave: codigoAzar(32), nombre, creado: false, desde: '' };
    setMeta('nube', nube);
    for (const id of recs.keys()) pendientes.add(id);
    guardarPendientes();
    programarSync(200);
    return nube;
  }

  // Conecta este aparato a un negocio que ya existe (con su link).
  function conectarNube(negocio, clave) {
    setMeta('nube', { negocio, clave, creado: true, desde: '' });
    programarSync(50);
  }

  async function probarConexion(negocio, clave) {
    await rpc('caja_bajar', { p_negocio: negocio, p_clave: clave, p_desde: '', p_limite: 1 });
    return true;
  }

  async function borrarTodo() {
    recs.clear();
    for (const k of Object.keys(meta)) delete meta[k];
    pendientes = new Set();
    porEscribir = new Map();
    metaPorEscribir = new Map();
    version++;
    if (db) {
      const tx = db.transaction(['registros', 'meta'], 'readwrite');
      tx.objectStore('registros').clear();
      tx.objectStore('meta').clear();
      await new Promise((ok) => { tx.oncomplete = ok; tx.onerror = ok; });
    } else {
      localStorage.removeItem('caja-registros');
      localStorage.removeItem('caja-meta');
    }
  }

  function exportar() {
    return { app: 'caja-y-stock', formato: 1, fecha: Date.now(), registros: [...recs.values()] };
  }

  function importar(datos) {
    if (!datos || datos.app !== 'caja-y-stock' || !Array.isArray(datos.registros)) throw new Error('Ese archivo no es una copia de la caja');
    let n = 0;
    for (const r of datos.registros) {
      if (!r || !r.id || !r.tipo) continue;
      const loc = recs.get(r.id);
      if (loc && (loc.actualizado || 0) >= (r.actualizado || 0)) continue;
      recs.set(r.id, r);
      porEscribir.set(r.id, r);
      pendientes.add(r.id);
      n++;
    }
    guardarPendientes();
    version++;
    programarEscritura();
    programarSync(500);
    return n;
  }

  // Si se cierra la pestaña, que no quede nada sin guardar.
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => { escribir(); });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') escribir();
      else programarSync(300);
    });
    window.addEventListener('online', () => programarSync(300));
    window.addEventListener('offline', () => { if (meta.nube) setEstado('sin-conexion'); });
    setInterval(() => { if (meta.nube && document.visibilityState !== 'hidden') sincronizar(); }, 45000);
  }

  return {
    cargar,
    guardar,
    get,
    lista,
    meta: (k) => meta[k],
    setMeta,
    version: () => version,
    pendientes: () => pendientes.size,
    sincronizar,
    programarSync,
    nuevaNube,
    conectarNube,
    probarConexion,
    nubeDisponible,
    estado: () => estadoNube,
    ultimoError: () => ultimoError,
    sincronizandoAhora: () => sincronizando,
    alCambiarEstado: (f) => oyentes.estado.push(f),
    alRecibir: (f) => oyentes.remotos.push(f),
    borrarTodo,
    exportar,
    importar,
    escribirYa: escribir,
    codigoAzar,
  };
})();

// Identificador único para cada cosa que se guarda.
function uid() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
