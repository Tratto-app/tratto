// Prueba la planilla y la tienda como lo haría una persona, contra las copias locales.
// Antes: la planilla local (wrangler dev), scripts/servidor-local.mjs y el alta con --base y --reiniciar.
// Uso: PLANILLA_MAESTRA=<archivo con la clave de prueba> node scripts/pruebas-navegador.cjs [carpeta para capturas]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const zlib = require('node:zlib');
const { abrir, clave } = require('./navegador.cjs');

const maestra = fs.readFileSync(process.env.PLANILLA_MAESTRA, 'utf8').trim();
const capturas = process.argv[2];
const solo = process.argv[3];
const web = s => `http://${s}.localhost:3000`;
const link = s => `${web(s)}/gestion#editar=${clave(maestra, s)}`;

/* Una foto de verdad (PNG de w x h con un degradé), sin depender de archivos. */
function png(w, h, [r, g, b]) {
  const crc = buf => { let c = ~0; for (const x of buf) { c ^= x; for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const parte = (t, d) => { const n = Buffer.alloc(4); n.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([n, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const datos = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = y * (w * 3 + 1) + 1 + x * 3; const k = 0.55 + 0.45 * (y / h); datos[i] = r * k; datos[i + 1] = g * k; datos[i + 2] = b * k; }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', ihdr), parte('IDAT', zlib.deflateSync(datos, { level: 1 })), parte('IEND', Buffer.alloc(0))]);
}

async function conPagina(opciones, f) {
  const x = await abrir(opciones);
  try { await f(x.pagina, x); assert.deepEqual(x.errores, [], 'errores en la consola'); } catch (error) {
    if (capturas) await x.pagina.screenshot({ path: `${capturas}/falla.png` }).catch(() => {});
    throw error;
  } finally { await x.navegador.close(); }
}
const foto = (p, n) => (capturas ? p.screenshot({ path: `${capturas}/${n}.png` }) : null);
const planilla = async (p, s) => { await p.goto(link(s)); await p.waitForSelector('.fila'); };
const boton = (p, i, que) => p.locator('.fila').nth(i).locator(`.toque[data-que=${que}]`);
const guardar = async p => { await p.click('dialog[open] [type=submit]'); await p.waitForSelector('dialog', { state: 'detached' }); };
const tienda = async (p, s, hash = '') => { await p.goto('about:blank'); await p.goto(`${web(s)}/${hash}`); await p.waitForSelector('.prod-abrir'); await p.waitForTimeout(400); };
const texto = (p, s) => p.locator(s).innerText();

const partes = {
  async 'precio, talles y pedido'() {
    const s = 'mil-temporadas';
    await conPagina({}, async p => {
      await planilla(p, s);
      assert.equal(p.url(), `${web(s)}/gestion`, 'la clave no queda a la vista en la dirección');
      await boton(p, 0, 'precio').click(); await p.fill('[name=precio]', '12500'); await p.fill('[name=precioMayor]', '9900'); await guardar(p);
      assert.equal(await boton(p, 0, 'precio').innerText(), '$12.500');
      await p.click('#mas'); await p.click('[data-op=ajustes]'); await p.fill('[name=mayorDesde]', '3'); await p.fill('[name=aviso]', 'El lunes entra mercadería'); await guardar(p);
      await boton(p, 0, 'editar').click(); await p.fill('#talle-nuevo', 'S al XL'); await p.click('#sumar-talle'); await p.fill('[name=colores]', 'negro, gris'); await p.click('[data-talle="1"]'); await guardar(p);
      assert.equal(await boton(p, 0, 'stock').innerText(), 'Falta el M');
      await tienda(p, s);
      assert.match(await texto(p, '#t-avisos'), /El lunes entra mercadería[\s\S]*desde 3 unidades, surtido/);
      assert.match(await texto(p, '.prod >> nth=0'), /Talles S, L, XL[\s\S]*\$12\.500/);
      await p.click('[data-abrir=p1]'); await p.click('#t-sumar'); assert.match(await texto(p, '.t-error'), /al menos un talle/);
      await p.locator('[data-suma="1"]').first().click(); await p.click('#t-sumar'); assert.match(await texto(p, '.t-error'), /color/);
      await p.click('.t-colores label >> nth=1'); await foto(p, 'pedido-talles'); await p.click('#t-sumar'); await p.waitForSelector('#t-barra');
      assert.match(await texto(p, '#t-barra'), /1 unidad[\s\S]*\$12\.500/);
      await p.click('#t-barra'); await p.waitForSelector('.t-linea'); assert.match(await texto(p, '.t-falta-mayor'), /2 unidades más/);
      await p.click('.t-pedido [data-suma="1"]'); await p.click('.t-pedido [data-suma="1"]'); await foto(p, 'pedido-mayor');
      const m = decodeURIComponent(await p.getAttribute('#t-enviar', 'href'));
      assert.match(m, /wa\.me\/549\d+\?text=Hola! Quiero hacer este pedido en Mil Temporadas/i); assert.match(m, /3 x .+ \(talle S, gris\): \$29\.700 por mayor/); assert.match(m, /Total: \$29\.700/);
      await p.reload(); await p.waitForSelector('#t-barra'); assert.match(await texto(p, '#t-barra'), /3 unidades/);
    });
  },

  async 'producto nuevo con fotos, ocultar, eliminar y deshacer'() {
    const s = 'anexo-remeras'; const nombre = 'Campera <img src=x onerror=alert(1)> "larga"';
    await conPagina({}, async (p, x) => {
      let alerta = false; p.on('dialog', d => { alerta = true; d.dismiss(); });
      await planilla(p, s); const antes = await p.locator('.fila').count();
      await p.click('#nuevo'); await p.click('dialog [type=submit]'); assert.match(await texto(p, 'dialog .hoja-pie .error'), /nombre/);
      await p.setInputFiles('#archivo', [{ name: 'a.png', mimeType: 'image/png', buffer: png(1500, 2000, [200, 90, 60]) }, { name: 'b.png', mimeType: 'image/png', buffer: png(900, 1200, [60, 110, 200]) }]);
      await p.waitForFunction(() => document.querySelectorAll('.foto').length === 2 && !document.querySelector('.foto.subiendo'));
      await p.fill('[name=nombre]', nombre); await p.fill('[name=precio]', '45000'); await p.fill('[name=descripcion]', 'Abriga mucho.\nTiene capucha.');
      await p.click('[data-portada="1"]'); await foto(p, 'ficha-fotos'); await guardar(p);
      assert.equal(await p.locator('.fila').count(), antes + 1); assert.equal(await p.locator('.fila h3').first().innerText(), nombre);
      await tienda(p, s);
      assert.equal(await p.locator('.prod h3').first().innerText(), nombre);
      await p.locator('.prod-abrir').first().click(); await p.waitForTimeout(300);
      const fotos = await p.$$eval('.t-foto img', l => Promise.all(l.map(async i => { i.loading = 'eager'; await i.decode().catch(() => {}); return [i.naturalWidth, i.naturalHeight]; })));
      assert.deepEqual(fotos, [[900, 1200], [960, 1280]]); await foto(p, 'ficha-tienda');
      const url = p.url(); await tienda(p, s, new URL(url).hash); assert.equal(await p.locator('.t-ficha h2').textContent(), nombre, 'el link de un producto lo abre');
      await p.click('.t-cerrar'); await p.waitForTimeout(150); assert.equal(await p.locator('dialog').count(), 0);
      await planilla(p, s); await boton(p, 0, 'stock').click(); await p.click('[data-hay="0"]'); await guardar(p);
      await tienda(p, s); await p.locator('.prod-abrir').first().click(); await p.waitForTimeout(300); assert.match(await texto(p, '.t-ficha'), /Por ahora no queda/);
      await p.click('.t-puntos [data-foto="1"]'); await p.waitForFunction(() => document.querySelector('.t-puntos [data-foto="1"]').getAttribute('aria-current') === 'true');
      await planilla(p, s); await boton(p, 0, 'editar').click(); await p.click('.llave'); await guardar(p);
      assert.match(await p.locator('.fila').first().innerText(), /No se muestra/);
      await boton(p, 0, 'editar').click(); await p.click('#eliminar'); await p.locator('dialog').last().locator('[type=submit]').click(); await p.waitForSelector('dialog', { state: 'detached' });
      assert.equal(await p.locator('.fila').count(), antes);
      await p.click('.aviso button'); await p.waitForFunction(n => document.querySelectorAll('.fila').length === n, antes + 1);
      assert.equal(alerta, false, 'el nombre no se ejecuta como código');
    });
  },

  async 'todos los precios, borrador y lista para Excel'() {
    const s = 'jh-sport';
    await conPagina({}, async p => {
      await planilla(p, s);
      for (const [i, v] of [[0, '10000'], [1, '15900']]) { await boton(p, i, 'precio').click(); await p.fill('[name=precio]', v); await guardar(p); }
      await p.click('#mas'); await p.click('[data-op=precios]'); await p.fill('[name=porcentaje]', '15'); await foto(p, 'todos-los-precios');
      assert.match(await texto(p, '#previa'), /\$10\.000 → \$11\.500[\s\S]*\$15\.900 → \$18\.300/); await guardar(p);
      assert.equal(await boton(p, 1, 'precio').innerText(), '$18.300');
      await p.click('.aviso button'); await p.waitForFunction(() => document.querySelector('.fila [data-que=precio]').textContent === '$10.000');
      const [baja] = await Promise.all([p.waitForEvent('download'), (async () => { await p.click('#mas'); await p.click('[data-op=excel]'); })()]);
      const csv = fs.readFileSync(await baja.path(), 'utf8'); assert.match(csv, /^\ufeffNombre;Detalle;Categoría;Precio;/); assert.match(csv, /;10000;/);
      await p.click('#nuevo'); await p.setInputFiles('#archivo', [{ name: 'a.png', mimeType: 'image/png', buffer: png(600, 800, [90, 140, 90]) }]);
      await p.waitForFunction(() => document.querySelectorAll('.foto').length === 1 && !document.querySelector('.foto.subiendo'));
      await p.fill('[name=nombre]', 'Short a medio cargar'); await p.fill('[name=precio]', '7000');
      await p.reload(); await p.waitForSelector('.fila'); assert.match(await texto(p, '#nota'), /Short a medio cargar/);
      await p.click('[data-borrador=seguir]'); assert.equal(await p.inputValue('[name=precio]'), '7.000');
      assert.ok(await p.$eval('.foto img', i => i.decode().then(() => i.naturalWidth > 0, () => false)), 'la foto del borrador se sigue viendo'); await guardar(p);
      assert.equal(await p.locator('.fila h3').first().innerText(), 'Short a medio cargar'); assert.equal(await p.locator('#nota').isVisible(), false);
      await boton(p, 0, 'editar').click(); await p.fill('[name=detalle]', 'Cambio que no va'); await p.click('dialog .cerrar'); await p.locator('dialog').last().locator('[type=submit]').click();
      await p.waitForSelector('dialog', { state: 'detached' }); assert.doesNotMatch(await p.locator('.fila').first().innerText(), /no va/);
      await boton(p, 0, 'precio').click(); await p.fill('[name=oferta]', '9000').catch(async () => { await p.click('details.oferta summary'); await p.fill('[name=oferta]', '9000'); });
      await p.click('dialog [type=submit]'); await p.waitForFunction(() => document.querySelector('dialog .error').textContent); assert.match(await texto(p, 'dialog .error'), /menor que el precio/);
      await p.fill('[name=oferta]', '5500'); await guardar(p); assert.match(await boton(p, 0, 'precio').innerText(), /\$5\.500\s*\$7\.000/);
      await tienda(p, s); assert.match(await p.locator('.prod').first().innerText(), /Oferta[\s\S]*\$5\.500[\s\S]*\$7\.000/);
    });
  },

  async 'dos celulares, sin clave y clave vencida'() {
    const s = 'the-prins-calzados';
    await conPagina({}, async (p, x) => {
      await planilla(p, s); const otro = await x.contexto.newPage(); await planilla(otro, s);
      await boton(p, 0, 'stock').click(); await p.click('[data-hay="0"]'); await guardar(p); assert.equal(await boton(p, 0, 'stock').innerText(), 'Agotado');
      await boton(otro, 0, 'precio').click(); await otro.fill('[name=precio]', '1000'); await otro.click('dialog [type=submit]');
      await otro.waitForSelector('.aviso.mal.ver'); assert.match(await texto(otro, '.aviso'), /otro celular/); assert.equal(await boton(otro, 0, 'stock').innerText(), 'Agotado');
      await boton(otro, 0, 'precio').click(); await otro.fill('[name=precio]', '1000'); await guardar(otro);
      await boton(p, 1, 'stock').click(); await p.click('[data-modo=cuenta]'); await p.fill('[name=stock]', '2'); await guardar(p); assert.equal(await boton(p, 1, 'stock').innerText(), 'Quedan 2');
      await tienda(otro, s); assert.match(await otro.locator('.prod').first().innerText(), /Agotado[\s\S]*Preguntar cuándo entra/); assert.match(await otro.locator('.prod').nth(1).innerText(), /Quedan 2/);
      await p.click('#mas'); await p.click('[data-op=cerrar]'); await p.click('dialog [type=submit]'); await p.waitForFunction(() => !document.querySelector('#nota').hidden);
      assert.match(await texto(p, '#nota'), /link privado/); assert.equal(await p.locator('button.toque').count(), 0); assert.equal(await p.locator('#fija').isVisible(), false); await foto(p, 'sin-clave');
      await p.goto('about:blank'); await p.goto(`${web(s)}/gestion#editar=${'A'.repeat(43)}`); await p.waitForFunction(() => !document.querySelector('#nota').hidden); assert.match(await texto(p, '#nota'), /ya no sirve/);
    });
  },

  async 'lista privada con todas las páginas'() {
    await conPagina({}, async (p, x) => {
      await x.contexto.route(/^https:\/\/([a-z0-9-]+)\.vercel\.app\/img\/icono\.svg$/, r => {
        const f = `${__dirname}/../../${new URL(r.request().url()).hostname.split('.')[0]}/img/icono.svg`;
        return fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'image/svg+xml' }) : r.abort();
      });
      const casa = process.env.PLANILLA_LOCAL || 'http://localhost:8787';
      await p.goto(`${casa}/mis-paginas#clave=${maestra}`); await p.waitForSelector('.negocio');
      assert.equal(p.url(), `${casa}/mis-paginas`, 'la clave no queda a la vista en la dirección');
      const n = await p.locator('.negocio').count(); assert.ok(n >= 5); assert.match(await texto(p, '#cuenta'), new RegExp(`^${n} páginas`));
      await foto(p, 'mis-paginas');
      await p.fill('#buscar', 'the prins'); assert.equal(await p.locator('.negocio').count(), 1);
      assert.equal(await p.locator('.negocio a', { hasText: 'Abrir su planilla' }).getAttribute('href'), `https://the-prins-calzados.vercel.app/gestion#editar=${clave(maestra, 'the-prins-calzados')}`);
      const m = decodeURIComponent(await p.locator('.negocio [data-manda]').getAttribute('href')); assert.match(m, /^https:\/\/wa\.me\/549\d+\?text=Hola![\s\S]*https:\/\/the-prins-calzados\.vercel\.app\//); assert.doesNotMatch(m, /editar=/, 'la muestra no lleva la clave');
      await p.fill('#buscar', 'la nuova casa'); assert.match(decodeURIComponent(await p.locator('.negocio [data-manda]').getAttribute('href')), /Vi la página de La Nuova Casa y les armé una nueva de muestra, gratis: https:\/\/la-nuova-casa\.vercel\.app\//); await p.fill('#buscar', 'the prins');
      await p.selectOption('.negocio select', 'respondio'); await p.waitForSelector('.aviso.ver'); await p.reload(); await p.waitForSelector('.negocio');
      await p.click('[data-filtro=respondio]'); assert.equal(await p.locator('.negocio').count(), 1); await p.selectOption('.negocio select', ''); await p.waitForSelector('.aviso.ver');
      await p.evaluate(() => localStorage.clear()); await p.goto('about:blank'); await p.goto(`${casa}/mis-paginas`); await p.waitForTimeout(200); assert.match(await texto(p, '#arranque'), /link privado/);
      await p.goto('about:blank'); await p.goto(`${casa}/mis-paginas#clave=${'B'.repeat(43)}`); await p.waitForSelector('#arranque button'); assert.match(await texto(p, '#arranque'), /no es válido/); assert.equal(await p.locator('.negocio').count(), 0);
    });
  },

  async 'perfumería: precios, stock, producto nuevo y mínimo por mayor'() {
    const s = 'arabia-perfum'; const tarjeta = id => `[data-producto="${id}"]`;
    await conPagina({}, async p => {
      await p.goto(`${web(s)}/`); await p.waitForTimeout(500); const intacta = await p.locator('[data-grilla]').innerHTML(); assert.match(intacta, /data-producto="khamrah-waha"/);
      await planilla(p, s); assert.equal(await p.locator('.fila').count(), 14);
      const fila = n => p.locator('.fila', { hasText: n }).first(); const abrirBoton = (n, que) => fila(n).locator(`.toque[data-que=${que}]`).click();
      await abrirBoton('Khamrah Waha', 'precio'); await p.fill('[name=precio]', '70000'); await p.fill('[name=precioMayor]', '55500'); await guardar(p);
      await abrirBoton('Vulcan Feu', 'stock'); await p.click('[data-hay="0"]'); await guardar(p);
      await abrirBoton('Yara', 'stock'); await p.click('[data-modo=cuenta]'); await p.fill('[name=stock]', '2'); await guardar(p);
      await p.click('#mas'); await p.click('[data-op=ajustes]'); assert.equal(await p.locator('[name=mayorDesde]').inputValue(), '6'); assert.equal(await p.locator('[name=mayorComo]').first().isVisible(), false);
      await p.fill('[name=mayorDesde]', '10'); await p.fill('[name=aviso]', 'Llegaron los árabes nuevos'); await guardar(p);
      await p.click('#nuevo'); await p.fill('[name=nombre]', 'Bruma corporal'); await p.fill('[name=precio]', '12000'); await p.fill('[name=categoria]', 'Brumas'); await p.fill('#talle-nuevo', '100 ml, 200 ml'); await p.click('#sumar-talle'); await p.click('[data-talle="1"]'); await guardar(p);
      await p.goto('about:blank'); await p.goto(`${web(s)}/`); await p.waitForSelector('[data-aviso-negocio]');
      assert.equal(await p.locator('[data-producto]').count(), 15); assert.match(await texto(p, '[data-aviso-negocio]'), /árabes nuevos/);
      assert.match(await texto(p, tarjeta('khamrah-waha')), /\$70\.000[\s\S]*\$55\.500/); assert.match(await texto(p, '.destacado .precios'), /\$70\.000/);
      assert.match(await texto(p, tarjeta('vulcan-feu')), /agotado/i); assert.equal(await p.locator(`${tarjeta('vulcan-feu')} [data-agregar-rapido]`).count(), 0); assert.match(await texto(p, tarjeta('yara')), /quedan 2/i);
      assert.match(await p.locator('.beneficio').first().innerText(), /desde 10 unidades/i); assert.match(await texto(p, '.pie__min'), /10 unidades/); assert.doesNotMatch(await p.locator('main').innerText(), /\b6 unidades/);
      assert.match(await texto(p, '[data-chips="categoria"]'), /Brumas\s+1/); await p.click('[data-chips="categoria"] [data-valor="Brumas"]'); assert.equal(await p.locator('[data-producto]:visible').count(), 1); await foto(p, 'perfumeria-brumas');
      await p.locator('[data-producto]:visible [data-agregar-rapido]').click(); await p.waitForSelector('[data-modal=vista][open]'); assert.match(await texto(p, '[data-v-opciones]'), /100 ml[\s\S]*200 ml[\s\S]*No hay/); await p.click('[data-v-mas="100 ml"]'); await foto(p, 'perfumeria-opciones'); await p.click('[data-v-agregar]'); await p.waitForTimeout(900);
      await p.click('[data-chips="categoria"] [data-valor=""]'); await p.click(`${tarjeta('yara')} [data-ver] >> nth=0`); await p.waitForSelector('[data-modal=vista][open]'); await p.click('[data-v-mas="_"]'); assert.equal(await p.locator('[data-v-mas="_"]').isDisabled(), true, 'no deja pedir más de lo que hay'); await p.click('[data-v-agregar]'); await p.waitForTimeout(900);
      await p.click(`${tarjeta('khamrah-waha')} [data-ver] >> nth=0`); await p.fill('[data-v-cant="_"]', '7'); await p.click('[data-v-agregar]'); await p.waitForTimeout(900);
      await p.click('[data-barra] button'); await p.waitForSelector('[data-modal=carrito][open]'); await p.waitForTimeout(300); await foto(p, 'perfumeria-pedido');
      assert.match(await texto(p, '[data-progreso-texto]'), /precio mayorista/i); assert.match(await texto(p, '[data-c-lista]'), /7 × \$55\.500/);
      await planilla(p, s); await abrirBoton('Yara', 'stock'); await p.click('[data-modo=hay]').catch(() => {}); await p.click('[data-hay="0"]'); await guardar(p); await p.goto(`${web(s)}/`); await p.waitForSelector('[data-aviso-negocio]'); assert.match(await texto(p, '[data-barra]'), /8 unidades/, 'sale del pedido lo que se terminó');
    });
  },

  async 'perfumería con promos por cantidad'() {
    const s = 'adonai-parfum';
    await conPagina({}, async p => {
      await planilla(p, s); await p.click('#mas'); await p.click('[data-op=precios]'); await p.fill('[name=porcentaje]', '20'); await guardar(p); assert.equal(await boton(p, 0, 'precio').innerText(), '$24.000');
      await p.click('#mas'); await p.click('[data-op=ajustes]'); assert.equal(await p.inputValue('[name=pago0]'), '35.000'); await foto(p, 'promos');
      await p.fill('[name=pago0]', '42000'); await p.fill('[name=cant1]', ''); await p.click('dialog [type=submit]'); assert.match(await texto(p, 'dialog [data-error]'), /cuántas unidades/); await p.fill('[name=cant1]', '3'); await p.fill('[name=pago1]', '60000'); await guardar(p);
      await p.goto('about:blank'); await p.goto(`${web(s)}/`); await p.waitForFunction(() => /24\.000/.test(document.querySelector('.bajada').textContent));
      assert.match(await texto(p, '.portada .bajada, .bajada >> nth=0'), /\$24\.000 cada uno, 2 por \$42\.000 o 3 por \$60\.000/); assert.doesNotMatch(await p.locator('body').innerText(), /\$(20|35|50)\.000/, 'no queda ningún precio viejo a la vista');
      for (const i of [0, 1]) { await p.locator('[data-agregar-rapido]').nth(i).click(); await p.waitForTimeout(800); }
      assert.match(await texto(p, '[data-barra]'), /\$42\.000/); await foto(p, 'perfumeria-promo');
    });
  },

  async 'mayorista: compra mínima, cuadros de categoría y más de 24 productos'() {
    const s = 'gogobe'; const cuadro = n => p1.locator('.cat', { hasText: n }); let p1;
    await conPagina({}, async p => {
      p1 = p; await tienda(p, s); assert.match(await texto(p, '#t-avisos'), /Compra mínima: \$60\.000/);
      assert.equal(await p.locator('.prod').count(), 24); await p.click('#t-mas'); assert.equal(await p.locator('.prod').count(), 28); assert.equal(await p.locator('#t-mas').count(), 0);
      assert.match(await cuadro('Remeras').innerText(), /5 modelos/); await cuadro('Remeras').click(); assert.equal(await p.locator('.prod').count(), 5);
      assert.equal(await p.locator('.t-cats [aria-pressed=true]').innerText(), 'Remeras'); await p.waitForFunction(() => Math.abs(document.querySelector('#productos').getBoundingClientRect().top) < 160);
      await p.locator('.prod-abrir').first().click(); await p.waitForSelector('.t-ficha');
      if (await p.locator('.t-talles').count()) await p.locator('.t-talles [data-suma="1"]:not([disabled])').first().click();
      if (await p.locator('.t-colores').count()) await p.locator('.t-colores label').first().click();
      await p.click('#t-sumar'); await p.click('#t-barra'); await p.waitForSelector('.t-linea'); await foto(p, 'mayorista-minimo');
      assert.match(await texto(p, '.t-total'), /La compra mínima es de \$60\.000\. Te faltan \$\d/);
      await planilla(p, s); await p.click('#mas'); await p.click('[data-op=ajustes]'); assert.equal(await p.inputValue('[name=minimo]'), '60.000');
      await p.fill('[name=minimo]', '0'); await p.click('dialog [type=submit]'); assert.match(await texto(p, 'dialog [data-error]'), /compra mínima/); await foto(p, 'mayorista-ajustes');
      await p.fill('[name=minimo]', '5000'); await guardar(p);
      await p.fill('#buscar', 'short'); assert.equal(await p.locator('.fila').count(), 1); await boton(p, 0, 'editar').click(); await p.click('.llave'); await guardar(p);
      await tienda(p, s); assert.match(await texto(p, '#t-avisos'), /Compra mínima: \$5\.000/); assert.equal(await cuadro('Shorts').isVisible(), false, 'una categoría sin productos no se muestra');
      await p.click('#t-barra'); await p.waitForSelector('.t-linea'); assert.doesNotMatch(await texto(p, '.t-total'), /compra mínima/);
      await planilla(p, s); await p.click('#mas'); await p.click('[data-op=ajustes]'); await p.fill('[name=minimo]', ''); await guardar(p); await tienda(p, s); assert.equal(await p.locator('.t-aviso-minimo').count(), 0);
    });
  },

  async 'muebles: medidas, consulta sin precio y precio nuevo'() {
    const s = 'la-nuova-casa'; const mesa = 'Mesa Vintage rectangular';
    await conPagina({}, async p => {
      await tienda(p, s); await p.fill('#t-filtros input', mesa); const t = p.locator('.prod', { hasText: mesa });
      assert.match(await t.innerText(), /1,20 x 0,80 m · 1,40 x 0,80 m · 1,60 x 0,90 m[\s\S]*Pedir precio/);
      await t.locator('.prod-abrir').click(); await p.waitForSelector('.t-ficha'); assert.match(await texto(p, '.t-ficha .t-titulo'), /Elegí medida y cantidad/);
      await p.click('#t-sumar'); assert.match(await texto(p, '.t-error'), /al menos una medida/);
      await p.locator('.t-talles [data-suma="1"]').nth(1).click(); await p.click('#t-sumar'); assert.match(await texto(p, '.t-error'), /Elegí la terminación/);
      await p.click('.t-colores label >> nth=2'); await foto(p, 'muebles-medidas'); await p.click('#t-sumar'); await p.waitForSelector('#t-barra');
      assert.match(await texto(p, '#t-barra'), /Ver mi consulta[\s\S]*1 unidad[\s\S]*A consultar/); await p.click('#t-barra'); await p.waitForSelector('.t-linea'); assert.equal(await texto(p, '#t-titulo-pedido'), 'Mi consulta');
      const m = decodeURIComponent(await p.getAttribute('#t-enviar', 'href')); await foto(p, 'muebles-consulta');
      assert.match(m, /Quiero pedir precio de esto en La Nuova Casa:\n\n• 1 x Mesa Vintage rectangular \(1,40 x 0,80 m, Lustre negro\): consultar precio\n\n¿Me pasan precio y tiempo de entrega\?$/);
      await planilla(p, s); await p.fill('#buscar', mesa); assert.equal(await p.locator('.fila').count(), 1);
      await boton(p, 0, 'stock').click(); await p.click('[data-talle="0"]'); await foto(p, 'muebles-stock'); await guardar(p); assert.equal(await boton(p, 0, 'stock').innerText(), 'Falta la 1,20 x 0,80 m');
      await boton(p, 0, 'precio').click(); await p.fill('[name=precio]', '350000'); await p.click('[name=desde]'); await foto(p, 'muebles-precio'); await guardar(p); assert.equal(await boton(p, 0, 'precio').innerText(), 'desde $350.000');
      await boton(p, 0, 'editar').click(); assert.match(await texto(p, '.ficha'), /Medidas/); await p.fill('#talle-nuevo', '1,80 x 0,90 m; 2,00 x 1,00 m'); await p.click('#sumar-talle'); assert.equal(await p.locator('#talles .quitable').count(), 5); await foto(p, 'muebles-ficha'); await guardar(p);
      await tienda(p, s); await p.fill('#t-filtros input', mesa); assert.match(await t.innerText(), /4 medidas[\s\S]*desde[\s\S]*\$350\.000[\s\S]*Elegir y pedir/); await p.click('#t-barra'); await p.waitForSelector('.t-linea');
      assert.match(decodeURIComponent(await p.getAttribute('#t-enviar', 'href')), /\(1,40 x 0,80 m, Lustre negro\): desde \$350\.000\n\nTotal: desde \$350\.000/);
    });
  },

  async 'computadora y muchos productos'() {
    const s = 'calzados-lemon';
    await conPagina({ ancho: 1280, alto: 860, celular: false, escala: 1 }, async p => {
      await planilla(p, s);
      await p.evaluate(async k => {
        for (let i = 1; i <= 12; i += 1) {
          await fetch('/api/gestion', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k }, body: JSON.stringify({ accion: 'guardar', producto: { nombre: `Bota modelo ${i}`, detalle: 'Cuero, taco bajo', precio: 30000 + i * 1000, categoria: i % 2 ? 'Botas' : 'Sandalias', talles: [{ t: '37' }, { t: '38', s: 0 }], colores: ['Negro'], fotos: [] } }) });
        }
      }, clave(maestra, s));
      await p.reload(); await p.waitForSelector('.fila'); assert.equal(await p.locator('.fila').count(), 15); await foto(p, 'pc-planilla');
      await p.fill('#buscar', 'bota modelo 12'); assert.equal(await p.locator('.fila').count(), 1); await p.fill('#buscar', '');
      await p.selectOption('#categoria', 'Botas'); assert.equal(await p.locator('.fila').count(), 6);
      await tienda(p, s); assert.equal(await p.locator('.prod').count(), 15); await p.fill('#t-filtros input', 'MODELO 3'); assert.equal(await p.locator('.prod').count(), 1); await p.fill('#t-filtros input', '');
      await p.click('.t-cats button >> nth=1'); assert.ok(await p.locator('.prod').count() < 15); await p.evaluate(() => document.querySelector('#t-arriba').scrollIntoView()); await foto(p, 'pc-tienda');
    });
  },
};

(async () => {
  const cuales = Object.entries(partes).filter(([n]) => !solo || n.includes(solo)); let mal = 0;
  await Promise.all(cuales.map(async ([nombre, f]) => {
    try { await f(); console.log(`ok   ${nombre}`); } catch (error) { mal += 1; console.log(`MAL  ${nombre}\n     ${String(error.stack).split('\n').filter(l => !/node:|node_modules/.test(l)).slice(0, 7).join('\n     ')}`); }
  }));
  console.log(mal ? `\n${mal} con problemas` : `\n${cuales.length} recorridos bien`); process.exit(mal ? 1 : 0);
})();
