// Planilla de productos: guarda los datos de cada negocio (un objeto por negocio, con sus productos,
// fotos e historial) y sirve la pantalla /gestion y los archivos /t/ que usan las tiendas.
// Cada página llega acá por los «rewrites» de su vercel.json: /api/... pasa a ser /api/<negocio>/...
import { DurableObject } from 'cloudflare:workers';
import { MAX, claveFoto, paraTienda, hoy, redondear } from '../public/t/comun.js';
import estaticos from './estaticos.js';
import { ErrorPlanilla, limpiarAjustes, limpiarCambios, limpiarProducto, productoInicial } from './catalogo.js';

const HISTORIAL = 25;
const FOTOS_POR_NEGOCIO = 150 * 1024 * 1024;
const DOS_DIAS = 2 * 86400000;
const DESHECHO = 'Se deshizo el último cambio';
const claveHistorial = n => 'hist:' + String(n).padStart(9, '0');

const json = (datos, estado = 200) => new Response(JSON.stringify(datos), {
  status: estado,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});

async function sha256(texto) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/* Compara sin cortar antes, para no dar pistas por el tiempo que tarda. */
function iguales(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i += 1) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function claveValida(request, hash) {
  const m = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(request.headers.get('Authorization') || '');
  return !!m && /^[0-9a-f]{64}$/.test(hash || '') && iguales(await sha256(m[1]), hash);
}

function idNuevo(largo = 10) {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  return [...crypto.getRandomValues(new Uint8Array(largo))].map(b => abc[b % abc.length]).join('');
}

async function leerCuerpo(request, max = 400000) {
  if (!/^application\/json/.test(request.headers.get('Content-Type') || '')) throw new ErrorPlanilla(415, 'Solicitud inválida.');
  const texto = await request.text();
  if (texto.length > max) throw new ErrorPlanilla(413, 'Hay demasiado texto junto. Probá con menos.');
  try {
    const d = JSON.parse(texto);
    if (d && typeof d === 'object' && !Array.isArray(d)) return d;
  } catch { /* sigue abajo */ }
  throw new ErrorPlanilla(400, 'Solicitud inválida.');
}

function formatoFoto(b) {
  if (b.length < 32) return null;
  const txt = (i, n) => String.fromCharCode(...b.subarray(i, i + n));
  if (txt(0, 4) === 'RIFF' && txt(8, 4) === 'WEBP') return 'image/webp';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  return null;
}

export class Negocio extends DurableObject {
  async fetch(request) {
    try {
      return await this.atender(request);
    } catch (error) {
      if (error instanceof ErrorPlanilla) return json({ error: error.message, campo: error.campo }, error.estado);
      console.error(error && error.stack);
      return json({ error: 'No se pudo completar. Probá de nuevo en unos segundos.' }, 500);
    }
  }

  async atender(request) {
    const { pathname, searchParams } = new URL(request.url);
    const [slug, ...resto] = pathname.slice(1).split('/');
    const ruta = resto.join('/');
    const metodo = request.method;
    if (slug === '_') return this.indice(request, ruta);
    if (metodo === 'PUT' && ruta === 'alta') return this.alta(request, slug);

    const foto = /^foto\/([a-z0-9]{10,20})-([cg])$/.exec(ruta);
    if (foto && (metodo === 'GET' || metodo === 'HEAD')) return this.verFoto(foto[1], foto[2]);

    const negocio = await this.ctx.storage.get('negocio');
    if (!negocio) throw new ErrorPlanilla(404, 'No encontramos este negocio.');
    if (ruta === 'catalogo' && metodo === 'GET') return this.publicado(negocio);

    if (ruta === 'gestion' || ruta === 'foto') {
      if (!(await claveValida(request, negocio.claveHash))) throw new ErrorPlanilla(401, 'El link de edición no es válido.');
      if (ruta === 'gestion' && metodo === 'GET') return json(await this.completo(negocio));
      if (ruta === 'gestion' && metodo === 'POST') return this.gestion(await leerCuerpo(request), negocio);
      if (ruta === 'foto' && metodo === 'POST') return this.subirFoto(request, searchParams);
    }
    throw new ErrorPlanilla(404, 'No encontramos lo que buscás.');
  }

  /* ---------- Lectura ---------- */
  async publicado(negocio) {
    const cat = await this.ctx.storage.get('catalogo');
    const fecha = hoy();
    return json({
      negocio: { nombre: negocio.nombre, acc: negocio.acc },
      revision: cat.revision,
      editado: !!cat.editado,
      ajustes: negocio.ajustes,
      productos: cat.productos.filter(p => p.activo).map(p => paraTienda(p, fecha)),
    });
  }

  async completo(negocio) {
    const cat = await this.ctx.storage.get('catalogo');
    const { claveHash, ...datos } = negocio;
    const antes = await this.ctx.storage.get(claveHistorial(cat.revision - 1));
    return { negocio: datos, revision: cat.revision, editado: cat.editado, productos: cat.productos, deshacer: antes && cat.que !== DESHECHO ? cat.que : null };
  }

  /* ---------- Cambios ----------
     Lo que se lee y se escribe acá adentro va seguido, sin esperar nada de afuera en el medio:
     dos cambios a la vez no se pisan. */
  async cambiar(que, negocio, hacer) {
    const cat = await this.ctx.storage.get('catalogo');
    const revision = cat.revision + 1;
    const nuevo = hacer(cat.productos, revision, cat);
    if (nuevo.productos.length > MAX.productos) throw new ErrorPlanilla(400, `La planilla llega hasta ${MAX.productos} productos. Eliminá los que ya no vendés.`);
    const editado = new Date().toISOString();
    const texto = JSON.stringify(nuevo.productos);
    if (texto.length > 1500000) throw new ErrorPlanilla(413, 'La planilla quedó muy grande. Acortá las descripciones más largas.');
    this.ctx.storage.put({
      catalogo: { revision, editado, que, productos: nuevo.productos },
      [claveHistorial(cat.revision)]: { productos: cat.productos, ajustes: negocio.ajustes, editado: cat.editado || null },
      ...(nuevo.ajustes ? { negocio: { ...negocio, ajustes: nuevo.ajustes } } : {}),
    });
    this.ctx.storage.delete(claveHistorial(cat.revision - HISTORIAL));
    this.ctx.waitUntil(this.avisarIndice(negocio.slug, { editado, revision, productos: nuevo.productos.length }));
    if (revision % 20 === 0) this.ctx.waitUntil(this.limpiarFotos());
    return { revision, deshacer: que, ...nuevo.respuesta };
  }

  async gestion(d, negocio) {
    const buscar = (productos, id, v) => {
      const i = productos.findIndex(p => p.id === id);
      if (i < 0) throw new ErrorPlanilla(409, 'Ese producto ya no está en la planilla. Tocá «Actualizar».');
      if (productos[i].v !== v) throw new ErrorPlanilla(409, 'Este producto se cambió desde otro celular. Ya te mostramos lo último: volvé a hacer el cambio.');
      return i;
    };
    const conCambio = (productos, i, p) => productos.map((x, k) => (k === i ? p : x));

    if (d.accion === 'guardar') {
      const e = d.producto || {};
      const cat = await this.ctx.storage.get('catalogo');
      const conocidas = await this.fotosConocidas(cat.productos, lista(e.fotos));
      const limpio = limpiarProducto(e, conocidas);
      return json(await this.cambiar(e.id ? `Se cambió «${limpio.nombre}»` : `Se agregó «${limpio.nombre}»`, negocio, (productos, v) => {
        if (!e.id) {
          const p = { id: idNuevo(8), v, ...limpio };
          return { productos: [p, ...productos], respuesta: { producto: p, nuevo: true } };
        }
        const i = buscar(productos, e.id, e.v);
        const p = { id: e.id, v, ...limpio };
        return { productos: conCambio(productos, i, p), respuesta: { producto: p } };
      }));
    }

    if (d.accion === 'cambiar') {
      const que = d.cambios && 'precio' in d.cambios ? 'el precio' : d.cambios && 'activo' in d.cambios ? 'si se muestra' : 'el stock';
      return json(await this.cambiar(`Se cambió ${que}`, negocio, (productos, v) => {
        const i = buscar(productos, d.id, d.v);
        const p = { ...productos[i], ...limpiarCambios(d.cambios, productos[i]), v };
        return { productos: conCambio(productos, i, p), respuesta: { producto: p } };
      }));
    }

    if (d.accion === 'eliminar') {
      return json(await this.cambiar('Se eliminó un producto', negocio, productos => {
        const i = buscar(productos, d.id, d.v);
        return { productos: productos.filter((_, k) => k !== i), respuesta: { eliminado: d.id } };
      }));
    }

    if (d.accion === 'primero') {
      return json(await this.cambiar('Se cambió el orden', negocio, (productos, v) => {
        const i = buscar(productos, d.id, d.v);
        const p = { ...productos[i], v };
        return { productos: [p, ...productos.filter((_, k) => k !== i)], respuesta: { producto: p } };
      }));
    }

    if (d.accion === 'precios') {
      const { porcentaje, paso } = d;
      if (typeof porcentaje !== 'number' || !Number.isFinite(porcentaje) || porcentaje === 0 || porcentaje < -90 || porcentaje > 500) {
        throw new ErrorPlanilla(400, 'Poné un porcentaje entre 1 y 500.', 'porcentaje');
      }
      if (![1, 10, 50, 100, 500, 1000].includes(paso)) throw new ErrorPlanilla(400, 'Elegí cómo redondear.', 'paso');
      const ids = new Set(lista(d.ids).slice(0, MAX.productos));
      const f = n => (n == null ? null : Math.min(MAX.precio, redondear(n * (1 + porcentaje / 100), paso)));
      return json(await this.cambiar(`Se ${porcentaje > 0 ? 'aumentaron' : 'bajaron'} los precios un ${Math.abs(porcentaje)}%`, negocio, (productos, v) => {
        let tocados = 0;
        const nuevos = productos.map(p => {
          if (!ids.has(p.id) || (p.precio == null && p.precioMayor == null)) return p;
          tocados += 1;
          const q = { ...p, v, precio: f(p.precio), precioMayor: f(p.precioMayor), oferta: f(p.oferta) };
          // Al redondear, la oferta puede alcanzar al precio: en ese caso se apaga.
          if (q.oferta != null && q.oferta >= q.precio) Object.assign(q, { oferta: null, ofertaDesde: null, ofertaHasta: null });
          return q;
        });
        if (!tocados) throw new ErrorPlanilla(400, 'Ninguno de esos productos tiene precio cargado.');
        return { productos: nuevos, respuesta: { productos: nuevos, tocados } };
      }));
    }

    if (d.accion === 'ajustes') {
      const ajustes = limpiarAjustes(d.ajustes);
      return json(await this.cambiar('Se cambiaron los ajustes', negocio, productos => ({ productos, ajustes, respuesta: { ajustes } })));
    }

    if (d.accion === 'deshacer') {
      const antes = await this.ctx.storage.get(claveHistorial(d.revision - 1));
      return json(await this.cambiar(DESHECHO, negocio, (productos, v, cat) => {
        if (cat.revision !== d.revision || !antes) throw new ErrorPlanilla(409, 'Ya hubo otro cambio después: no se puede deshacer.');
        const ahora = new Map(productos.map(p => [p.id, p]));
        const vuelta = antes.productos.map(p => (ahora.has(p.id) && ahora.get(p.id).v === p.v ? p : { ...p, v }));
        return { productos: vuelta, ajustes: antes.ajustes, respuesta: { productos: vuelta, ajustes: antes.ajustes, deshacer: null } };
      }));
    }
    throw new ErrorPlanilla(400, 'Acción inválida.');
  }

  /* ---------- Fotos ---------- */
  async fotosConocidas(productos, claves) {
    const m = new Map();
    for (const p of [...((await this.ctx.storage.get('inicial')) || []), ...productos]) for (const f of p.fotos) m.set(claveFoto(f), f);
    const indice = (await this.ctx.storage.get('fotos')) || {};
    for (const c of claves) if (!m.has(c) && typeof c === 'string' && Object.hasOwn(indice, c)) m.set(c, { id: c, w: indice[c].w, h: indice[c].h });
    return m;
  }

  async subirFoto(request, params) {
    const medida = k => { const n = Number(params.get(k)); return Number.isInteger(n) && n > 0 && n <= 4000 ? n : 0; };
    const w = medida('w'); const h = medida('h'); const corte = Number(params.get('chica'));
    const datos = new Uint8Array(await request.arrayBuffer());
    if (!w || !h || !Number.isInteger(corte) || corte < 32 || corte > MAX.bytesChica || datos.length - corte > MAX.bytesGrande) {
      throw new ErrorPlanilla(400, 'La foto es demasiado pesada. Probá con otra.', 'fotos');
    }
    const chica = datos.slice(0, corte); const grande = datos.slice(corte);
    const tipos = [formatoFoto(chica), formatoFoto(grande)];
    if (!tipos[0] || !tipos[1]) throw new ErrorPlanilla(400, 'Ese archivo no es una foto. Probá con otra.', 'fotos');
    const id = idNuevo(14);
    const indice = (await this.ctx.storage.get('fotos')) || {};
    const total = Object.values(indice).reduce((n, f) => n + f.bytes, 0);
    if (total + datos.length > FOTOS_POR_NEGOCIO) throw new ErrorPlanilla(413, 'No queda lugar para más fotos. Eliminá productos viejos y probá mañana.', 'fotos');
    this.ctx.storage.put({
      ['foto:' + id]: { tipos, chica, grande },
      fotos: { ...indice, [id]: { w, h, bytes: datos.length, cuando: Date.now() } },
    });
    return json({ foto: { id, w, h } }, 201);
  }

  async verFoto(id, cual) {
    const f = await this.ctx.storage.get('foto:' + id);
    if (!f) return new Response('No está esa foto.', { status: 404, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' } });
    return new Response(cual === 'g' ? f.grande : f.chica, {
      headers: { 'Content-Type': f.tipos[cual === 'g' ? 1 : 0], 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
    });
  }

  /* Borra las fotos que no usa ningún producto ni aparece en el historial, con dos días de margen. */
  async limpiarFotos() {
    const indice = (await this.ctx.storage.get('fotos')) || {};
    const usadas = new Set();
    const anotar = productos => { for (const p of productos) for (const f of p.fotos) if (f.id) usadas.add(f.id); };
    anotar((await this.ctx.storage.get('catalogo')).productos);
    for (const v of (await this.ctx.storage.list({ prefix: 'hist:' })).values()) anotar(v.productos);
    const viejas = Object.keys(indice).filter(id => !usadas.has(id) && Date.now() - indice[id].cuando > DOS_DIAS).slice(0, 100);
    if (!viejas.length) return;
    const actual = (await this.ctx.storage.get('fotos')) || {};
    for (const id of viejas) delete actual[id];
    this.ctx.storage.put('fotos', actual);
    await this.ctx.storage.delete(viejas.map(id => 'foto:' + id));
  }

  /* ---------- Alta (la hace el generador, con la clave maestra) ---------- */
  async alta(request, slug) {
    if (!(await claveValida(request, this.env.MAESTRA_HASH))) throw new ErrorPlanilla(401, 'La clave maestra no es válida.');
    const d = await leerCuerpo(request);
    if (!/^[0-9a-f]{64}$/.test(d.claveHash || '')) throw new ErrorPlanilla(400, 'Falta la clave del negocio.');
    const n = d.negocio || {};
    if (!n.nombre || !/^\d{10,15}$/.test(n.wa || '')) throw new ErrorPlanilla(400, 'Faltan datos del negocio.');
    const [previo, cat] = [await this.ctx.storage.get('negocio'), await this.ctx.storage.get('catalogo')];
    const conserva = !!(cat && cat.editado) && !d.reiniciar;
    const revision = cat ? cat.revision + (conserva ? 0 : 1) : 1;
    const inicial = lista(d.productos).map(p => productoInicial(p, revision));
    this.ctx.storage.put({
      negocio: { ...n, slug, claveHash: d.claveHash, ajustes: conserva && previo ? previo.ajustes : limpiarAjustes(d.ajustes) },
      inicial,
      ...(conserva ? {} : { catalogo: { revision, editado: null, que: '', productos: inicial } }),
    });
    if (!conserva && cat) for (const k of (await this.ctx.storage.list({ prefix: 'hist:' })).keys()) this.ctx.storage.delete(k);
    return json({ slug, estado: conserva ? 'conservado' : cat ? 'actualizado' : 'nuevo', revision });
  }

  /* ---------- Lista de negocios (objeto «_») ---------- */
  async avisarIndice(slug, datos) {
    try {
      const stub = this.env.NEGOCIO.get(this.env.NEGOCIO.idFromName('_'));
      await stub.anotar(slug, datos);
    } catch (error) { console.error('indice', error && error.message); }
  }

  async anotar(slug, datos) {
    const actual = await this.ctx.storage.get('n:' + slug);
    if (actual) this.ctx.storage.put('n:' + slug, { ...actual, ...datos });
  }

  async indice(request, ruta) {
    if (!(await claveValida(request, this.env.MAESTRA_HASH))) throw new ErrorPlanilla(401, 'La clave maestra no es válida.');
    if (ruta !== 'negocios') throw new ErrorPlanilla(404, 'No encontramos lo que buscás.');
    if (request.method === 'GET') {
      return json({ negocios: [...(await this.ctx.storage.list({ prefix: 'n:' })).values()] });
    }
    const d = await leerCuerpo(request, 900000);
    if (request.method === 'PUT') {
      const entradas = lista(d.negocios);
      for (const n of entradas) {
        if (!/^[a-z0-9-]{1,60}$/.test(n.slug || '')) throw new ErrorPlanilla(400, 'Hay un negocio sin nombre corto.');
        const previo = await this.ctx.storage.get('n:' + n.slug);
        await this.ctx.storage.put('n:' + n.slug, { ...previo, ...n });
      }
      return json({ guardados: entradas.length });
    }
    if (request.method === 'POST') {
      const previo = await this.ctx.storage.get('n:' + d.slug);
      if (!previo) throw new ErrorPlanilla(404, 'No encontramos ese negocio.');
      const estado = ['', 'escrito', 'respondio', 'vendido', 'no'].includes(d.estado) ? d.estado : previo.estado || '';
      const nuevo = { ...previo, estado, estadoCuando: new Date().toISOString() };
      await this.ctx.storage.put('n:' + d.slug, nuevo);
      return json({ negocio: nuevo });
    }
    throw new ErrorPlanilla(405, 'Método no permitido.');
  }
}

function lista(v) {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) throw new ErrorPlanilla(400, 'El pedido llegó incompleto. Probá de nuevo.');
  return v;
}

/* ---------- Archivos ---------- */
const PRIVADAS = {
  '/gestion': "img-src 'self' blob: data:",
  '/mis-paginas': "img-src 'self' https: data:",
};

function archivo(request, url) {
  const a = Object.hasOwn(estaticos, url.pathname) ? estaticos[url.pathname] : null;
  if (!a) return new Response('No encontrado', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  const headers = new Headers({ 'Content-Type': a.tipo, ETag: `"${a.v}"`, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
  // Vercel guardaba la primera copia comprimida que pasaba (por ejemplo zstd) y se la daba a todos, también al celular que no la lee. Que no guarde: cada uno recibe la suya.
  headers.set('Vercel-CDN-Cache-Control', 'no-store');
  const img = PRIVADAS[url.pathname];
  if (img) {
    headers.set('Cache-Control', 'no-cache');
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('Content-Security-Policy', `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; ${img}; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'`);
  } else if (url.searchParams.get('v') === a.v) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else {
    headers.set('Cache-Control', 'public, max-age=60');
  }
  if ((request.headers.get('If-None-Match') || '').replace(/^W\//, '') === `"${a.v}"`) return new Response(null, { status: 304, headers });
  return new Response(request.method === 'HEAD' ? null : a.texto, { headers });
}

const slugValido = s => s === '_' || (/^[a-z0-9][a-z0-9-]{0,58}[a-z0-9]$/.test(s) && !s.includes('--'));

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    const api = /^\/api\/([^/]+)\/([a-z0-9/_-]{1,60})$/i.exec(url.pathname);
    if (!api) return archivo(request, url);
    if (!slugValido(api[1])) return json({ error: 'No encontramos este negocio.' }, 404);
    if (Number(request.headers.get('Content-Length') || 0) > 1000000) return json({ error: 'El archivo es demasiado pesado.' }, 413);
    url.pathname = `/${api[1]}/${api[2]}`;
    return env.NEGOCIO.get(env.NEGOCIO.idFromName(api[1])).fetch(new Request(url, request));
  },
};
