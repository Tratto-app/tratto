// Lo que comparten las pruebas en el navegador: tamaños de pantalla, letras de Google guardadas en disco
// y la clave de edición de prueba de cada negocio.
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CACHE = process.env.CACHE_FUENTES || path.join(os.tmpdir(), 'fuentes-muestras');
const NAVEGADOR = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
function bajar(url) {
  fs.mkdirSync(CACHE, { recursive: true });
  const f = path.join(CACHE, crypto.createHash('sha1').update(url).digest('hex'));
  if (!fs.existsSync(f)) fs.writeFileSync(f, execFileSync('curl', ['-sSf', '-m', '20', '-A', NAVEGADOR, url], { maxBuffer: 2e7 }));
  return fs.readFileSync(f);
}

const clave = (maestra, slug, version = 1) => crypto.createHmac('sha256', maestra).update(`${slug}:${version}`).digest('base64url');

async function abrir({ ancho = 390, alto = 844, celular = true, escala = 2 } = {}) {
  const navegador = await chromium.launch();
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, isMobile: celular, hasTouch: celular, deviceScaleFactor: escala, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires' });
  await contexto.route(/^https?:\/\/(?!([a-z0-9-]+\.)?localhost)/, r => r.abort());
  await contexto.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, async r => {
    try {
      const url = r.request().url();
      await r.fulfill({ status: 200, body: bajar(url), headers: { 'content-type': url.includes('googleapis') ? 'text/css; charset=utf-8' : 'font/woff2', 'access-control-allow-origin': '*' } });
    } catch { await r.abort(); }
  });
  const pagina = await contexto.newPage(); const errores = [];
  pagina.on('pageerror', e => errores.push(e.message));
  pagina.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|status of 4\d\d/.test(m.text())) errores.push(m.text()); });
  pagina.setDefaultTimeout(6000);
  return { navegador, contexto, pagina, errores };
}
module.exports = { abrir, clave };
