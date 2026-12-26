// Pruebas del servicio contra una copia local (nunca contra la publicada).
// Uso: node scripts/pruebas-api.mjs http://127.0.0.1:8787 <clave maestra de prueba>
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';

const [base, maestra] = process.argv.slice(2);
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base || '')) throw new Error('Solo contra una copia local.');
const slug = 'prueba-' + randomBytes(4).toString('hex');
const clave = randomBytes(32).toString('base64url');
const hash = createHash('sha256').update(clave).digest('hex');
const api = (ruta, { metodo = 'GET', k, cuerpo, tipo } = {}) => fetch(`${base}/api/${ruta}`, {
  method: metodo,
  headers: { ...(k ? { Authorization: 'Bearer ' + k } : {}), ...(cuerpo ? { 'Content-Type': tipo || 'application/json' } : {}) },
  body: cuerpo && !tipo ? JSON.stringify(cuerpo) : cuerpo,
}).then(async r => ({ s: r.status, h: r.headers, d: /json/.test(r.headers.get('content-type')) ? await r.json() : new Uint8Array(await r.arrayBuffer()) }));
const gestion = cuerpo => api(`${slug}/gestion`, { metodo: 'POST', k: clave, cuerpo });
let n = 0;
const prueba = async (nombre, f) => { await f(); n += 1; console.log('ok  ' + nombre); };

const negocio = { nombre: 'Negocio de prueba', wa: '5491100000000', consulta: 'precio y talles' };
const productos = [
  { id: 'p1', nombre: 'Jean mom', detalle: 'Azul', fotos: [{ src: 'img/p1.webp', w: 420, h: 360, etq: [50, 10, 30, 12] }] },
  { id: 'p2', nombre: 'Jean recto', detalle: 'Negro', fotos: [{ src: 'img/p2.webp', w: 420, h: 360 }] },
];
const alta = (extra = {}, k = maestra) => api(`${slug}/alta`, { metodo: 'PUT', k, cuerpo: { negocio, claveHash: hash, productos, ...extra } });

await prueba('un negocio que no existe da 404', async () => { assert.equal((await api(`${slug}/catalogo`)).s, 404); });
await prueba('el alta pide la clave maestra', async () => {
  assert.equal((await alta({}, clave)).s, 401);
  assert.equal((await alta({}, null)).s, 401);
  assert.equal((await alta()).d.estado, 'nuevo');
  assert.equal((await alta()).d.estado, 'actualizado');
});
await prueba('la tienda ve los productos, sin datos internos', async () => {
  const { s, d, h } = await api(`${slug}/catalogo`);
  assert.equal(s, 200); assert.equal(d.editado, false); assert.equal(d.productos.length, 2);
  assert.equal(h.get('cache-control'), 'no-store');
  assert.ok(!('v' in d.productos[0]) && !('stock' in d.productos[0]) && !JSON.stringify(d).includes(hash));
});
await prueba('sin clave, o con otra, no se puede editar', async () => {
  assert.equal((await api(`${slug}/gestion`)).s, 401);
  assert.equal((await api(`${slug}/gestion`, { k: randomBytes(32).toString('base64url') })).s, 401);
  assert.equal((await api(`${slug}/gestion`, { metodo: 'POST', k: maestra, cuerpo: { accion: 'eliminar', id: 'p1', v: 1 } })).s, 401);
});
let lista;
await prueba('con la clave se ve la planilla completa', async () => {
  const { s, d } = await api(`${slug}/gestion`, { k: clave });
  assert.equal(s, 200); assert.ok(!('claveHash' in d.negocio)); assert.equal(d.deshacer, null);
  lista = d.productos; assert.equal(lista[0].stock, null);
});
await prueba('cambiar precio y stock rápido', async () => {
  let r = await gestion({ accion: 'cambiar', id: 'p1', v: lista[0].v, cambios: { precio: 12500, precioMayor: 9900 } });
  assert.equal(r.s, 200); assert.equal(r.d.producto.precio, 12500);
  r = await gestion({ accion: 'cambiar', id: 'p1', v: r.d.producto.v, cambios: { talles: [{ t: '38', s: 0 }, { t: '40', s: 2 }, { t: '42', s: null }] } });
  assert.deepEqual(r.d.producto.talles.map(t => t.s), [0, 2, null]);
  const t = (await api(`${slug}/catalogo`)).d.productos[0];
  assert.deepEqual(t.talles, [{ t: '38', no: 1 }, { t: '40', q: 2 }, { t: '42' }]);
  assert.equal(t.precio, 12500); assert.equal(t.mayor, 9900); assert.ok(!t.agotado);
  lista = (await api(`${slug}/gestion`, { k: clave })).d.productos;
});
await prueba('el stock en cero deja el producto agotado', async () => {
  const r = await gestion({ accion: 'cambiar', id: 'p2', v: lista[1].v, cambios: { stock: 0 } });
  assert.equal(r.s, 200);
  assert.equal((await api(`${slug}/catalogo`)).d.productos[1].agotado, 1);
  lista[1] = r.d.producto;
});
await prueba('dos celulares a la vez: el segundo recibe un aviso y no pisa el cambio', async () => {
  const v = lista[0].v;
  const [a, b] = await Promise.all([15000, 16000].map(precio => gestion({ accion: 'cambiar', id: 'p1', v, cambios: { precio } })));
  assert.deepEqual([a.s, b.s].sort(), [200, 409]);
  lista[0] = (a.s === 200 ? a : b).d.producto;
});
await prueba('valida precios y ofertas', async () => {
  const c = cambios => gestion({ accion: 'cambiar', id: 'p1', v: lista[0].v, cambios });
  for (const malo of [{ precio: -1 }, { precio: 1.5 }, { precio: '100' }, { oferta: 20000 }, { precioMayor: 99999 }, { oferta: 9000, ofertaDesde: '2026-02-31x' },
    { oferta: 9000, ofertaDesde: '2027-02-01', ofertaHasta: '2027-01-01' }, { stock: 1.2 }, { talles: 'x' }, {}]) {
    const r = await c(malo); assert.equal(r.s, 400, JSON.stringify(malo)); assert.ok(r.d.error);
  }
});
await prueba('el precio «desde» se prende, se ve y se apaga', async () => {
  for (const desde of [1, 0]) {
    const r = await gestion({ accion: 'cambiar', id: 'p1', v: lista[0].v, cambios: { desde } }); assert.equal(r.s, 200, JSON.stringify(r.d)); lista[0] = r.d.producto;
    assert.equal((await api(`${slug}/catalogo`)).d.productos[0].desde, desde || undefined);
  }
});
await prueba('la oferta vigente se ve; la vencida y la futura, no', async () => {
  let v = lista[0].v;
  const ver = async cambios => { const r = await gestion({ accion: 'cambiar', id: 'p1', v, cambios }); assert.equal(r.s, 200, JSON.stringify(r.d)); v = r.d.producto.v; lista[0] = r.d.producto; return (await api(`${slug}/catalogo`)).d.productos[0]; };
  let t = await ver({ oferta: 10000, ofertaDesde: null, ofertaHasta: null }); assert.equal(t.precio, 10000); assert.ok(t.antes > 10000);
  t = await ver({ ofertaHasta: '2020-01-01' }); assert.ok(!t.antes);
  t = await ver({ ofertaDesde: '2090-01-01', ofertaHasta: null }); assert.ok(!t.antes);
  await ver({ oferta: null });
});
const webp = (peso, relleno) => { const b = new Uint8Array(peso).fill(relleno); b.set([82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80]); return b; };
let foto;
await prueba('subir y ver fotos', async () => {
  const cuerpo = new Uint8Array([...webp(2000, 1), ...webp(5000, 2)]);
  const subir = (q, c = cuerpo, k = clave) => api(`${slug}/foto?${q}`, { metodo: 'POST', k, cuerpo: c, tipo: 'application/octet-stream' });
  assert.equal((await subir('w=900&h=1200&chica=2000', cuerpo, null)).s, 401);
  assert.equal((await subir('w=900&h=1200&chica=1000')).s, 400);
  assert.equal((await subir('w=900&chica=2000')).s, 400);
  assert.equal((await subir('w=900&h=1200&chica=2000', new Uint8Array(7000).fill(65))).s, 400);
  const r = await subir('w=900&h=1200&chica=2000'); assert.equal(r.s, 201); foto = r.d.foto;
  const c = await api(`${slug}/foto/${foto.id}-c`); assert.equal(c.d.length, 2000); assert.equal(c.h.get('content-type'), 'image/webp'); assert.match(c.h.get('cache-control'), /immutable/);
  assert.equal((await api(`${slug}/foto/${foto.id}-g`)).d.length, 5000);
  assert.equal((await api(`${slug}/foto/aaaaaaaaaaaaaa-g`)).s, 404);
});
let nuevo;
await prueba('agregar un producto con foto, talles y colores', async () => {
  const e = { nombre: '  Remera <b>lisa</b> ', detalle: 'Algodón', precio: 8000, talles: [{ t: 'S' }, { t: 'M', s: 5 }, { t: 's' }], colores: ['Negro', 'negro', 'Rojo'], fotos: [foto.id], categoria: 'Remeras' };
  assert.equal((await gestion({ accion: 'guardar', producto: { ...e, fotos: ['http://otro.sitio/x.jpg'] } })).s, 400);
  assert.equal((await gestion({ accion: 'guardar', producto: { ...e, nombre: 'x' } })).d.campo, 'nombre');
  const r = await gestion({ accion: 'guardar', producto: e }); assert.equal(r.s, 200); nuevo = r.d.producto;
  assert.equal(nuevo.nombre, 'Remera <b>lisa</b>'); assert.equal(nuevo.talles.length, 2); assert.deepEqual(nuevo.colores, ['Negro', 'Rojo']);
  assert.deepEqual(nuevo.fotos, [{ id: foto.id, w: 900, h: 1200 }]);
  const t = (await api(`${slug}/catalogo`)).d; assert.equal(t.productos[0].id, nuevo.id); assert.equal(t.editado, true);
});
await prueba('editar, ocultar y volver a mostrar', async () => {
  let r = await gestion({ accion: 'guardar', producto: { ...nuevo, fotos: nuevo.fotos.map(f => f.id), nombre: 'Remera lisa', activo: false } });
  assert.equal(r.s, 200); assert.equal((await api(`${slug}/catalogo`)).d.productos.length, 2);
  r = await gestion({ accion: 'cambiar', id: nuevo.id, v: r.d.producto.v, cambios: { activo: true } }); nuevo = r.d.producto;
  assert.equal((await api(`${slug}/catalogo`)).d.productos.length, 3);
});
await prueba('subir todos los precios y deshacer', async () => {
  const antes = (await api(`${slug}/gestion`, { k: clave })).d;
  const r = await gestion({ accion: 'precios', porcentaje: 10, paso: 100, ids: antes.productos.map(p => p.id) });
  assert.equal(r.s, 200); assert.equal(r.d.tocados, 2);
  assert.equal(r.d.productos.find(p => p.id === nuevo.id).precio, 8800);
  assert.equal((await gestion({ accion: 'deshacer', revision: r.d.revision - 1 })).s, 409);
  const d = await gestion({ accion: 'deshacer', revision: r.d.revision });
  assert.equal(d.s, 200); assert.equal(d.d.productos.find(p => p.id === nuevo.id).precio, 8000);
  assert.equal((await gestion({ accion: 'precios', porcentaje: 0, paso: 100, ids: [] })).s, 400);
  assert.equal((await gestion({ accion: 'precios', porcentaje: 10, paso: 7, ids: [] })).s, 400);
  assert.equal((await gestion({ accion: 'precios', porcentaje: 10, paso: 100, ids: ['p2'] })).s, 400);
});
await prueba('después de deshacer, un cambio viejo no entra', async () => {
  assert.equal((await gestion({ accion: 'cambiar', id: nuevo.id, v: nuevo.v, cambios: { precio: 1 } })).s, 409);
  nuevo = (await api(`${slug}/gestion`, { k: clave })).d.productos.find(p => p.id === nuevo.id);
});
await prueba('eliminar, deshacer y mover al principio', async () => {
  let r = await gestion({ accion: 'eliminar', id: nuevo.id, v: nuevo.v }); assert.equal(r.s, 200);
  assert.equal((await gestion({ accion: 'eliminar', id: nuevo.id, v: nuevo.v })).s, 409);
  r = await gestion({ accion: 'deshacer', revision: r.d.revision }); assert.equal(r.d.productos.length, 3);
  const p2 = r.d.productos.find(p => p.id === 'p2');
  assert.equal((await gestion({ accion: 'primero', id: 'p2', v: p2.v })).s, 200);
  assert.equal((await api(`${slug}/catalogo`)).d.productos[0].id, 'p2');
});
await prueba('ajustes de precio por mayor y aviso', async () => {
  const r = await gestion({ accion: 'ajustes', ajustes: { mayorDesde: 6, mayorComo: 'modelo', aviso: ' Envíos a todo el país ' } });
  assert.deepEqual(r.d.ajustes, { mayorDesde: 6, mayorComo: 'modelo', aviso: 'Envíos a todo el país' });
  assert.equal((await api(`${slug}/catalogo`)).d.ajustes.mayorDesde, 6);
  assert.equal((await gestion({ accion: 'ajustes', ajustes: { mayorDesde: 1 } })).s, 400);
});
await prueba('compra mínima: se guarda, se ve en la tienda y se saca', async () => {
  const a = { mayorDesde: 6, mayorComo: 'modelo', aviso: 'Envíos a todo el país' };
  assert.deepEqual((await gestion({ accion: 'ajustes', ajustes: { ...a, minimo: 60000 } })).d.ajustes, { ...a, minimo: 60000 });
  assert.equal((await api(`${slug}/catalogo`)).d.ajustes.minimo, 60000);
  for (const minimo of [-1, 0, 1.5, 'mucho']) assert.equal((await gestion({ accion: 'ajustes', ajustes: { ...a, minimo } })).s, 400, String(minimo));
  assert.deepEqual((await gestion({ accion: 'ajustes', ajustes: { ...a, minimo: null } })).d.ajustes, a);
});
await prueba('volver a dar de alta no borra lo que cargó el negocio; reiniciar, sí', async () => {
  assert.equal((await alta()).d.estado, 'conservado');
  assert.equal((await api(`${slug}/catalogo`)).d.productos.length, 3);
  assert.equal((await alta({ reiniciar: true })).d.estado, 'actualizado');
  const d = (await api(`${slug}/gestion`, { k: clave })).d; assert.equal(d.productos.length, 2); assert.equal(d.editado, null); assert.equal(d.deshacer, null);
});
await prueba('la lista de negocios pide la clave maestra y sabe quién editó', async () => {
  assert.equal((await api('_/negocios')).s, 401);
  assert.equal((await api('_/negocios', { k: clave })).s, 401);
  assert.equal((await api('_/negocios', { metodo: 'PUT', k: maestra, cuerpo: { negocios: [{ slug, nombre: negocio.nombre }] } })).s, 200);
  const p = (await api(`${slug}/gestion`, { k: clave })).d.productos[0];
  await gestion({ accion: 'cambiar', id: p.id, v: p.v, cambios: { precio: 5000 } });
  await new Promise(r => setTimeout(r, 300));
  const yo = (await api('_/negocios', { k: maestra })).d.negocios.find(x => x.slug === slug); assert.ok(yo.editado);
  assert.equal((await api('_/negocios', { metodo: 'POST', k: maestra, cuerpo: { slug, estado: 'escrito' } })).d.negocio.estado, 'escrito');
});
await prueba('no se rompe con pedidos raros', async () => {
  for (const r of ['../x', '_/otro', 'UNO/catalogo', 'a--b/catalogo', `${slug}/nada`]) assert.ok((await api(r)).s >= 400, r);
  assert.equal((await api(`${slug}/gestion`, { metodo: 'POST', k: clave, cuerpo: 'hola', tipo: 'application/json' })).s, 400);
  assert.equal((await gestion({ accion: 'borrar-todo' })).s, 400);
  assert.equal((await api(`${slug}/gestion`, { metodo: 'DELETE', k: clave })).s, 404);
});
await prueba('los archivos no se guardan en Vercel y se revalidan sin bajarlos de nuevo', async () => {
  const uno = await fetch(`${base}/t/tienda.js`); const js = await uno.text(); const con = /comun\.js\?v=[0-9a-f]{10}/.exec(js)[0];
  for (const f of ['tienda.js', con, 'planilla.js']) {
    const h = (await fetch(`${base}/t/${f}`)).headers; assert.equal(h.get('vercel-cdn-cache-control'), 'no-store', f); assert.doesNotMatch(h.get('cache-control'), /s-maxage|stale/, f);
  }
  assert.match((await fetch(`${base}/t/${con}`)).headers.get('cache-control'), /max-age=31536000, immutable/);
  assert.equal((await fetch(`${base}/t/tienda.js`, { headers: { 'If-None-Match': `W/${uno.headers.get('etag').replace(/^W\//, '')}` } })).status, 304);
});
await prueba('tope de 400 productos', async () => {
  const muchos = Array.from({ length: 400 }, (_, i) => ({ id: 'x' + i, nombre: 'Producto ' + i, fotos: [] }));
  assert.equal((await alta({ reiniciar: true, productos: muchos })).s, 200);
  assert.equal((await gestion({ accion: 'guardar', producto: { nombre: 'Uno más', fotos: [] } })).s, 400);
});
console.log(`\n${n} pruebas bien`);
