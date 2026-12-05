import { ErrorApi } from "./catalogo.js";

export function proteger(res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
}

export function enviarError(res, error) {
  if (!(error instanceof ErrorApi)) console.error(error.name, error.message);
  res.status(error.status || 503).json({error: error.status ? error.message : "El servicio no está disponible en este momento. Probá de nuevo."});
}

export function metodo(req, res, permitidos) {
  if (permitidos.includes(req.method)) return;
  res.setHeader("Allow", permitidos.join(", "));
  throw new ErrorApi(405, "Método no permitido.");
}

export function mismoOrigen(req) {
  const origin = req.headers.origin;
  const expected = `https://${req.headers.host}`;
  const local = process.env.VERCEL !== "1" && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin || "") && origin === `http://${req.headers.host}`;
  if (origin !== expected && !local) throw new ErrorApi(403, "Solicitud rechazada.");
}

export function cuerpo(req) {
  if (!req.headers["content-type"]?.startsWith("application/json") || !req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    throw new ErrorApi(400, "Solicitud inválida.");
  }
  return req.body;
}
