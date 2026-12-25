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
// La portada «entrar»: el vehículo a todo el ancho, con el interior asomando por la ventana
function htmlOGEntrar(n, t, base, html) {
  const v = JSON.parse(html.match(/\}\)\((\[\{.*?\}\]),'\d+'/s)[1])[0]; const url = (f) => `file://${base}/${f}`;
  const A = Math.max(1200, 630 * v.f.w / v.f.h), B = A * v.f.h / v.f.w, X = 1200 - A, Y = (630 - B) / 2, P = v.vidrio.map(([x, y]) => [X + A * x / 100, Y + B * y / 100]);
  const x = P.map((p) => p[0]), y = P.map((p) => p[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), c = v.cuartos[0].f, w = Math.max(1200, 630 * c.w / c.h) * 1.75 * (x1 - x0) / 1200;
  const logo = (html.match(/<img class="logo" src="([^"]+)"/) || [])[1];
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:${t.ft};color:${t.dark_ink};background:${t.dark}}
.f,.v{position:absolute;inset:0}.f img{position:absolute;left:${X}px;top:${Y}px;width:${A}px}.v{clip-path:polygon(${P.map((p) => `${p[0]}px ${p[1]}px`).join(',')})}.v img{position:absolute;width:${w}px;left:${(x0 + x1 - w) / 2}px;top:${(y0 + y1 - w * c.h / c.w) / 2}px}
.o{position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,26,32,.95) 0,rgba(20,26,32,.88) 26%,rgba(20,26,32,.42) 42%,rgba(20,26,32,0) 56%)}
.r{position:absolute;left:${x0 - 9}px;top:${y0 - 9}px;width:${x1 - x0 + 18}px;height:${y1 - y0 + 18}px;border:4px solid #fff;border-radius:13px;box-shadow:0 0 0 1px rgba(20,26,32,.35)}
.l{position:absolute;left:${(x0 + x1) / 2}px;top:${y1 + 24}px;transform:translateX(-50%);background:#fff;color:${t.ink};font-weight:700;font-size:23px;padding:15px 20px 11px;border-radius:11px;white-space:nowrap;box-shadow:0 10px 22px -8px rgba(0,0,0,.5)}
.x{position:absolute;left:58px;top:54px;bottom:52px;width:450px;display:flex;flex-direction:column;align-items:flex-start}.x img{height:78px;filter:brightness(0) invert(1)}
h1{font:${t.fdw} 62px/1.02 ${t.fd};letter-spacing:${t.fdt};margin:auto 0 18px;text-wrap:balance}p{font-size:25px;line-height:1.36;opacity:.9;margin-bottom:auto;text-wrap:balance;max-width:390px}
.b{background:${t.acc};color:${t.acc_ink};font-weight:700;font-size:25px;padding:19px 28px 14px;border-radius:${t.rbtn}}</style></head><body>
<div class="f"><img src="${url(v.f.src)}"></div><div class="v"><img src="${url(c.src)}"></div><div class="o"></div><div class="r"></div><div class="l">${esc(v.toca)}</div>
<div class="x">${logo ? `<img src="${url(logo)}">` : `<b style="font-size:34px">${esc(n.nombre)}</b>`}<h1>${esc(n.titular)}</h1><p>${esc(n.rubro)}</p><div class="b">${esc(n.boton)} por WhatsApp</div></div></body></html>`;
}

// «tumarca»: la primera bolsa con «Tu marca» impresa, sobre las tres formas de color, y el título como en la portada
function htmlOGTumarca(n, t) {
  const e = n.escena, b = e.bolsas[e.abre[0]], c = e.tintas[e.abre[1]], L = b.letra, W = 640, H = W / b.ar;
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:${t.bg};font-family:${t.ft};color:${t.ink}}
.g{position:absolute;inset:0;isolation:isolate}.g i{position:absolute;mix-blend-mode:multiply}
.x{position:absolute;left:58px;top:50px;bottom:50px;display:flex;flex-direction:column;align-items:flex-start}.x>b{font:${t.fdw} 38px/1 ${t.fd};letter-spacing:-.03em}
h1{font:${t.fdw} 92px/1.04 ${t.fd};letter-spacing:${t.fdt};margin:auto 0 24px;white-space:nowrap}h1 em{font-style:normal;color:${t.acc_text};display:inline-block;line-height:.98;border-bottom:7px solid ${t.ink};padding:0 .3em .04em 0}p{font-size:27px;line-height:1.34;margin-bottom:auto;max-width:390px;font-weight:500}
.b{background:${t.acc};color:${t.acc_ink};font-weight:700;font-size:25px;padding:18px 32px;border-radius:${t.rbtn}}
.f{position:absolute;left:534px;top:58px;width:${W}px;height:${H}px;transform:rotate(-2deg)}.f img{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 20px 18px rgba(17,19,23,.3))}
.t{position:absolute;left:${b.lugar[0]}%;top:${b.lugar[1]}%;transform:translate(-50%,-50%);text-align:center;opacity:.92;color:${c.c};font:${L[1]} ${W * .158}px/${L[4]} ${L[0]};letter-spacing:${L[3]}em}</style></head><body>
<div class="g" style="background:${t.bg}"><i style="left:370px;top:-70px;width:640px;height:640px;border-radius:50%;background:${c.g[0]}"></i><i style="left:880px;top:-60px;width:440px;height:680px;border-radius:34px;background:${c.g[1]};transform:rotate(13deg)"></i><i style="left:470px;top:432px;width:900px;height:240px;border-radius:120px;background:${c.g[2]};transform:rotate(-9deg)"></i></div>
<div class="x"><b>${esc(n.nombre)}</b><h1>${esc(e.titulo[0])}<br>${esc(e.titulo[1])} <em>tu marca</em></h1><p>${esc(n.rubro_og || n.zona)}</p><div class="b">${esc(n.boton)}</div></div>
<div class="f"><div class="t">${L[2] ? 'TU<br>MARCA' : 'Tu marca'}</div><img src="file://${path.join(__dirname, b.f[2])}"></div></body></html>`;
}
// «alfombra»: la escena ya dibujada (el piso es el fondo de la página) y el título a la izquierda, subrayado como en la portada
function htmlOGAlfombra(n, t) {
  const k = n.escena.colores[n.escena.abre[0]];
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:${t.bg};font-family:${t.ft};color:${t.ink}}
.f{position:absolute;inset:0;width:1200px;height:630px}
.x{position:absolute;left:60px;top:52px;bottom:54px;width:620px;display:flex;flex-direction:column;align-items:flex-start}.x>b{font:${t.fdw} 40px/1 ${t.fd};letter-spacing:-.02em}
h1{font:${t.fdw} 86px/1.03 ${t.fd};letter-spacing:${t.fdt};margin:auto 0 18px;white-space:nowrap}h1 em{font-style:normal;color:${k.css['--acc-text']};text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:.12em;text-decoration-color:color-mix(in srgb,currentColor 34%,transparent)}p{font-size:27px;line-height:1.36;margin-bottom:auto;max-width:400px;font-weight:500;color:${t.muted}}
.b{background:${k.css['--acc']};color:${k.css['--acc-ink']};font-weight:700;font-size:26px;padding:18px 32px;border-radius:${t.rbtn}}</style></head><body>
<img class="f" src="file://${path.join(__dirname, n.escena.tarjeta)}"><div class="x"><b>${esc(n.nombre)}</b><h1>Alfombra <em>${esc(k.n)}</em><br>de <em>${n.escena.abre[1]} metros</em></h1><p>${esc(n.rubro)}</p><div class="b">${esc(n.boton)}</div></div></body></html>`;
}
// «patio»: la pileta armada dentro de la cinta (el piso es el fondo de la página), con el logo y el título a la izquierda
function htmlOGPatio(n, t) {
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:${t.bg};font-family:${t.ft};color:${t.ink}}
.f{position:absolute;inset:0;width:1200px;height:630px}.x{position:absolute;left:56px;top:46px;bottom:52px;display:flex;flex-direction:column;align-items:flex-start}.x img{height:112px}
h1{font:${t.fdw} 84px/1.02 ${t.fd};letter-spacing:${t.fdt};margin:auto 0 16px;white-space:nowrap}p{font-size:27px;line-height:1.3;margin-bottom:auto;font-weight:500}
.b{background:${t.acc};color:${t.acc_ink};font-weight:700;font-size:26px;padding:18px 32px;border-radius:${t.rbtn}}</style></head><body>
<img class="f" src="file://${path.join(__dirname, n.escena.tarjeta)}"><div class="x"><img src="file://${path.join(__dirname, n.logo.f)}"><h1>${esc(n.titular).replace(' ', '<br>')}</h1><p>${esc(n.rubro)}</p><div class="b">${esc(n.boton)}</div></div></body></html>`;
}
// «cama»: la cama abierta, ya dibujada, sobre la pared de la portada
function htmlOGCama(n, t) {
  const m = n.escena.modelos[0];
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:${t.pared};font-family:${t.ft};color:${t.sobre}}
.f{position:absolute;right:-26px;top:-20px;height:664px}.x{position:absolute;left:58px;top:54px;bottom:54px;display:flex;flex-direction:column;align-items:flex-start}.x img{height:58px}
h1{font:${t.fdw} 86px/1.01 ${t.fd};letter-spacing:${t.fdt};margin:auto 0 20px}p{font-size:29px;line-height:1.3;margin-bottom:auto;font-weight:500;color:${t.sobre_2}}
.b{background:${t.pino};color:${t.dark};font-weight:700;font-size:27px;padding:18px 32px;border-radius:${t.rbtn}}</style></head><body>
<img class="f" src="file://${path.join(__dirname, n.escena.tarjeta)}"><div class="x"><img src="file://${path.join(__dirname, n.logo.f)}"><h1>${esc(m.t).replace(/ /, '<br>').replace(/ (?=\S+$)/, '<br>')}</h1><p>${esc(n.rubro)}</p><div class="b">${esc(n.boton2 || n.boton)}</div></div></body></html>`;
}
// «cartel»: el cartel prendido, ya dibujado, y abajo el campo para escribir el nombre
function htmlOGCartel(n, t) {
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:${t.pared};font-family:${t.ft};color:${t.sobre}}
.f{position:absolute;inset:0;width:1200px;height:630px;object-fit:cover}.x{position:absolute;left:60px;right:60px;bottom:58px;display:flex;align-items:flex-end;justify-content:space-between}
b{display:block;font:${t.fdw} 46px/1 ${t.fd};letter-spacing:-.02em}p{font-size:27px;line-height:1.2;margin-top:12px;font-weight:500;color:${t.sobre_2}}
.c{width:520px;height:92px;border-radius:18px;background:#fff;color:${t.ink};font-weight:600;font-size:29px;display:flex;align-items:center;padding:0 14px 0 26px;box-shadow:0 20px 44px -18px rgba(4,8,28,.9)}.c i{width:3px;height:40px;background:${t.acc};margin-left:6px}.c em{margin-left:auto;font:700 32px/1 'League Spartan',${t.fd};background:#e8ecf8;border-radius:12px;padding:20px 17px 14px}</style></head><body>
<img class="f" src="file://${path.join(__dirname, n.escena.tarjeta)}"><div class="x"><div><b>${esc(n.marca || n.nombre)}</b><p>${esc(n.lugar)}</p></div><div class="c">Escribí el nombre de tu local<i></i><em>Aa</em></div></div></body></html>`;
}
// «amanecer»: la escena al amanecer, ya dibujada, con el título sobre el cielo oscuro de la izquierda
function htmlOGAmanecer(n, t) {
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:${t.ft};color:#fff}
.f{position:absolute;inset:0;width:1200px;height:630px;object-fit:cover}
.x{position:absolute;left:58px;top:50px;bottom:52px;width:470px;display:flex;flex-direction:column;align-items:flex-start;text-shadow:0 2px 24px rgba(12,14,44,.55)}.x>b{font:600 34px/1 ${t.fd};letter-spacing:-.02em}
h1{font:${t.fdw} 82px/.98 ${t.fd};letter-spacing:${t.fdt};margin:auto 0 18px}p{font-size:27px;line-height:1.34;margin-bottom:auto;max-width:390px;font-weight:500}
.b{background:${t.acc};color:${t.acc_ink};font-weight:700;font-size:25px;padding:18px 30px;border-radius:${t.rbtn};text-shadow:none}</style></head><body>
<img class="f" src="file://${path.join(__dirname, n.escena.tarjeta)}"><div class="x"><b>${esc(n.nombre)}</b><h1>${esc(n.titular)}</h1><p>${esc(n.rubro)}</p><div class="b">${esc(n.boton)}</div></div></body></html>`;
}

function htmlOGNegocio(n, t) {
  const base = path.join(RAIZ, n.slug);
  const html = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
  const hero = [...html.match(/<section class="hero [\s\S]*?<\/section>/)[0].matchAll(/ src="(img\/[^"]+)"/g)].map((m) => m[1]);
  const cual = n.heroe === 'trio' || n.heroe === 'cuelga' ? 1 : 0;
  if (n.heroe === 'entrar') return htmlOGEntrar(n, t, base, html);
  if (n.heroe === 'amanecer') return htmlOGAmanecer(n, t);
  if (n.heroe === 'alfombra') return htmlOGAlfombra(n, t);
  if (n.heroe === 'patio') return htmlOGPatio(n, t);
  if (n.heroe === 'tumarca') return htmlOGTumarca(n, t);
  if (n.heroe === 'cama') return htmlOGCama(n, t);
  if (n.heroe === 'cartel') return htmlOGCartel(n, t);
  const entera = ['corredizo', 'elegir', 'respaldo'].includes(n.heroe); // un mueble recortado: se ve completo
  const fondo = n.heroe === 'elegir' ? n.variantes[0].fondo : n.heroe === 'respaldo' ? n.variantes[0].pared : t.bg2;
  const mascaras = [...html.match(/<section class="hero [\s\S]*?<\/section>/)[0].matchAll(/url\((img\/[^)]+)\)/g)].map((m) => `data:image/webp;base64,${fs.readFileSync(path.join(base, m[1])).toString('base64')}`);  // las máscaras no cargan desde file://
  const capa = (f, extra = '') => `<img src="file://${base}/${f}" style="position:absolute;inset:0;width:100%;height:100%;${extra}">`;
  const forma = (u) => `-webkit-mask:url('${u}') center/100% 100% no-repeat`;
  const pantalla = () => {   // la misma lámpara que dibuja la portada «medida»
    const [a, b, h, i] = n.abre; const v = n.variantes[i]; const e = Math.min(330 / Math.max(a, b), 300 / h);
    return `<div style="position:absolute;inset:0;background:${v.pared}"></div><canvas id="lampara" width="1000" height="1260" style="position:absolute;inset:0;width:500px;height:630px"></canvas><script>${fs.readFileSync(path.join(__dirname, 'lampara.js'), 'utf8')}
var x = document.getElementById('lampara').getContext('2d'), o = { a: ${a}, b: ${b}, h: ${h}, s: ${e}, cx: 232, y: ${Math.round(345 - h * e / 2)}, color: [${[1, 3, 5].map((k) => parseInt(v.color.substr(k, 2), 16))}], luz: 0, pasa: ${v.pasa}, dpr: 2 };
x.scale(2, 2); o.trama = x.createPattern(tejido(document), 'repeat'); lampara(x, 500, 630, o);
document.fonts.load("700 22px ${t.ft.split(',')[0]}").then(function () { cotas(x, o, '${v.sobre}', "700 22px ${t.ft}", ['${a} cm', '${b} cm', '${h} cm']); });</script>`;
  };
  const escena = n.heroe === 'medida' ? pantalla() : n.heroe === 'molde' ? `<div style="position:absolute;inset:0;background:radial-gradient(62% 46% at 50% 46%,#fff,transparent),linear-gradient(#E3E7EB,#CDD4DB)"></div>${capa(hero[0], 'left:-92px;top:26px;width:690px;height:auto')}` : n.heroe === 'armar' ? `<div style="position:absolute;inset:0;background:color-mix(in srgb,${n.variantes[n.abre[0]].color} 24%,#fff)"></div><div style="position:absolute;left:-26px;top:96px;width:552px;height:435px;filter:drop-shadow(0 14px 12px rgba(50,20,36,.26))"><div style="position:absolute;inset:0;background:${n.variantes[n.abre[0]].color};${forma(mascaras[0])}"><div style="position:absolute;inset:0;background:${n.variantes[n.abre[1]].color || '#fff'};${forma(mascaras[1])}"></div>${n.variantes[n.abre[1]].color ? '' : capa(hero[0])}${capa(hero[1], 'mix-blend-mode:hard-light')}${capa(hero[2])}</div></div>`
    : n.heroe === 'hamaca' ? `<div style="position:absolute;inset:0;background:linear-gradient(${t.cielo},${t.cielo2} 80%)"></div><div style="position:absolute;left:-20%;right:-20%;bottom:-120px;height:260px;border-radius:50%;background:${t.pasto}"></div><div style="position:absolute;left:0;right:0;top:44px;height:24px;background:linear-gradient(#FFE27A,#FFC61F 34%,#EFAA00 72%,#B97C00)"></div><div style="position:absolute;left:50px;top:56px;width:400px;height:430px;transform-origin:50% 0;transform:skewX(6deg)">${[6.9, 94.8].map((x) => `<div style="position:absolute;left:calc(${x}% - 6px);top:0;bottom:112px;width:12px;background:radial-gradient(circle at 30% 25%,#22252b 0 1.7px,transparent 2.2px) 0 0/12px 15px,radial-gradient(circle at 74% 72%,#22252b 0 1.7px,transparent 2.2px) 0 0/12px 15px,linear-gradient(90deg,#CDD3DA,#fff 34%,#F4F6F8 62%,#B4BCC6)"></div><div style="position:absolute;left:calc(${x}% - 14px);bottom:150px;width:28px;height:130px;border-radius:7px;background:linear-gradient(90deg,#000,#3a3d43 32%,#17181b 66%,#000)"></div>`).join('')}<div style="position:absolute;left:0;right:0;bottom:0;height:135px;filter:drop-shadow(0 12px 9px rgba(22,38,75,.28))"><div style="position:absolute;inset:0;background:${n.plasticos[0][0]};${forma(mascaras[0])}">${capa(hero[0], 'mix-blend-mode:hard-light')}</div></div></div>` : '';
  const telas = escena || (n.heroe === 'paredes' ? hero.map((f, i) => (i === (n.abre || 0) ? `<i style="flex:7;background-size:cover;background-position:center;background-image:url('file://${base}/${f}')"></i>` : `<i style="flex:1;box-shadow:none;background-color:${n.variantes[i].pared}"></i>`)).join('') : '') || (n.heroe === 'pliegues' ? hero.map((f, i) => `<i style="flex:${i === (n.abre || 0) ? 4 : 1};background-image:url('file://${base}/${f}')"></i>`).join('') : '');
  const archivo = (f) => (typeof f === 'string' ? f : f.f);
  const prods = JSON.parse(fs.readFileSync(path.join(base, 'productos.json'), 'utf8'));
  const chicas = prods.filter((p, i) => p.fotos.length && archivo(n.productos[i].f[0]) !== (n.hero ? archivo(n.hero[cual] || n.hero[0]) : '')).slice(0, 4).map((p) => p.fotos[0].src);
  const logo = (html.match(/<img class="logo" src="([^"]+)"/) || [])[1];
  const conNombre = !logo || n.logo.con_nombre;
  const conPrecio = prods.some((p) => p.precio);
  const letra = `font-family:${t.fd};font-weight:${t.fdw};font-style:${t.fds};font-stretch:${t.fde || 'normal'};font-variation-settings:${t.fvs || 'normal'};letter-spacing:${t.fdt}`;
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fuentes}&display=block"><style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:${t.bg};font-family:${t.ft};color:${t.ink}}
.og{display:grid;grid-template-columns:500px 1fr;height:630px}
.foto{position:relative;overflow:hidden;display:flex;flex-direction:column;background-blend-mode:${n.heroe === 'elegir' ? 'multiply' : 'normal'};background:${entera ? fondo : ''} url('file://${base}/${hero[cual]}') ${entera ? 'center/84% no-repeat' : ((n.hero && typeof n.hero[cual] === 'object' && n.hero[cual].pos) || 'center') + '/cover'}}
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
