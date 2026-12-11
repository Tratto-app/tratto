'use strict';
/*
  GET /api/catalogo            → catálogo, promos, portada y datos del negocio (JSON)
  GET /api/catalogo?revisar=1  → lo mismo + avisos de la planilla (filas con problemas)

  Lee la planilla de Google Sheets de Don Gato (compartida "cualquier persona con el
  link puede ver"). Vercel guarda la respuesta 60 segundos: un cambio en la planilla
  aparece en la página en un minuto como mucho.
*/
const { armarCatalogo } = require('./_lib');

// Excel base que suben en /subir (almacenamiento privado de Vercel). Se guarda en memoria
// 2 minutos para no leerlo en cada pedido; si falla, se usa lo último que se leyó.
let memo = { etag: null, datos: null, cuando: 0 };
// Ajustes que se cambian en /subir: mostrar precios y pausar la página.
let memoAjustes = { datos: null, cuando: 0 };
async function leerAjustes() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  if (memoAjustes.cuando && Date.now() - memoAjustes.cuando < 30000) return memoAjustes.datos;
  try {
    const { get } = require('@vercel/blob');
    const r = await get('catalogo/ajustes.json', { access: 'private', useCache: false });
    const datos = r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : null;
    memoAjustes = { datos, cuando: Date.now() };
    return datos;
  } catch (e) {
    return memoAjustes.datos;
  }
}

async function leerExcelBase() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  if (memo.cuando && Date.now() - memo.cuando < 120000) return memo.datos;
  try {
    const { get } = require('@vercel/blob');
    const r = await get('catalogo/base.json', { access: 'private', ifNoneMatch: memo.etag || undefined });
    if (!r) { memo = { etag: null, datos: null, cuando: Date.now() }; return null; }
    if (r.statusCode === 304) { memo.cuando = Date.now(); return memo.datos; }
    const datos = JSON.parse(await new Response(r.stream).text());
    memo = { etag: r.blob.etag, datos, cuando: Date.now() };
    return datos;
  } catch (e) {
    return memo.datos;
  }
}

// ID de la planilla (lo que está entre /d/ y /edit en el link) y número de cada pestaña (gid=…).
const PLANILLA = process.env.PLANILLA_ID || '1BUxUclA6LWQ9ZOf9JwRdwXOTVpNbp9-7ZGWlQTTuH7k';
const PESTANAS = {
  productos: { nombre: 'Productos', gid: '172957002' },
  precios: { nombre: 'Precios', gid: '430675129' },
  promos: { nombre: 'Promos', gid: '883051338' },
  portada: { nombre: 'Portada', gid: '1343905442' },
  negocio: { nombre: 'Negocio', gid: '1886499207' },
  servicios: { nombre: 'Servicios', gid: '1905416642' }
};

async function bajar(url) {
  const r = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (catalogo)' } });
  const texto = await r.text();
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  if (/^\s*<(!doctype|html)/i.test(texto)) throw new Error('La planilla no está compartida con "cualquier persona con el link".');
  return texto;
}

async function leerPestana({ nombre, gid }) {
  const base = `https://docs.google.com/spreadsheets/d/${PLANILLA}`;
  if (/^\d+$/.test(gid)) {
    try { return await bajar(`${base}/export?format=csv&gid=${gid}`); } catch (e) { /* si cambió el número de pestaña, probamos por nombre */ }
  }
  return bajar(`${base}/gviz/tq?tqx=out:csv&headers=0&sheet=${encodeURIComponent(nombre)}`);
}

module.exports = async (req, res) => {
  const revisar = req.query && (req.query.revisar === '1' || req.query.revisar === 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  try {
    const claves = Object.keys(PESTANAS);
    const [resultados, base, ajustes] = await Promise.all([Promise.allSettled(claves.map(k => leerPestana(PESTANAS[k]))), leerExcelBase(), leerAjustes()]);
    const hojas = {};
    resultados.forEach((r, i) => { if (r.status === 'fulfilled') hojas[claves[i]] = r.value; });
    if (!hojas.productos && !(base && base.productos && base.productos.length)) throw new Error(resultados[0].reason ? resultados[0].reason.message : 'No se pudo leer la pestaña Productos.');
    const catalogo = armarCatalogo(hojas, { revisar, base });
    catalogo.ajustes = {
      precios: !ajustes || ajustes.mostrarPrecios !== false,
      pausa: !!(ajustes && ajustes.pausa),
      mensajePausa: (ajustes && ajustes.mensajePausa) || ''
    };
    if (revisar) {
      catalogo.pestanasSinLeer = claves.filter((k, i) => resultados[i].status !== 'fulfilled').map(k => PESTANAS[k].nombre);
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', revisar ? 'no-store' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400');
    res.status(200).send(JSON.stringify(catalogo));
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: 'No pudimos leer la planilla.', detalle: e.message });
  }
};
