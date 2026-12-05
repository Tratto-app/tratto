import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { guardarDatos, leerDatos } from "./almacen.js";
import { ErrorApi } from "./catalogo.js";

const derivar = promisify(scrypt);
const archivo = "acceso.json";
const cookie = "adictiva_panel";
const sesionSegundos = 28800;
const quinceMinutos = 900000;

function iguales(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function hash(valor) {
  return createHash("sha256").update(valor).digest("hex");
}

function firmar(valor) {
  const clave = process.env.CATALOG_SESSION_KEY;
  if (!clave || clave.length < 32) throw new Error("Falta configurar la clave de sesión");
  return createHmac("sha256", clave).update(valor).digest("base64url");
}

function emitir(res, valor, segundos) {
  const secure = process.env.VERCEL === "1" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${cookie}=${valor}; Path=/; Max-Age=${segundos}; HttpOnly; SameSite=Strict${secure}`);
}

function iniciar(res, cuenta) {
  const payload = Buffer.from(JSON.stringify({version: cuenta.version, vence: Date.now() + sesionSegundos * 1000})).toString("base64url");
  emitir(res, `${payload}.${firmar(payload)}`, sesionSegundos);
  return {autenticado: true};
}

function sesion(req) {
  const valor = /(?:^|; )adictiva_panel=([^;]+)/.exec(req.headers.cookie || "")?.[1];
  if (!valor || valor.length > 350) return null;
  const [payload, firma, ...extra] = valor.split(".");
  if (extra.length || !iguales(firma, firmar(payload))) return null;
  try {
    const info = JSON.parse(Buffer.from(payload, "base64url").toString());
    return info.vence > Date.now() ? info : null;
  } catch {
    return null;
  }
}

async function cuentaActiva(req, paraEscribir = false) {
  const token = sesion(req);
  if (!token) throw new ErrorApi(401, "Entrá al panel para continuar.");
  const guardado = await leerDatos(archivo, paraEscribir);
  if (!guardado || !iguales(token.version, guardado.valor.version)) {
    throw new ErrorApi(401, "Tu sesión venció. Volvé a entrar.");
  }
  return guardado;
}

export async function exigirAcceso(req) {
  await cuentaActiva(req);
}

export function salir(res) {
  emitir(res, "", 0);
}

async function claveGuardada(clave, sal) {
  return (await derivar(clave, sal, 64, {N: 32768, maxmem: 64 * 1024 * 1024})).toString("hex");
}

function validarClave(clave) {
  if (typeof clave !== "string" || clave.length < 14 || clave.length > 128) {
    throw new ErrorApi(400, "Elegí una contraseña de entre 14 y 128 caracteres.");
  }
}

async function establecerClave(cuenta, clave) {
  validarClave(clave);
  const sal = randomBytes(24).toString("hex");
  return {...cuenta, sal, derivada: await claveGuardada(clave, sal), version: randomBytes(24).toString("hex"), intentos: 0, bloqueadoHasta: 0};
}

export async function activar(res, datos) {
  const prueba = datos.codigo;
  const vigente = Date.now() < Number(process.env.CATALOG_SETUP_EXPIRES || 0);
  if (!vigente || typeof prueba !== "string" || !/^[a-zA-Z0-9_-]{32,128}$/.test(prueba) || !iguales(hash(prueba), process.env.CATALOG_SETUP_HASH)) {
    throw new ErrorApi(403, "El enlace de activación es inválido o venció.");
  }
  const guardado = await leerDatos(archivo, true);
  const invitacion = hash(prueba);
  if (iguales(invitacion, guardado?.valor.invitacion)) throw new ErrorApi(409, "Este enlace ya fue usado. Ingresá con tu contraseña.");
  const cuenta = await establecerClave({invitacion}, datos.clave);
  await guardarDatos(archivo, cuenta, guardado?.etag);
  return iniciar(res, cuenta);
}

export async function ingresar(res, datos) {
  const incorrecto = () => new ErrorApi(401, "Revisá la contraseña.");
  if (typeof datos.clave !== "string" || datos.clave.length > 128) throw incorrecto();
  const guardado = await leerDatos(archivo, true);
  const cuenta = guardado?.valor;
  if (!cuenta) throw incorrecto();
  if (cuenta.bloqueadoHasta > Date.now()) throw new ErrorApi(429, "Hubo varios intentos fallidos. Probá en 15 minutos.");
  if (!iguales(cuenta.derivada, await claveGuardada(datos.clave, cuenta.sal))) {
    const intentos = cuenta.bloqueadoHasta ? 1 : cuenta.intentos + 1;
    const bloqueadoHasta = intentos >= 8 ? Date.now() + quinceMinutos : 0;
    await guardarDatos(archivo, {...cuenta, intentos, bloqueadoHasta}, guardado.etag);
    throw incorrecto();
  }
  if (cuenta.intentos) await guardarDatos(archivo, {...cuenta, intentos: 0, bloqueadoHasta: 0}, guardado.etag);
  return iniciar(res, cuenta);
}

export async function cambiarClave(req, res, datos) {
  const guardado = await cuentaActiva(req, true);
  const cuenta = guardado.valor;
  if (typeof datos.actual !== "string" || datos.actual.length > 128 || !iguales(cuenta.derivada, await claveGuardada(datos.actual, cuenta.sal))) {
    throw new ErrorApi(401, "La contraseña actual es incorrecta.");
  }
  const nueva = await establecerClave(cuenta, datos.clave);
  await guardarDatos(archivo, nueva, guardado.etag);
  return iniciar(res, nueva);
}
