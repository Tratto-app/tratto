// Junta los archivos de public/ en src/estaticos.js, para que el servicio los tenga adentro.
// A cada archivo que carga otro le agrega su versión (?v=...): así nunca se mezcla uno nuevo con uno viejo.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const aca = fileURLToPath(new URL('.', import.meta.url));
const TIPOS = { js: 'text/javascript', css: 'text/css', html: 'text/html', svg: 'image/svg+xml' };
const nombres = [...readdirSync(aca + 'public/t').map(n => 't/' + n), ...readdirSync(aca + 'public').filter(n => n.includes('.'))]
  .filter(n => TIPOS[n.split('.').pop()]);
const texto = Object.fromEntries(nombres.map(n => [n, readFileSync(aca + 'public/' + n, 'utf8')]));
const huella = t => createHash('sha256').update('2' + t).digest('hex').slice(0, 10); // el 2 estrena direcciones: las copias viejas que guardó Vercel no se piden más

const listo = {};
function armar(n, camino = []) {
  if (listo[n]) return listo[n];
  if (camino.includes(n)) throw new Error(`Se cargan entre sí: ${[...camino, n].join(' → ')}`);
  let t = texto[n];
  for (const otro of nombres.filter(x => x.startsWith('t/') && x !== n)) {
    const base = otro.slice(2);
    for (const forma of [`./${base}`, `/t/${base}`]) {
      for (const c of ['"', "'"]) if (t.includes(c + forma + c)) t = t.split(c + forma + c).join(`${c}${forma}?v=${armar(otro, [...camino, n]).v}${c}`);
    }
  }
  listo[n] = { tipo: TIPOS[n.split('.').pop()] + '; charset=utf-8', v: huella(t), texto: t };
  return listo[n];
}
for (const n of nombres) armar(n);
const salida = Object.fromEntries(Object.entries(listo).map(([n, a]) => ['/' + n.replace(/\.html$/, ''), a]));
const destino = aca + 'src/estaticos.js';
const nuevo = `// Lo genera armar.mjs: no se edita a mano.\nexport default ${JSON.stringify(salida)};\n`;
// Solo escribe si cambió: si no, la copia local se recargaría sin parar.
if (!existsSync(destino) || readFileSync(destino, 'utf8') !== nuevo) writeFileSync(destino, nuevo);
console.log(Object.entries(salida).map(([n, a]) => `${n} ${a.v} ${(a.texto.length / 1024).toFixed(1)} KB`).join('\n'));
