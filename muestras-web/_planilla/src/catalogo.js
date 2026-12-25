// Revisa y ordena lo que manda la planilla antes de guardarlo.
import { MAX, claveFoto } from '../public/t/comun.js';

export class ErrorPlanilla extends Error {
  constructor(estado, mensaje, campo) {
    super(mensaje);
    this.estado = estado;
    this.campo = campo;
  }
}

const linea = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const parrafo = (v, max) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ')
  .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);

function entero(v, max, campo, nombre, minimo = 0) {
  if (v === null || v === undefined || v === '') return null;
  if (!Number.isInteger(v) || v < minimo || v > max) throw new ErrorPlanilla(400, `Revisá ${nombre}: tiene que ser un número entero.`, campo);
  return v;
}

function fecha(v, campo) {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v !== 'string' || !/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v) || Number.isNaN(Date.parse(v))) {
    throw new ErrorPlanilla(400, 'Revisá las fechas de la oferta.', campo);
  }
  return v;
}

const lista = (v, campo) => {
  if (v === null || v === undefined) return [];
  if (!Array.isArray(v)) throw new ErrorPlanilla(400, 'El pedido llegó incompleto. Probá de nuevo.', campo);
  return v;
};

const PRECIOS = ['precio', 'desde', 'precioMayor', 'oferta', 'ofertaDesde', 'ofertaHasta'];
const STOCK = ['stock', 'talles'];

export function limpiarPrecios(e) {
  const r = {
    precio: entero(e.precio, MAX.precio, 'precio', 'el precio', 1),
    precioMayor: entero(e.precioMayor, MAX.precio, 'precioMayor', 'el precio por mayor', 1),
    oferta: entero(e.oferta, MAX.precio, 'oferta', 'el precio de oferta', 1),
    ofertaDesde: fecha(e.ofertaDesde, 'ofertaDesde'),
    ofertaHasta: fecha(e.ofertaHasta, 'ofertaHasta'),
  };
  if (r.oferta != null && r.precio == null) throw new ErrorPlanilla(400, 'Para poner una oferta, primero cargá el precio normal.', 'precio');
  if (r.oferta != null && r.oferta >= r.precio) throw new ErrorPlanilla(400, 'El precio de oferta tiene que ser menor que el precio normal.', 'oferta');
  if (r.precioMayor != null && r.precio != null && r.precioMayor > r.precio) {
    throw new ErrorPlanilla(400, 'El precio por mayor no puede ser más alto que el precio por unidad.', 'precioMayor');
  }
  if (r.oferta == null) { r.ofertaDesde = null; r.ofertaHasta = null; }
  r.desde = e.desde && r.precio != null ? 1 : 0; // «desde $…»: el precio cambia según la medida o el modelo
  if (r.ofertaDesde && r.ofertaHasta && r.ofertaDesde > r.ofertaHasta) {
    throw new ErrorPlanilla(400, 'En la oferta, la fecha «Hasta» tiene que ser igual o posterior a «Desde».', 'ofertaHasta');
  }
  return r;
}

export function limpiarStock(e) {
  const vistos = new Set();
  const stock = entero(e.stock, MAX.stock, 'stock', 'el stock');
  const talles = lista(e.talles, 'talles').slice(0, MAX.talles).map(x => ({
    t: linea(x && x.t, MAX.talle),
    s: entero(x && x.s, MAX.stock, 'stock', 'el stock'),
  })).filter(x => x.t && !vistos.has(x.t.toLowerCase()) && vistos.add(x.t.toLowerCase()));
  return { talles, stock: talles.length ? null : stock };
}

/* fotosConocidas: Map de clave → foto. La planilla manda claves; así nadie puede meter una dirección cualquiera. */
export function limpiarProducto(e, fotosConocidas) {
  if (!e || typeof e !== 'object') throw new ErrorPlanilla(400, 'El pedido llegó incompleto. Probá de nuevo.');
  const nombre = linea(e.nombre, MAX.nombre);
  if (nombre.length < 2) throw new ErrorPlanilla(400, 'Escribí el nombre del producto.', 'nombre');
  const claves = [...new Set(lista(e.fotos, 'fotos'))];
  if (claves.length > MAX.fotos) throw new ErrorPlanilla(400, `Cada producto lleva hasta ${MAX.fotos} fotos.`, 'fotos');
  const fotos = claves.map(c => {
    const f = fotosConocidas.get(c);
    if (!f) throw new ErrorPlanilla(400, 'Falta una de las fotos. Quitala y volvé a subirla.', 'fotos');
    return f;
  });
  const vistos = new Set();
  return {
    nombre,
    detalle: linea(e.detalle, MAX.detalle),
    descripcion: parrafo(e.descripcion, MAX.descripcion),
    categoria: linea(e.categoria, MAX.categoria),
    ...limpiarPrecios(e),
    ...limpiarStock(e),
    colores: lista(e.colores, 'colores').map(c => linea(c, MAX.color))
      .filter(c => c && !vistos.has(c.toLowerCase()) && vistos.add(c.toLowerCase())).slice(0, MAX.colores),
    fotos,
    activo: e.activo !== false,
  };
}

/* Cambio rápido de precio o de stock, sin abrir la ficha. */
export function limpiarCambios(cambios, actual) {
  const r = {};
  if (!cambios || typeof cambios !== 'object') throw new ErrorPlanilla(400, 'El pedido llegó incompleto. Probá de nuevo.');
  if (PRECIOS.some(k => k in cambios)) Object.assign(r, limpiarPrecios({ ...actual, ...cambios }));
  if (STOCK.some(k => k in cambios)) Object.assign(r, limpiarStock({ ...actual, ...cambios }));
  if ('activo' in cambios) r.activo = cambios.activo !== false;
  if (!Object.keys(r).length) throw new ErrorPlanilla(400, 'No hay nada para cambiar.');
  return r;
}

export function limpiarAjustes(e) {
  const desde = entero(e && e.mayorDesde, 999, 'mayorDesde', 'la cantidad mínima por mayor', 2);
  const r = {
    mayorDesde: desde,
    mayorComo: e && e.mayorComo === 'modelo' ? 'modelo' : 'surtido',
    aviso: linea(e && e.aviso, MAX.aviso),
  };
  const minimo = entero(e && e.minimo, MAX.precio, 'minimo', 'la compra mínima', 1);
  if (minimo != null) r.minimo = minimo;
  // Promos «2 por $35.000»: solo las tienen los negocios que ya venden así.
  if (e && Array.isArray(e.promos)) {
    const promos = new Map();
    for (const x of e.promos.slice(0, 4)) {
      const cuantos = entero(x && x[0], 99, 'promos', 'la cantidad de la promo', 2);
      const pagas = entero(x && x[1], MAX.precio, 'promos', 'el precio de la promo', 1);
      if (cuantos && pagas) promos.set(cuantos, pagas);
    }
    r.promos = [...promos].sort((a, b) => a[0] - b[0]);
  }
  return r;
}

/* Productos con los que nace la página: vienen del generador, no de la planilla. */
export function productoInicial(e, revision) {
  const medida = v => (Number.isInteger(v) && v > 0 && v < 6000 ? v : 0);
  const fotos = lista(e.fotos).map(f => {
    if (!/^img\/[a-z0-9._/-]+\.(webp|jpg|png)$/.test(f.src || '')) throw new ErrorPlanilla(400, `Foto inválida: ${f.src}`);
    const r = { src: f.src, w: medida(f.w), h: medida(f.h) };
    if (Array.isArray(f.etq) && f.etq.length === 4 && f.etq.every(n => typeof n === 'number' && n >= 0 && n <= 100)) r.etq = f.etq;
    if (f.cubre) r.cubre = 1;
    return r;
  });
  const p = limpiarProducto({ ...e, fotos: fotos.map(claveFoto) }, new Map(fotos.map(f => [claveFoto(f), f])));
  if (!/^[a-z0-9-]{1,40}$/.test(e.id || '')) throw new ErrorPlanilla(400, `Código inválido: ${e.id}`);
  return { id: e.id, v: revision, ...p };
}
