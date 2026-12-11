// Pruebas de las funciones que leen la planilla.  Uso: node dongato/tests/lib.test.js
'use strict';
const assert = require('assert');
const L = require('../api/_lib');
let ok = 0;
const t = (nombre, fn) => { try { fn(); ok++; console.log('  ✔', nombre); } catch (e) { console.log('  ✘', nombre, '→', e.message); process.exitCode = 1; } };

t('CSV con comillas, comas y saltos de línea', () => {
  const f = L.parseCSV('a,b,c\r\n"hola, che","dice ""sí""","línea 1\nlínea 2"\n,,\n');
  assert.deepStrictEqual(f[1], ['hola, che', 'dice "sí"', 'línea 1\nlínea 2']);
  assert.strictEqual(f.length, 3);
});

t('precios argentinos y yanquis', () => {
  const casos = { '$ 12.345': 12345, '12.345,50': 12345.5, '12,345.50': 12345.5, '12345': 12345, '$1.234.567': 1234567, '18500,9': 18500.9, '45.000': 45000, '12,5': 12.5, ' $ 9.990 ': 9990, '': null, 'consultar': null, '0': null, '-50': null };
  for (const [entrada, esperado] of Object.entries(casos)) assert.strictEqual(L.aPrecio(entrada), esperado, entrada);
});

t('sí / no', () => {
  assert.strictEqual(L.siNo('Sí', false), true);
  assert.strictEqual(L.siNo('NO', true), false);
  assert.strictEqual(L.siNo('', true), true);
  assert.strictEqual(L.siNo('x', false), true);
});

t('links de fotos de Drive y otros', () => {
  const id = '1AbCdEfGhIjKlMnOpQrStUvWxYz012345';
  assert.strictEqual(L.urlFoto(`https://drive.google.com/file/d/${id}/view?usp=sharing`), `/api/foto?id=${id}&w=600`);
  assert.strictEqual(L.urlFoto(`https://drive.google.com/open?id=${id}`), `/api/foto?id=${id}&w=600`);
  assert.strictEqual(L.urlFoto('https://ejemplo.com/foto.jpg'), 'https://ejemplo.com/foto.jpg');
  assert.strictEqual(L.urlFoto('fotos/rc-sobres.webp'), 'fotos/rc-sobres.webp');
  assert.strictEqual(L.urlFoto('foto linda'), '');
});

t('especie escrita o adivinada por el nombre', () => {
  assert.deepStrictEqual(L.especiesDe('Perro y gato', ''), ['gato', 'perro']);
  assert.deepStrictEqual(L.especiesDe('Aves', ''), ['aves']);
  assert.deepStrictEqual(L.especiesDe('Todas', '').length, 7);
  assert.deepStrictEqual(L.especiesDe('', 'Royal Canin Kitten 1,5 kg'), ['gato']);
  assert.deepStrictEqual(L.especiesDe('', 'Dog Chow Adulto 21 kg'), ['perro']);
  assert.deepStrictEqual(L.especiesDe('', 'Alpiste para canarios 1 kg'), ['aves']);
  assert.deepStrictEqual(L.especiesDe('', 'Viruta prensada 1 kg'), ['roedores']);
  assert.deepStrictEqual(L.especiesDe('', 'Comedero de acero chico'), ['perro', 'gato']);
  assert.deepStrictEqual(L.especiesDe('', 'Mon Ami sabor pollo 75 g'), ['perro', 'gato']); // "pollo" no es un ave
});

t('categoría escrita o adivinada por el nombre', () => {
  assert.strictEqual(L.categoriaDe('Alimento', '').id, 'alimento');
  assert.strictEqual(L.categoriaDe('camas', '').id, 'camas');
  assert.strictEqual(L.categoriaDe('ALIMENTOS BALANCEADOS', '').id, 'alimento');
  assert.strictEqual(L.categoriaDe('', 'Piedras sanitarias 4 kg').id, 'higiene');
  assert.strictEqual(L.categoriaDe('', 'Pipeta Spotmax 10 a 20 kg').id, 'farmacia');
  assert.strictEqual(L.categoriaDe('', 'Collar antipulgas').id, 'farmacia');
  assert.strictEqual(L.categoriaDe('', 'Collar regulable rojo').id, 'paseo');
  assert.strictEqual(L.categoriaDe('', 'Pelota dental').id, 'juguetes');
  assert.strictEqual(L.categoriaDe('', 'Dental stick x7').id, 'snacks');
  assert.strictEqual(L.categoriaDe('', 'Excellent Cachorro 15 kg').id, 'alimento');
  assert.strictEqual(L.categoriaDe('', 'Cama moisés grande').id, 'camas');
  assert.strictEqual(L.categoriaDe('', 'Cosa rara').id, 'varios');
  assert.strictEqual(L.categoriaDe('', 'Cosa rara').adivinada, true);
});

t('fechas día/mes/año', () => {
  assert.strictEqual(L.aFecha('25/12/2026'), '2026-12-25');
  assert.strictEqual(L.aFecha('1/2/26'), '2026-02-01');
  assert.strictEqual(L.aFecha('2026-12-31'), '2026-12-31');
  assert.strictEqual(L.aFecha('31/13/2026'), null);
});

t('horarios escritos de varias formas', () => {
  assert.deepStrictEqual(L.horariosDe('9 a 13 y 16 a 19'), [['09:00', '13:00'], ['16:00', '19:00']]);
  assert.deepStrictEqual(L.horariosDe('9:00-13:00, 16:30 a 20'), [['09:00', '13:00'], ['16:30', '20:00']]);
  assert.deepStrictEqual(L.horariosDe('Cerrado'), []);
  assert.deepStrictEqual(L.horariosDe('de 9 a 13 hs'), [['09:00', '13:00']]);
});

t('armado completo del catálogo', () => {
  const productos = [
    'Cómo usar: una fila por producto',
    'Código,Nombre,Marca,Especie,Categoría,Presentación,Precio,Precio anterior,Foto,Etiqueta,Destacado,Visible,Palabras clave',
    'RC-1,Alimento Mini Adult,Royal Canin,Perro,Alimento,3 kg,"$ 45.000","52.000",fotos/x.webp,Promo del mes,Sí,Sí,',
    'RC-2,Kitten,Royal Canin,,,"1,5 kg",,,,,No,Sí,',
    'RC-3,Oculto,,,,,1000,,,,,No,',
    ',Sin código ni nada,,,,,,,,,,,',
    'RC-1,Repetido,,,,,,,,,,,',
    'X-9,,,,,,500,,,,,,',
    'EJ,Alpiste,,Aves,,,,,,Ejemplo,,,'
  ].join('\n');
  const precios = 'Código,Precio\nRC-2,"$ 30.500"\nZZZ,100\n';
  const promos = 'Activa,Título,Texto,Detalle,Letra chica,Desde,Hasta,Imagen,Buscar,Botón\nSí,Comedero de regalo,Llevate…,"Línea Mini|Línea gatos",Hasta agotar stock,01/11/2026,30/11/2026,,Royal Canin,\nSí,Vencida,,,,01/01/2026,31/01/2026,,,\nNo,Apagada,,,,,,,,\n';
  const portada = 'Campo,Valor\nTítulo,Todo para tu mascota\nColor de fondo,amarillo\nImagen,fotos/portada.webp\n';
  const negocio = 'Campo,Valor\nWhatsApp,+54 9 11 4216-5130\nHorario lunes,9 a 13 y 16 a 19\nHorario domingo,Cerrado\nFormas de pago,"Efectivo, transferencia y Mercado Pago"\nEnvío mínimo,"$ 15.000"\n';
  const servicios = 'Servicio,Ícono,Texto,Mostrar\nConsultas,🩺,Para perros y gatos,Sí\nCirugías,🏥,,No\n';
  const c = L.armarCatalogo({ productos, precios, promos, portada, negocio, servicios }, { ahora: new Date('2026-11-25T15:00:00Z'), revisar: true });
  const ids = c.productos.map(p => p.i);
  assert.deepStrictEqual(ids, ['RC-1', 'RC-2', 'sin-codigo-ni-nada', 'RC-1-2', 'EJ'], ids.join(','));
  const [a, b] = c.productos;
  assert.strictEqual(a.$, 45000); assert.strictEqual(a.a, 52000); assert.strictEqual(a.d, 1); assert.deepStrictEqual(a.e, ['perro']); assert.strictEqual(a.f, 'fotos/x.webp');
  assert.strictEqual(b.$, 30500, 'el precio de la pestaña Precios pisa al de Productos');
  assert.deepStrictEqual(b.e, ['gato']); assert.strictEqual(b.c, 'alimento');
  assert.strictEqual(c.productos[4].x, 1);
  assert.strictEqual(c.promos.length, 1); assert.deepStrictEqual(c.promos[0].detalle, ['Línea Mini', 'Línea gatos']); assert.strictEqual(c.promos[0].hasta, '2026-11-30');
  assert.strictEqual(c.portada.fondo, '#FFE11A'); assert.strictEqual(c.portada.titulo, 'Todo para tu mascota');
  assert.strictEqual(c.negocio.whatsapp, '5491142165130');
  assert.deepStrictEqual(c.negocio.horarios[1], [['09:00', '13:00'], ['16:00', '19:00']]);
  assert.deepStrictEqual(c.negocio.horarios[0], []);
  assert.deepStrictEqual(c.negocio.pagos, ['Efectivo', 'transferencia', 'Mercado Pago']);
  assert.strictEqual(c.negocio.envio.minimo, 15000);
  assert.deepStrictEqual(c.servicios.map(s => s.nombre), ['Consultas']);
  const textos = c.avisos.map(x => x.texto).join(' | ');
  assert.ok(/repetido/.test(textos), 'avisa código repetido');
  assert.ok(/Falta el nombre/.test(textos), 'avisa fila sin nombre');
  assert.ok(/ZZZ tiene precio pero no está/.test(textos), 'avisa precio sin producto');
});

t('Excel subido + planilla (fotos y extras por código)', () => {
  const base = { archivo: 'Lista base.xlsx', subido: '2026-12-01T12:00:00Z', productos: [
    { c: '1001', n: 'Royal Canin Mini Adult 3 kg', r: 'ALIMENTOS', m: 'Royal Canin', $: 45000, e: 'Perro' },
    { c: '1002', n: 'Piedras sanitarias 4 kg', r: 'ACCESORIOS', m: 'Pipicat', $: 6500, e: '' },
    { c: '1003', n: 'Comedero acero', r: 'ACCESORIOS', m: '', $: 3000, e: 'Perro, Gato' },
    { c: '1004', n: 'Producto viejo', r: '', m: '', $: 100, e: '' },
    { c: '1001', n: 'Repetido', r: '', m: '', $: 1, e: '' }
  ] };
  const productos = [
    'Código,Nombre,Marca,Especie,Categoría,Presentación,Precio,Precio anterior,Foto,Etiqueta,Destacado,Visible',
    '1001,,,,,,,52000,fotos/rc.webp,Promo del mes,Sí,',
    '1004,,,,,,,,,,,No',
    'EXTRA-1,Producto solo de la planilla,,Gato,Juguetes,,900,,,,,'
  ].join('\n');
  const c = L.armarCatalogo({ productos }, { base, revisar: true });
  const ids = c.productos.map(p => p.i);
  assert.deepStrictEqual(ids, ['1001', '1002', '1003', 'EXTRA-1'], ids.join(','));
  const [rc, piedras, comedero] = c.productos;
  assert.strictEqual(rc.n, 'Royal Canin Mini Adult 3 kg', 'el nombre sale del Excel');
  assert.strictEqual(rc.$, 45000, 'el precio sale del Excel');
  assert.strictEqual(rc.a, 52000, 'precio anterior de la planilla');
  assert.strictEqual(rc.f, 'fotos/rc.webp'); assert.strictEqual(rc.d, 1); assert.strictEqual(rc.t, 'Promo del mes');
  assert.strictEqual(rc.c, 'alimento', 'rubro ALIMENTOS → Alimento');
  assert.deepStrictEqual(piedras.e, ['gato'], 'especie vacía: se adivina por la descripción');
  assert.strictEqual(piedras.c, 'higiene', 'rubro ACCESORIOS: se adivina por la descripción');
  assert.deepStrictEqual(comedero.e, ['gato', 'perro'], 'dos especies separadas por coma');
  assert.ok(!c.avisos.some(a => /ACCESORIOS/.test(a.texto)), 'no avisa por rubros del Excel');
  assert.strictEqual(c.excel.cantidad, 4);
  assert.ok(!JSON.stringify(c).toLowerCase().includes('costo'));
});

t('las categorías de animales de Don Gato', () => {
  assert.deepStrictEqual(L.especiesDe('CANINOS', ''), ['perro']);
  assert.deepStrictEqual(L.especiesDe('FELINOS', ''), ['gato']);
  assert.deepStrictEqual(L.especiesDe('GRANJA', ''), ['granja']);
  assert.deepStrictEqual(L.especiesDe('AVES', ''), ['aves']);
  assert.deepStrictEqual(L.especiesDe('PEQUEÑOS', ''), ['roedores']);
  assert.deepStrictEqual(L.especiesDe('ACUARIO', ''), ['peces']);
  assert.deepStrictEqual(L.especiesDe('CANINOS, FELINOS', '').sort(), ['gato', 'perro']);
  assert.deepStrictEqual(L.especiesDe('', 'Alimento para gallinas ponedoras 25 kg'), ['granja']);
  assert.deepStrictEqual(L.especiesDe('', 'Heno para coballos'), ['roedores']);
  assert.strictEqual(L.especiesDe('Todas', '').length, 7);
});

t('precio en $0 = sin stock', () => {
  assert.strictEqual(L.esCero('0'), true); assert.strictEqual(L.esCero('$ 0'), true); assert.strictEqual(L.esCero('0,00'), true);
  assert.strictEqual(L.esCero(0), true); assert.strictEqual(L.esCero(''), false); assert.strictEqual(L.esCero('100'), false);
  const base = { subido: 'x', productos: [{ c: 'A1', n: 'Con stock', $: 1000 }, { c: 'A2', n: 'Sin stock del Excel', $: 0 }] };
  const productos = 'Código,Nombre,Precio,Precio anterior\nB1,Sin stock de la planilla,$ 0,5000\nB2,Sin precio,,\n';
  const c = L.armarCatalogo({ productos }, { base, revisar: true });
  const por = Object.fromEntries(c.productos.map(p => [p.i, p]));
  assert.strictEqual(por.A1.s, undefined); assert.strictEqual(por.A1.$, 1000);
  assert.strictEqual(por.A2.s, 1); assert.strictEqual(por.A2.$, undefined);
  assert.strictEqual(por.B1.s, 1); assert.strictEqual(por.B1.a, undefined, 'sin stock no muestra precio anterior');
  assert.strictEqual(por.B2.s, undefined, 'vacío es «a confirmar», no sin stock');
  assert.ok(!c.avisos.some(a => /no se entiende/.test(a.texto)), 'el 0 no es un error');
});

t('3.500 productos se arman rápido', () => {
  const filas = ['Código,Nombre,Marca,Especie,Categoría,Presentación,Precio'];
  const nombres = ['Alimento perro adulto', 'Piedras sanitarias', 'Pelota de goma', 'Collar regulable', 'Snack dental', 'Alpiste canario', 'Cama moisés'];
  for (let i = 0; i < 3500; i++) filas.push(`A${i},${nombres[i % 7]} ${i},Marca ${i % 40},,,${(i % 20) + 1} kg,"$ ${(1000 + i * 7).toLocaleString('es-AR')}"`);
  const t0 = Date.now();
  const c = L.armarCatalogo({ productos: filas.join('\n') });
  const ms = Date.now() - t0;
  assert.strictEqual(c.productos.length, 3500);
  assert.ok(ms < 1500, `tardó ${ms} ms`);
  assert.ok(JSON.stringify(c).length < 900000, 'el JSON pesa menos de 900 KB');
  console.log(`      (3.500 productos en ${ms} ms, ${Math.round(JSON.stringify(c).length / 1024)} KB)`);
});

console.log(`\n${ok} pruebas OK${process.exitCode ? ', con fallas' : ''}`);
