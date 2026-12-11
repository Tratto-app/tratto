// Pruebas de las cuentas de la caja. Correr con: node pruebas/logica.test.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const L = require('../src/logica.js');
let ok = 0;
const prueba = (nombre, fn) => {
  try {
    fn();
    ok++;
    console.log('✓', nombre);
  } catch (e) {
    console.error('✗', nombre, '\n ', e.message);
    process.exitCode = 1;
  }
};
const $ = (pesos) => Math.round(pesos * 100);

prueba('Leer importes escritos de distintas formas', () => {
  assert.equal(L.parsePesos('1.250'), $(1250));
  assert.equal(L.parsePesos('$ 20.000'), $(20000));
  assert.equal(L.parsePesos('1250,50'), $(1250.5));
  assert.equal(L.parsePesos('1.250,50'), $(1250.5));
  assert.equal(L.parsePesos('1250.5'), $(1250.5));
  assert.equal(L.parsePesos('1.250.000'), $(1250000));
  assert.equal(L.parsePesos('abc'), null);
  assert.equal(L.parsePesos(''), null);
  assert.equal(L.fmtPesos($(17400)), '$17.400');
  assert.equal(L.fmtPesos($(1250.5)), '$1.250,50');
  assert.equal(L.fmtPesos(-$(1000)), '-$1.000');
  assert.equal(L.parseCant('2,5'), 2.5);
  assert.equal(L.fmtCant(2.5), '2,5');
});

prueba('Prueba 1 del pedido: cierre con faltante de $1.000', () => {
  const turno = { inicial: $(20000) };
  const cobros = [
    { medio: 'efectivo', monto: $(15000), ventaId: 'v1' },
    { medio: 'transferencia', monto: $(8000), ventaId: 'v1' },
  ];
  const movs = [
    { tipo: 'gasto', medio: 'efectivo', monto: $(5000) },
    { tipo: 'retiro', medio: 'efectivo', monto: $(10000) },
  ];
  const c = L.cuentasTurno(turno, cobros, movs, new Set());
  assert.equal(c.esperado, $(20000));
  const r = L.resultadoCierre(c.esperado, $(19000), $(500));
  assert.equal(r.estado, 'falta');
  assert.equal(r.diferencia, -$(1000));
  assert.equal(r.pideExplicacion, true);
  assert.equal(L.resultadoCierre(c.esperado, $(20000), $(500)).estado, 'justo');
  assert.equal(L.resultadoCierre(c.esperado, $(19700), $(500)).pideExplicacion, false);
});

prueba('Las ventas anuladas no cuentan en la caja', () => {
  const c = L.cuentasTurno({ inicial: 0 }, [
    { medio: 'efectivo', monto: $(3000), ventaId: 'a' },
    { medio: 'efectivo', monto: $(2000), ventaId: 'b' },
  ], [], new Set(['b']));
  assert.equal(c.esperado, $(3000));
});

prueba('Prueba 11: seña el lunes en efectivo y saldo el viernes por transferencia', () => {
  const cobros = [
    { turnoId: 'lunes', medio: 'efectivo', monto: $(10000), ventaId: 't', concepto: 'sena' },
    { turnoId: 'viernes', medio: 'transferencia', monto: $(25000), ventaId: 't', concepto: 'saldo' },
  ];
  const lunes = L.cuentasTurno({ inicial: $(5000) }, cobros.filter((c) => c.turnoId === 'lunes'), [], new Set());
  const viernes = L.cuentasTurno({ inicial: $(5000) }, cobros.filter((c) => c.turnoId === 'viernes'), [], new Set());
  assert.equal(lunes.esperado, $(15000));
  assert.equal(viernes.esperado, $(5000));
  assert.equal(viernes.porMedio.transferencia, $(25000));
  assert.equal(L.pagadoVenta('t', cobros), $(35000));
});

prueba('Prueba 12: precio por cantidad (49 copias a precio normal, 50 con descuento)', () => {
  const copia = { id: 'c', nombre: 'Copia 10×15', precio: $(400), escalas: [{ desde: 50, precio: $(300) }, { desde: 100, precio: $(250) }] };
  const a = L.calcularCarrito([{ pid: 'c', cant: 49 }], () => copia, null);
  assert.equal(a.total, $(49 * 400));
  assert.equal(a.lineas[0].siguiente.faltan, 1);
  const b = L.calcularCarrito([{ pid: 'c', cant: 50 }], () => copia, null);
  assert.equal(b.total, $(50 * 300));
  assert.equal(b.lineas[0].siguiente.desde, 100);
  const c = L.calcularCarrito([{ pid: 'c', cant: 36 }], () => copia, null);
  assert.equal(c.lineas[0].siguiente.faltan, 14);
});

prueba('Productos sin precio y precio a mano', () => {
  const p = { id: 'f', nombre: 'Fotolibro', precio: null };
  const a = L.calcularCarrito([{ pid: 'f', cant: 1 }], () => p, null);
  assert.equal(a.faltaPrecio, true);
  const b = L.calcularCarrito([{ pid: 'f', cant: 1, manual: $(45000) }], () => p, null);
  assert.equal(b.faltaPrecio, false);
  assert.equal(b.total, $(45000));
});

prueba('Descuentos en % y en pesos', () => {
  const p = { id: 'x', precio: $(1000) };
  assert.equal(L.calcularCarrito([{ pid: 'x', cant: 10 }], () => p, { tipo: '%', valor: 10 }).total, $(9000));
  assert.equal(L.calcularCarrito([{ pid: 'x', cant: 10 }], () => p, { tipo: '$', valor: $(500) }).total, $(9500));
  assert.equal(L.calcularCarrito([{ pid: 'x', cant: 1 }], () => p, { tipo: '$', valor: $(5000) }).total, 0);
});

prueba('Prueba 6: aumento del 10 % redondeando a $100', () => {
  const productos = [
    { id: 'a', nombre: 'A', precio: $(1000), categoria: 'Copias', escalas: [] },
    { id: 'b', nombre: 'B', precio: $(1230), categoria: 'Copias', escalas: [{ desde: 50, precio: $(900) }] },
    { id: 'c', nombre: 'C', precio: null, categoria: 'Copias', escalas: [] },
    { id: 'd', nombre: 'D', precio: $(5000), categoria: 'Otra', escalas: [] },
  ];
  const cambios = L.calcularAumento(productos, 10, $(100), (p) => p.categoria === 'Copias');
  assert.equal(cambios.length, 2);
  assert.equal(cambios[0].despues.precio, $(1100));
  assert.equal(cambios[1].despues.precio, $(1400));
  assert.equal(cambios[1].despues.escalas[0].precio, $(1000));
  assert.equal(cambios[1].antes.precio, $(1230));
  assert.equal(L.redondearArriba($(1300), $(100)), $(1300));
});

prueba('Botones de efectivo sugeridos', () => {
  assert.deepEqual(L.sugerenciasEfectivo($(17400)), [$(18000), $(20000)]);
  assert.deepEqual(L.sugerenciasEfectivo($(2600)), [$(3000), $(5000), $(10000)]);
  assert.deepEqual(L.sugerenciasEfectivo($(20000)), []);
});

prueba('Teléfonos para WhatsApp', () => {
  assert.equal(L.telWhatsApp('221 456-7890', '221'), '5492214567890');
  assert.equal(L.telWhatsApp('0221 15 456-7890', '221'), '5492214567890');
  assert.equal(L.telWhatsApp('15 4567890', '221'), '5492214567890');
  assert.equal(L.telWhatsApp('4567890', '221'), '5492214567890');
  assert.equal(L.telWhatsApp('+54 9 221 399-9289', '221'), '5492213999289');
  assert.equal(L.telWhatsApp('11 15 1234 5678', '221'), '5491112345678');
  assert.equal(L.telWhatsApp('', '221'), '');
});

prueba('Conteo de billetes', () => {
  assert.equal(L.sumaConteo({ [$(10000)]: 1, [$(2000)]: 3, [$(1000)]: 2, [$(500)]: 2 }, 0), $(19000));
  assert.equal(L.sumaConteo({}, $(350)), $(350));
});

prueba('Fechas y días hábiles', () => {
  assert.equal(L.sumarDias('2026-12-11', 7), '2026-12-18');
  assert.equal(L.sumarHabiles('2026-12-11', 1), '2026-12-14');
  assert.equal(L.sumarHabiles('2026-12-11', 15), '2027-01-01');
  const r = L.rangoPeriodo('hoy', new Date(2026, 11, 11, 15).getTime());
  assert.equal(r.hasta - r.desde, 86400000);
  const s = L.rangoPeriodo('semana', new Date(2026, 11, 11, 15).getTime());
  assert.equal(new Date(s.desde).getDay(), 1);
});

prueba('La clave de 4 números se guarda cifrada (SHA-256 igual al de Node)', () => {
  const codigo = fs.readFileSync(new URL('../src/cifrado.js', import.meta.url), 'utf8');
  const sha256 = new Function(codigo + '; return sha256;')();
  for (const t of ['', 'abc', 'sal123:4321', 'x'.repeat(100)]) {
    assert.equal(sha256(t), crypto.createHash('sha256').update(t).digest('hex'));
  }
});

console.log(`\n${ok} pruebas bien`);
