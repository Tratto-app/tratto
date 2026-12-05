import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { ErrorApi } from "./catalogo.js";

const cookie = "adictiva_edicion";
const sesionSegundos = 28800;
const tokenSeguro = /^[a-zA-Z0-9_-]{43}$/;

function iguales(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function firmar(payload) {
  const clave = process.env.CATALOG_SESSION_KEY;
  const enlace = process.env.CATALOG_EDIT_LINK_HASH;
  if (!clave || clave.length < 32 || !/^[0-9a-f]{64}$/.test(enlace || "")) {
    throw new Error("Falta configurar el enlace de edición");
  }
  // Cambiar el enlace también invalida las sesiones emitidas con el anterior.
  return createHmac("sha256", clave).update(`${enlace}:${payload}`).digest("base64url");
}

function emitir(res, valor, segundos) {
  const secure = process.env.VERCEL === "1" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${cookie}=${valor}; Path=/; Max-Age=${segundos}; HttpOnly; SameSite=Strict${secure}`);
}

export function abrirEdicion(res, codigo) {
  if (typeof codigo !== "string" || !tokenSeguro.test(codigo) ||
      !iguales(createHash("sha256").update(codigo).digest("hex"), process.env.CATALOG_EDIT_LINK_HASH)) {
    throw new ErrorApi(403, "El enlace de edición no es válido.");
  }
  const hasta = Date.now() + sesionSegundos * 1000;
  const payload = hasta + "." + randomBytes(18).toString("base64url");
  emitir(res, payload + "." + firmar(payload), sesionSegundos);
}

export function salir(res) {
  emitir(res, "", 0);
}

export function exigirAcceso(req) {
  const valor = /(?:^|;\s*)adictiva_edicion=([^;]+)/.exec(req.headers.cookie || "")?.[1];
  const sesion = /^(\d{13})\.([a-zA-Z0-9_-]{24})\.([a-zA-Z0-9_-]{43})$/.exec(valor || "");
  if (!sesion || Number(sesion[1]) <= Date.now() || !iguales(sesion[3], firmar(sesion[1] + "." + sesion[2]))) {
    throw new ErrorApi(401, "Abrí tu enlace privado para editar el catálogo.");
  }
}
