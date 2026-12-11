'use strict';
/*
  Utilidades para leer la planilla de Don Gato (Google Sheets) y armar el catálogo
  que usa la página. No depende de nada externo: se prueba con tests/lib.test.js.

  La planilla tiene estas pestañas (los nombres de columna pueden ir con o sin tilde,
  en mayúscula o minúscula):
    Productos  codigo, nombre, marca, especie, categoria, presentacion, precio,
               precio_anterior, foto, etiqueta, destacado, visible, palabras_clave
    Precios    codigo, precio, precio_anterior   (pisa el precio de Productos)
    Promos     activa, titulo, texto, detalle, letra_chica, desde, hasta, imagen, buscar, boton
    Portada    campo, valor
    Negocio    campo, valor
    Servicios  servicio, icono, texto, mostrar
*/

const ESPECIES = ['perro', 'gato', 'granja', 'aves', 'roedores', 'peces', 'otros'];

// Orden importa: la primera categoría cuyas palabras aparecen en el nombre gana.
const CATEGORIAS = [
  { id: 'farmacia', nombre: 'Farmacia y recuperación', icono: '💊', claves: ['pipeta', 'pipetas', 'antiparasitario', 'antiparasitaria', 'antipulgas', 'garrapat', 'comprimido', 'comprimidos', 'jarabe', 'vacuna', 'posquirurgic', 'postquirurgic', 'isabelino', 'cuello inflable', 'malla', 'vitamina', 'suplemento', 'gotas', 'pomada', 'spray cicatrizante'] },
  { id: 'higiene', nombre: 'Higiene', icono: '🧼', claves: ['piedras', 'piedra sanitaria', 'arena', 'sanitari', 'litera', 'bandeja', 'shampoo', 'champu', 'acondicionador', 'perfume', 'colonia', 'toallita', 'pañal', 'panal', 'paño', 'pano', 'cepillo', 'peine', 'guante', 'cortauñas', 'cortaunas', 'quitapelo', 'removedor', 'repelente', 'enjuague', 'pasta dental', 'bolsitas', 'bolsas para', 'pala', 'recogedor', 'viruta', 'limpieza', 'desodorante', 'espuma'] },
  { id: 'juguetes', nombre: 'Juguetes', icono: '🧸', claves: ['juguete', 'juguetes', 'pelota', 'pelotas', 'peluche', 'peluches', 'mordedor', 'mordedores', 'soga', 'varita', 'varitas', 'lanzador', 'lanza pelotas', 'chifle', 'raton de juguete', 'catnip', 'kong'] },
  { id: 'snacks', nombre: 'Snacks y premios', icono: '🦴', claves: ['snack', 'snacks', 'premio', 'premios', 'galletita', 'galletitas', 'hueso', 'huesito', 'treat', 'treats', 'bites', 'stick', 'sticks', 'dental', 'traquea', 'tráquea', 'oreja', 'higado crunchy', 'chuleta', 'masticable', 'golosina'] },
  { id: 'rascadores', nombre: 'Rascadores', icono: '🐾', claves: ['rascador', 'rascadores', 'gimnasio para gato', 'torre para gato'] },
  { id: 'camas', nombre: 'Camas y transportadoras', icono: '🛏️', claves: ['cama', 'camas', 'cucha', 'cuchas', 'colchoneta', 'moises', 'moisés', 'almohadon', 'almohadón', 'manta', 'transportadora', 'transportador', 'bolso', 'mochila'] },
  { id: 'paseo', nombre: 'Paseo', icono: '🦮', claves: ['correa', 'correas', 'collar', 'collares', 'pretal', 'pretales', 'arnes', 'arnés', 'bozal', 'chapita', 'identificador', 'airtag', 'extensible'] },
  { id: 'ropa', nombre: 'Ropa', icono: '👕', claves: ['ropa', 'buzo', 'campera', 'remera', 'abrigo', 'capa', 'piloto', 'impermeable', 'sweater', 'sueter', 'botas', 'botitas', 'crocs', 'medias', 'camiseta', 'disfraz', 'pijama'] },
  { id: 'comederos', nombre: 'Comederos y bebederos', icono: '💧', claves: ['comedero', 'comederos', 'bebedero', 'bebederos', 'fuente de agua', 'plato', 'dispensador', 'tolva'] },
  { id: 'habitat', nombre: 'Jaulas y peceras', icono: '🏠', claves: ['jaula', 'jaulas', 'pecera', 'peceras', 'acuario', 'terrario', 'filtro para', 'termocalefactor', 'nido'] },
  { id: 'alimento', nombre: 'Alimento', icono: '🥣', claves: ['alimento', 'balanceado', 'kg', 'kilo', 'kilos', 'lata', 'sobre', 'pouch', 'croqueta', 'croquetas', 'adulto', 'adult', 'puppy', 'cachorro', 'cachorros', 'kitten', 'senior', 'gatito', 'alpiste', 'mixtura', 'semillas', 'escamas', 'pellets', 'heno', 'humedo', 'húmedo'] },
  { id: 'varios', nombre: 'Varios', icono: '🐾', claves: [] }
];

const COLORES = {
  violeta: '#78489A', amarillo: '#FFE11A', negro: '#17121C', blanco: '#FFFFFF',
  rosa: '#F06AA6', celeste: '#4FB7E3', verde: '#2E9E5B', naranja: '#F28C28', rojo: '#E0353B', 'violeta oscuro': '#3B1D52'
};

/* ---------------------------- texto ---------------------------- */
function norm(s) {
  return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}
function claveColumna(s) { return norm(s).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
function limpio(s) { return String(s == null ? '' : s).replace(/ /g, ' ').trim(); }
function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'producto'; }

/* ----------------------------- CSV ----------------------------- */
// CSV estándar (el que exporta Google): comillas dobles, "" para comilla, saltos de línea dentro de comillas.
function parseCSV(texto) {
  const t = String(texto || '').replace(/^﻿/, '');
  const filas = [];
  let fila = [], campo = '', enComillas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (enComillas) {
      if (c === '"') {
        if (t[i + 1] === '"') { campo += '"'; i++; } else enComillas = false;
      } else campo += c;
    } else if (c === '"') enComillas = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      fila.push(campo); filas.push(fila); fila = []; campo = '';
    } else campo += c;
  }
  if (campo !== '' || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}

// Toma la primera fila con datos como encabezado. Devuelve objetos con claves normalizadas
// y el número de fila de la planilla (para los avisos).
function filasAObjetos(filas, { buscarEncabezado } = {}) {
  let i = 0;
  if (buscarEncabezado) {
    const k = filas.findIndex(f => f.some(c => buscarEncabezado.includes(claveColumna(c))));
    if (k >= 0) i = k;
  } else {
    while (i < filas.length && !filas[i].some(c => limpio(c))) i++;
  }
  const enc = (filas[i] || []).map(claveColumna);
  const out = [];
  for (let j = i + 1; j < filas.length; j++) {
    const f = filas[j];
    if (!f.some(c => limpio(c))) continue;
    const o = { _fila: j + 1 };
    enc.forEach((k, n) => { if (k && !(k in o)) o[k] = limpio(f[n]); });
    out.push(o);
  }
  return out;
}

// Busca un campo con varios nombres posibles (por si escriben "descripción" en vez de "nombre").
function campo(o, ...nombres) {
  for (const n of nombres) if (o[n] != null && o[n] !== '') return o[n];
  return '';
}

/* ---------------------------- valores ---------------------------- */
// Precios en formato argentino o yanqui: "$ 12.345", "12.345,50", "12,345.50", "12345".
function aPrecio(v) {
  let s = limpio(v);
  if (!s) return null;
  s = s.replace(/[^\d.,-]/g, '');
  if (!/\d/.test(s)) return null;
  const neg = s.startsWith('-');
  s = s.replace(/-/g, '');
  const p = s.lastIndexOf('.'), c = s.lastIndexOf(',');
  let entero = s, dec = '';
  if (p >= 0 && c >= 0) {
    const i = Math.max(p, c);
    entero = s.slice(0, i).replace(/[.,]/g, '');
    dec = s.slice(i + 1).replace(/[.,]/g, '');
  } else if (p >= 0 || c >= 0) {
    const sep = c >= 0 ? ',' : '.';
    const partes = s.split(sep);
    if (partes.length > 2) entero = partes.join('');
    else if (partes[1].length === 3) entero = partes[0] + partes[1]; // 12.345 → miles
    else { entero = partes[0]; dec = partes[1]; }
  }
  const n = Number((entero || '0') + (dec ? '.' + dec : ''));
  if (!isFinite(n) || n <= 0 || neg) return null;
  return Math.round(n * 100) / 100;
}

// "0", "$ 0", "0,00": en el Excel de Don Gato quiere decir «Sin stock».
function esCero(v) {
  if (typeof v === 'number') return v === 0;
  const s = limpio(v).replace(/[\s$]/g, '');
  return /^0+([.,]0+)?$/.test(s);
}

function siNo(v, porDefecto) {
  const s = norm(v);
  if (!s) return porDefecto;
  if (['si', 's', 'x', '1', 'true', 'verdadero', 'yes', 'ok', 'activa', 'activo', 'mostrar', 'visible'].includes(s)) return true;
  if (['no', 'n', '0', 'false', 'falso', 'oculto', 'ocultar', 'inactiva', 'inactivo'].includes(s)) return false;
  return porDefecto;
}

function idDrive(url) {
  const s = limpio(url);
  const m = s.match(/\/d\/([\w-]{20,})/) || s.match(/[?&]id=([\w-]{20,})/) || s.match(/^([\w-]{25,})$/);
  return m ? m[1] : null;
}

// Link de foto tal como lo pegan en la planilla → dirección que usa la página.
function urlFoto(v, ancho = 600) {
  const s = limpio(v);
  if (!s) return '';
  if (/drive\.google\.com|docs\.google\.com|googleusercontent\.com\/d\//i.test(s) || /^[\w-]{25,}$/.test(s)) {
    const id = idDrive(s);
    return id ? `/api/foto?id=${id}&w=${ancho}` : '';
  }
  if (/^https?:\/\//i.test(s)) return s;
  if (/^(\.?\/)?fotos\/[\w.-]+\.(webp|jpe?g|png|gif|avif)$/i.test(s)) return s.replace(/^\.?\//, '');
  return '';
}

/* ------------------------- especie y categoría ------------------------- */
const PALABRAS_ESPECIE = [
  ['gato', /\b(gato|gatos|gatito|gatitos|felino|felinos|cat|cats|kitten|whiskas|cat chow|felix|gati|litera|literas|rascador|rascadores|piedras sanitarias)\b/],
  ['perro', /\b(perro|perros|perrito|perritos|canino|caninos|dog|dogs|puppy|cachorro|cachorros|pedigree|dog chow|dogui|bozal|pretal|pretales)\b/],
  ['granja', /\b(granja|gallina|gallinas|gallo|gallos|pollito|pollitos|aves de corral|ponedora|ponedoras|pato|patos|ganso|gansos|cerdo|cerdos|chancho|chanchos|caballo|caballos|equino|equinos)\b/],
  ['aves', /\b(ave|aves|pajaro|pajaros|canario|canarios|loro|loros|periquito|periquitos|cotorra|alpiste|mixtura)\b/],
  ['roedores', /\b(roedor|roedores|pequeno|pequenos|hamster|hamsters|conejo|conejos|cobayo|cobayos|coballo|coballos|cuis|chinchilla|chinchillas|degu|viruta|raton|ratones|rata)\b/],
  ['peces', /\b(pez|peces|acuario|acuarios|pecera|peceras|betta|escamas|goldfish)\b/],
  ['otros', /\b(erizo|erizos|tortuga|tortugas|reptil|reptiles|huron|hurones|iguana)\b/]
];

function especiesDe(texto, nombreProducto) {
  const s = norm(texto);
  if (s) {
    if (/\b(todas|todos|todas las especies)\b/.test(s)) return ESPECIES.slice();
    const out = [];
    for (const [id, re] of PALABRAS_ESPECIE) if (re.test(s) || s.split(/[^a-z]+/).includes(id)) out.push(id);
    if (out.length) return out;
  }
  const n = norm(nombreProducto);
  const adivinadas = PALABRAS_ESPECIE.filter(([, re]) => re.test(n)).map(([id]) => id);
  return adivinadas.length ? adivinadas : ['perro', 'gato'];
}

function categoriaDe(texto, nombreProducto) {
  const s = norm(texto);
  if (s) {
    const directa = CATEGORIAS.find(c => c.id === s || norm(c.nombre) === s || norm(c.nombre).startsWith(s) || s.startsWith(c.id));
    if (directa) return { id: directa.id, adivinada: false };
    const porClave = CATEGORIAS.find(c => c.claves.some(k => s.includes(norm(k))));
    if (porClave) return { id: porClave.id, adivinada: false };
  }
  const n = ' ' + norm(nombreProducto) + ' ';
  const c = CATEGORIAS.find(c => c.claves.some(k => new RegExp('[^a-z]' + norm(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(n)));
  return { id: c ? c.id : 'varios', adivinada: true };
}

/* ----------------------------- fechas y horarios ----------------------------- */
// "25/12/2026", "25-12-26", "2026-12-25". Siempre día/mes/año (como en Argentina).
function aFecha(v) {
  const s = limpio(v);
  if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (m) {
    const y = m[3].length === 2 ? '20' + m[3] : m[3];
    const d = Number(m[1]), mes = Number(m[2]);
    if (mes < 1 || mes > 12 || d < 1 || d > 31) return null;
    return `${y}-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  return null;
}
function hoyArgentina(fecha = new Date()) {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(fecha); }
  catch (e) { return fecha.toISOString().slice(0, 10); }
}

// "9 a 13 y 16 a 19", "9:00-13:00, 16:30 a 20", "cerrado"
function horariosDe(texto) {
  const s = norm(texto);
  if (!s || /cerrad/.test(s)) return [];
  const out = [];
  const re = /(\d{1,2})(?:[:.](\d{2}))?\s*(?:hs?\.?)?\s*(?:a|-|–|al|hasta)\s*(\d{1,2})(?:[:.](\d{2}))?/g;
  let m;
  while ((m = re.exec(s))) {
    const a = Number(m[1]), b = Number(m[3]);
    if (a > 23 || b > 24) continue;
    out.push([`${String(a).padStart(2, '0')}:${m[2] || '00'}`, `${String(b).padStart(2, '0')}:${m[4] || '00'}`]);
  }
  return out;
}

/* ----------------------------- armado ----------------------------- */
const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

function pares(filas) {
  const out = {};
  for (const f of filasAObjetos(filas, { buscarEncabezado: ['campo'] })) {
    const k = claveColumna(campo(f, 'campo', 'dato'));
    if (k) out[k] = campo(f, 'valor', 'dato_valor');
  }
  return out;
}

function armarCatalogo(hojas, { ahora = new Date(), revisar = false, base = null } = {}) {
  const avisos = [];
  const avisar = (hoja, fila, texto) => { if (avisos.length < 500) avisos.push({ hoja, fila, texto }); };

  // Precios (pestaña opcional para pegar una lista de código y precio)
  const precios = new Map();
  if (hojas.precios) {
    for (const f of filasAObjetos(parseCSV(hojas.precios), { buscarEncabezado: ['codigo', 'cod', 'sku'] })) {
      const cod = limpio(campo(f, 'codigo', 'cod', 'sku', 'codigo_de_barras', 'articulo')).toUpperCase();
      if (!cod) continue;
      const precio = aPrecio(campo(f, 'precio', 'precio_venta', 'p_venta', 'pvp', 'precio_final'));
      const anterior = aPrecio(campo(f, 'precio_anterior', 'antes'));
      const cero = esCero(campo(f, 'precio', 'precio_venta', 'p_venta', 'pvp', 'precio_final'));
      if (precio == null && !cero && campo(f, 'precio')) avisar('Precios', f._fila, `El precio «${campo(f, 'precio')}» no se entiende como número.`);
      precios.set(cod, { precio, anterior, cero });
    }
  }

  // Excel base de Don Gato (lo suben en /subir): código, descripción, rubro, marca, precio, especie.
  // El costo nunca llega acá: se descarta en la computadora de quien sube el archivo.
  const delExcel = new Map();
  if (base && Array.isArray(base.productos)) {
    for (const b of base.productos) {
      const nombre = limpio(b && b.n);
      if (!nombre) continue;
      const codigo = limpio(b.c);
      const clave = codigo ? codigo.toUpperCase() : 'SIN-CODIGO:' + slug(nombre);
      if (delExcel.has(clave)) continue; // repetido en el Excel: queda el primero
      delExcel.set(clave, {
        codigo, nombre, marca: limpio(b.m), especie: limpio(b.e), categoria: limpio(b.r), presentacion: limpio(b.p),
        precio: typeof b.$ === 'number' && b.$ > 0 ? Math.round(b.$ * 100) / 100 : aPrecio(b.$),
        sinStock: esCero(b.$),
        precioTexto: '', anteriorTexto: '', foto: '', etiqueta: '', destacado: '', visible: '', palabras: '',
        hoja: 'Excel', fila: null, rubroDelExcel: true
      });
    }
  }

  // Planilla, pestaña Productos: una fila por producto. Si el código está en el Excel,
  // la fila solo completa o corrige ese producto (foto, especie, destacado, etc.).
  const desdeFila = f => ({
    codigo: limpio(campo(f, 'codigo', 'cod', 'sku', 'codigo_de_barras')).replace(/^'/, ''),
    nombre: campo(f, 'nombre', 'descripcion', 'producto', 'articulo_descripcion'),
    marca: campo(f, 'marca'),
    especie: campo(f, 'especie', 'especies', 'mascota', 'animal'),
    categoria: campo(f, 'categoria', 'rubro', 'familia'),
    presentacion: campo(f, 'presentacion', 'presentacion_tamano', 'tamano', 'peso'),
    precio: null,
    precioTexto: campo(f, 'precio', 'precio_venta', 'pvp'),
    anteriorTexto: campo(f, 'precio_anterior', 'antes'),
    foto: campo(f, 'foto', 'imagen', 'foto_link'),
    etiqueta: limpio(campo(f, 'etiqueta')),
    destacado: campo(f, 'destacado', 'destacar'),
    visible: campo(f, 'visible', 'mostrar', 'publicar'),
    palabras: campo(f, 'palabras_clave', 'buscar', 'sinonimos'),
    hoja: 'Productos', fila: f._fila, rubroDelExcel: false
  });
  const filasProd = hojas.productos ? filasAObjetos(parseCSV(hojas.productos), { buscarEncabezado: ['nombre', 'descripcion', 'producto'] }) : [];
  const codigosVistos = new Map();
  const soloPlanilla = [];
  for (const f of filasProd) {
    const fila = desdeFila(f);
    const cm = fila.codigo.toUpperCase();
    if (fila.codigo && codigosVistos.has(cm)) avisar('Productos', f._fila, `El código ${fila.codigo} está repetido (también en la fila ${codigosVistos.get(cm)}).`);
    if (fila.codigo && !codigosVistos.has(cm)) codigosVistos.set(cm, f._fila);
    const delMismoCodigo = fila.codigo ? delExcel.get(cm) : null;
    if (delMismoCodigo) {
      for (const k of ['nombre', 'marca', 'especie', 'categoria', 'presentacion', 'anteriorTexto', 'foto', 'etiqueta', 'destacado', 'visible', 'palabras']) if (fila[k]) delMismoCodigo[k] = fila[k];
      if (fila.categoria) delMismoCodigo.rubroDelExcel = false;
      if (delMismoCodigo.precio == null && fila.precioTexto) delMismoCodigo.precioTexto = fila.precioTexto;
      delMismoCodigo.hoja = 'Productos'; delMismoCodigo.fila = f._fila;
      continue;
    }
    if (!fila.nombre) {
      if (fila.codigo || fila.precioTexto) avisar('Productos', f._fila, delExcel.size ? `El código ${fila.codigo || '(vacío)'} no está en el Excel subido y la fila no tiene nombre: no se muestra.` : 'Falta el nombre: este producto no se muestra.');
      continue;
    }
    soloPlanilla.push(fila);
  }

  const productos = [];
  const usados = new Set();
  for (const s of [...delExcel.values(), ...soloPlanilla]) {
    if (!siNo(s.visible, true)) continue;
    const cm = s.codigo.toUpperCase();
    let id = s.codigo || slug(s.nombre + ' ' + s.presentacion);
    const idBase = id;
    let k = 2;
    while (usados.has(id.toUpperCase())) id = `${idBase}-${k++}`;
    usados.add(id.toUpperCase());

    let precio = s.precio != null ? s.precio : aPrecio(s.precioTexto);
    let sinStock = !!s.sinStock || (s.precio == null && esCero(s.precioTexto));
    if (s.precio == null && s.precioTexto && precio == null && !sinStock) avisar(s.hoja, s.fila, `El precio «${s.precioTexto}» no se entiende como número.`);
    let anterior = aPrecio(s.anteriorTexto);
    const lista = s.codigo ? precios.get(cm) : null;
    if (lista) {
      if (lista.cero) sinStock = true;
      else if (lista.precio != null) { precio = lista.precio; sinStock = false; }
      if (lista.anterior != null) anterior = lista.anterior;
    }
    if (sinStock) { precio = null; anterior = null; }
    if (anterior != null && (precio == null || anterior <= precio)) anterior = null;

    const cat = categoriaDe(s.categoria, s.nombre + ' ' + s.presentacion);
    if (s.categoria && cat.adivinada && !s.rubroDelExcel) avisar(s.hoja, s.fila, `No reconozco la categoría «${s.categoria}»; la puse en ${CATEGORIAS.find(c => c.id === cat.id).nombre}.`);

    const foto = urlFoto(s.foto);
    if (s.foto && !foto) avisar(s.hoja, s.fila, 'El link de la foto no es una imagen ni un link de Google Drive.');

    const p = {
      i: id,
      n: s.nombre,
      m: s.marca,
      e: especiesDe(s.especie, s.nombre + ' ' + s.marca + ' ' + s.presentacion + ' ' + (s.rubroDelExcel ? s.categoria : '')),
      c: cat.id,
      p: s.presentacion,
      $: precio,
      a: anterior,
      f: foto,
      t: /^ejemplo$/i.test(s.etiqueta) ? '' : s.etiqueta,
      d: siNo(s.destacado, false) ? 1 : 0,
      k: s.palabras
    };
    if (/^ejemplo$/i.test(s.etiqueta)) p.x = 1;
    if (sinStock) p.s = 1;
    for (const key of Object.keys(p)) if (p[key] === '' || p[key] == null) delete p[key];
    productos.push(p);
  }
  if (revisar) {
    const conProducto = new Set([...codigosVistos.keys(), ...delExcel.keys()]);
    let n = 0;
    for (const cod of precios.keys()) if (!conProducto.has(cod) && n++ < 50) avisar('Precios', null, `El código ${cod} tiene precio pero no está en Productos.`);
  }

  // Promos
  const hoy = hoyArgentina(ahora);
  const promos = [];
  if (hojas.promos) {
    for (const f of filasAObjetos(parseCSV(hojas.promos), { buscarEncabezado: ['titulo', 'activa'] })) {
      const titulo = campo(f, 'titulo', 'nombre');
      if (!titulo) continue;
      if (!siNo(campo(f, 'activa', 'mostrar', 'visible'), true)) continue;
      const desde = aFecha(campo(f, 'desde', 'inicio'));
      const hasta = aFecha(campo(f, 'hasta', 'fin', 'vence'));
      if (campo(f, 'desde') && !desde) avisar('Promos', f._fila, `La fecha «${campo(f, 'desde')}» no se entiende. Escribila así: 25/12/2026.`);
      if (campo(f, 'hasta') && !hasta) avisar('Promos', f._fila, `La fecha «${campo(f, 'hasta')}» no se entiende. Escribila así: 25/12/2026.`);
      if (desde && hoy < desde) continue;
      if (hasta && hoy > hasta) continue;
      const detalle = campo(f, 'detalle', 'items', 'condiciones').split(/\n|\||;/).map(limpio).filter(Boolean);
      const promo = {
        titulo,
        texto: campo(f, 'texto', 'descripcion'),
        detalle,
        letraChica: campo(f, 'letra_chica', 'aclaracion', 'vigencia'),
        imagen: urlFoto(campo(f, 'imagen', 'foto'), 900),
        buscar: campo(f, 'buscar', 'productos', 'filtro'),
        boton: campo(f, 'boton', 'texto_boton'),
        hasta
      };
      for (const key of Object.keys(promo)) if (promo[key] === '' || promo[key] == null || (Array.isArray(promo[key]) && !promo[key].length)) delete promo[key];
      promos.push(promo);
    }
  }

  // Portada
  const portadaPares = hojas.portada ? pares(parseCSV(hojas.portada)) : {};
  const color = norm(portadaPares.color_de_fondo || portadaPares.color_fondo || portadaPares.fondo || '');
  let fondo = COLORES[color] || (/^#?[0-9a-f]{6}$/i.test(color) ? '#' + color.replace('#', '') : '');
  if (color && !fondo) avisar('Portada', null, `No reconozco el color «${color}». Usá violeta, amarillo, negro, blanco, rosa, celeste, verde, naranja o un código como #78489A.`);
  const portada = {
    titulo: portadaPares.titulo,
    subtitulo: portadaPares.subtitulo,
    imagen: urlFoto(portadaPares.imagen || portadaPares.foto, 1200),
    imagenFondo: urlFoto(portadaPares.imagen_de_fondo || portadaPares.fondo_imagen, 1600),
    fondo,
    globo: portadaPares.texto_sobre_la_foto || portadaPares.globo,
    huellitas: siNo(portadaPares.huellitas_de_fondo || portadaPares.huellitas, true)
  };
  for (const key of Object.keys(portada)) if (portada[key] === '' || portada[key] == null) delete portada[key];

  // Negocio
  const n = hojas.negocio ? pares(parseCSV(hojas.negocio)) : {};
  const horarios = {};
  let hayHorarios = false;
  DIAS.forEach((d, i) => {
    const v = n['horario_' + d] ?? n[d];
    if (v != null) { horarios[i] = horariosDe(v); hayHorarios = true; if (v && !/cerrad/i.test(v) && !horarios[i].length) avisar('Negocio', null, `No entiendo el horario del ${d}: «${v}». Escribilo así: 9 a 13 y 16 a 19.`); }
  });
  const whatsapp = limpio(n.whatsapp).replace(/\D/g, '');
  const negocio = {
    whatsapp: whatsapp.length >= 10 ? (whatsapp.startsWith('54') ? whatsapp : '549' + whatsapp.replace(/^0/, '')) : undefined,
    whatsappVisible: n.whatsapp || undefined,
    direccion: n.direccion || undefined,
    localidad: n.localidad || undefined,
    instagram: n.instagram ? n.instagram.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/.*$/, '') : undefined,
    frase: n.frase || undefined,
    horarios: hayHorarios ? horarios : undefined,
    envio: {
      zona: n.envio_zona || n.zona_de_envio || null,
      minimo: aPrecio(n.envio_minimo || n.minimo_para_envio_gratis || n.monto_minimo) || null,
      demora: n.envio_demora || n.cuanto_tarda_el_envio || null
    },
    pagos: n.formas_de_pago || n.pagos ? (n.formas_de_pago || n.pagos).split(/,|;|\n| y /).map(limpio).filter(Boolean) : null,
    urgencias: n.urgencias || n.urgencias_texto ? { texto: n.urgencias || n.urgencias_texto, telefono: n.urgencias_telefono || n.telefono_urgencias || null } : null
  };
  for (const key of Object.keys(negocio)) if (negocio[key] === undefined) delete negocio[key];

  // Servicios
  let servicios;
  if (hojas.servicios) {
    servicios = filasAObjetos(parseCSV(hojas.servicios), { buscarEncabezado: ['servicio', 'nombre'] })
      .filter(f => campo(f, 'servicio', 'nombre') && siNo(campo(f, 'mostrar', 'visible', 'activo'), false))
      .map(f => ({ nombre: campo(f, 'servicio', 'nombre'), icono: campo(f, 'icono') || '🩺', texto: campo(f, 'texto', 'descripcion') }));
  }

  const out = { version: 1, actualizado: ahora.toISOString(), negocio, portada, promos, productos };
  if (base && base.subido) out.excel = { archivo: base.archivo || '', subido: base.subido, cantidad: delExcel.size };
  if (servicios) out.servicios = servicios;
  if (revisar) out.avisos = avisos;
  return out;
}

module.exports = { parseCSV, filasAObjetos, aPrecio, esCero, siNo, idDrive, urlFoto, especiesDe, categoriaDe, aFecha, horariosDe, armarCatalogo, norm, CATEGORIAS, ESPECIES, COLORES };
