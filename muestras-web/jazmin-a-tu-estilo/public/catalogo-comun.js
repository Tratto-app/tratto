/* Datos y funciones que comparten la planilla de productos (gestion.js, en el
   navegador) y el servidor (api/ y lib/). Si se agrega una categoría o un
   estampado, también se agrega en la tienda: CATEGORIAS y ESTAMPADOS de
   index.html (se arma desde web/app.js). */

export const categorias = [
  { id: 'bikinis', nombre: 'Bikinis' },
  { id: 'enteras', nombre: 'Enteras y tankinis' },
  { id: 'pijamas', nombre: 'Pijamas' },
  { id: 'bombachas', nombre: 'Bombachas' },
  { id: 'remeras', nombre: 'Remeras' },
];

export const estampados = [
  { id: 'lunares', nombre: 'Lunares' },
  { id: 'rayas', nombre: 'Rayas' },
  { id: 'cuadrille', nombre: 'Cuadrillé' },
  { id: 'animal', nombre: 'Animal print' },
  { id: 'floreado', nombre: 'Floreado y tropical' },
  { id: 'lisos', nombre: 'Lisos' },
];

export const ventas = [
  { id: 'prenda', nombre: 'Por prenda, a precio mayorista' },
  { id: 'docena', nombre: 'Por docena' },
  { id: 'mediaDocena', nombre: 'Por media docena' },
];

export const tallesNumeros = [1, 2, 3, 4, 5, 6, 7, 8];
export const tallesJuveniles = [14, 16, 18, 20];

export const maxFotos = 8;
export const bytesFoto = 350000;           // tamaño máximo de cada foto ya achicada

const formato = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });
const agrupa = formato.format(1000).length > 4;
export const pesos = n => '$' + (agrupa ? formato.format(n) : formato.format(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));

export const escapar = valor => String(valor ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);

export const normalizar = valor => String(valor ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Fecha de hoy en Buenos Aires, como 2026-12-31.
export const hoy = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());

export const fechaLegible = iso => String(iso || '').slice(0, 10).split('-').reverse().join('/');

export function ofertaVigente(producto, fecha) {
  return producto.precioOferta != null
    && (!producto.ofertaDesde || producto.ofertaDesde <= fecha)
    && (!producto.ofertaHasta || producto.ofertaHasta >= fecha);
}

/* Colores para los puntitos de la tarjeta. Se escriben con nombre ("negro,
   rojo"); los que no están en esta lista van con un tono neutro. */
export const coloresConocidos = {
  negro: '#1f1f1f', blanco: '#f4f1ea', crudo: '#efe6d6', hueso: '#ece4d4', beige: '#c9a77c', nude: '#e3c2a8',
  camel: '#b88a57', marron: '#7a5236', chocolate: '#5a3a26', gris: '#9a9a9a', 'gris melange': '#b8b8b4',
  plateado: '#c4c4c4', plata: '#c4c4c4', dorado: '#b08d4c', oro: '#b08d4c', rojo: '#d8322b', bordo: '#6e1f2c',
  vino: '#6e1f2c', rosa: '#e9a3b4', 'rosa viejo': '#c98f95', 'rosa chicle': '#f27fb2', fucsia: '#d1307a',
  coral: '#f08a72', salmon: '#f2a08a', durazno: '#f6b98f', naranja: '#ef7d32', amarillo: '#f2cf3e',
  mostaza: '#c9a23a', verde: '#9bb79a', 'verde oliva': '#4f5a2a', 'verde militar': '#4b5320',
  'verde agua': '#a8dccb', 'verde manzana': '#8cc63f', 'verde ingles': '#2f4a35', menta: '#bfe3cf',
  turquesa: '#3fb6b2', celeste: '#b9d3e6', azul: '#2546b8', 'azul marino': '#1f2e57', francia: '#2f5bd3',
  lila: '#c3b6dc', lavanda: '#b9a8d9', violeta: '#6b3fa0', terracota: '#b5573a', ladrillo: '#a8432f',
};
export const colorNeutro = '#cfc6b8';

export function coloresDesdeTexto(texto, anteriores) {
  const lista = [];
  const vistos = new Set();
  for (const parte of String(texto ?? '').split(/[,;/|\n]+/)) {
    const nombre = parte.replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 30);
    const clave = normalizar(nombre);
    if (!nombre || vistos.has(clave)) continue;
    vistos.add(clave);
    const previo = (Array.isArray(anteriores) ? anteriores : []).find(c => Array.isArray(c) && normalizar(c[1]) === clave);
    lista.push([previo ? previo[0] : coloresConocidos[clave] || colorNeutro, nombre]);
    if (lista.length === 12) break;
  }
  return lista.length ? lista : null;
}

export const textoColores = colores => (Array.isArray(colores) ? colores : []).map(c => c[1]).join(', ');

export function textoTalles(talles) {
  if (!Array.isArray(talles) || !talles.length) return 'A consultar';
  if (talles[0] === 'único') return 'Único';
  if (talles.length === 1) return String(talles[0]);
  const seguidos = talles.every((t, i) => i === 0 || t === talles[i - 1] + 1);
  if (talles[0] > 8) return talles.join(', ');
  return seguidos ? `Del ${talles[0]} al ${talles[talles.length - 1]}` : talles.join(', ');
}

export const nombreCategoria = id => (categorias.find(c => c.id === id) || { nombre: id }).nombre;
export const nombreVenta = id => (ventas.find(v => v.id === id) || { nombre: id }).nombre;
