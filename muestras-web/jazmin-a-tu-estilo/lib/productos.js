import { categorias, coloresDesdeTexto, estampados, tallesJuveniles, tallesNumeros, ventas } from '../public/catalogo-comun.js';

// Error de un dato mal cargado: el mensaje se muestra tal cual en la planilla.
export class InputError extends Error {}

const TOPE = 99999999;

function texto(valor, max) {
  return String(valor ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, max);
}

function numero(valor, nombre, { obligatorio = false, minimo = 1, maximo = TOPE } = {}) {
  if (valor === null || valor === undefined || valor === '') {
    if (obligatorio) throw new InputError(`Completá ${nombre}.`);
    return null;
  }
  const n = Number(valor);
  if (!Number.isInteger(n) || n < minimo || n > maximo) {
    throw new InputError(`Revisá ${nombre}: va un número entero${minimo > 0 ? ' mayor que cero' : ''}, sin puntos ni comas.`);
  }
  return n;
}

function fecha(valor, nombre) {
  if (valor === null || valor === undefined || valor === '') return null;
  const ok = typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)
    && new Date(`${valor}T00:00:00Z`).toISOString().startsWith(valor);
  if (!ok) throw new InputError(`Revisá la fecha «${nombre}» de la oferta.`);
  return valor;
}

function talles(valor) {
  if (valor === null || valor === undefined || (Array.isArray(valor) && !valor.length)) return null;
  if (!Array.isArray(valor) || valor.length > 12) throw new InputError('Revisá los talles.');
  if (valor.length === 1 && valor[0] === 'único') return ['único'];
  const lista = [...new Set(valor.map(Number))].sort((a, b) => a - b);
  if (lista.every(t => tallesNumeros.includes(t)) || lista.every(t => tallesJuveniles.includes(t))) return lista;
  throw new InputError('Elegí talles del 1 al 8 o talles juveniles (14 a 20), pero no los dos juntos.');
}

/* Valida y ordena los datos que llegan de la planilla. "anterior" es el
   producto como estaba guardado (para conservar los tonos de sus colores). */
export function camposProducto(entrada, anterior) {
  if (!entrada || typeof entrada !== 'object') throw new InputError('Faltan los datos del producto.');
  const nombre = texto(entrada.nombre, 80);
  if (nombre.length < 2) throw new InputError('Escribí el nombre del producto.');
  if (!categorias.some(c => c.id === entrada.categoria)) throw new InputError('Elegí la categoría.');
  const venta = ventas.some(v => v.id === entrada.venta) ? entrada.venta : 'prenda';
  const precioPrenda = numero(entrada.precioPrenda, 'el precio por prenda', { obligatorio: true });
  const precioSuelta = numero(entrada.precioSuelta, 'el precio por unidad suelta');
  const stock = numero(entrada.stock, 'el stock', { minimo: 0, maximo: 999999 });
  const precioOferta = numero(entrada.precioOferta, 'el precio de oferta');
  const ofertaDesde = precioOferta === null ? null : fecha(entrada.ofertaDesde, 'Desde');
  const ofertaHasta = precioOferta === null ? null : fecha(entrada.ofertaHasta, 'Hasta');
  if (precioOferta !== null && precioOferta >= precioPrenda) {
    throw new InputError('El precio de oferta tiene que ser menor que el precio por prenda.');
  }
  if (ofertaDesde && ofertaHasta && ofertaDesde > ofertaHasta) {
    throw new InputError('En la oferta, la fecha «Hasta» tiene que ser igual o posterior a «Desde».');
  }
  const elegidos = Array.isArray(entrada.estampados) ? entrada.estampados : [];
  return {
    nombre,
    categoria: entrada.categoria,
    estampados: estampados.filter(e => elegidos.includes(e.id)).map(e => e.id),
    venta,
    precioPrenda,
    precioPack: null,              // la docena o media docena se calcula con el precio por prenda
    precioSuelta,
    talles: talles(entrada.talles),
    surtido: texto(entrada.surtido, 120),
    descripcion: texto(entrada.descripcion, 1000),
    colores: coloresDesdeTexto(typeof entrada.colores === 'string' ? entrada.colores : '', anterior?.colores),
    stock,
    precioOferta,
    ofertaDesde,
    ofertaHasta,
    activo: entrada.activo !== false,
  };
}

// Link del producto (#producto-...): sin tildes ni espacios, y que no se repita.
export function nuevoId(nombre, usados) {
  const base = normalizarId(nombre) || 'producto';
  let id = base;
  for (let n = 2; usados.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

const normalizarId = valor => String(valor ?? '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/ñ/g, 'n').replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '').slice(0, 48).replace(/-+$/g, '');
