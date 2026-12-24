// Imita a Vercel en la computadora: http://<negocio>.localhost:3000 muestra la carpeta de ese negocio
// y aplica los «rewrites» de su vercel.json contra la copia local de la planilla (http://127.0.0.1:8787).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// PAGINAS=<carpeta>/ sirve borradores armados fuera del repo.
const raiz = process.env.PAGINAS || fileURLToPath(new URL('../../', import.meta.url));
const puerto = Number(process.argv[2] || 3000);
const planilla = process.argv[3] || 'http://127.0.0.1:8787';
const TIPOS = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', json: 'application/json', woff2: 'font/woff2' };

createServer(async (req, res) => {
  const slug = (req.headers.host || '').split('.')[0]; const url = new URL(req.url, 'http://x');
  try {
    if (!/^[a-z0-9-]+$/.test(slug) || url.pathname.includes('..')) throw new Error('no');
    const { rewrites = [] } = JSON.parse(await readFile(`${raiz}${slug}/vercel.json`, 'utf8'));
    for (const archivo of url.pathname === '/' ? ['/index.html'] : [url.pathname, `${url.pathname}.html`]) {
      const datos = await readFile(`${raiz}${slug}${decodeURIComponent(archivo)}`).catch(() => null);
      if (datos) { res.writeHead(200, { 'Content-Type': TIPOS[archivo.split('.').pop()] || 'application/octet-stream' }); res.end(datos); return; }
    }
    for (const { source, destination } of rewrites) {
      const m = new RegExp(`^${source.replace(/\/:\w+\*/, '(?:/(.*))?')}$`).exec(url.pathname);
      if (!m) continue;
      const destino = planilla + new URL(destination).pathname.replace(/:\w+\*/, m[1] || '') + url.search;
      const partes = []; for await (const p of req) partes.push(p);
      const headers = Object.fromEntries(Object.entries(req.headers).filter(([k]) => ['authorization', 'content-type', 'if-none-match'].includes(k)));
      const r = await fetch(destino, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(partes) });
      const salida = {}; r.headers.forEach((v, k) => { if (!['content-encoding', 'transfer-encoding', 'content-length', 'connection'].includes(k)) salida[k] = v; });
      res.writeHead(r.status, salida); res.end(Buffer.from(await r.arrayBuffer())); return;
    }
    throw new Error('no');
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('No está'); }
}).listen(puerto, () => console.log(`http://<negocio>.localhost:${puerto}`));
