// Arma la tarjeta para WhatsApp (img/og.jpg, 1200 x 630) y el ícono (img/icono-192.png)
// de cada muestra generada: los puestos de puestos.json y los negocios de negocios/*.json.
// Con --capturas <carpeta> también saca capturas de celular y de compu para revisar.
// Con --salida <carpeta> trabaja sobre los borradores de negocios.py en vez del repo.
// Las fuentes de Google se bajan con curl y quedan en caché.
// Uso: node og.cjs [--capturas carpeta] [--salida carpeta] [slug ...]
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const AQUI = __dirname;
let RAIZ = path.dirname(AQUI);
const TEMAS = JSON.parse(fs.readFileSync(path.join(AQUI, 'temas.json'), 'utf8'));
const PUESTOS = JSON.parse(fs.readFileSync(path.join(AQUI, 'puestos.json'), 'utf8'));
const DATOS = path.join(AQUI, 'negocios');
const NEGOCIOS = fs.readdirSync(DATOS).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(DATOS, f), 'utf8')));
const CACHE = process.env.CACHE_FUENTES || path.join(os.tmpdir(), 'fuentes-muestras');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
fs.mkdirSync(CACHE, { recursive: true });

function bajar(url) {
  const f = path.join(CACHE, crypto.createHash('sha1').update(url).digest('hex'));
  if (!fs.existsSync(f)) fs.writeFileSync(f, execFileSync('curl', ['-sfL', '-A', UA, url], { maxBuffer: 50e6 }));
  return fs.readFileSync(f);
}

async function preparar(page) {
  await page.route(/^https?:\/\/(?!fonts\.(googleapis|gstatic)\.com)/, (r) => r.abort());
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, async (r) => {
    const url = r.request().url();
    try {
      const body = bajar(url);
      const tipo = url.includes('googleapis') ? 'text/css; charset=utf-8' : 'font/woff2';
      await r.fulfill({ status: 200, body, headers: { 'content-type': tipo, 'access-control-allow-origin': '*' } });
    } catch (e) { await r.abort(); }
  });
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function tema(p) { return Object.assign({}, TEMAS[p.tema], p.colores || {}); }

function htmlOG(p, t) {
  const dir = path.join(RAIZ, p.slug, 'img');
  const prods = fs.readdirSync(dir).filter((f) => /^p\d+\.webp$/.test(f))
    .sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1))).slice(0, 3);
  const cubre = p.productos.some((x) => x.caja);
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:${t.bg};font-family:${t.ft};color:${t.ink}}
.og{display:grid;grid-template-columns:480px 1fr;height:630px}
.foto{background:url('file://${dir}/hero.webp') center 30%/cover;position:relative}
.foto::after{content:"";position:absolute;right:0;top:0;bottom:0;width:14px;background:${t.acc}}
.tx{padding:52px 56px 50px;display:flex;flex-direction:column;min-width:0}
.ojal{font-weight:800;font-size:17px;letter-spacing:.16em;text-transform:uppercase;color:${t.acc_text}}
.chica{font-weight:800;font-size:19px;letter-spacing:.26em;text-transform:uppercase;color:${t.muted};margin-top:30px}
.grande{font-family:${t.fd};font-weight:${t.fdw};font-style:${t.fds};text-transform:${t.fdc};letter-spacing:${t.fdt};font-size:112px;line-height:1;white-space:nowrap;margin-top:8px}
.sinchica{margin-top:34px}
.tit{font-size:29px;font-weight:600;color:${t.muted};margin-top:18px;line-height:1.25}
.prods{display:flex;gap:14px;margin-top:auto}
.prods div{width:132px;height:112px;background:#fff;border-radius:14px;border:1px solid ${t.line};overflow:hidden}
.prods img{width:100%;height:100%;object-fit:${cubre ? 'cover' : 'contain'}}
.pill{margin-top:24px;align-self:flex-start;background:${t.acc};color:${t.acc_ink};font-weight:800;font-size:23px;padding:15px 26px;border-radius:999px}
</style></head><body><div class="og"><div class="foto"></div><div class="tx">
<div class="ojal">Punta Mogote · Pasillo ${esc(p.pasillo)} · ${p.tipo === 'puesto' ? 'Puesto' : 'Local'} ${esc(p.local)}</div>
${p.marca[1] ? `<div class="chica">${esc(p.marca[1])}</div>` : ''}<div class="grande${p.marca[1] ? '' : ' sinchica'}">${esc(p.marca[0])}</div>
<div class="tit">${esc(p.titular)}</div>
<div class="prods">${prods.map((f) => `<div><img src="file://${dir}/${f}"></div>`).join('')}</div>
<div class="pill">Consultas por WhatsApp</div>
</div></div></body></html>`;
}

// La tarjeta de un negocio con dirección propia: su foto de portada, su logo o su nombre, y tres productos.
function htmlOGNegocio(n, t) {
  const base = path.join(RAIZ, n.slug);
  const html = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
  const hero = [...html.match(/<section class="hero [\s\S]*?<\/section>/)[0].matchAll(/ src="(img\/[^"]+)"/g)].map((m) => m[1]);
  const cual = n.heroe === 'trio' || n.heroe === 'cuelga' ? 1 : 0;
  const entera = ['corredizo', 'elegir', 'respaldo'].includes(n.heroe); // un mueble recortado: se ve completo
  const fondo = n.heroe === 'elegir' ? n.variantes[0].fondo : n.heroe === 'respaldo' ? n.variantes[0].pared : t.bg2;
  const telas = n.heroe === 'pliegues' ? hero.map((f, i) => `<i style="flex:${i === (n.abre || 0) ? 4 : 1};background-image:url('file://${base}/${f}')"></i>`).join('') : '';
  const archivo = (f) => (typeof f === 'string' ? f : f.f);
  const prods = JSON.parse(fs.readFileSync(path.join(base, 'productos.json'), 'utf8'));
  const chicas = prods.filter((p, i) => p.fotos.length && archivo(n.productos[i].f[0]) !== archivo(n.hero[cual])).slice(0, 4).map((p) => p.fotos[0].src);
  const logo = (html.match(/<img class="logo" src="([^"]+)"/) || [])[1];
  const conNombre = !logo || n.logo.con_nombre;
  const conPrecio = prods.some((p) => p.precio);
  const letra = `font-family:${t.fd};font-weight:${t.fdw};font-style:${t.fds};font-stretch:${t.fde || 'normal'};font-variation-settings:${t.fvs || 'normal'};letter-spacing:${t.fdt}`;
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:${t.bg};font-family:${t.ft};color:${t.ink}}
.og{display:grid;grid-template-columns:500px 1fr;height:630px}
.foto{display:flex;flex-direction:column;background-blend-mode:${n.heroe === 'elegir' ? 'multiply' : 'normal'};background:${entera ? fondo : ''} url('file://${base}/${hero[cual]}') ${entera ? 'center/84% no-repeat' : ((typeof n.hero[cual] === 'object' && n.hero[cual].pos) || 'center') + '/cover'}}
.foto i{background-size:100% 100%;box-shadow:inset 0 9px 9px -5px rgba(0,0,0,.5)}
.tx{padding:54px 56px 52px;display:flex;flex-direction:column;min-width:0}
.ojal{font-weight:700;font-size:23px;color:${t.acc_text}}
.marca{display:flex;align-items:center;gap:22px;margin-top:22px;min-width:0}
.marca img{height:${conNombre ? 96 : 104}px;width:auto;max-width:560px;object-fit:contain}
.grande{${letra};text-transform:${n.marca_igual ? 'none' : t.fdc};font-size:112px;line-height:1.08;white-space:nowrap}
.tit{font-size:31px;font-weight:500;color:${t.muted};margin-top:20px;line-height:1.28;text-wrap:balance}
.prods{display:flex;gap:14px;margin-top:auto}
.prods div{width:136px;height:136px;background:center/cover;border-radius:12px;border:1px solid ${t.line}}
.pill{margin-top:26px;align-self:flex-start;background:${t.acc};color:${t.acc_ink};font-weight:700;font-size:24px;padding:16px 28px;border-radius:${t.rbtn}}
</style></head><body><div class="og"><div class="foto">${telas}</div><div class="tx">
<div class="ojal">${esc(n.rubro)}</div>
<div class="marca">${logo ? `<img src="file://${base}/${logo}">` : ''}${conNombre ? `<div class="grande">${esc(n.marca || n.nombre)}</div>` : ''}</div>
<div class="tit">${esc(n.titular)}</div>
<div class="prods">${chicas.map((f) => `<div style="background-image:url('file://${base}/${f}')"></div>`).join('')}</div>
<div class="pill">${conPrecio ? 'Pedidos' : 'Consultas'} por WhatsApp</div>
</div></div></body></html>`;
}

function htmlIcono(p, t) {
  if (p.icono === 'logo') return `<!doctype html><style>*{margin:0}img{display:block}</style><img src="file://${path.join(RAIZ, p.slug)}/img/icono.svg" width="192" height="192">`;
  const inicial = (Array.isArray(p.marca) ? p.marca[0] : p.marca || p.nombre)[0].toUpperCase();
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{margin:0}body{width:192px;height:192px;background:transparent}
div{width:192px;height:192px;border-radius:44px;background:${t.acc};color:${t.acc_ink};display:grid;place-items:center;
font-family:${t.fd};font-weight:${t.fdw};font-style:${t.fds};font-size:118px;line-height:1}
</style></head><body><div>${esc(inicial)}</div></body></html>`;
}

(async () => {
  const args = process.argv.slice(2);
  let capturas = null;
  const i = args.indexOf('--capturas');
  if (i >= 0) { capturas = args[i + 1]; args.splice(i, 2); fs.mkdirSync(capturas, { recursive: true }); }
  const j = args.indexOf('--salida');
  if (j >= 0) { RAIZ = path.resolve(args[j + 1]); args.splice(j, 2); }
  const elegidos = [...PUESTOS, ...NEGOCIOS].filter((p) => (args.length ? args.includes(p.slug) : fs.existsSync(path.join(RAIZ, p.slug, 'index.html'))));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await preparar(page);
  for (const p of elegidos) {
    const t = tema(p);
    const tmp = path.join(os.tmpdir(), `og-${p.slug}.html`);
    fs.writeFileSync(tmp, NEGOCIOS.includes(p) ? htmlOGNegocio(p, t) : htmlOG(p, t));
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.goto('file://' + tmp);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      const el = document.querySelector('.grande');
      if (!el) return;
      const caja = document.querySelector('.tx');
      let s = 112;
      while (el.getBoundingClientRect().left + el.scrollWidth > caja.getBoundingClientRect().right - 56 && s > 40) { s -= 2; el.style.fontSize = s + 'px'; }
    });
    await page.screenshot({ path: path.join(RAIZ, p.slug, 'img', 'og.jpg'), type: 'jpeg', quality: 86 });
    fs.writeFileSync(tmp, htmlIcono(p, t));
    await page.setViewportSize({ width: 192, height: 192 });
    await page.goto('file://' + tmp);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(RAIZ, p.slug, 'img', 'icono-192.png'), omitBackground: true });
    console.log('og', p.slug);
  }
  if (capturas) {
    const cel = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const pc = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    for (const p of elegidos) {
      for (const [nombre, c] of [['cel', cel], ['pc', pc]]) {
        const pg = await c.newPage();
        await preparar(pg);
        await pg.goto('file://' + path.join(RAIZ, p.slug, 'index.html'));
        await pg.evaluate(() => document.fonts.ready);
        await pg.addStyleTag({ content: '.pista{animation:none!important}' });
        await pg.waitForTimeout(150);
        await pg.screenshot({ path: path.join(capturas, `${p.slug}-${nombre}.png`), fullPage: true });
        await pg.close();
      }
      console.log('capturas', p.slug);
    }
  }
  await browser.close();
})();
