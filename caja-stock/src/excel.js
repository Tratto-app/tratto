/* ════════════════════════════════════════════════════════════════════
   Excel sin internet: arma archivos .xlsx y lee .xlsx o .csv.
   ════════════════════════════════════════════════════════════════════ */
const Excel = (() => {
  let tablaCrc = null;
  function crc32(datos) {
    if (!tablaCrc) {
      tablaCrc = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        tablaCrc[n] = c >>> 0;
      }
    }
    let crc = 0xffffffff;
    for (let i = 0; i < datos.length; i++) crc = tablaCrc[(crc ^ datos[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  // ZIP sin comprimir (alcanza para Excel).
  function zip(archivos) {
    const enc = new TextEncoder();
    const partes = [];
    const central = [];
    let off = 0;
    const d = new Date();
    const hora = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const fecha = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (const [nombre, datos] of archivos) {
      const nb = enc.encode(nombre);
      const crc = crc32(datos);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true);
      lh.setUint16(4, 20, true);
      lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true);
      lh.setUint16(10, hora, true);
      lh.setUint16(12, fecha, true);
      lh.setUint32(14, crc, true);
      lh.setUint32(18, datos.length, true);
      lh.setUint32(22, datos.length, true);
      lh.setUint16(26, nb.length, true);
      lh.setUint16(28, 0, true);
      partes.push(new Uint8Array(lh.buffer), nb, datos);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true);
      ch.setUint16(4, 20, true);
      ch.setUint16(6, 20, true);
      ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true);
      ch.setUint16(12, hora, true);
      ch.setUint16(14, fecha, true);
      ch.setUint32(16, crc, true);
      ch.setUint32(20, datos.length, true);
      ch.setUint32(24, datos.length, true);
      ch.setUint16(28, nb.length, true);
      ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nb);
      off += 30 + nb.length + datos.length;
    }
    const tamCentral = central.reduce((a, b) => a + b.length, 0);
    const fin = new DataView(new ArrayBuffer(22));
    fin.setUint32(0, 0x06054b50, true);
    fin.setUint16(8, archivos.length, true);
    fin.setUint16(10, archivos.length, true);
    fin.setUint32(12, tamCentral, true);
    fin.setUint32(16, off, true);
    return new Blob([...partes, ...central, new Uint8Array(fin.buffer)], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
  }

  const escX = (s) => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  const letra = (i) => {
    let s = '';
    let n = i + 1;
    while (n) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  };

  // hojas: [{ nombre, filas: [[encabezados...], [valores...], ...] }]
  function crear(hojas) {
    const enc = new TextEncoder();
    const nombres = hojas.map((h, i) => String(h.nombre || 'Hoja ' + (i + 1)).replace(/[[\]*?/\\:]/g, ' ').slice(0, 31));
    const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const archivos = [];
    archivos.push(['[Content_Types].xml', `${xml}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${hojas.map((h, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`]);
    archivos.push(['_rels/.rels', `${xml}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`]);
    archivos.push(['xl/workbook.xml', `${xml}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${nombres.map((n, i) => `<sheet name="${escX(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`]);
    archivos.push(['xl/_rels/workbook.xml.rels', `${xml}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${hojas.map((h, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`]);
    archivos.push(['xl/styles.xml', `${xml}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`]);
    hojas.forEach((h, i) => {
      const anchos = [];
      h.filas.forEach((fila) => fila.forEach((v, c) => {
        const largo = v === null || v === undefined ? 0 : String(v).length;
        anchos[c] = Math.min(50, Math.max(anchos[c] || 8, largo + 2));
      }));
      const cols = anchos.length ? `<cols>${anchos.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : '';
      const filas = h.filas.map((fila, r) => `<row r="${r + 1}">${fila.map((v, c) => {
        if (v === null || v === undefined || v === '') return '';
        const ref = letra(c) + (r + 1);
        const s = r === 0 ? ' s="1"' : '';
        if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${ref}"${s}><v>${v}</v></c>`;
        return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${escX(v)}</t></is></c>`;
      }).join('')}</row>`).join('');
      archivos.push([`xl/worksheets/sheet${i + 1}.xml`, `${xml}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>${cols}<sheetData>${filas}</sheetData></worksheet>`]);
    });
    return zip(archivos.map(([n, t]) => [n, enc.encode(t)]));
  }

  function colIndice(letras) {
    let n = 0;
    for (const ch of letras.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
  }

  async function leerXlsx(buf) {
    const dv = new DataView(buf);
    const u8 = new Uint8Array(buf);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('El archivo no parece un Excel (.xlsx)');
    const n = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    const archivos = {};
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const metodo = dv.getUint16(p + 10, true);
      const comp = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true);
      const xlen = dv.getUint16(p + 30, true);
      const clen = dv.getUint16(p + 32, true);
      const off = dv.getUint32(p + 42, true);
      archivos[dec.decode(u8.subarray(p + 46, p + 46 + nlen))] = { metodo, comp, off };
      p += 46 + nlen + xlen + clen;
    }
    async function leer(nombre) {
      const a = archivos[nombre];
      if (!a) return null;
      const nl = dv.getUint16(a.off + 26, true);
      const xl = dv.getUint16(a.off + 28, true);
      const ini = a.off + 30 + nl + xl;
      const datos = u8.slice(ini, ini + a.comp);
      if (a.metodo === 0) return dec.decode(datos);
      if (typeof DecompressionStream === 'undefined') throw new Error('Este navegador no puede leer Excel: guardalo como CSV');
      const flujo = new Blob([datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(flujo).text();
    }
    const porTag = (nodo, tag) => [...nodo.getElementsByTagNameNS('*', tag)];
    const compartidos = [];
    const ss = await leer('xl/sharedStrings.xml');
    if (ss) {
      const doc = new DOMParser().parseFromString(ss, 'application/xml');
      for (const si of porTag(doc, 'si')) {
        compartidos.push(porTag(si, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join(''));
      }
    }
    const hojas = Object.keys(archivos).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k))
      .sort((a, b) => parseInt(a.match(/(\d+)\.xml$/)[1], 10) - parseInt(b.match(/(\d+)\.xml$/)[1], 10));
    if (!hojas.length) throw new Error('El Excel no tiene hojas');
    const doc = new DOMParser().parseFromString(await leer(hojas[0]), 'application/xml');
    const filas = [];
    for (const row of porTag(doc, 'row')) {
      const fila = [];
      for (const c of porTag(row, 'c')) {
        const ref = (c.getAttribute('r') || '').replace(/\d+/g, '');
        const col = ref ? colIndice(ref) : fila.length;
        const t = c.getAttribute('t');
        const vNodo = porTag(c, 'v')[0];
        let v = '';
        if (t === 's') v = compartidos[Number(vNodo ? vNodo.textContent : 0)] || '';
        else if (t === 'inlineStr') v = porTag(c, 't').map((x) => x.textContent).join('');
        else v = vNodo ? vNodo.textContent : '';
        fila[col] = v;
      }
      filas.push(Array.from(fila, (x) => (x === undefined ? '' : x)));
    }
    return filas;
  }

  function leerCsv(texto) {
    texto = texto.replace(/^﻿/, '');
    const primera = texto.split(/\r?\n/)[0] || '';
    const sep = (primera.match(/;/g) || []).length > (primera.match(/,/g) || []).length ? ';' : (primera.includes('\t') ? '\t' : ',');
    const filas = [];
    let fila = [];
    let campo = '';
    let comillas = false;
    for (let i = 0; i < texto.length; i++) {
      const ch = texto[i];
      if (comillas) {
        if (ch === '"') {
          if (texto[i + 1] === '"') { campo += '"'; i++; } else comillas = false;
        } else campo += ch;
      } else if (ch === '"') comillas = true;
      else if (ch === sep) { fila.push(campo); campo = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && texto[i + 1] === '\n') i++;
        fila.push(campo);
        filas.push(fila);
        fila = [];
        campo = '';
      } else campo += ch;
    }
    if (campo || fila.length) { fila.push(campo); filas.push(fila); }
    return filas.filter((f) => f.some((x) => String(x).trim() !== ''));
  }

  async function leerArchivo(archivo) {
    const nombre = (archivo.name || '').toLowerCase();
    if (nombre.endsWith('.xlsx')) return leerXlsx(await archivo.arrayBuffer());
    if (nombre.endsWith('.xls')) throw new Error('Ese formato de Excel es muy viejo: guardalo como .xlsx o .csv');
    return leerCsv(await archivo.text());
  }

  return { crear, leerArchivo, leerCsv, leerXlsx };
})();
