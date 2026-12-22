/* Dónde se guarda todo en Vercel Blob (almacenamiento privado del proyecto).
   Las vistas previas de Vercel usan otra carpeta, para probar sin tocar la
   tienda de verdad. */
const prefijo = process.env.VERCEL_ENV === 'preview' ? 'pruebas/' : 'catalogo/';

export const rutaCatalogo = `${prefijo}productos.json`;
export const rutaFotos = `${prefijo}fotos/`;
export const urlFoto = id => `/api/foto?id=${id}`;
export const esUrlFoto = valor => typeof valor === 'string' && /^\/api\/foto\?id=[a-f0-9]{64}$/.test(valor);
