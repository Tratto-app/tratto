/* ════════════════════════════════════════════════════════════════════
   Cuentas de la caja. Funciones puras: no tocan la pantalla ni la base,
   así se pueden probar solas (pruebas/logica.test.mjs).
   La plata se guarda siempre en centavos enteros: $1.250 = 125000.
   ════════════════════════════════════════════════════════════════════ */
const L = (() => {
  const r3 = (n) => Math.round(n * 1000) / 1000;

  // "1.250", "1250,50", "$ 20.000" → centavos. Devuelve null si no es un número.
  function parsePesos(txt) {
    if (txt === null || txt === undefined) return null;
    if (typeof txt === 'number') return Number.isFinite(txt) ? Math.round(txt * 100) : null;
    let s = String(txt).trim().replace(/\$/g, '').replace(/\s/g, '');
    if (!s) return null;
    let neg = false;
    if (s.startsWith('-') || s.startsWith('−')) { neg = true; s = s.slice(1); }
    if (s.includes(',')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (s.includes('.')) {
      const partes = s.split('.');
      if (partes.length > 2 || partes[partes.length - 1].length === 3) s = partes.join('');
    }
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    const c = Math.round(parseFloat(s) * 100);
    return neg ? -c : c;
  }

  // Cantidades: "36", "2,5" → número con hasta 3 decimales. null si no sirve.
  function parseCant(txt) {
    if (txt === null || txt === undefined) return null;
    const s = String(txt).trim().replace(',', '.');
    if (!/^\d*(\.\d+)?$/.test(s) || s === '' || s === '.') return null;
    const n = r3(parseFloat(s));
    return Number.isFinite(n) ? n : null;
  }

  function fmtPesos(c) {
    if (c === null || c === undefined || Number.isNaN(c)) return '—';
    const neg = c < 0;
    const a = Math.abs(Math.round(c));
    const ent = Math.floor(a / 100);
    const dec = a % 100;
    let s = ent.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    if (dec) s += ',' + String(dec).padStart(2, '0');
    return (neg ? '-$' : '$') + s;
  }

  function fmtCant(n) {
    const v = r3(n || 0);
    if (Number.isInteger(v)) return String(v);
    return String(v).replace('.', ',');
  }

  // Precio de un producto según la cantidad (precio por cantidad / escalas).
  function precioPara(prod, cant) {
    const escalas = (prod.escalas || [])
      .filter((e) => e && e.desde > 0 && e.precio !== null && e.precio !== undefined)
      .slice()
      .sort((a, b) => a.desde - b.desde);
    let precio = prod.precio === undefined ? null : prod.precio;
    let escala = null;
    let siguiente = null;
    for (const e of escalas) {
      if (cant >= e.desde) {
        precio = e.precio;
        escala = e;
      } else {
        siguiente = { desde: e.desde, precio: e.precio, faltan: r3(e.desde - cant) };
        break;
      }
    }
    // Una escala "siguiente" que no baja el precio no se avisa.
    if (siguiente && precio !== null && siguiente.precio >= precio) siguiente = null;
    return { precio, escala, siguiente };
  }

  function descuentoEnPesos(desc, subtotal) {
    if (!desc || !desc.valor) return 0;
    const v = desc.tipo === '%' ? Math.round((subtotal * desc.valor) / 100) : desc.valor;
    return Math.min(Math.max(0, v), subtotal);
  }

  // Arma el carrito con precios, subtotales y avisos de precio por cantidad.
  function calcularCarrito(lineas, buscarProducto, desc) {
    const out = [];
    let subtotal = 0;
    for (const ln of lineas) {
      const p = ln.pid ? buscarProducto(ln.pid) : null;
      let precio = null;
      let base = null;
      let escala = null;
      let siguiente = null;
      if (ln.manual !== null && ln.manual !== undefined) {
        precio = ln.manual;
        base = ln.manual;
      } else if (p) {
        const r = precioPara(p, ln.cant);
        precio = r.precio;
        base = p.precio === undefined ? null : p.precio;
        escala = r.escala;
        siguiente = r.siguiente;
      }
      const falta = precio === null || precio === undefined;
      const sub = falta ? 0 : Math.round(precio * ln.cant);
      subtotal += sub;
      out.push({
        ...ln,
        nombre: ln.nombre || (p ? p.nombre : 'Producto'),
        precio: falta ? null : precio,
        base,
        escala,
        siguiente,
        subtotal: sub,
        falta,
        costo: p && p.costo !== undefined ? p.costo : null,
        claseProducto: p ? p.clase || 'servicio' : 'servicio',
      });
    }
    const descuento = descuentoEnPesos(desc, subtotal);
    return {
      lineas: out,
      subtotal,
      descuento,
      total: subtotal - descuento,
      faltaPrecio: out.some((l) => l.falta),
      unidades: r3(out.reduce((a, l) => a + l.cant, 0)),
    };
  }

  // Botones de efectivo sugeridos para un total (sin el "Justo").
  function sugerenciasEfectivo(total) {
    if (!(total > 0)) return [];
    const s = new Set();
    for (const paso of [100000, 500000, 1000000, 2000000]) {
      const v = Math.ceil(total / paso) * paso;
      if (v > total) s.add(v);
    }
    return [...s].sort((a, b) => a - b).slice(0, 3);
  }

  // Cuánto debería haber en la caja. cobros y movs: los de ese turno.
  // anuladas: Set con los id de ventas anuladas (sus cobros no cuentan).
  function cuentasTurno(turno, cobros, movs, anuladas) {
    const porMedio = {};
    for (const c of cobros) {
      if (c.ventaId && anuladas && anuladas.has(c.ventaId)) continue;
      porMedio[c.medio] = (porMedio[c.medio] || 0) + c.monto;
    }
    let gastosEf = 0;
    let gastosOtros = 0;
    let ingresosEf = 0;
    let ingresosOtros = 0;
    let retiros = 0;
    for (const m of movs) {
      const ef = m.medio === 'efectivo';
      if (m.tipo === 'gasto') {
        if (ef) gastosEf += m.monto;
        else gastosOtros += m.monto;
      } else if (m.tipo === 'ingreso') {
        if (ef) ingresosEf += m.monto;
        else ingresosOtros += m.monto;
      } else if (m.tipo === 'retiro') {
        retiros += m.monto;
      }
    }
    const inicial = turno.inicial || 0;
    const efectivo = porMedio.efectivo || 0;
    return {
      inicial,
      porMedio,
      efectivo,
      gastosEf,
      gastosOtros,
      ingresosEf,
      ingresosOtros,
      retiros,
      esperado: inicial + efectivo + ingresosEf - gastosEf - retiros,
    };
  }

  function sumaConteo(billetes, sueltos) {
    let t = sueltos || 0;
    for (const [valor, n] of Object.entries(billetes || {})) t += Number(valor) * (Number(n) || 0);
    return t;
  }

  function resultadoCierre(esperado, contado, tope) {
    const diferencia = contado - esperado;
    return {
      diferencia,
      estado: diferencia === 0 ? 'justo' : diferencia < 0 ? 'falta' : 'sobra',
      pideExplicacion: Math.abs(diferencia) > (tope || 0),
    };
  }

  // Redondeo hacia arriba a un paso en centavos ($100 = 10000).
  function redondearArriba(c, paso) {
    if (!paso) return Math.round(c);
    return Math.ceil(c / paso - 1e-9) * paso;
  }

  function calcularAumento(productos, porcentaje, paso, filtro) {
    const sube = (c) => (c === null || c === undefined ? c : redondearArriba(c * (1 + porcentaje / 100), paso));
    const cambios = [];
    for (const p of productos) {
      if (filtro && !filtro(p)) continue;
      const escalas = p.escalas || [];
      if ((p.precio === null || p.precio === undefined) && !escalas.length) continue;
      cambios.push({
        pid: p.id,
        nombre: p.nombre,
        antes: { precio: p.precio === undefined ? null : p.precio, escalas: escalas.map((e) => ({ ...e })) },
        despues: { precio: sube(p.precio === undefined ? null : p.precio), escalas: escalas.map((e) => ({ desde: e.desde, precio: sube(e.precio) })) },
      });
    }
    return cambios;
  }

  // Número para WhatsApp (formato 549 + característica + número). '' si no se puede.
  function telWhatsApp(tel, caracteristica) {
    let d = String(tel || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('54')) {
      d = d.slice(2);
      if (d.startsWith('9')) d = d.slice(1);
    }
    if (d.startsWith('0')) d = d.slice(1);
    const car = String(caracteristica || '').replace(/\D/g, '');
    if (d.length <= 9) {
      if (d.startsWith('15') && d.length >= 8) d = d.slice(2);
      if (car && d.length + car.length === 10) d = car + d;
    } else if (d.length === 12) {
      for (const n of [2, 3, 4]) {
        if (d.substr(n, 2) === '15') {
          d = d.slice(0, n) + d.slice(n + 2);
          break;
        }
      }
    }
    return d.length === 10 ? '549' + d : '';
  }

  function pagadoVenta(ventaId, cobros) {
    let t = 0;
    for (const c of cobros) if (c.ventaId === ventaId && c.concepto !== 'devolucion') t += c.monto;
    return t;
  }

  function devueltoVenta(ventaId, cobros) {
    let t = 0;
    for (const c of cobros) if (c.ventaId === ventaId && c.concepto === 'devolucion') t -= c.monto;
    return t;
  }

  // ── Fechas (siempre en la hora del aparato) ──
  function isoLocal(d) {
    const x = d instanceof Date ? d : new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  }
  function desdeIso(iso) {
    const [a, m, d] = iso.split('-').map(Number);
    return new Date(a, m - 1, d);
  }
  function sumarDias(iso, n) {
    const d = desdeIso(iso);
    d.setDate(d.getDate() + n);
    return isoLocal(d);
  }
  // Suma días hábiles (sin sábados ni domingos).
  function sumarHabiles(iso, n) {
    const d = desdeIso(iso);
    let k = 0;
    while (k < n) {
      d.setDate(d.getDate() + 1);
      const w = d.getDay();
      if (w !== 0 && w !== 6) k++;
    }
    return isoLocal(d);
  }
  function inicioDia(ms) {
    const d = new Date(ms);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  // Períodos para "Números": devuelve el rango y el anterior del mismo largo.
  function rangoPeriodo(clave, ahora) {
    const hoy = new Date(inicioDia(ahora));
    const man = new Date(hoy);
    man.setDate(man.getDate() + 1);
    const dia = 86400000;
    let desde;
    let hasta = man.getTime();
    let antDesde;
    let antHasta;
    let etiqueta;
    if (clave === 'ayer') {
      desde = hoy.getTime() - dia;
      hasta = hoy.getTime();
      etiqueta = 'Ayer';
    } else if (clave === 'semana') {
      const w = (hoy.getDay() + 6) % 7; // lunes = 0
      const lun = new Date(hoy);
      lun.setDate(lun.getDate() - w);
      desde = lun.getTime();
      etiqueta = 'Esta semana';
      const a = new Date(lun);
      a.setDate(a.getDate() - 7);
      antDesde = a.getTime();
      const b = new Date(man);
      b.setDate(b.getDate() - 7);
      antHasta = b.getTime();
    } else if (clave === 'mes') {
      const ini = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      desde = ini.getTime();
      etiqueta = 'Este mes';
      antDesde = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1).getTime();
      const ultimoAnt = new Date(hoy.getFullYear(), hoy.getMonth(), 0).getDate();
      antHasta = new Date(hoy.getFullYear(), hoy.getMonth() - 1, Math.min(hoy.getDate(), ultimoAnt) + 1).getTime();
    } else if (clave === 'mespasado') {
      desde = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1).getTime();
      hasta = new Date(hoy.getFullYear(), hoy.getMonth(), 1).getTime();
      etiqueta = 'El mes pasado';
      antDesde = new Date(hoy.getFullYear(), hoy.getMonth() - 2, 1).getTime();
      antHasta = desde;
    } else if (clave === '30dias') {
      const a = new Date(man);
      a.setDate(a.getDate() - 30);
      desde = a.getTime();
      etiqueta = 'Últimos 30 días';
    } else {
      desde = hoy.getTime();
      etiqueta = 'Hoy';
    }
    if (antDesde === undefined) {
      const largo = hasta - desde;
      antHasta = desde;
      antDesde = desde - largo;
    }
    return { desde, hasta, etiqueta, anterior: { desde: antDesde, hasta: antHasta } };
  }

  return {
    r3,
    parsePesos,
    parseCant,
    fmtPesos,
    fmtCant,
    precioPara,
    descuentoEnPesos,
    calcularCarrito,
    sugerenciasEfectivo,
    cuentasTurno,
    sumaConteo,
    resultadoCierre,
    redondearArriba,
    calcularAumento,
    telWhatsApp,
    pagadoVenta,
    devueltoVenta,
    isoLocal,
    desdeIso,
    sumarDias,
    sumarHabiles,
    inicioDia,
    rangoPeriodo,
  };
})();
if (typeof module !== 'undefined') module.exports = L;
