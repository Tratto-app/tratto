'use strict';
/*
  POST /api/subir   (lo usa la página /subir)
  { clave, accion: 'leer' | 'publicar' | 'probar' | 'deshacer', archivo, productos: [...] }

  Guarda el listado del Excel base de Don Gato en el almacenamiento privado de Vercel
  (Blob). El Excel se lee en la computadora de quien lo sube: la columna Costo no
  viaja nunca. Antes de publicar se guarda la versión anterior para poder deshacer.
*/
const crypto = require('crypto');
const { put, get } = require('@vercel/blob');

const BASE = 'catalogo/base.json';
const ANTERIOR = 'catalogo/anterior.json';
const PRUEBA = 'catalogo/prueba.json';
const AJUSTES = 'catalogo/ajustes.json';
const MAX_PRODUCTOS = 20000;

function claveOk(dada) {
  const real = process.env.SUBIR_CLAVE || '';
  if (!real) return false;
  const a = crypto.createHash('sha256').update(String(dada || '')).digest();
  const b = crypto.createHash('sha256').update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

const texto = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);

// Solo pasan estos campos, aunque manden otros.
function limpiarProductos(lista) {
  const out = [];
  for (const p of lista) {
    if (!p || typeof p !== 'object') continue;
    const n = texto(p.nombre, 200);
    if (!n) continue;
    // 0 = sin stock (así lo usan en su Excel); vacío = precio a confirmar.
    const precio = typeof p.precio === 'number' && isFinite(p.precio) && p.precio >= 0 ? Math.round(p.precio * 100) / 100 : null;
    const item = { c: texto(p.codigo, 60), n, r: texto(p.rubro, 80), m: texto(p.marca, 80), $: precio, e: texto(p.especie, 80), p: texto(p.presentacion, 120) };
    for (const k of Object.keys(item)) if (item[k] === '' || item[k] == null) delete item[k];
    out.push(item);
  }
  return out;
}

async function leer(pathname) {
  try {
    const r = await get(pathname, { access: 'private', useCache: false });
    if (!r || r.statusCode !== 200) return null;
    return JSON.parse(await new Response(r.stream).text());
  } catch (e) { return null; }
}

async function guardar(pathname, datos) {
  await put(pathname, JSON.stringify(datos), {
    access: 'private', addRandomSuffix: false, allowOverwrite: true,
    contentType: 'application/json', cacheControlMaxAge: 60
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'Usá la página /subir.' }); return; }
  const cuerpo = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch (e) { return {}; } })() : (req.body || {});
  if (!claveOk(cuerpo.clave)) {
    await new Promise(r => setTimeout(r, 800));
    res.status(401).json({ error: 'La clave no es correcta.' });
    return;
  }
  try {
    const accion = cuerpo.accion || 'leer';
    if (accion === 'leer') {
      const actual = await leer(BASE);
      res.status(200).json({ ok: true, actual: actual ? { archivo: actual.archivo, subido: actual.subido, productos: actual.productos.map(p => ({ c: p.c, n: p.n, $: p.$ })) } : null, hayAnterior: !!(await leer(ANTERIOR)), ajustes: await leer(AJUSTES) });
      return;
    }
    if (accion === 'ajustes') {
      const a = cuerpo.ajustes || {};
      const ajustes = {
        mostrarPrecios: a.mostrarPrecios !== false,
        pausa: a.pausa === true,
        mensajePausa: texto(a.mensajePausa, 300) || 'Estamos actualizando los productos. Volvemos en un rato.',
        guardado: new Date().toISOString()
      };
      await guardar(AJUSTES, ajustes);
      res.status(200).json({ ok: true, ajustes });
      return;
    }
    if (accion === 'deshacer') {
      const anterior = await leer(ANTERIOR);
      if (!anterior) { res.status(409).json({ error: 'No hay una versión anterior para volver.' }); return; }
      const actual = await leer(BASE);
      await guardar(BASE, anterior);
      if (actual) await guardar(ANTERIOR, actual);
      res.status(200).json({ ok: true, cantidad: anterior.productos.length, subido: anterior.subido, archivo: anterior.archivo });
      return;
    }
    if (accion !== 'publicar' && accion !== 'probar') { res.status(400).json({ error: 'Acción desconocida.' }); return; }
    if (!Array.isArray(cuerpo.productos) || !cuerpo.productos.length) { res.status(400).json({ error: 'El archivo no tiene productos.' }); return; }
    if (cuerpo.productos.length > MAX_PRODUCTOS) { res.status(400).json({ error: `Son más de ${MAX_PRODUCTOS} productos.` }); return; }
    const productos = limpiarProductos(cuerpo.productos);
    if (!productos.length) { res.status(400).json({ error: 'Ningún renglón tiene descripción.' }); return; }
    const datos = { version: 1, archivo: texto(cuerpo.archivo, 120), subido: new Date().toISOString(), productos };
    if (accion === 'probar') {
      await guardar(PRUEBA, datos);
      const vuelta = await leer(PRUEBA);
      res.status(200).json({ ok: !!vuelta && vuelta.productos.length === productos.length, prueba: true, cantidad: productos.length });
      return;
    }
    const actual = await leer(BASE);
    if (actual) await guardar(ANTERIOR, actual);
    await guardar(BASE, datos);
    res.status(200).json({ ok: true, cantidad: productos.length, subido: datos.subido });
  } catch (e) {
    res.status(500).json({ error: 'No se pudo guardar. Probá de nuevo en un rato.', detalle: e.message });
  }
};
