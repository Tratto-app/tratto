// Abre todas las páginas en un celular simulado (copias locales) y revisa que cada una muestre sus productos,
// que se puedan pedir y que el pedido vaya al WhatsApp del negocio. Con una carpeta, deja una hoja de capturas.
// Uso: node scripts/revisar-paginas.cjs [carpeta para capturas] [slug ...]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abrir } = require('./navegador.cjs');

const [carpeta, ...elegidos] = process.argv.slice(2);
const leer = f => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []);
const puestos = leer(path.join(__dirname, '../../_generador/puestos.json')).map(p => ({ slug: p.slug, wa: p.wa }));
const aMano = leer(path.join(__dirname, '../paginas-a-mano.json')).map(p => ({ slug: p.slug, wa: p.negocio.wa, productos: p.productos.length, propia: true }));
const DATOS = path.join(__dirname, '../../_generador/negocios');
const conDireccion = fs.readdirSync(DATOS).filter(f => f.endsWith('.json')).map(f => leer(path.join(DATOS, f))).filter(n => fs.existsSync(path.join(__dirname, '../..', n.slug, 'index.html'))).map(n => ({ slug: n.slug, wa: n.wa }));
const lista = [...puestos, ...aMano, ...conDireccion].filter(p => !elegidos.length || elegidos.includes(p.slug));
const mal = [];

/* Las perfumerías tienen su propia tienda: se revisa que muestre todo y que el pedido salga al número del negocio. */
async function tiendaPropia(p, n) {
  await p.goto(`http://${n.slug}.localhost:3000/`, { waitUntil: 'load' });
  await p.evaluate(() => { window.open = u => { window.abierto = u; }; document.querySelector('[data-grilla]').scrollIntoView(); }); await p.waitForTimeout(350);
  assert.equal(await p.locator('[data-producto]').count(), n.productos, 'faltan tarjetas');
  const fotos = await p.$$eval('[data-producto] img', l => Promise.all(l.map(async i => { i.loading = 'eager'; await i.decode().catch(() => {}); return i.naturalWidth > 0; })));
  assert.ok(fotos.every(Boolean), 'hay una foto que no carga'); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'se corre de costado');
  if (carpeta) await p.screenshot({ path: `${carpeta}/pag-${n.slug}.jpg`, type: 'jpeg', quality: 70 });
  await p.locator('[data-agregar-rapido]').first().click(); await p.waitForTimeout(900); await p.click('[data-barra] button'); await p.fill('[data-c-form] [name=nombre]', 'Prueba'); await p.waitForTimeout(250);
  if (await p.locator('[data-enviar]').isEnabled()) { await p.click('[data-enviar]'); assert.ok((await p.evaluate(() => window.abierto)).startsWith(`https://wa.me/${n.wa}?text=`), 'el pedido va a otro número'); }
}
async function tanda(cola) {
  const { navegador, pagina: p, errores } = await abrir({ escala: 1 });
  for (let n = cola.shift(); n; n = cola.shift()) {
    errores.length = 0;
    try {
      if (n.propia) { await tiendaPropia(p, n); assert.deepEqual(errores, []); continue; }
      await p.goto(`http://${n.slug}.localhost:3000/`, { waitUntil: 'load' });
      await p.waitForSelector('.prod-abrir', { state: 'attached' });
      const d = await p.evaluate(async () => {
        const cat = JSON.parse(document.querySelector('#catalogo').textContent);
        const g = document.querySelector('#grilla'); g.scrollIntoView();
        const antes = g.innerHTML; const { productos } = await (await fetch('/api/catalogo')).json();
        await new Promise(r => setTimeout(r, 350));
        const repinta = g.innerHTML !== antes;
        while (document.querySelector('#t-mas')) document.querySelector('#t-mas').click(); // las que muestran de a 24
        const cuadros = [...document.querySelectorAll('[data-ir-cat]')].every(a => a.hidden || productos.some(p => p.categoria === a.dataset.irCat));
        const fotos = await Promise.all([...g.querySelectorAll('img')].map(async i => { i.loading = 'eager'; await i.decode().catch(() => {}); return i.naturalWidth > 0; }));
        return { cuadros, igual: JSON.stringify(cat.productos) === JSON.stringify(productos), repinta, tarjetas: g.querySelectorAll('.prod').length, productos: productos.length, fotos: fotos.every(Boolean), ancho: document.documentElement.scrollWidth - innerWidth };
      });
      assert.ok(d.igual, 'la página trae otra lista que la planilla'); assert.ok(!d.repinta, 'se vuelve a dibujar sin motivo');
      assert.equal(d.tarjetas, d.productos, 'faltan tarjetas'); assert.ok(d.cuadros, 'hay un cuadro de categoría sin productos'); assert.ok(d.fotos, 'hay una foto que no carga'); assert.ok(d.ancho <= 0, `se corre de costado ${d.ancho} px`);
      if (carpeta) await p.screenshot({ path: `${carpeta}/pag-${n.slug}.jpg`, type: 'jpeg', quality: 70 });
      const ultimo = p.locator('.prod:not(.agotado) .prod-abrir').last(); await ultimo.click(); await p.waitForSelector('.t-ficha'); await p.waitForTimeout(260);
      if (carpeta) await p.screenshot({ path: `${carpeta}/ficha-${n.slug}.jpg`, type: 'jpeg', quality: 70 });
      if (await p.locator('.t-talles').count()) await p.locator('.t-talles [data-suma="1"]:not([disabled])').first().click();
      if (await p.locator('.t-colores').count()) await p.locator('.t-colores label').first().click();
      await p.click('#t-sumar'); await p.click('#t-barra'); await p.waitForSelector('.t-linea');
      assert.ok((await p.getAttribute('#t-enviar', 'href')).startsWith(`https://wa.me/${n.wa}?text=`), 'el pedido va a otro número');
      assert.deepEqual(errores, []);
    } catch (error) { mal.push(`${n.slug}: ${error.message.split('\n')[0]}`); }
  }
  await navegador.close();
}
(async () => {
  const cola = [...lista]; await Promise.all(Array.from({ length: 6 }, () => tanda(cola)));
  console.log(`${lista.length - mal.length} de ${lista.length} páginas bien`); if (mal.length) console.log(mal.join('\n')); process.exit(mal.length ? 1 : 0);
})();
