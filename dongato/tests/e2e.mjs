// Pruebas de punta a punta de la página de Don Gato.
// Uso:  (cd dongato && python3 -m http.server 8765)   y en otra terminal:   node dongato/tests/e2e.mjs
// Variable opcional BASE para probar otro archivo (por ejemplo la versión de un solo archivo).
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const AQUI = path.dirname(new URL(import.meta.url).pathname);
const LIB = require(path.join(AQUI, '../api/_lib.js'));
const FIXTURE = JSON.parse(fs.readFileSync(path.join(AQUI, 'catalogo-prueba.json'), 'utf8'));
const FOTO = fs.readFileSync(path.join(AQUI, '../fotos/portada.webp'));
// REAL=1 usa la planilla de verdad (para probar el sitio publicado); si no, datos guardados.
const REAL = process.env.REAL === '1';

const BASE = process.env.BASE || 'http://localhost:8765/index.html';
const TZ = 'America/Argentina/Buenos_Aires';
let ok = 0;
const fallas = [];
function check(cond, nombre, extra = '') {
  if (cond) { ok++; console.log('  ✔', nombre); }
  else { fallas.push(nombre); console.log('  ✘', nombre, extra ? '→ ' + extra : ''); }
}
const textoWA = url => new URL(url).searchParams.get('text');

// Precios de prueba (la planilla real los tiene vacíos hasta que Don Gato pase la lista)
const PRECIOS = { 'rc-mini': [45000, 52000], 'collares-hund': [8500, null], 'fuente-agua': [23990, null] };
function conPrecios(d) {
  for (const [id, [precio, anterior]] of Object.entries(PRECIOS)) {
    const p = d.productos.find(x => x.i === id);
    if (!p) throw new Error('No encontré el producto ' + id);
    p.$ = precio; if (anterior) p.a = anterior;
  }
  return d;
}

async function contexto(browser, { ancho = 375, alto = 812, movil = true, precios = false, zona = TZ, sinLogo = false, catalogo = null, apiFalla = false, cambiar = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: ancho, height: alto }, isMobile: movil, hasTouch: movil, timezoneId: zona, locale: 'es-AR' });
  const wa = [];
  await ctx.route('https://wa.me/**', r => { wa.push(r.request().url()); r.fulfill({ contentType: 'text/html', body: '<p>whatsapp</p>' }); });
  await ctx.route(/google\.com\/maps/, r => r.fulfill({ contentType: 'text/html', body: '<p>mapa</p>' }));
  if (sinLogo) await ctx.route(/logo\.png$/, r => r.abort());
  if (!REAL || precios || catalogo || apiFalla || cambiar) {
    await ctx.route(/\/api\/catalogo/, async r => {
      if (apiFalla) return r.fulfill({ status: 502, contentType: 'application/json', body: '{"error":"caída"}' });
      let d = catalogo ? JSON.parse(JSON.stringify(catalogo)) : (REAL ? await (await r.fetch()).json() : JSON.parse(JSON.stringify(FIXTURE)));
      if (precios) d = conPrecios(d);
      if (cambiar) cambiar(d);
      r.fulfill({ contentType: 'application/json', body: JSON.stringify(d) });
    });
  }
  if (!REAL) await ctx.route(/\/api\/foto/, r => r.fulfill({ contentType: 'image/webp', body: FOTO }));
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  return { ctx, page, wa, errores };
}

async function ir(page, url = BASE) {
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('#grilla .card[data-id]', { timeout: 20000 });
}

const browser = await chromium.launch();

// ---------------------------------------------------------------------------
console.log('\n1. Carga, datos para Google y sin scroll horizontal');
{
  const { ctx, page, errores } = await contexto(browser);
  await ir(page);
  check(errores.length === 0, 'sin errores de JavaScript', errores.join(' | '));
  const ld = await page.$eval('script[type="application/ld+json"]', s => JSON.parse(s.textContent));
  check(ld['@type'].includes('VeterinaryCare') && ld['@type'].includes('PetStore'), 'JSON-LD con VeterinaryCare y PetStore');
  check(ld.telephone.includes('4216-5130') && ld.address.streetAddress === 'Calle 12 4842' && ld.sameAs[0].includes('dongatobegui'), 'JSON-LD con teléfono, dirección e Instagram');
  check(ld.openingHoursSpecification.length === 3, 'JSON-LD con horarios');
  check(/veterinaria/i.test(await page.title()) && /berazategui/i.test(await page.title()), 'título con "veterinaria" y "Berazategui"');
  check(await page.$eval('meta[property="og:image"]', m => !!m.content), 'Open Graph con imagen');
  check(await page.$$eval('img', imgs => imgs.every(i => i.hasAttribute('alt'))), 'todas las imágenes tienen texto alternativo');
  const sinAlt = await page.$$eval('img', imgs => imgs.filter(i => i.alt === '' && !i.closest('.pie__marca') && !i.closest('.item')).length);
  check(sinAlt === 0, 'las imágenes con contenido tienen alt descriptivo', String(sinAlt));
  await ctx.close();

  for (const ancho of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440]) {
    const { ctx, page } = await contexto(browser, { ancho, movil: ancho < 768 });
    await ir(page);
    // abrir todo lo que puede ensanchar: ver más, preguntas
    await page.click('#ver-mas');
    const res = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const fuera = [];
      for (const el of document.querySelectorAll('body *')) {
        if (el.closest('.chips') || el.closest('[hidden]') || el.closest('.sr-only') || el.classList.contains('saltar')) continue;
        const r = el.getBoundingClientRect();
        if (r.width && r.right > w + 1) fuera.push(el.tagName + '.' + el.className);
      }
      return { sw: document.documentElement.scrollWidth, w, fuera: fuera.slice(0, 5) };
    });
    check(res.sw <= res.w && res.fuera.length === 0, `sin scroll horizontal a ${ancho} px`, JSON.stringify(res));
    await ctx.close();
  }
}

// ---------------------------------------------------------------------------
console.log('\n2. Carrito: suma, se guarda, mensaje de pedido y repetir último pedido');
{
  const { ctx, page, wa, errores } = await contexto(browser, { precios: true });
  await ir(page);
  const card = id => page.locator(`.card[data-id="${id}"]`);
  check(await card('rc-mini').locator('.badge--oferta').count() === 1, 'producto con precio anterior muestra la etiqueta Oferta');
  check((await card('rc-mini').locator('.precio').innerText()).includes('$45.000'), 'precio grande con formato $45.000');
  check((await card('rc-mini').locator('.precio-anterior').innerText()).includes('$52.000'), 'precio anterior tachado');
  check(await card('rc-mini').locator('.precio-anterior').evaluate(e => getComputedStyle(e).textDecorationLine.includes('line-through')), 'el precio anterior está tachado');

  await card('rc-mini').getByRole('button', { name: /Agregar/ }).click();
  await card('collares-hund').getByRole('button', { name: /Agregar/ }).click();
  await card('collares-hund').getByRole('button', { name: /Sumar uno/ }).click();
  await card('fuente-agua').getByRole('button', { name: /Agregar/ }).click();
  check(await page.locator('#burbuja').innerText() === '4', 'el ícono del carrito muestra 4 productos');
  check(await card('collares-hund').locator('output').innerText() === '2', 'botones + y − cambian la cantidad en la tarjeta');
  check(await page.locator('#barra-pedido').isVisible(), 'aparece la barra "Ver mi pedido" abajo');
  check((await page.locator('#barra-total').innerText()) === '$85.990', 'la barra muestra el total $85.990', await page.locator('#barra-total').innerText());

  await page.reload({ waitUntil: 'load' });
  check(await page.locator('#burbuja').innerText() === '4', 'el carrito se guarda al recargar la página');

  await page.click('#abrir-carrito');
  check(await page.locator('#carrito-panel').isVisible(), 'el carrito se abre');
  check(await page.locator('#carrito-lista .item').count() === 3, 'el carrito muestra 3 productos');
  check((await page.locator('.resumen__total').innerText()).includes('$85.990'), 'total $85.990 (45.000 + 2 × 8.500 + 23.990)');
  check((await page.locator('#carrito-lista .item').nth(1).locator('.item__subtotal').innerText()).includes('$17.000'), 'subtotal del collar x2 = $17.000');
  check((await page.locator('#carrito-lista .item').nth(1).locator('.item__foto').count()) === 1, 'cada producto con foto chica');

  // restar y volver a sumar desde el carrito
  await page.locator('#carrito-lista .item').nth(1).getByRole('button', { name: /Restar uno/ }).click();
  check((await page.locator('.resumen__total').innerText()).includes('$77.490'), 'restar en el carrito recalcula el total ($77.490)');
  await page.locator('#carrito-lista .item').nth(1).getByRole('button', { name: /Sumar uno/ }).click();
  check((await page.locator('.resumen__total').innerText()).includes('$85.990'), 'sumar en el carrito recalcula el total');

  // validación
  await page.click('#enviar-pedido');
  check(await page.locator('#p-nombre').getAttribute('aria-invalid') === 'true', 'pide el nombre antes de enviar');
  check(wa.length === 0, 'no manda nada si faltan datos');

  await page.fill('#p-nombre', 'Ana');
  await page.fill('#p-direccion', '14 N° 4520');
  await page.fill('#p-entre', '148 y 149');
  await page.fill('#p-barrio', 'Centro');
  await page.check('#p-pago input[value="Transferencia"]');
  await page.fill('#p-comentario', 'tocar timbre 2B');
  await Promise.all([page.waitForURL(/wa\.me/), page.click('#enviar-pedido')]);
  const esperado = [
    'Hola Don Gato! Quiero hacer este pedido 🐾',
    '• 1 x Royal Canin Alimento seco línea Mini (Bolsas de 3 kg en adelante) — $45.000',
    '• 2 x Hund Collares (Lisos, coloridos y estampados) — $17.000',
    '• 1 x Fuente de agua (Silenciosa · mantiene el agua en movimiento) — $23.990',
    'Total: $85.990',
    'Nombre: Ana',
    'Dirección: 14 N° 4520 (entre 148 y 149), barrio Centro',
    'Pago: Transferencia',
    'Comentario: tocar timbre 2B'
  ].join('\n');
  check(wa.length === 1 && wa[0].startsWith('https://wa.me/5491142165130?text='), 'abre wa.me/5491142165130');
  check(textoWA(wa[0]) === esperado, 'el mensaje del pedido sale bien armado', '\n' + textoWA(wa[0] || 'https://x/?text='));
  console.log('\n' + textoWA(wa[0]).split('\n').map(l => '      ' + l).join('\n') + '\n');

  // volver (como cuando la persona vuelve de WhatsApp)
  await ir(page);
  check(await page.locator('#burbuja').innerText() === '0', 'después de mandar el pedido el carrito queda vacío');
  check(await page.locator('#repetir').isVisible(), 'aparece "Repetir mi último pedido" arriba del catálogo');
  await page.click('#repetir-boton');
  check(await page.locator('#burbuja').innerText() === '4', '"Repetir mi último pedido" carga el carrito (4 productos)');
  check(await page.locator('#carrito-lista .item').count() === 3 && (await page.locator('.resumen__total').innerText()).includes('$85.990'), 'el pedido repetido tiene los mismos 3 productos y total');
  check(await page.inputValue('#p-nombre') === 'Ana' && await page.inputValue('#p-barrio') === 'Centro', 'recuerda nombre y dirección para la próxima');
  check(errores.length === 0, 'sin errores de JavaScript en todo el flujo', errores.join(' | '));
  await ctx.close();
}

// ---------------------------------------------------------------------------
console.log('\n3. Pedido con precios a confirmar y botones de consulta');
{
  const { ctx, page, wa } = await contexto(browser);
  await ir(page);
  check(await page.locator('.card[data-id="rc-mini"] .sin-precio').innerText() === 'Precio a confirmar', 'sin precio cargado dice "Precio a confirmar"');
  const consultar = await page.locator('.card[data-id="rc-mini"] .btn-consultar').getAttribute('href');
  check(textoWA(consultar) === 'Hola Don Gato! Quería consultar por: Royal Canin Alimento seco línea Mini (Bolsas de 3 kg en adelante)', 'botón Consultar con el mensaje del producto', textoWA(consultar));
  const flotante = await page.locator('#wa-flotante').getAttribute('href');
  check(textoWA(flotante) === 'Hola Don Gato! Tengo una consulta', 'botón flotante de WhatsApp con "Hola Don Gato! Tengo una consulta"');
  await page.locator('.card[data-id="rc-mini"]').getByRole('button', { name: /Agregar/ }).click();
  await page.locator('#barra-pedido').click();
  check((await page.locator('.resumen__total').innerText()).includes('A confirmar'), 'total "A confirmar" si no hay precios');
  check(await page.locator('#carrito-minimo').isHidden(), 'sin monto mínimo cargado no muestra nada de mínimo');
  await page.fill('#p-nombre', 'Juan');
  await page.fill('#p-direccion', '21 N° 3900');
  await page.fill('#p-barrio', 'Hudson');
  await page.check('#p-pago input[value="Efectivo"]');
  await Promise.all([page.waitForURL(/wa\.me/), page.click('#enviar-pedido')]);
  const t = textoWA(wa[0]);
  check(t.includes('• 1 x Royal Canin Alimento seco línea Mini (Bolsas de 3 kg en adelante) — precio a confirmar') && t.includes('Total: a confirmar') && t.includes('Dirección: 21 N° 3900, barrio Hudson') && !t.includes('Comentario'), 'mensaje con precio a confirmar, sin "entre" ni comentario vacíos', '\n' + t);
  await ctx.close();
}

// ---------------------------------------------------------------------------
console.log('\n4. Turnos por WhatsApp');
{
  const { ctx, page, wa } = await contexto(browser);
  await ir(page);
  await page.click('.portada a[href="#turnos"]');
  check(await page.locator('#t-dia').count() === 0, 'sin día ni horario: las opciones las pasa Don Gato por WhatsApp');
  check((await page.locator('label[for="t-nombre"]').innerText()) === 'Nombre y apellido', 'pide nombre y apellido');
  await page.click('#form-turno button[type="submit"]');
  check(await page.locator('#t-nombre').getAttribute('aria-invalid') === 'true' && wa.length === 0, 'el turno pide los datos obligatorios');
  check(await page.evaluate(() => document.activeElement.id) === 't-nombre', 'el foco va al primer dato que falta');
  await page.fill('#t-nombre', 'Ana Gómez');
  await page.fill('#t-mascota', 'Lola');
  await page.selectOption('#t-especie', 'Perro');
  await page.check('input[name="motivo"][value="Vacuna"]');
  await page.fill('#t-comentario', 'le toca la antirrábica');
  await Promise.all([page.waitForURL(/wa\.me/), page.click('#form-turno button[type="submit"]')]);
  const esperado = [
    'Hola Don Gato! Quiero pedir un turno 🐾',
    'Nombre: Ana Gómez',
    'Mascota: Lola (especie: perro)',
    'Motivo: Vacuna',
    'Comentario: le toca la antirrábica',
    '¿Qué días y horarios tienen?'
  ].join('\n');
  check(wa.length === 1 && textoWA(wa[0]) === esperado, 'el mensaje del turno sale bien armado', '\n' + (wa[0] ? textoWA(wa[0]) : ''));
  console.log('\n' + textoWA(wa[0]).split('\n').map(l => '      ' + l).join('\n') + '\n');
  await ctx.close();
}

// ---------------------------------------------------------------------------
console.log('\n5. Abierto ahora / Cerrado ahora');
{
  const casos = [
    ['2026-11-25T10:00:00-03:00', TZ, true, 'Abierto ahora · cierra a las 13 h', 'miércoles 10:00'],
    ['2026-11-25T12:45:00-03:00', TZ, true, 'Abierto ahora · cierra en 15 min', 'miércoles 12:45'],
    ['2026-11-25T14:00:00-03:00', TZ, false, 'Cerrado ahora · abre hoy a las 16 h', 'miércoles 14:00'],
    ['2026-11-25T17:30:00-03:00', TZ, true, 'Abierto ahora · cierra a las 19 h', 'miércoles 17:30'],
    ['2026-11-25T20:00:00-03:00', TZ, false, 'Cerrado ahora · abre mañana a las 9 h', 'miércoles 20:00'],
    ['2026-11-28T11:00:00-03:00', TZ, true, 'Abierto ahora · cierra a las 13 h', 'sábado 11:00'],
    ['2026-11-28T15:00:00-03:00', TZ, false, 'Cerrado ahora · abre el lunes a las 9 h', 'sábado 15:00'],
    ['2026-11-29T11:00:00-03:00', TZ, false, 'Cerrado ahora · abre mañana a las 9 h', 'domingo 11:00'],
    ['2026-11-30T08:30:00-03:00', TZ, false, 'Cerrado ahora · abre hoy a las 9 h', 'lunes 8:30'],
    ['2026-11-25T10:00:00-03:00', 'Europe/Madrid', true, 'Abierto ahora · cierra a las 13 h', 'celular con otra zona horaria']
  ];
  for (const [fecha, zona, abierto, texto, nombre] of casos) {
    const { ctx, page } = await contexto(browser, { zona });
    await page.clock.setFixedTime(new Date(fecha));
    await ir(page);
    const t = await page.locator('#estado-portada .estado__texto').innerText();
    const clase = await page.locator('#estado-portada').evaluate(e => e.classList.contains('abierto'));
    check(t === texto && clase === abierto, `${nombre} → "${texto}"`, t);
    await ctx.close();
  }
}

// ---------------------------------------------------------------------------
console.log('\n6. Filtros, buscador y "Ver más"');
{
  const { ctx, page, errores } = await contexto(browser);
  await ir(page);
  check(await page.locator('#grilla .card').count() === 12, 'arranca mostrando 12 productos');
  await page.click('#ver-mas');
  check(await page.locator('#grilla .card').count() === 24, '"Ver más" suma 12 productos');
  await page.click('#especies-botones [data-especie="gato"]');
  const especies = await page.$$eval('#grilla .card', cs => cs.map(c => c.dataset.id));
  const todosGato = await page.evaluate(ids => ids.every(id => { const p = PRODUCTOS.find(x => x.id === id); return [].concat(p.especie).includes('gato'); }), especies);
  check(especies.length > 0 && todosGato, '"¿Para quién comprás?" → Gatos filtra el catálogo');
  check(await page.locator('#chips-especie [data-especie="gato"]').getAttribute('aria-pressed') === 'true', 'el filtro de especie queda marcado');
  await page.click('#chips-categoria [data-categoria="rascadores"]');
  const cats = await page.$$eval('#grilla .card', cs => cs.map(c => c.dataset.id));
  check(cats.length === 4 && cats.every(id => id.startsWith('rascador')), 'filtro por categoría Rascadores (4 productos)', cats.join(','));
  await page.click('#limpiar');
  await page.fill('#buscar', 'piedras');
  await page.waitForTimeout(400);
  const piedras = await page.$$eval('#grilla .card', cs => cs.map(c => c.dataset.id));
  check(piedras.length >= 3 && piedras.every(id => /litera|bano|alfombra/.test(id)), 'buscar "piedras" muestra literas y afines', piedras.join(','));
  await page.fill('#buscar', 'royal canin');
  await page.waitForTimeout(400);
  check(await page.locator('#grilla .card').count() === 3, 'buscar "royal canin" (sin tildes ni mayúsculas) encuentra 3');
  await page.fill('#buscar', 'xyzabc');
  await page.waitForTimeout(400);
  check(await page.locator('#vacio').isVisible() && textoWA(await page.locator('#vacio a').getAttribute('href')) === 'Hola Don Gato! ¿Tienen xyzabc?', 'sin resultados ofrece preguntar por WhatsApp');
  await page.fill('#buscar', '');
  await page.waitForTimeout(400);
  check(await page.locator('#chips-especie [data-especie="otros"]').count() === 0 && await page.locator('#especies-botones [data-especie="granja"]').count() === 0, 'solo aparecen las especies que tienen productos');
  check((await page.locator('#especies-botones').innerText()).includes('Pequeños') && (await page.locator('#especies-botones').innerText()).includes('Acuario'), 'usa sus nombres: Pequeños y Acuario');
  await page.click('#chips-especie [data-especie="aves"]');
  check(await page.locator('#grilla .badge--ejemplo').count() === 3, 'aves muestra 3 productos marcados EJEMPLO');
  await page.click('#chips-especie [data-especie="todas"]');
  await page.click('[data-promo-buscar]');
  check(await page.locator('#grilla .card').count() === 3 && await page.inputValue('#buscar') === 'Royal Canin', '"Ver alimentos de la promo" muestra los Royal Canin (sale de la planilla)');
  check(errores.length === 0, 'sin errores de JavaScript', errores.join(' | '));
  await ctx.close();
}

// ---------------------------------------------------------------------------
console.log('\n7. Teclado y accesibilidad');
{
  const { ctx, page } = await contexto(browser, { ancho: 1280, alto: 900, movil: false });
  await ir(page);
  await page.locator('.card[data-id="rc-mini"]').getByRole('button', { name: /Agregar/ }).focus();
  await page.keyboard.press('Enter');
  check(await page.locator('.card[data-id="rc-mini"] output').innerText() === '1', 'se agrega con Enter');
  check(await page.evaluate(() => document.activeElement.dataset.accion) === 'sumar', 'el foco queda en el control de cantidad');
  await page.keyboard.press('Enter');
  check(await page.locator('.card[data-id="rc-mini"] output').innerText() === '2', 'el + funciona con teclado');
  await page.focus('#abrir-carrito');
  await page.keyboard.press('Enter');
  check(await page.locator('#carrito-panel').isVisible(), 'el carrito se abre con Enter');
  check(await page.evaluate(() => document.getElementById('carrito-panel').contains(document.activeElement)), 'el foco entra al carrito');
  let adentro = true;
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    adentro = adentro && await page.evaluate(() => document.getElementById('carrito-panel').contains(document.activeElement));
  }
  check(adentro, 'con Tab el foco no se escapa del carrito');
  await page.locator('#carrito-lista .item').first().getByRole('button', { name: /Restar uno/ }).focus();
  await page.keyboard.press('Enter');
  check(await page.evaluate(() => document.activeElement.dataset.accion === 'restar'), 'el foco no se pierde al cambiar cantidades en el carrito');
  await page.keyboard.press('Escape');
  check(await page.locator('#carrito').isHidden(), 'Escape cierra el carrito');
  check(await page.evaluate(() => document.activeElement.id) === 'abrir-carrito', 'el foco vuelve al botón del carrito');
  const panel = await page.locator('#carrito-panel').evaluate(e => getComputedStyle(e).width);
  check(parseInt(panel) <= 470, 'en la compu el carrito es un panel lateral', panel);
  // tamaños táctiles en el celular
  const { ctx: c2, page: p2 } = await contexto(browser);
  await ir(p2);
  await p2.locator('.card[data-id="rc-mini"]').getByRole('button', { name: /Agregar/ }).click();
  const chicos = await p2.evaluate(() => {
    const sel = 'button, a.btn, .chip, .btn-consultar, .especie, .buscador input, .campo input, .campo select, .opcion span, summary, .pie__links a, .wa-flotante, .btn-carrito';
    return Array.from(document.querySelectorAll(sel)).filter(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && !el.closest('[hidden]') && !el.closest('.sr-only') && r.height < 44;
    }).map(el => el.tagName + '.' + el.className + ':' + Math.round(el.getBoundingClientRect().height));
  });
  check(chicos.length === 0, 'botones y campos de al menos 44 px de alto', chicos.join(', '));
  const posCarrito = await p2.evaluate(async () => {
    document.getElementById('abrir-carrito').click();
    await new Promise(r => setTimeout(r, 350));
    const r = document.getElementById('carrito-panel').getBoundingClientRect();
    return { abajo: Math.round(window.innerHeight - r.bottom), ancho: Math.round(r.width) };
  });
  check(posCarrito.abajo === 0 && posCarrito.ancho === 375, 'en el celular el carrito sube desde abajo', JSON.stringify(posCarrito));
  await c2.close();
  await ctx.close();
}

// ---------------------------------------------------------------------------
console.log('\n8. Logo de respaldo');
{
  const { ctx, page } = await contexto(browser, { sinLogo: true });
  await ir(page);
  await page.waitForTimeout(300);
  check(await page.locator('.logo .logo-texto').isVisible() && (await page.locator('.logo .logo-texto').innerText()).includes('DON GATO'), 'si logo.png no carga aparece "DON GATO" en texto');
  await ctx.close();
}

// ---------------------------------------------------------------------------
console.log('\n9. Con 3.500 productos');
{
  const filas = ['Código,Nombre,Marca,Especie,Categoría,Presentación,Precio'];
  const nombres = ['Alimento perro adulto', 'Piedras sanitarias', 'Pelota de goma', 'Collar regulable', 'Snack dental', 'Alpiste canario', 'Cama moisés'];
  for (let i = 0; i < 3500; i++) filas.push(`A${i},${nombres[i % 7]} ${i},Marca ${i % 40},,,${(i % 20) + 1} kg,"$ ${(1000 + i * 7).toLocaleString('es-AR')}"`);
  const grande = LIB.armarCatalogo({ productos: filas.join('\n') });
  grande.negocio = FIXTURE.negocio; grande.portada = FIXTURE.portada; grande.promos = FIXTURE.promos; grande.servicios = FIXTURE.servicios;
  const { ctx, page, errores } = await contexto(browser, { catalogo: grande });
  const t0 = Date.now();
  await ir(page);
  const carga = Date.now() - t0;
  check((await page.locator('#conteo').innerText()).includes('3.500'), 'muestra "3.500 productos"', await page.locator('#conteo').innerText());
  check(await page.locator('#grilla .card').count() === 12, 'dibuja de a 12 (no los 3.500 juntos)');
  const t1 = Date.now();
  await page.fill('#buscar', 'piedras 99');
  await page.waitForFunction(() => document.querySelectorAll('#grilla .card').length > 0 && document.querySelectorAll('#grilla .card').length < 12);
  const busqueda = Date.now() - t1;
  check(busqueda < 1500, `buscar entre 3.500 tarda poco (${busqueda} ms incluyendo la espera del teclado)`);
  const precio = await page.locator('#grilla .card .precio').first().innerText();
  check(/^\$\d/.test(precio.replace(/\s/g, '').replace('Precio:', '')), 'los precios de la planilla se ven en las tarjetas', precio);
  check(carga < 8000, `la página con 3.500 productos carga en ${carga} ms`);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  check(sw, 'sin scroll horizontal con 3.500 productos');
  check(errores.length === 0, 'sin errores de JavaScript', errores.join(' | '));
  await ctx.close();
}

// ---------------------------------------------------------------------------
console.log('\n10. Si la planilla no responde');
{
  const { ctx, page } = await contexto(browser, { apiFalla: true });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForSelector('#reintentar', { timeout: 20000 });
  check((await page.locator('#vacio').innerText()).includes('No pudimos cargar los productos'), 'sin datos guardados avisa que no cargó');
  check(textoWA(await page.locator('#vacio a').getAttribute('href')) === 'Hola Don Gato! Quiero hacer un pedido', 'ofrece pedir por WhatsApp');
  await ctx.close();
  // con datos guardados de una visita anterior
  const c2 = await contexto(browser);
  await ir(c2.page);
  await c2.ctx.unroute(/\/api\/catalogo/);
  await c2.ctx.route(/\/api\/catalogo/, r => r.fulfill({ status: 502, body: '{}' }));
  await ir(c2.page);
  check(await c2.page.locator('#grilla .card[data-id]').count() === 12, 'con la planilla caída muestra lo último que vio');
  await c2.ctx.close();
}

// ---------------------------------------------------------------------------
console.log('\n11. Lo que se cambia en la planilla se ve en la página');
{
  const cambiar = d => {
    d.portada = { titulo: 'Semana del gato', subtitulo: 'Todo para tu michi', fondo: '#FFE11A', imagen: '/api/foto?id=1iXtNpQA4TvD6O4JhAXOS-KHvvNqrpl6H&w=1200', globo: '' };
    d.promos = [
      { titulo: 'Comedero de regalo', texto: 'Con Royal Canin', detalle: ['Línea Mini'], buscar: 'Royal Canin', boton: 'Ver Royal Canin', hasta: '2026-12-31' },
      { titulo: '2x1 en piedras', texto: 'Llevando dos bolsas', buscar: 'litera' }
    ];
    d.negocio.whatsapp = '5491100000000';
    d.negocio.pagos = ['Efectivo', 'Mercado Pago'];
    d.negocio.horarios[0] = [['10:00', '13:00']];
    d.servicios = [{ nombre: 'Peluquería', icono: '✂️', texto: 'Baño y corte' }];
  };
  const { ctx, page, errores } = await contexto(browser, { cambiar });
  await ir(page);
  check(await page.locator('#portada-titulo').innerText() === 'SEMANA DEL GATO' || (await page.locator('#portada-titulo').textContent()) === 'Semana del gato', 'cambia el título de la portada');
  check(await page.locator('#inicio').evaluate(e => e.classList.contains('portada--clara') && getComputedStyle(e).backgroundColor === 'rgb(255, 225, 26)'), 'fondo amarillo con textos oscuros');
  check((await page.locator('#portada-img').getAttribute('src')).includes('/api/foto?id='), 'la foto de portada sale de Drive');
  check(await page.locator('#portada-globo').isHidden(), 'sin texto sobre la foto, no muestra el cartel');
  check(await page.locator('#promos .promo__tarjeta').count() === 2, 'muestra las 2 promos de la planilla');
  check((await page.locator('#promos').innerText()).includes('Válida hasta el 31/12'), 'muestra hasta cuándo vale la promo');
  await page.click('[data-promo-buscar="litera"]');
  const ids = await page.$$eval('#grilla .card', cs => cs.map(c => c.dataset.id));
  check(ids.length > 0 && ids.every(id => /litera|bano|alfombra/.test(id)), 'el botón de la promo muestra sus productos', ids.join(','));
  check((await page.locator('#wa-flotante').getAttribute('href')).includes('wa.me/5491100000000'), 'si cambia el WhatsApp, cambian todos los botones');
  check(await page.locator('#p-pago input').count() === 2 && await page.locator('#p-pago input[value="Mercado Pago"]').count() === 1, 'formas de pago de la planilla en el pedido');
  check((await page.locator('#tabla-horarios').innerText()).includes('10 a 13'), 'horarios de la planilla');
  check((await page.locator('#servicios').innerText()).includes('Peluquería'), 'servicios de la planilla');
  check(errores.length === 0, 'sin errores de JavaScript', errores.join(' | '));
  await ctx.close();
}

// ---------------------------------------------------------------------------
console.log('\n12. Subir el Excel base de Don Gato');
if (!REAL) {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  const pedidos = [];
  let claveMala = false;
  await ctx.route(/\/api\/subir/, async r => {
    const cuerpo = JSON.parse(r.request().postData() || '{}');
    pedidos.push(r.request().postData());
    if (claveMala || cuerpo.clave !== 'clave-de-prueba') return r.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"La clave no es correcta."}' });
    if (cuerpo.accion === 'ajustes') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, ajustes: cuerpo.ajustes }) });
    if (cuerpo.accion === 'leer') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, hayAnterior: true, ajustes: { mostrarPrecios: true, pausa: false, mensajePausa: 'Estamos actualizando los productos. Volvemos en un rato.' }, actual: { archivo: 'viejo.xlsx', productos: [{ c: '1001', n: 'Royal Canin Mini Adult 3 kg', $: 40000 }, { c: '9999', n: 'Ya no está', $: 100 }, ...Array.from({ length: 30 }, (_, i) => ({ c: String(1008 + i), n: 'Collar', $: 3500 + 1008 + i }))] } }) });
    if (cuerpo.accion === 'publicar') return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, cantidad: cuerpo.productos.length, subido: new Date().toISOString() }) });
    r.fulfill({ status: 400, body: '{}' });
  });
  const page = await ctx.newPage();
  const base = BASE.replace(/index\.html$/, '').replace(/\/$/, '');
  await page.goto(base + '/subir.html', { waitUntil: 'load' });
  // clave equivocada
  await page.fill('#clave', 'otra');
  await page.setInputFiles('#archivo', path.join(AQUI, 'excel-prueba.xlsx'));
  await page.waitForSelector('#lectura .aviso--mal', { timeout: 20000 });
  check((await page.locator('#lectura').innerText()).includes('La clave no es correcta'), 'con la clave equivocada no deja subir');
  // clave buena
  await page.fill('#clave', 'clave-de-prueba');
  await page.setInputFiles('#archivo', path.join(AQUI, 'excel-prueba.xlsx'));
  await page.waitForSelector('#paso-revisar:not([hidden])', { timeout: 20000 });
  const lectura = await page.locator('#lectura').innerText();
  check(/Descripción: columna «Descripcion»/.test(lectura) && /Precio: columna «Precio»/.test(lectura) && /Rubro/.test(lectura), 'reconoce las columnas de su Excel (con el título arriba)', lectura);
  check(/Costo: columna «Costo» — no se sube/.test(lectura), 'avisa que el costo no se sube');
  const resumen = await page.locator('#resumen').innerText();
  check(/39\s*productos para publicar/.test(resumen), 'cuenta 39 productos (salta vacías y repetidos aparte)', resumen.slice(0, 200));
  check(/1\s*sin precio/.test(resumen), 'cuenta los que no tienen precio');
  check(/1\s*sin stock/.test(resumen), 'precio en $0 cuenta como sin stock');
  check(/1\s*precios que cambian/.test(resumen) && /1\s*dejan de estar/.test(resumen), 'compara con lo publicado: precios que cambian y los que salen');
  check(/Códigos repetidos/.test(resumen), 'avisa códigos repetidos');
  check(/\$40\.000\s*\$45\.000/.test(resumen.replace(/\t/g, ' ')), 'muestra el precio de antes y el de ahora', JSON.stringify(resumen.slice(resumen.indexOf('Algunos'), resumen.indexOf('Algunos') + 120)));
  await page.click('#publicar');
  await page.waitForSelector('#resultado .aviso--ok', { timeout: 20000 });
  check((await page.locator('#resultado').innerText()).includes('Publicamos 39 productos'), 'publica y confirma');
  const enviado = pedidos[pedidos.length - 1];
  const datos = JSON.parse(enviado);
  check(!/costo/i.test(enviado) && !enviado.includes('31000') && !enviado.includes('20500'), 'el costo no sale de la computadora (ni la columna ni los valores)');
  const rc = datos.productos.find(p => p.codigo === '1001');
  const comedero = datos.productos.find(p => p.codigo === '1004');
  check(rc && rc.precio === 45000 && rc.rubro === 'ALIMENTOS' && rc.especie === 'Perro', 'manda código, descripción, rubro, marca, precio y especie');
  check(comedero && comedero.precio === 3000 && comedero.especie === 'Perro, Gato', 'precio escrito como texto "$ 3.000" y dos especies');
  const collarSinStock = datos.productos.find(p => p.codigo === '1039');
  check(collarSinStock && collarSinStock.precio === 0, 'manda el $0 para marcarlo sin stock');
  // ajustes: ocultar precios y pausar
  await page.click('#entrar');
  await page.waitForSelector('#paso-ajustes:not([hidden])');
  check(await page.locator('#mostrar-precios').isChecked() && !(await page.locator('#pausa').isChecked()), 'muestra los ajustes actuales al entrar');
  await page.uncheck('#mostrar-precios');
  await page.check('#pausa');
  await page.fill('#mensaje-pausa', 'Estamos cargando la lista nueva. Volvemos a las 16.');
  await page.click('#guardar-ajustes');
  await page.waitForSelector('#resultado-ajustes .aviso--ok');
  const aj = JSON.parse(pedidos[pedidos.length - 1]).ajustes;
  check(aj.mostrarPrecios === false && aj.pausa === true && aj.mensajePausa.includes('lista nueva'), 'guarda los ajustes', JSON.stringify(aj));
  check((await page.locator('#resultado-ajustes').innerText()).includes('en pausa y sin precios'), 'confirma qué quedó guardado');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  check(sw, 'la página de subida entra en el celular sin scroll horizontal');
  await ctx.close();
} else if (process.env.SUBIR_CLAVE) {
  const llamar = async cuerpo => { const r = await fetch(BASE.replace(/\/$/, '') + '/api/subir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) }); return { estado: r.status, datos: await r.json() }; };
  const mala = await llamar({ clave: 'equivocada', accion: 'leer' });
  check(mala.estado === 401, 'en vivo: la clave equivocada no entra');
  const leer = await llamar({ clave: process.env.SUBIR_CLAVE, accion: 'leer' });
  check(leer.estado === 200 && leer.datos.ok, 'en vivo: la clave buena entra', JSON.stringify(leer.datos).slice(0, 200));
  const prueba = await llamar({ clave: process.env.SUBIR_CLAVE, accion: 'probar', archivo: 'prueba.xlsx', productos: [{ codigo: 'T1', nombre: 'Producto de prueba', precio: 1000, costo: 1 }] });
  check(prueba.estado === 200 && prueba.datos.ok, 'en vivo: guarda y vuelve a leer del almacenamiento privado', JSON.stringify(prueba.datos));
  const get = await fetch(BASE.replace(/\/$/, '') + '/api/subir');
  check(get.status === 405, 'en vivo: no se puede leer el listado sin clave');
}

// ---------------------------------------------------------------------------
console.log('\n13. Sin stock, precios ocultos y página en pausa');
{
  const sinStock = d => { d.productos.find(p => p.i === 'fuente-agua').s = 1; d.productos.find(p => p.i === 'rc-mini').$ = 45000; };
  const { ctx, page, wa, errores } = await contexto(browser, { cambiar: sinStock });
  // un pedido guardado de antes con un producto que se quedó sin stock
  await page.addInitScript(() => { try { if (!sessionStorage.getItem('ya')) { localStorage.setItem('dongato.carrito.v1', JSON.stringify([{ id: 'fuente-agua', cant: 1 }, { id: 'rc-mini', cant: 1 }])); sessionStorage.setItem('ya', '1'); } } catch (e) {} });
  await ir(page);
  await page.click('#chips-categoria [data-categoria="comederos"]');
  const ordenComederos = await page.$$eval('#grilla .card', cs => cs.map(c => c.dataset.id));
  check(ordenComederos.join(',') === 'comedero-acero,fuente-agua', 'los que no tienen stock van al final (aunque sean destacados)', ordenComederos.join(','));
  const card = page.locator('.card[data-id="fuente-agua"]');
  check(await card.locator('.badge--sinstock').count() === 1 && (await card.locator('.card__precio').innerText()).includes('Sin stock'), 'el producto en $0 dice «Sin stock»');
  check(await card.locator('[data-accion="sumar"]').count() === 0, 'no se puede agregar al pedido');
  check(await card.locator('.btn-consultar').count() === 1, 'se puede consultar por WhatsApp igual');
  check(await page.locator('#burbuja').innerText() === '1', 'saca del pedido guardado lo que se quedó sin stock');
  await ctx.close();
}
{
  const ocultos = d => { d.ajustes = { precios: false, pausa: false }; d.productos.find(p => p.i === 'rc-mini').$ = 45000; d.productos.find(p => p.i === 'rc-mini').a = 52000; };
  const { ctx, page, wa } = await contexto(browser, { cambiar: ocultos });
  await ir(page);
  const card = page.locator('.card[data-id="rc-mini"]');
  check((await card.locator('.card__precio').innerText()).includes('Consultá el precio') && await card.locator('.precio').count() === 0 && await card.locator('.badge--oferta').count() === 0, 'con los precios ocultos dice «Consultá el precio» (sin oferta ni precio tachado)');
  await card.getByRole('button', { name: /Agregar/ }).click();
  await page.click('#barra-pedido');
  check(!(await page.locator('.resumen').innerText()).includes('$') && (await page.locator('.resumen').innerText()).includes('Te pasamos los precios por WhatsApp'), 'el pedido no muestra precios');
  await page.fill('#p-nombre', 'Ana'); await page.fill('#p-direccion', '14 N° 4520'); await page.fill('#p-barrio', 'Centro');
  await page.check('#p-pago input[value="Efectivo"]');
  await Promise.all([page.waitForURL(/wa\.me/), page.click('#enviar-pedido')]);
  const t = textoWA(wa[0]);
  check(t.includes('• 1 x Royal Canin Alimento seco línea Mini (Bolsas de 3 kg en adelante)\n') && !t.includes('$') && !t.includes('Total'), 'el mensaje de WhatsApp va sin precios ni total', '\n' + t);
  await ctx.close();
}
{
  const pausa = d => { d.ajustes = { precios: true, pausa: true, mensajePausa: 'Estamos cargando la lista nueva. Volvemos a las 16.' }; };
  const { ctx, page, errores } = await contexto(browser, { cambiar: pausa });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => document.body.classList.contains('en-pausa'), null, { timeout: 20000 });
  check(await page.locator('#pausa').isVisible() && (await page.locator('#pausa-mensaje').innerText()).includes('lista nueva'), 'en pausa muestra la leyenda');
  check(await page.locator('#tienda').isHidden() && await page.locator('#buscar').isHidden() && await page.locator('#abrir-carrito').isHidden(), 'en pausa no se ve la tienda ni el carrito');
  check(textoWA(await page.locator('#pausa a.btn').getAttribute('href')) === 'Hola Don Gato! Tengo una consulta' && await page.locator('#wa-flotante').isVisible(), 'en pausa se puede escribir por WhatsApp');
  check((await page.locator('#pausa-horarios').innerText()).includes('9 a 13'), 'en pausa muestra los horarios');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  check(sw, 'en pausa entra en el celular sin scroll horizontal');
  check(errores.length === 0, 'sin errores de JavaScript', errores.join(' | '));
  await ctx.close();
}

await browser.close();
console.log(`\n${ok} chequeos OK, ${fallas.length} con problemas`);
if (fallas.length) { console.log('Fallaron:\n - ' + fallas.join('\n - ')); process.exit(1); }
