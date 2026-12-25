// Reglas y formatos que comparten el servidor, la planilla y la tienda.
// No usa nada del navegador: lo importan los tres.

export const MAX = {
  productos: 400, fotos: 8, nombre: 80, detalle: 140, descripcion: 1200, categoria: 40,
  talles: 40, talle: 32, colores: 20, color: 30, precio: 99999999, stock: 99999, aviso: 160,
  bytesChica: 160000, bytesGrande: 700000,
};

export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
export const miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const pesos = n => '$' + miles(n);
export const fechaCorta = f => (f ? `${Number(f.slice(8, 10))}/${Number(f.slice(5, 7))}` : '');
export const normalizar = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const escapar = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// un código como «LM-4» no se parte en dos renglones
export const titulo = t => escapar(t).replace(/\b([A-Za-z]{1,4})-(?=[A-Za-z]*\d)/g, '$1\u2011');

/* ---------- Precio ---------- */
export function ofertaVigente(p, fecha = hoy()) {
  return p.oferta != null && p.precio != null && p.oferta < p.precio
    && (!p.ofertaDesde || p.ofertaDesde <= fecha) && (!p.ofertaHasta || p.ofertaHasta >= fecha);
}

/* "$ 12.500", "12500", "12.500,00" → 12500. Vacío → null. Si no es un número, undefined. */
export function leerNumero(texto) {
  let t = String(texto ?? '').replace(/[$\s\u00a0]/g, '');
  if (!t) return null;
  t = t.replace(/,\d{1,2}$/, '');
  if (/^\d{1,3}([.,]\d{3})+$/.test(t)) t = t.replace(/[.,]/g, '');
  return /^\d{1,9}$/.test(t) ? Number(t) : undefined;
}

export function redondear(n, paso) {
  return paso > 1 ? Math.max(paso, Math.round(n / paso) * paso) : Math.max(1, Math.round(n));
}

/* ---------- Stock ----------
   En un producto con talles, cada talle lleva su stock en «s»; sin talles, va en «stock».
   null = hay, sin contar; 0 = agotado; un número = cuántos quedan. */
export function agotado(p) {
  return p.talles.length ? p.talles.every(t => t.s === 0) : p.stock === 0;
}
export function seCuenta(p) {
  return p.talles.length ? p.talles.some(t => t.s > 0) : p.stock > 0;
}
export function quedan(p) {
  if (!p.talles.length) return p.stock;
  if (p.talles.some(t => t.s == null)) return null;
  return p.talles.reduce((total, t) => total + t.s, 0);
}

/* ---------- Talles ----------
   En ropa y calzado se elige el talle; en muebles, sogas o mates, la medida (negocio.medida = 1). */
export const palabras = medida => (medida
  ? { uno: 'medida', Uno: 'Medida', varios: 'medidas', Varios: 'Medidas', el: 'la', todos: 'todas las medidas' }
  : { uno: 'talle', Uno: 'Talle', varios: 'talles', Varios: 'Talles', el: 'el', todos: 'todos los talles' });
/* "1,20 x 0,80; 1,40 x 0,80" → lista de medidas. La coma con decimales no separa. */
export function leerMedidas(texto) {
  const vistos = new Set();
  return String(texto ?? '').split(/[;\n]|,\s+|\s\/\s/).map(t => t.trim().replace(/\s+/g, ' ').slice(0, MAX.talle).trim())
    .filter(t => t && !vistos.has(normalizar(t)) && vistos.add(normalizar(t))).slice(0, MAX.talles);
}
const LETRAS = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL', '7XL', '8XL'];
const comoLetra = t => {
  const x = t.toUpperCase().replace(/^2XL$/, 'XXL').replace(/^XXXL$/, '3XL').replace(/^XXXXL$/, '4XL');
  return LETRAS.includes(x) ? x : null;
};

/* "35 al 41", "S al XL", "36, 38, 40" o "S M L" → lista de talles.
   Con dos = true, los números van de dos en dos. */
export function leerTalles(texto, dos = false) {
  const limpio = String(texto ?? '').trim().replace(/\s+/g, ' ');
  if (!limpio) return [];
  const partes = /[,;/\n]/.test(limpio) ? limpio.split(/[,;/\n]/) : [limpio];
  const salida = [];
  for (let parte of partes) {
    parte = parte.trim().replace(/^talles?\s+/i, '').replace(/^(del?|desde)\s+(el\s+)?/i, '');
    if (!parte) continue;
    const rango = parte.match(/^([\dA-Za-z]{1,5})\s*(?:al?|hasta(?: el)?|-|–)\s*([\dA-Za-z]{1,5})$/i);
    if (rango) {
      const [, a, b] = rango;
      if (/^\d+$/.test(a) && /^\d+$/.test(b) && Number(a) < Number(b) && Number(b) - Number(a) <= 60) {
        for (let n = Number(a); n <= Number(b); n += dos ? 2 : 1) salida.push(String(n));
        continue;
      }
      const i = LETRAS.indexOf(comoLetra(a)); const j = LETRAS.indexOf(comoLetra(b));
      if (i >= 0 && j > i) { salida.push(...LETRAS.slice(i, j + 1)); continue; }
    }
    const palabras = parte.split(' ');
    if (palabras.length > 1 && palabras.every(p => /^\d{1,3}$/.test(p) || comoLetra(p))) salida.push(...palabras);
    else salida.push(parte);
  }
  const vistos = new Set(); const lista = [];
  for (let t of salida) {
    t = comoLetra(t) || (/^[uú]nico$/i.test(t) ? 'Único' : t.slice(0, MAX.talle).trim());
    const k = normalizar(t);
    if (t && !vistos.has(k)) { vistos.add(k); lista.push(t); }
  }
  return lista.slice(0, MAX.talles);
}

/* ["35","36","37"] → "35 al 37"; ["S","M","L"] → "S al L"; el resto, separado por comas. */
export function textoTalles(talles, medida = false) {
  const l = talles.map(t => (typeof t === 'string' ? t : t.t));
  if (!l.length) return '';
  if (medida) return l.length > 3 ? `${l.length} medidas` : l.join(' · ');
  if (l.length === 1) return l[0] === 'Único' ? 'Talle único' : `Talle ${l[0]}`;
  if (l.length > 2 && l.every(t => /^\d+$/.test(t))) {
    const n = l.map(Number); const paso = n[1] - n[0];
    // De dos en dos solo se resume si la lista es larga: «36 al 40» haría pensar que hay 37 y 39.
    if ((paso === 1 || (paso === 2 && l.length > 4)) && n.every((x, i) => !i || x - n[i - 1] === paso)) return `Talles ${n[0]} al ${n[n.length - 1]}`;
  }
  if (l.length > 2) {
    const i = l.map(t => LETRAS.indexOf(comoLetra(t)));
    if (i[0] >= 0 && i.every((x, k) => !k || x === i[k - 1] + 1)) return `Talles ${l[0]} al ${l[l.length - 1]}`;
  }
  return `Talles ${l.join(', ')}`;
}

export function leerColores(texto) {
  const vistos = new Set();
  return String(texto ?? '').split(/[,;\n]/).map(c => c.trim().replace(/\s+/g, ' ').slice(0, MAX.color))
    .filter(c => c && !vistos.has(normalizar(c)) && vistos.add(normalizar(c))).slice(0, MAX.colores);
}

/* ---------- Fotos ---------- */
export const claveFoto = f => f.id || f.src;
export const srcFoto = (f, grande = false) => (f.id ? `/api/foto/${f.id}-${grande ? 'g' : 'c'}` : `/${f.src}`);

/* Cartel de un producto (en la forma que ve la tienda): [texto, clase]. Sin precio no hay cartel. */
export function cartel(p) {
  if (p.agotado) return ['Agotado', 'no'];
  if (p.antes) return ['Oferta', 'of'];
  if (p.quedan) return [p.quedan === 1 ? 'Queda 1' : `Quedan ${p.quedan}`, 'po'];
  return p.precio == null && p.mayor == null ? null : ['Pedilo', ''];
}
/* Las fotos del catálogo traen pintada la etiqueta «Consultá». Cuando hay algo más útil
   para decir, se tapa con el cartel de verdad. El lugar viene en porcentajes de la foto. */
export function conCartel(f, p, img, siempre = false) {
  const c = cartel(p) || (siempre ? ['Consultá', ''] : null); let chapa = '';
  if (c && f.etq) {
    const [x, y, w, h] = f.etq;
    chapa = `<span class="chapa ${c[1]}" style="left:${x - 0.7}%;top:${y - 0.8}%;width:${w + 1.4}%;height:${h + 1.6}%;font-size:${(w * 1.5 / Math.max(8, c[0].length)).toFixed(2)}cqw">${c[0]}</span>`;
  }
  return `<span class="marco-foto" style="aspect-ratio:${f.w || 7}/${f.h || 6};--r:${((f.w || 7) / (f.h || 6)).toFixed(3)}">${img}${chapa}</span>`;
}

/* ---------- Lo que ve la tienda ----------
   Los productos ocultos no viajan, y del stock solo se cuenta si no hay o si quedan 3 o menos. */
export function paraTienda(p, fecha = hoy()) {
  const enOferta = ofertaVigente(p, fecha);
  const s = {
    id: p.id, nombre: p.nombre, detalle: p.detalle, precio: enOferta ? p.oferta : p.precio,
    fotos: p.fotos, talles: p.talles.map(t => (t.s === 0 ? { t: t.t, no: 1 } : t.s != null && t.s <= 3 ? { t: t.t, q: t.s } : { t: t.t })),
  };
  if (enOferta) { s.antes = p.precio; if (p.ofertaHasta) s.hasta = p.ofertaHasta; }
  if (p.desde && p.precio != null) s.desde = 1;
  if (p.precioMayor != null) s.mayor = p.precioMayor;
  if (p.descripcion) s.descripcion = p.descripcion;
  if (p.categoria) s.categoria = p.categoria;
  if (p.colores.length) s.colores = p.colores;
  if (agotado(p)) s.agotado = 1;
  else if (!p.talles.length && p.stock != null && p.stock <= 3) s.quedan = p.stock;
  return s;
}
