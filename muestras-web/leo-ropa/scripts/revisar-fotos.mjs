#!/usr/bin/env node
/* Revisa las fotos de la muestra de Leo Ropa.
   1. Cada img/... que nombra index.html tiene que existir.
   2. Cada foto cargada en PRODUCTOS o CONFIG tiene que tener sus dos tamaños
      (-640.webp y -grande.webp).
   3. Lista qué prenda y qué color siguen sin foto, con el nombre que tiene que
      tener cada archivo, y lo escribe en FOTOS-QUE-FALTAN.md.
   Uso, desde la carpeta muestras-web/leo-ropa:
     node scripts/revisar-fotos.mjs            (revisa y reescribe FOTOS-QUE-FALTAN.md)
     node scripts/revisar-fotos.mjs --revisar  (solo revisa, no escribe nada) */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(raiz, 'index.html'), 'utf8');
const soloRevisar = process.argv.includes('--revisar');

// Los datos editables están entre DATOS:INICIO y DATOS:FIN
const m = html.match(/\/\* DATOS:INICIO[\s\S]*?\*\/([\s\S]*?)\/\* DATOS:FIN/);
if (!m) { console.error('No encontré el bloque DATOS en index.html'); process.exit(1); }
const datos = vm.runInNewContext(m[1] + '\n;({ CONFIG, PRODUCTOS })', {});
const { CONFIG, PRODUCTOS } = datos;

const errores = [];
// 1. Rutas escritas en el HTML (fuera de los datos)
const sinComentarios = html.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
const rutas = new Set([...sinComentarios.matchAll(/["'(\s\/](img\/[A-Za-z0-9._\-\/]+\.(?:webp|jpg|jpeg|png|svg))/g)].map((x) => x[1]));
for (const r of rutas) if (!existsSync(join(raiz, r))) errores.push(`Falta ${r} (está nombrada en index.html)`);
for (const f of ['favicon.svg']) if (!existsSync(join(raiz, f))) errores.push(`Falta ${f}`);

// 2. Fotos cargadas en los datos
const cargadas = [];
for (const p of PRODUCTOS) for (const c of p.colores) for (const f of c.fotos || []) cargadas.push({ base: f, donde: `${p.nombre}, ${c.nombre}` });
if (CONFIG.portada && CONFIG.portada.foto) cargadas.push({ base: CONFIG.portada.foto, donde: 'Portada' });
for (const f of CONFIG.instagramFotos || []) cargadas.push({ base: f, donde: 'Instagram' });
for (const { base, donde } of cargadas) {
  for (const t of ['640', 'grande']) {
    const r = `img/${base}-${t}.webp`;
    if (!existsSync(join(raiz, r))) errores.push(`Falta ${r} (${donde})`);
  }
}

// 3. Qué sigue sin foto
const faltan = [];
for (const p of PRODUCTOS) for (const c of p.colores) {
  if (!(c.fotos || []).length) faltan.push({ prenda: p.nombre, color: c.nombre, nombres: [`${p.id}-${c.id}-1`, `${p.id}-${c.id}-2`] });
}
const sinPortada = !(CONFIG.portada && CONFIG.portada.foto);
const sinInsta = (CONFIG.instagramFotos || []).length < 3;

console.log(`Rutas revisadas: ${rutas.size} en el HTML y ${cargadas.length} fotos cargadas.`);
if (errores.length) { console.log('\nProblemas:'); errores.forEach((e) => console.log('  - ' + e)); }
else console.log('Todas las fotos nombradas existen.');
console.log(`\nPrendas y colores sin foto: ${faltan.length}${sinPortada ? ' · Portada sin foto' : ''}${sinInsta ? ' · Instagram con menos de 3 fotos' : ''}`);

if (!soloRevisar) {
  const filas = faltan.map((f) => `| ${f.prenda} | ${f.color} | \`${f.nombres[0]}\` (frente) y \`${f.nombres[1]}\` (espalda) |`).join('\n');
  const md = `# Fotos que faltan · Leo Ropa

Lo arma \`node scripts/revisar-fotos.mjs\` (desde \`muestras-web/leo-ropa\`). Volvé a correrlo cada vez que agregues fotos.

## Fotos descartadas

| Foto | Motivo |
|---|---|
| Foto de perfil de Instagram | Tiene logo ajeno, reemplazar |
| Remeras, conjuntos, zapatillas y ojotas del video de historias del 12/12 | Tiene logo ajeno, reemplazar. El logo es parte del diseño de la prenda: no se puede sacar encuadrando |
| Jean 9109 del mismo video | Tiene logo ajeno, reemplazar. Lleva colgado en el frente un dije con logo de otra marca |

## Fotos tomadas del video

Los jeans 9119, 9120 y 9092 salen del video, encuadrados para que no se vean las etiquetas de otra marca de la cintura ni los colgantes. Son capturas de pantalla: conviene reemplazarlas por las fotos originales, en buena calidad y sin esas etiquetas. La segunda foto de cada jean (entero) tiene los costados rellenos con la misma foto desenfocada.

Para las demás prendas hacen falta fotos propias: lisas o con diseños de Leo Ropa, sin logos ni etiquetas de otras marcas.

## Cómo tienen que venir

- En 4:5 (vertical), con la prenda entera, sobre fondo liso.
- Dos por color: de frente y de espalda. La segunda aparece al pasar el mouse.
- Cada una en dos tamaños, en \`img/\`: \`nombre-640.webp\` (640 px de ancho) y \`nombre-grande.webp\` (1600 px).
- Después se escribe el nombre (sin \`-640.webp\`) en \`fotos: [...]\` del color, en \`PRODUCTOS\`, arriba de todo en \`index.html\`.

## Prendas y colores sin foto (${faltan.length})

| Prenda | Color | Nombre de los archivos |
|---|---|---|
${filas}

## Otras fotos

- **Portada:** ${sinPortada ? 'falta. Va la prenda más fuerte, en 4:5. Nombre sugerido: `portada`. Se carga en `CONFIG.portada.foto`.' : 'cargada.'}
- **Instagram:** ${sinInsta ? 'faltan 3 a 6 fotos que no estén en la portada y no tengan logos ajenos. Nombres sugeridos: `instagram-1` a `instagram-6`. Se cargan en `CONFIG.instagramFotos`.' : 'cargadas.'}
- **Logo propio:** falta. Hoy el logotipo está compuesto con letras. Ver el comentario en el encabezado de \`index.html\`.
${errores.length ? '\n## Problemas encontrados\n\n' + errores.map((e) => '- ' + e).join('\n') + '\n' : ''}`;
  writeFileSync(join(raiz, 'FOTOS-QUE-FALTAN.md'), md);
  console.log('\nEscribí FOTOS-QUE-FALTAN.md');
}
process.exit(errores.length ? 1 : 0);
