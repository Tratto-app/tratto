import { createHash, timingSafeEqual } from 'node:crypto';

/* La planilla se edita con el enlace .../gestion#editar=CLAVE. La clave nunca
   se guarda: en Vercel queda solo su huella SHA-256, en JAZMIN_EDITOR_HASH.
   Para dar un enlace nuevo (y que el anterior deje de andar) se cambia esa
   huella por la de una clave nueva. */
export function puedeEditar(req) {
  const autorizacion = req.headers.authorization;
  const clave = typeof autorizacion === 'string' && /^Bearer [\w-]{43}$/.test(autorizacion)
    ? autorizacion.slice(7)
    : null;
  const huella = process.env.JAZMIN_EDITOR_HASH;
  if (!clave || !huella || !/^[a-f0-9]{64}$/.test(huella)) return false;
  return timingSafeEqual(createHash('sha256').update(clave).digest(), Buffer.from(huella, 'hex'));
}

// Los cambios solo se aceptan desde la misma página (no desde otro sitio).
export function mismoOrigen(req) {
  const host = req.headers.host;
  const protocolo = process.env.VERCEL ? 'https' : 'http';
  return Boolean(host) && req.headers.origin === `${protocolo}://${host}`;
}
