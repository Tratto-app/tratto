import { randomBytes } from "node:crypto";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { exigirAcceso } from "../lib/acceso.js";
import { guardarFoto, leerFoto } from "../lib/almacen.js";
import { ErrorApi, fotoCargada } from "../lib/catalogo.js";
import { cuerpo, enviarError, metodo, mismoOrigen, proteger } from "../lib/http.js";

function formato(datos) {
  if (datos.length < 32) return null;
  if (datos.toString("ascii", 0, 4) === "RIFF" && datos.toString("ascii", 8, 12) === "WEBP") return ["webp", "image/webp"];
  if (datos[0] === 0xff && datos[1] === 0xd8 && datos[2] === 0xff) return ["jpg", "image/jpeg"];
  if (datos.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return ["png", "image/png"];
  return null;
}

export default async function handler(req, res) {
  proteger(res);
  try {
    metodo(req, res, ["GET", "POST"]);
    if (req.method === "GET") {
      const archivo = new URL(req.url, "https://adictiva-jeans.vercel.app").searchParams.get("archivo");
      if (!fotoCargada.test(archivo || "")) throw new ErrorApi(404, "Foto no encontrada.");
      const foto = await leerFoto(archivo);
      if (!foto || foto.statusCode !== 200) throw new ErrorApi(404, "Foto no encontrada.");
      res.setHeader("Content-Type", foto.blob.contentType);
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      await pipeline(Readable.fromWeb(foto.stream), res);
      return;
    }
    mismoOrigen(req);
    await exigirAcceso(req);
    const {imagen} = cuerpo(req);
    if (typeof imagen !== "string" || imagen.length > 2796204 || imagen.length % 4 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(imagen)) throw new ErrorApi(400, "Elegí una foto de hasta 2 MB.");
    const datos = Buffer.from(imagen, "base64");
    const tipo = formato(datos);
    if (!tipo || datos.length > 2097152) throw new ErrorApi(400, "Elegí una foto JPG, PNG o WebP de hasta 2 MB.");
    const archivo = `${randomBytes(16).toString("hex")}.${tipo[0]}`;
    await guardarFoto(archivo, tipo[1], datos);
    res.status(201).json({archivo});
  } catch (error) {
    if (!res.headersSent) enviarError(res, error);
  }
}
