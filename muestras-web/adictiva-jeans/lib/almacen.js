import { BlobError, BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from "@vercel/blob";
import { catalogoInicial, ErrorApi, publicarCatalogo } from "./catalogo.js";

const acceso = {access: "private"};
const ambito = process.env.CATALOG_TEST_NAMESPACE ? process.env.CATALOG_TEST_NAMESPACE + "/" : "";

async function versionBlob(path) {
  try {
    const {etag} = await head(path);
    if (!etag) throw new Error("Falta la versión del objeto");
    return etag;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

export async function leerDatos(path, paraEscribir = false) {
  const key = ambito + path;
  const antes = paraEscribir ? await versionBlob(key) : null;
  const result = await get(key, {...acceso, useCache: false});
  if (result && result.statusCode !== 200) throw new Error("Respuesta inesperada del almacenamiento");
  const valor = result ? await new Response(result.stream).json() : null;
  if (!paraEscribir) return valor ? {valor} : null;

  // El ETag de la descarga HTTP puede diferir del ETag que usa la API de escrituras.
  const etag = await versionBlob(key);
  if (antes !== etag || Boolean(valor) !== Boolean(etag)) {
    throw new ErrorApi(409, "El catálogo cambió durante la lectura. Probá de nuevo.");
  }
  return valor ? {valor, etag} : null;
}

export async function guardarDatos(path, valor, etag) {
  try {
    await put(ambito + path, JSON.stringify(valor), {
      ...acceso, contentType: "application/json", addRandomSuffix: false,
      ...(etag ? {ifMatch: etag, allowOverwrite: true} : {allowOverwrite: false})
    });
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError || (error instanceof BlobError && /already exists/i.test(error.message))) {
      throw new ErrorApi(409, "Hubo otro cambio al mismo tiempo. Recargá antes de volver a guardar.");
    }
    throw error;
  }
}

export function leerFoto(path) {
  return get(ambito + "fotos/" + path, acceso);
}

export function guardarFoto(path, contentType, datos) {
  return put(ambito + "fotos/" + path, datos, {...acceso, contentType, addRandomSuffix: false, cacheControlMaxAge: 31536000});
}

export async function leerCatalogoPublicado() {
  const datos = await leerDatos("catalogo.json");
  return publicarCatalogo(datos?.valor || catalogoInicial);
}
