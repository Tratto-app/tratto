import { leerCatalogoPublicado } from "../lib/almacen.js";
import { enviarError, metodo, proteger } from "../lib/http.js";

export default async function handler(req, res) {
  proteger(res);
  try {
    metodo(req, res, ["GET"]);
    res.json(await leerCatalogoPublicado());
  } catch (error) {
    enviarError(res, error);
  }
}
