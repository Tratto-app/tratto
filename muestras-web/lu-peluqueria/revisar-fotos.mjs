// Revisa las fotos de la página de L’U.
// Uso, desde esta carpeta:  node revisar-fotos.mjs
// 1. Avisa si algún archivo de img/ que usa la página no existe.
// 2. Lista las técnicas de color y las categorías que todavía no tienen foto de trabajo.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const carpeta = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(carpeta, 'index.html'), 'utf8');

// El contenido editable está al principio del <script>, antes de "FIN DEL CONTENIDO EDITABLE"
const inicio = html.indexOf("'use strict';");
const fin = html.indexOf('FIN DEL CONTENIDO EDITABLE');
if (inicio < 0 || fin < 0) { console.error('No encontré el contenido editable en index.html.'); process.exit(1); }
const datos = html.slice(inicio, html.lastIndexOf('/*', fin));
const ctx = {};
vm.createContext(ctx);
vm.runInContext(`${datos}\n;globalThis.__ = { CONFIG, SERVICIOS, CATEGORIAS, COLOR, TRABAJOS };`, ctx);
const { SERVICIOS, CATEGORIAS, COLOR, TRABAJOS, CONFIG } = ctx.__;

// 1. Archivos que usa la página
const usados = new Set();
for (const m of html.matchAll(/img\/[\w.-]+\.(?:webp|png|jpe?g|svg)/g)) usados.add(m[0]);
for (const c of COLOR) if (c.foto) { usados.add(`img/${c.foto}-640.webp`); usados.add(`img/${c.foto}-grande.webp`); }
for (const w of TRABAJOS) { usados.add(`img/${w.foto}-640.webp`); usados.add(`img/${w.foto}-grande.webp`); }
const faltan = [...usados].filter((f) => !fs.existsSync(path.join(carpeta, f))).sort();

console.log('\nFOTOS DE L’U\n');
console.log(faltan.length ? `Archivos que la página usa y no están en img/:\n${faltan.map((f) => `  - ${f}`).join('\n')}` : `Archivos: están los ${usados.size} que usa la página.`);

// 2. Técnicas de color sin foto (muestran el mechón grande y "Foto de trabajo en camino")
const sinFoto = COLOR.filter((c) => !c.foto);
console.log(`\nTécnicas de color sin foto de trabajo (${sinFoto.length} de ${COLOR.length}):`);
console.log(sinFoto.length ? sinFoto.map((c) => `  - ${c.nombre.es}  →  guardala como img/color-${c.id}-640.webp y img/color-${c.id}-grande.webp y poné foto: 'color-${c.id}' en COLOR`).join('\n') : '  ninguna');

// Servicios de color que no tienen técnica en la carta (no llevan foto propia)
const conTecnica = new Set(COLOR.map((c) => c.servicio));
const colorSinCarta = SERVICIOS.filter((s) => s.cat === 'color' && !conTecnica.has(s.id));
if (colorSinCarta.length) console.log(`\nServicios de color que no están en la carta: ${colorSinCarta.map((s) => s.nombre.es).join(', ')}`);

// 3. Categorías sin fotos de trabajos
const nombresFiltro = { color: 'color', corte: 'peluqueria', barberia: 'barberia', manos: 'manos' };
const catsConFoto = new Set(TRABAJOS.map((w) => nombresFiltro[w.cat] || w.cat));
const catsSinFoto = CATEGORIAS.filter((c) => (c.id !== 'estetica' || CONFIG.mostrarEstetica) && !catsConFoto.has(c.id));
console.log(`\nCategorías sin fotos en "Trabajos":`);
console.log(catsSinFoto.length ? catsSinFoto.map((c) => `  - ${c.nombre.es}`).join('\n') : '  ninguna');
console.log(`\nFotos de trabajos cargadas: ${TRABAJOS.length} (${TRABAJOS.map((w) => w.foto).join(', ')})`);
console.log('\nCada foto nueva va recortada en 4:5, en dos tamaños: -640.webp (640 × 800) y -grande.webp (hasta 1174 × 1468). Anotala en FOTOS.md.\n');
process.exit(faltan.length ? 1 : 0);
