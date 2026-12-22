import {
  bytesFoto, categorias, escapar, estampados, fechaLegible, hoy, maxFotos, nombreCategoria, nombreVenta,
  normalizar, ofertaVigente, pesos, tallesJuveniles, tallesNumeros, textoColores, textoTalles, ventas,
} from './catalogo-comun.js';

/* Planilla de productos de Jazmín a tu estilo. Con el enlace de edición
   (/gestion#editar=CLAVE) se cargan, cambian y eliminan productos; sin el
   enlace se ve la lista publicada, solo para leer. */

const $ = id => document.getElementById(id);
const porPagina = 25;
const clave = (location.hash.match(/^#editar=([A-Za-z0-9_-]{43})$/) || [])[1];
const ficha = $('ficha');
const listaFotos = $('fotos');
const entradaFoto = $('foto');
const tienda = 'https://jazminatuestilo.site/';

let productos = [];
let editable = false;
let pagina = 0;
let editando = null;
let fotos = [];
let colaFotos = Promise.resolve();
let guardando = false;
let tAviso = 0;

$('categoria').innerHTML = categorias.map(c => `<option value="${c.id}">${escapar(c.nombre)}</option>`).join('');
$('filtro-categoria').insertAdjacentHTML('beforeend', categorias.map(c => `<option value="${c.id}">${escapar(c.nombre)}</option>`).join(''));
$('venta').innerHTML = ventas.map(v => `<option value="${v.id}">${escapar(v.nombre)}</option>`).join('');
const chip = (nombre, valor, texto) => `<label class="chip"><input type="checkbox" name="${nombre}" value="${valor}"><span>${escapar(texto)}</span></label>`;
$('talles-numeros').innerHTML = tallesNumeros.map(t => chip('talle', t, t)).join('');
$('talles-juveniles').innerHTML = tallesJuveniles.map(t => chip('talle-juvenil', t, t)).join('');
$('estampados').innerHTML = estampados.map(e => chip('estampado', e.id, e.nombre)).join('');

/* ---------- Pedidos al servidor ---------- */
async function pedir(datos) {
  const headers = { Authorization: `Bearer ${clave}` };
  let respuesta;
  try {
    respuesta = await fetch('/api/gestion', {
      cache: 'no-store',
      redirect: 'error',
      headers,
      ...(datos === undefined ? {} : {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      }),
    });
  } catch {
    throw new Error('No hay conexión. Revisá internet y probá de nuevo.');
  }
  const resultado = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const error = new Error((resultado && resultado.error)
      || (respuesta.status === 413 ? 'La foto es demasiado pesada. Probá con otra.' : 'No se pudo completar. Probá de nuevo en unos segundos.'));
    error.status = respuesta.status;
    throw error;
  }
  return resultado;
}

const sinEnlace = 'El enlace de edición ya no está habilitado. Pedí el enlace nuevo.';
const mensajeError = error => (error.status === 401 ? sinEnlace : error.message);

function aviso(texto) {
  $('aviso').textContent = texto;
  clearTimeout(tAviso);
  tAviso = setTimeout(() => { $('aviso').textContent = ''; }, 5000);
}

/* ---------- Lista ---------- */
const estado = p => (!p.activo ? 'oculto' : p.stock === 0 ? 'agotado' : 'publicado');
const textoEstado = { oculto: 'Oculto', agotado: 'Agotado', publicado: 'Publicado' };
const tamPack = venta => (venta === 'docena' ? 12 : venta === 'mediaDocena' ? 6 : 0);
const vistaFoto = f => (f.archivo ? `/img/productos/${f.archivo}-${f.anchos[0]}.webp` : f.srcChica || f.src);

function cuandoOferta(p, fecha) {
  if (p.precioOferta == null) return '';
  if (p.ofertaHasta && p.ofertaHasta < fecha) return 'Ya terminó';
  if (p.ofertaDesde && p.ofertaDesde > fecha) return `Empieza el ${fechaLegible(p.ofertaDesde)}`;
  return p.ofertaHasta ? `Hasta el ${fechaLegible(p.ofertaHasta)}` : 'Sin fecha de fin';
}

function detalleTalles(talles) {
  const texto = textoTalles(talles);
  if (texto === 'Único') return 'talle único';
  if (texto === 'A consultar') return 'talles a consultar';
  if (talles.length === 1) return 'talle ' + texto;
  return 'talles ' + texto.charAt(0).toLowerCase() + texto.slice(1);
}

function fila(p, fecha) {
  const est = estado(p);
  const tam = tamPack(p.venta);
  const detalles = [nombreCategoria(p.categoria), detalleTalles(p.talles)];
  if (p.fotos.length !== 1) detalles.push(p.fotos.length ? `${p.fotos.length} fotos` : 'sin foto');
  const foto = p.fotos[0]
    ? `<img src="${escapar(vistaFoto(p.fotos[0]))}" alt="" width="48" height="48" loading="lazy">`
    : '<span class="sin-foto" aria-hidden="true"></span>';
  const extra = [
    tam ? `${p.venta === 'docena' ? 'Docena' : 'Media docena'} ${pesos(tam * p.precioPrenda)}` : '',
    p.precioSuelta != null ? `Suelta ${pesos(p.precioSuelta)}` : '',
  ].filter(Boolean).map(t => `<small>${t}</small>`).join('');
  const cuando = cuandoOferta(p, fecha);
  const oferta = p.precioOferta == null ? '—'
    : `<span class="${ofertaVigente(p, fecha) ? '' : 'apagada'}">${pesos(p.precioOferta)}</span><small>${escapar(cuando)}</small>`;
  return `<tr>
    <td><div class="celda-producto">${foto}<div><strong>${escapar(p.nombre)}</strong><small>${escapar(detalles.join(' · '))}</small></div></div></td>
    <td data-titulo="Precio"><span class="precio">${pesos(p.precioPrenda)}</span>${extra}</td>
    <td data-titulo="Oferta">${oferta}</td>
    ${editable ? `<td data-titulo="Stock">${p.stock == null ? '<span class="tenue">Sin controlar</span>' : p.stock}</td>` : ''}
    <td data-titulo="Estado"><span class="estado estado-${est}">${textoEstado[est]}</span></td>
    ${editable ? `<td class="accion"><button type="button" class="editar" data-id="${escapar(p.id)}">Editar<span class="sr"> ${escapar(p.nombre)}</span></button></td>` : ''}
  </tr>`;
}

function coinciden() {
  const terminos = normalizar($('buscar').value.trim()).split(/\s+/).filter(Boolean);
  const filtro = $('filtro-estado').value;
  const cat = $('filtro-categoria').value;
  const fecha = hoy();
  return productos.filter(p => {
    const texto = normalizar(`${p.nombre} ${p.id} ${nombreCategoria(p.categoria)} ${textoColores(p.colores)}`);
    if (!terminos.every(t => texto.includes(t))) return false;
    if (cat && p.categoria !== cat) return false;
    if (filtro === 'oferta') return p.activo && ofertaVigente(p, fecha);
    if (filtro === 'publicado') return p.activo;
    return !filtro || estado(p) === filtro;
  });
}

function pintar() {
  const fecha = hoy();
  const lista = coinciden();
  pagina = Math.min(pagina, Math.max(0, Math.ceil(lista.length / porPagina) - 1));
  const inicio = pagina * porPagina;
  const visibles = lista.slice(inicio, inicio + porPagina);
  $('filas').innerHTML = visibles.map(p => fila(p, fecha)).join('')
    || `<tr><td colspan="${editable ? 6 : 4}" class="vacio">No hay productos con esos filtros.</td></tr>`;
  $('cuenta').textContent = visibles.length
    ? `${inicio + 1}–${inicio + visibles.length} de ${lista.length} ${lista.length === 1 ? 'producto' : 'productos'}`
    : '0 productos';
  $('anterior').disabled = pagina === 0;
  $('siguiente').disabled = inicio + visibles.length >= lista.length;
  $('anterior').parentElement.hidden = lista.length <= porPagina;
  const datos = [
    ['Productos', productos.length],
    ...(editable ? [['Publicados', productos.filter(p => p.activo).length]] : []),
    ['Agotados', productos.filter(p => estado(p) === 'agotado').length],
    ['Ofertas vigentes', productos.filter(p => p.activo && ofertaVigente(p, fecha)).length],
  ];
  $('resumen').innerHTML = datos.map(([t, n]) => `<div class="dato"><span>${t}</span><strong>${n}</strong></div>`).join('');
}

/* ---------- Carga ---------- */
async function leerPublicado() {
  let respuesta;
  try {
    respuesta = await fetch('/api/catalogo', { cache: 'no-store' });
  } catch {
    throw new Error('No hay conexión. Revisá internet y probá de nuevo.');
  }
  if (!respuesta.ok) throw new Error('No se pudo cargar la planilla. Probá de nuevo en un rato.');
  const datos = await respuesta.json();
  return datos.productos.map(p => ({
    ...p,
    precioPrenda: p.oferta ? p.oferta.antes : p.precioPrenda,
    precioOferta: p.oferta ? p.precioPrenda : null,
    ofertaDesde: null,
    ofertaHasta: p.oferta ? p.oferta.hasta : null,
    activo: true,
    stock: p.agotado ? 0 : null,
  }));
}

function ponerEditable(valor) {
  editable = valor;
  for (const id of ['vista-publica', 'nuevo', 'opcion-ocultos', 'col-stock', 'col-editar']) $(id).hidden = !valor;
  if (!valor && $('filtro-estado').value === 'oculto') $('filtro-estado').value = '';
  $('bajada').textContent = valor
    ? 'Lo que guardes acá se ve en la tienda en un minuto, como mucho.'
    : 'Productos y precios publicados en la tienda.';
}

async function actualizar() {
  try {
    let enlaceVencido = false;
    if (clave) {
      try {
        productos = (await pedir()).productos;
        ponerEditable(true);
      } catch (error) {
        if (error.status !== 401) throw error;
        enlaceVencido = true;
      }
    }
    if (!clave || enlaceVencido) {
      productos = await leerPublicado();
      ponerEditable(false);
    }
    $('arranque').hidden = true;
    $('tablero').hidden = false;
    pintar();
    if (enlaceVencido) aviso('El enlace de edición ya no está habilitado. Podés ver la lista publicada.');
    return !enlaceVencido;
  } catch (error) {
    if ($('tablero').hidden) $('arranque').textContent = 'La planilla no está disponible. Recargá la página para volver a intentar.';
    else aviso(error.message);
    return false;
  }
}

/* ---------- Fotos ---------- */
function pintarFotos() {
  listaFotos.innerHTML = fotos.map((item, i) => `<div class="foto${item.ocupada ? ' ocupada' : ''}">
    <img src="${escapar(item.vista)}" alt="Foto ${i + 1}" width="100" height="100">
    <div>
      ${item.ocupada ? '<span class="subiendo">Subiendo…</span>'
        : i === 0 ? '<span class="portada">Portada</span>'
          : `<button type="button" data-portada="${i}">Hacer portada<span class="sr"> la foto ${i + 1}</span></button>`}
      <button type="button" data-quitar="${i}">Quitar<span class="sr"> la foto ${i + 1}</span></button>
    </div>
  </div>`).join('');
  const lleno = fotos.length >= maxFotos;
  entradaFoto.disabled = guardando || lleno;
  $('cuenta-fotos').textContent = lleno
    ? `Tiene ${maxFotos} fotos, el máximo. Para agregar otra, quitá una.`
    : `${fotos.length} de ${maxFotos} fotos`;
}

async function abrirImagen(archivo) {
  try {
    return await createImageBitmap(archivo, { imageOrientation: 'from-image' });
  } catch {
    // Algunos celulares no la abren así: se prueba como imagen común.
  }
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = new Image();
    imagen.src = url;
    await imagen.decode();
    return imagen;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function colorPromedio(fuente) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 8;
  lienzo.height = 8;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(fuente, 0, 0, 8, 8);
  const d = ctx.getImageData(0, 0, 8, 8).data;
  const suma = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k += 1) suma[k] += d[i + k];
  return '#' + suma.map(v => Math.round(v / 64).toString(16).padStart(2, '0')).join('');
}

const comoBase64 = blob => new Promise((resolver, rechazar) => {
  const lector = new FileReader();
  lector.onload = () => resolver(String(lector.result).split(',')[1] || '');
  lector.onerror = () => rechazar(lector.error);
  lector.readAsDataURL(blob);
});
const aBlob = (lienzo, tipo, calidad) => new Promise(resolver => lienzo.toBlob(resolver, tipo, calidad));

/* Achica la foto a lo más grande que entra en el peso permitido. Si el
   navegador no sabe armar WebP (algunos iPhone), la pasa a JPG. */
async function achicar(fuente, ancho, alto, pasos, maxBytes) {
  const lienzo = document.createElement('canvas');
  const ctx = lienzo.getContext('2d');
  for (const tipo of ['image/webp', 'image/jpeg']) {
    for (const [maxAncho, maxAlto, calidad] of pasos) {
      const escala = Math.min(1, maxAncho / ancho, maxAlto / alto);
      lienzo.width = Math.max(1, Math.round(ancho * escala));
      lienzo.height = Math.max(1, Math.round(alto * escala));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, lienzo.width, lienzo.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(fuente, 0, 0, lienzo.width, lienzo.height);
      const blob = await aBlob(lienzo, tipo, calidad);
      if (!blob || blob.type !== tipo) break;
      if (blob.size <= maxBytes) return { tipo, datos: await comoBase64(blob), ancho: lienzo.width, alto: lienzo.height };
    }
  }
  return null;
}

async function prepararFoto(archivo) {
  const fuente = await abrirImagen(archivo);
  if (!fuente) {
    const heic = /hei[cf]/i.test(archivo.type) || /\.hei[cf]$/i.test(archivo.name);
    throw new Error(heic
      ? `No pudimos abrir «${archivo.name}» porque está en formato HEIC. Sacale una captura de pantalla a la foto y subí la captura.`
      : `No pudimos abrir «${archivo.name}». Probá con otra foto o con una captura de pantalla de la foto.`);
  }
  const ancho = fuente.naturalWidth || fuente.width;
  const alto = fuente.naturalHeight || fuente.height;
  try {
    const grande = await achicar(fuente, ancho, alto, [[1200, 1600, 0.82], [1200, 1600, 0.72], [1000, 1333, 0.7], [800, 1066, 0.66]], bytesFoto);
    const chica = await achicar(fuente, ancho, alto, [[600, 800, 0.8], [600, 800, 0.7], [480, 640, 0.66]], 120000);
    if (!grande || !chica) throw new Error(`No pudimos preparar «${archivo.name}». Probá con otra foto o con una captura de pantalla.`);
    return { grande, chica, color: colorPromedio(fuente) };
  } finally {
    if (fuente.close) fuente.close();
  }
}

async function subirFoto(archivo) {
  const { grande, chica, color } = await prepararFoto(archivo);
  const g = await pedir({ accion: 'foto', foto: { tipo: grande.tipo, datos: grande.datos } });
  const c = await pedir({ accion: 'foto', foto: { tipo: chica.tipo, datos: chica.datos } });
  return { src: g.src, srcChica: c.src, ancho: grande.ancho, alto: grande.alto, anchoChica: chica.ancho, color };
}

function agregarFotos(archivos) {
  for (const archivo of archivos) {
    const item = { vista: URL.createObjectURL(archivo), nueva: true, ocupada: true };
    // De a una por vez, para no llenar la memoria del celular.
    item.lista = colaFotos = colaFotos.catch(() => {}).then(() => subirFoto(archivo));
    item.lista.then(foto => { item.foto = foto; item.ocupada = false; }, error => {
      item.fallo = true;
      if (fotos.includes(item)) $('error').textContent = mensajeError(error);
      if (!guardando) {
        fotos = fotos.filter(x => x !== item);
        URL.revokeObjectURL(item.vista);
      }
    }).finally(() => { if (!guardando && ficha.open) pintarFotos(); });
    fotos.push(item);
  }
  pintarFotos();
}

/* ---------- Ficha ---------- */
function leerPrecio(id, nombre, { cero = false } = {}) {
  const texto = $(id).value.replace(/[$\s]/g, '');
  if (!texto) return null;
  const limpio = /^\d{1,3}(\.\d{3})+$/.test(texto) ? texto.replace(/\./g, '') : texto;
  if (!/^\d+$/.test(limpio) || (!cero && Number(limpio) === 0)) {
    const error = new Error(`Revisá ${nombre}: escribilo solo con números, por ejemplo 6500.`);
    error.campo = id;
    throw error;
  }
  return Number(limpio);
}

function precioSeguro(id) {
  try {
    return leerPrecio(id, '');
  } catch {
    return null;
  }
}

function resumenPrecio() {
  const precio = precioSeguro('precio');
  const oferta = precioSeguro('oferta');
  const venta = $('venta').value;
  const tam = tamPack(venta);
  if (!precio) {
    $('resumen-precio').textContent = tam ? `La ${venta === 'docena' ? 'docena' : 'media docena'} se calcula con el precio por prenda.` : '';
    return;
  }
  const partes = [`Por prenda: ${pesos(precio)}`];
  if (tam) partes.push(`${venta === 'docena' ? 'docena' : 'media docena'}: ${pesos(tam * precio)}`);
  if (oferta && oferta < precio) partes.push(`con la oferta, ${pesos(oferta)}${tam ? ` (pack ${pesos(tam * oferta)})` : ''}`);
  $('resumen-precio').textContent = partes.join(' · ');
}

function tipoTalle(talles) {
  if (!Array.isArray(talles) || !talles.length) return 'consultar';
  if (talles[0] === 'único') return 'unico';
  return talles[0] > 8 ? 'juveniles' : 'numeros';
}

function mostrarTalles() {
  const tipo = ($('formulario').querySelector('[name="tipo-talle"]:checked') || {}).value;
  $('talles-numeros').hidden = tipo !== 'numeros';
  $('talles-juveniles').hidden = tipo !== 'juveniles';
}

function tallesElegidos() {
  const tipo = ($('formulario').querySelector('[name="tipo-talle"]:checked') || {}).value;
  const marcados = nombre => [...$('formulario').querySelectorAll(`[name="${nombre}"]:checked`)].map(c => Number(c.value));
  if (tipo === 'unico') return ['único'];
  if (tipo === 'numeros' || tipo === 'juveniles') {
    const lista = marcados(tipo === 'numeros' ? 'talle' : 'talle-juvenil');
    if (!lista.length) {
      const error = new Error('Marcá al menos un talle, o elegí «Talle único» o «A consultar».');
      error.campo = tipo === 'numeros' ? 'talles-numeros' : 'talles-juveniles';
      throw error;
    }
    return lista;
  }
  if (tipo === 'consultar') return null;
  const error = new Error('Elegí los talles: del 1 al 8, juveniles, único o a consultar.');
  error.campo = 'tipos-talle';
  throw error;
}

function abrirFicha(p) {
  if (!editable) return;
  editando = p || null;
  const f = $('formulario');
  f.reset();
  $('titulo-ficha').textContent = p ? 'Editar producto' : 'Nuevo producto';
  $('guardar').textContent = textoGuardar();
  $('nombre').value = p ? p.nombre : '';
  $('categoria').value = p ? p.categoria : categorias[0].id;
  $('venta').value = p ? p.venta : 'prenda';
  $('precio').value = p ? p.precioPrenda : '';
  $('suelta').value = p && p.precioSuelta != null ? p.precioSuelta : '';
  const tipo = p ? tipoTalle(p.talles) : '';
  for (const r of f.querySelectorAll('[name="tipo-talle"]')) r.checked = r.value === tipo;
  for (const c of f.querySelectorAll('[name="talle"], [name="talle-juvenil"]')) c.checked = !!p && Array.isArray(p.talles) && p.talles.includes(Number(c.value));
  $('surtido').value = p ? p.surtido || '' : '';
  $('descripcion').value = p ? p.descripcion || '' : '';
  $('colores').value = p ? textoColores(p.colores) : '';
  for (const c of f.querySelectorAll('[name="estampado"]')) c.checked = !!p && p.estampados.includes(c.value);
  $('oferta').value = p && p.precioOferta != null ? p.precioOferta : '';
  $('desde').value = p && p.ofertaDesde ? p.ofertaDesde : '';
  $('hasta').value = p && p.ofertaHasta ? p.ofertaHasta : '';
  $('stock').value = p && p.stock != null ? p.stock : '';
  $('activo').checked = p ? p.activo : true;
  $('eliminar').hidden = !p;
  fotos = p ? p.fotos.map(foto => ({ foto, vista: vistaFoto(foto) })) : [];
  $('error').textContent = '';
  for (const malo of f.querySelectorAll('[aria-invalid]')) malo.removeAttribute('aria-invalid');
  pintarFotos();
  mostrarTalles();
  resumenPrecio();
  ficha.showModal();
  ficha.querySelector('.campos').scrollTop = 0;
  $('nombre').focus();
}

function mostrarError(texto, campo) {
  $('error').textContent = texto;
  const el = campo && $(campo);
  if (el) {
    el.setAttribute('aria-invalid', 'true');
    el.scrollIntoView({ block: 'center' });
    (el.matches('input, select, textarea') ? el : el.querySelector('input') || el).focus({ preventScroll: true });
  } else {
    $('error').scrollIntoView({ block: 'nearest' });
  }
}

function leerFicha() {
  const nombre = $('nombre').value.trim();
  if (nombre.length < 2) throw Object.assign(new Error('Escribí el nombre del producto.'), { campo: 'nombre' });
  const precioPrenda = leerPrecio('precio', 'el precio por prenda');
  if (precioPrenda == null) throw Object.assign(new Error('Completá el precio por prenda.'), { campo: 'precio' });
  const precioOferta = leerPrecio('oferta', 'el precio de oferta');
  if (precioOferta != null && precioOferta >= precioPrenda) {
    throw Object.assign(new Error('El precio de oferta tiene que ser menor que el precio por prenda.'), { campo: 'oferta' });
  }
  const desde = $('desde').value || null;
  const hasta = $('hasta').value || null;
  if (precioOferta != null && desde && hasta && desde > hasta) {
    throw Object.assign(new Error('En la oferta, la fecha «Hasta» tiene que ser igual o posterior a «Desde».'), { campo: 'hasta' });
  }
  return {
    id: editando ? editando.id : null,
    version: editando ? editando.version : null,
    nombre,
    categoria: $('categoria').value,
    venta: $('venta').value,
    precioPrenda,
    precioSuelta: leerPrecio('suelta', 'el precio suelta'),
    talles: tallesElegidos(),
    surtido: $('surtido').value,
    descripcion: $('descripcion').value,
    colores: $('colores').value,
    estampados: [...$('formulario').querySelectorAll('[name="estampado"]:checked')].map(c => c.value),
    precioOferta,
    ofertaDesde: precioOferta == null ? null : desde,
    ofertaHasta: precioOferta == null ? null : hasta,
    stock: leerPrecio('stock', 'el stock', { cero: true }),
    activo: $('activo').checked,
  };
}

async function guardar(evento) {
  evento.preventDefault();
  if (guardando) return;
  for (const malo of $('formulario').querySelectorAll('[aria-invalid]')) malo.removeAttribute('aria-invalid');
  let producto;
  try {
    producto = leerFicha();
  } catch (error) {
    mostrarError(error.message, error.campo);
    return;
  }
  guardando = true;
  entradaFoto.disabled = true;
  listaFotos.inert = true;
  $('guardar').disabled = true;
  $('eliminar').disabled = true;
  $('guardar').textContent = fotos.some(item => item.ocupada) ? 'Subiendo fotos…' : 'Guardando…';
  $('error').textContent = '';
  try {
    producto.fotos = [];
    for (const item of fotos) producto.fotos.push(item.nueva ? await item.lista : item.foto);
    $('guardar').textContent = 'Guardando…';
    const { producto: guardado } = await pedir({ accion: 'guardar', producto });
    if (editando) productos = productos.map(p => (p.id === guardado.id ? guardado : p));
    else {
      productos = [guardado, ...productos];
      $('buscar').value = '';
      $('filtro-estado').value = '';
      $('filtro-categoria').value = '';
      pagina = 0;
    }
    guardando = false;
    ficha.close();
    pintar();
    aviso(guardado.activo ? 'Guardado. En la tienda se ve en un minuto, como mucho.' : 'Guardado. Está oculto: no aparece en la tienda.');
    const boton = $('filas').querySelector(`[data-id="${CSS.escape(guardado.id)}"]`);
    (boton || $('nuevo')).focus({ preventScroll: !boton });
  } catch (error) {
    mostrarError(mensajeError(error));
  } finally {
    guardando = false;
    for (const item of fotos) if (item.fallo) URL.revokeObjectURL(item.vista);
    fotos = fotos.filter(item => !item.fallo);
    if (ficha.open) pintarFotos();
    listaFotos.inert = false;
    $('guardar').disabled = false;
    $('eliminar').disabled = false;
    $('guardar').textContent = textoGuardar();
  }
}
const textoGuardar = () => (editando ? 'Guardar cambios' : 'Guardar producto');

async function eliminar() {
  if (!editando || guardando) return;
  const seguro = confirm(`¿Eliminar «${editando.nombre}»?\n\nSe borra de la tienda y de esta planilla. Si solo querés sacarlo un tiempo, tocá «Cancelar» y desmarcá «Mostrar en la tienda».`);
  if (!seguro) return;
  guardando = true;
  $('eliminar').disabled = true;
  $('guardar').disabled = true;
  $('eliminar').textContent = 'Eliminando…';
  $('error').textContent = '';
  try {
    await pedir({ accion: 'eliminar', producto: { id: editando.id, version: editando.version } });
    productos = productos.filter(p => p.id !== editando.id);
    guardando = false;
    ficha.close();
    pintar();
    aviso('Producto eliminado.');
    $('nuevo').focus({ preventScroll: true });
  } catch (error) {
    mostrarError(mensajeError(error));
  } finally {
    guardando = false;
    $('eliminar').disabled = false;
    $('guardar').disabled = false;
    $('eliminar').textContent = 'Eliminar producto';
  }
}

/* ---------- Descarga para Excel ---------- */
function descargar() {
  const columnas = ['Código', 'Nombre', 'Categoría', 'Cómo se vende', 'Precio por prenda', 'Precio docena o media', 'Precio suelta',
    'Precio de oferta', ...(editable ? ['Oferta desde', 'Oferta hasta', 'Stock'] : ['Oferta hasta']), 'Estado', 'Talles', 'Surtido',
    'Colores', 'Estampado', 'Descripción', 'Link', 'Foto'];
  const celda = valor => {
    const texto = String(valor ?? '');
    return `"${(/^[\s\u0000-\u001f]*[=+@-]/.test(texto) ? "'" + texto : texto).replace(/"/g, '""')}"`;
  };
  const filas = productos.map(p => {
    const tam = tamPack(p.venta);
    const f = p.fotos[0];
    return [p.id, p.nombre, nombreCategoria(p.categoria), nombreVenta(p.venta), p.precioPrenda, tam ? tam * p.precioPrenda : '',
      p.precioSuelta, p.precioOferta, ...(editable ? [fechaLegible(p.ofertaDesde), fechaLegible(p.ofertaHasta), p.stock] : [fechaLegible(p.ofertaHasta)]),
      textoEstado[estado(p)], textoTalles(p.talles), p.surtido, textoColores(p.colores),
      p.estampados.map(e => (estampados.find(x => x.id === e) || { nombre: e }).nombre).join(', '), p.descripcion,
      `${tienda}#producto-${p.id}`, f ? new URL(f.archivo ? `/img/productos/${f.archivo}-${f.anchos[f.anchos.length - 1]}.webp` : f.src, tienda).href : ''];
  });
  const csv = '\ufeff' + [columnas, ...filas].map(r => r.map(celda).join(';')).join('\r\n');
  const enlace = document.createElement('a');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  enlace.href = url;
  enlace.download = `productos-jazmin-a-tu-estilo-${hoy()}.csv`;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- Eventos ---------- */
window.addEventListener('hashchange', () => location.reload());
$('nuevo').addEventListener('click', () => abrirFicha());
$('actualizar').addEventListener('click', async () => { if (await actualizar()) aviso('Planilla actualizada.'); });
$('descargar').addEventListener('click', descargar);
$('filas').addEventListener('click', evento => {
  const boton = evento.target.closest('[data-id]');
  const p = boton && productos.find(x => x.id === boton.dataset.id);
  if (p) abrirFicha(p);
});
for (const [id, tipo] of [['buscar', 'input'], ['filtro-estado', 'change'], ['filtro-categoria', 'change']]) {
  $(id).addEventListener(tipo, () => { pagina = 0; pintar(); });
}
$('anterior').addEventListener('click', () => { pagina -= 1; pintar(); });
$('siguiente').addEventListener('click', () => { pagina += 1; pintar(); });
$('cerrar').addEventListener('click', () => { if (!guardando) ficha.close(); });
$('cancelar').addEventListener('click', () => { if (!guardando) ficha.close(); });
ficha.addEventListener('cancel', evento => { if (guardando) evento.preventDefault(); });
ficha.addEventListener('close', () => {
  for (const item of fotos) if (item.nueva) URL.revokeObjectURL(item.vista);
  fotos = [];
  listaFotos.replaceChildren();
});
$('formulario').addEventListener('submit', guardar);
$('eliminar').addEventListener('click', eliminar);
$('formulario').addEventListener('change', evento => {
  if (evento.target.name === 'tipo-talle') mostrarTalles();
  if (evento.target.id === 'venta') resumenPrecio();
});
for (const id of ['precio', 'oferta']) $(id).addEventListener('input', resumenPrecio);
entradaFoto.addEventListener('change', () => {
  const archivos = [...entradaFoto.files];
  entradaFoto.value = '';
  if (!archivos.length || guardando) return;
  const lugar = maxFotos - fotos.length;
  const usables = archivos.filter(a => a.size <= 40000000).slice(0, Math.max(0, lugar));
  $('error').textContent = archivos.length > lugar
    ? `Cada producto lleva hasta ${maxFotos} fotos. ${usables.length ? `Agregamos ${usables.length === 1 ? 'la primera' : `las primeras ${usables.length}`}.` : 'Quitá una para agregar otra.'}`
    : usables.length < archivos.length ? 'Alguna foto pesa más de 40 MB y no se agregó.' : '';
  if (usables.length) agregarFotos(usables);
});
listaFotos.addEventListener('click', evento => {
  const boton = evento.target.closest('button');
  if (!boton || guardando) return;
  const { portada, quitar } = boton.dataset;
  const i = Number(portada ?? quitar);
  const [item] = fotos.splice(i, 1);
  if (portada !== undefined) fotos.unshift(item);
  else if (item.nueva) URL.revokeObjectURL(item.vista);
  pintarFotos();
  const foco = portada !== undefined ? 0 : Math.min(i, fotos.length - 1);
  (listaFotos.querySelector(`[data-quitar="${foco}"]`) || entradaFoto).focus();
});

actualizar();
