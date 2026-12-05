import { leerDatos } from "../lib/almacen.js";
import { catalogoInicial, publicarCatalogo } from "../lib/catalogo.js";
import { enviarError, metodo, proteger } from "../lib/http.js";

export default async function handler(req, res) {
  proteger(res);
  try {
    metodo(req, res, ["GET"]);
    const datos = await leerDatos("catalogo.json");
    res.json(publicarCatalogo(datos?.valor || catalogoInicial));
  } catch (error) {
    enviarError(res, error);
  }
}
