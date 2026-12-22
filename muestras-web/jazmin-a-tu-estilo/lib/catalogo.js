import { createHash } from 'node:crypto';
import { BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from '@vercel/blob';
import inicial from './catalogo-inicial.json' with { type: 'json' };
import { bytesFoto, hoy, maxFotos, ofertaVigente } from '../public/catalogo-comun.js';
import { camposProducto, InputError, nuevoId } from './productos.js';
import { esUrlFoto, rutaCatalogo, rutaFotos, urlFoto } from './rutas.js';

export { InputError };

// Alguien cambió el mismo producto mientras la ficha estaba abierta.
export class ConflictError extends Error {
  constructor(mensaje) {
    super(mensaje || 'Este producto cambió desde que abriste la ficha (quizás desde otra pestaña o desde otro celular). Cerrala, tocá «Actualizar» y volvé a hacer el cambio.');
  }
}

const privado = { access: 'private' };
const zona = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
const fechaDe = iso => (iso ? zona.format(new Date(iso)) : null);

/* Hasta que se guarda el primer cambio, el catálogo es el mismo que trae la
   página (lib/catalogo-inicial.json se arma junto con index.html). El precio
   de la docena o media docena no se guarda: se calcula con el de la prenda. */
const productosIniciales = () => inicial.map(p => ({
  ...p,
  precioPack: null,
  activo: true,
  stock: null,
  precioOferta: null,
  ofertaDesde: null,
  ofertaHasta: null,
  version: 0,
  actualizado: null,
}));

const porOrden = (a, b) => a.orden - b.orden;

async function leerArchivo(opciones) {
  const archivo = await get(rutaCatalogo, { ...privado, ...opciones });
  if (!archivo) return null;
  const datos = await new Response(archivo.stream).json();
  if (!datos || !Array.isArray(datos.productos)) throw new Error('El catálogo guardado tiene un formato inválido.');
  return {
    productos: datos.productos,
    eliminados: Array.isArray(datos.eliminados) ? datos.eliminados : [],
    actualizado: typeof datos.actualizado === 'string' ? datos.actualizado : null,
  };
}

async function etagActual() {
  try {
    return (await head(rutaCatalogo)).etag;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

/* Para la tienda. Usa la caché de Vercel Blob (un cambio tarda hasta un minuto
   en verse) y devuelve solo lo publicado, con la oferta del día ya aplicada. */
export async function catalogoPublico() {
  const guardado = await leerArchivo({});
  const fecha = hoy();
  const productos = guardado ? guardado.productos : productosIniciales();
  return {
    actualizado: fechaDe(guardado?.actualizado),
    productos: productos.filter(p => p.activo).sort(porOrden).map(p => productoPublico(p, fecha)),
  };
}

const tamPack = venta => (venta === 'docena' ? 12 : venta === 'mediaDocena' ? 6 : 0);

export function productoPublico(p, fecha) {
  const oferta = ofertaVigente(p, fecha);
  const precio = oferta ? p.precioOferta : p.precioPrenda;
  const tam = tamPack(p.venta);
  return {
    id: p.id,
    nombre: p.nombre,
    categoria: p.categoria,
    orden: p.orden,
    estampados: p.estampados,
    venta: p.venta,
    precioPrenda: precio,
    precioPack: tam ? tam * precio : null,
    precioSuelta: p.precioSuelta,
    talles: p.talles,
    surtido: p.surtido,
    descripcion: p.descripcion,
    colores: p.colores,
    fotos: p.fotos.map(f => (f.src && !f.alt ? { ...f, alt: p.nombre } : f)),
    agotado: p.stock === 0,
    oferta: oferta ? { antes: p.precioPrenda, antesPack: tam ? tam * p.precioPrenda : null, hasta: p.ofertaHasta } : null,
  };
}

// Para la planilla: todo, también lo oculto, leído sin caché.
export async function catalogoCompleto() {
  const guardado = await leerArchivo({ useCache: false });
  return {
    actualizado: guardado?.actualizado ?? null,
    productos: (guardado ? guardado.productos : productosIniciales()).sort(porOrden),
  };
}

/* Lee el catálogo, aplica el cambio y lo guarda solo si nadie lo tocó en el
   medio (ifMatch con la etiqueta del archivo). Si alguien lo tocó, vuelve a
   leer y prueba otra vez. */
async function cambiar(aplicar) {
  for (let intento = 0; intento < 4; intento += 1) {
    const etag = await etagActual();
    const guardado = await leerArchivo({ useCache: false });
    const catalogo = guardado
      ? { productos: guardado.productos, eliminados: guardado.eliminados }
      : { productos: productosIniciales(), eliminados: [] };
    const respuesta = aplicar(catalogo);
    if (catalogo.sinCambios) return respuesta;
    const cuerpo = JSON.stringify({
      productos: catalogo.productos,
      eliminados: catalogo.eliminados,
      actualizado: new Date().toISOString(),
    });
    try {
      await put(rutaCatalogo, cuerpo, {
        ...privado,
        addRandomSuffix: false,
        contentType: 'application/json; charset=utf-8',
        cacheControlMaxAge: 60,
        ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
      });
      return respuesta;
    } catch (error) {
      const otroLoCambio = error instanceof BlobPreconditionFailedError || (!etag && (await etagActual()) !== null);
      if (!otroLoCambio) throw error;
    }
  }
  throw new ConflictError('Hubo varios cambios al mismo tiempo. Esperá unos segundos y volvé a guardar.');
}

const entero = (valor, max) => (Number.isInteger(valor) && valor > 0 && valor <= max ? valor : null);

function fotosProducto(lista, anterior) {
  if (lista == null) lista = [];
  if (!Array.isArray(lista)) throw new InputError('Revisá las fotos.');
  if (lista.length > maxFotos) throw new InputError(`Cada producto puede tener hasta ${maxFotos} fotos.`);
  const previas = anterior ? anterior.fotos : [];
  const vistas = new Set();
  const fotos = [];
  for (const f of lista) {
    const clave = f && (f.archivo || f.src);
    if (typeof clave !== 'string') throw new InputError('Revisá las fotos.');
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    const previa = previas.find(p => (f.archivo ? p.archivo === f.archivo : p.src === f.src));
    if (previa) {
      fotos.push(previa);
      continue;
    }
    if (f.archivo) throw new InputError('Una de las fotos ya no está. Cerrá la ficha, tocá «Actualizar» y volvé a intentar.');
    const ancho = entero(f.ancho, 6000);
    const alto = entero(f.alto, 6000);
    const anchoChica = entero(f.anchoChica, 6000);
    if (!esUrlFoto(f.src) || !esUrlFoto(f.srcChica) || !ancho || !alto || !anchoChica || anchoChica > ancho) {
      throw new InputError('Una de las fotos no se subió bien. Quitala y volvé a agregarla.');
    }
    fotos.push({
      src: f.src,
      srcChica: f.srcChica,
      ancho,
      alto,
      anchoChica,
      color: typeof f.color === 'string' && /^#[0-9a-f]{6}$/i.test(f.color) ? f.color.toLowerCase() : '#efe6d6',
    });
  }
  return fotos;
}

export async function guardarProducto(entrada) {
  if (!entrada || typeof entrada !== 'object') throw new InputError('Faltan los datos del producto.');
  return cambiar(catalogo => {
    const anterior = entrada.id ? catalogo.productos.find(p => p.id === entrada.id) : null;
    if (entrada.id && !anterior) {
      throw new ConflictError('Este producto ya no está en el catálogo (quizás lo eliminaste desde otra pestaña). Cerrá la ficha y tocá «Actualizar».');
    }
    if (anterior && anterior.version !== entrada.version) throw new ConflictError();
    const campos = camposProducto(entrada, anterior);
    const fotos = fotosProducto(entrada.fotos, anterior);
    const actualizado = new Date().toISOString();
    if (anterior) {
      Object.assign(anterior, campos, { fotos, version: anterior.version + 1, actualizado });
      return anterior;
    }
    const usados = new Set([...catalogo.productos, ...catalogo.eliminados].map(p => p.id));
    const primero = catalogo.productos.reduce((min, p) => Math.min(min, p.orden), Infinity);
    const nuevo = {
      id: nuevoId(campos.nombre, usados),
      ...campos,
      orden: Number.isFinite(primero) ? primero - 1 : 1,
      fotos,
      version: 1,
      actualizado,
    };
    catalogo.productos.unshift(nuevo);
    return nuevo;
  });
}

// Lo saca del catálogo pero lo guarda aparte, por si hay que recuperarlo.
export async function eliminarProducto(entrada) {
  const id = entrada && entrada.id;
  if (typeof id !== 'string' || !id) throw new InputError('Falta el producto que querés eliminar.');
  return cambiar(catalogo => {
    const i = catalogo.productos.findIndex(p => p.id === id);
    if (i < 0) {
      catalogo.sinCambios = true;
      return { id };
    }
    if (catalogo.productos[i].version !== entrada.version) throw new ConflictError();
    const [producto] = catalogo.productos.splice(i, 1);
    catalogo.eliminados.push({ ...producto, eliminado: new Date().toISOString() });
    return { id };
  });
}

const esJpg = b => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
const esWebp = b => b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP';

/* Cada foto llega ya achicada desde el navegador (una grande y una chica, por
   separado) y se guarda con su huella como nombre: subir dos veces la misma
   foto no ocupa lugar de más. */
export async function subirFoto(entrada) {
  const tipo = entrada && entrada.tipo;
  const datos = entrada && entrada.datos;
  if (tipo !== 'image/webp' && tipo !== 'image/jpeg') throw new InputError('La foto tiene que ser JPG o WebP.');
  if (typeof datos !== 'string' || datos.length > Math.ceil(bytesFoto / 3) * 4 + 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(datos)) {
    throw new InputError('La foto es demasiado pesada. Probá con otra.');
  }
  const bytes = Buffer.from(datos, 'base64');
  if (!bytes.length || bytes.length > bytesFoto) throw new InputError('La foto es demasiado pesada. Probá con otra.');
  if (tipo === 'image/webp' ? !esWebp(bytes) : !esJpg(bytes)) throw new InputError('El archivo no parece una foto.');
  const id = createHash('sha256').update(bytes).digest('hex');
  await put(`${rutaFotos}${id}`, bytes, {
    ...privado,
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: tipo,
    cacheControlMaxAge: 31536000,
  });
  return { src: urlFoto(id) };
}

export async function leerFoto(id) {
  return get(`${rutaFotos}${id}`, privado);
}
