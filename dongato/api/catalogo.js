'use strict';
/*
  GET /api/catalogo            → catálogo, promos, portada y datos del negocio (JSON)
  GET /api/catalogo?revisar=1  → lo mismo + avisos de la planilla (filas con problemas)

  Lee la planilla de Google Sheets de Don Gato (compartida "cualquier persona con el
  link puede ver"). Vercel guarda la respuesta 60 segundos: un cambio en la planilla
  aparece en la página en un minuto como mucho.
*/
const { armarCatalogo } = require('./_lib');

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
    const resultados = await Promise.allSettled(claves.map(k => leerPestana(PESTANAS[k])));
    const hojas = {};
    resultados.forEach((r, i) => { if (r.status === 'fulfilled') hojas[claves[i]] = r.value; });
    if (!hojas.productos) throw new Error(resultados[0].reason ? resultados[0].reason.message : 'No se pudo leer la pestaña Productos.');
    const catalogo = armarCatalogo(hojas, { revisar });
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
