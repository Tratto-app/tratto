import { randomUUID } from "node:crypto";
import { activar, cambiarClave, exigirAcceso, ingresar, salir } from "../lib/acceso.js";
import { guardarDatos, leerDatos, leerFoto } from "../lib/almacen.js";
import { catalogoInicial, ErrorApi, fotoCargada, validarCatalogo } from "../lib/catalogo.js";
import { cuerpo, enviarError, metodo, mismoOrigen, proteger } from "../lib/http.js";

export default async function handler(req, res) {
  proteger(res);
  try {
    metodo(req, res, ["GET", "POST", "PUT"]);
    if (req.method !== "GET") mismoOrigen(req);
    if (req.method === "POST") {
      const datos = cuerpo(req);
      if (datos.accion === "activar") return res.json(await activar(res, datos));
      if (datos.accion === "ingresar") return res.json(await ingresar(res, datos));
      if (datos.accion === "clave") return res.json(await cambiarClave(req, res, datos));
      if (datos.accion === "salir") {
        salir(res);
        return res.json({ok: true});
      }
      throw new ErrorApi(400, "Acción inválida.");
    }
    await exigirAcceso(req);
    const guardado = await leerDatos("catalogo.json", req.method === "PUT");
    const actual = guardado?.valor || catalogoInicial;
    const actualRevision = actual.revision || null;
    if (req.method === "GET") return res.json({catalogo: actual, revision: actualRevision});

    const {catalogo, revision} = cuerpo(req);
    if (actualRevision !== revision) throw new ErrorApi(409, "El catálogo cambió. Recargá antes de volver a guardar.");
    const nuevo = {...validarCatalogo(catalogo), revision: randomUUID(), actualizado: new Date().toISOString()};
    const imagenes = ({productos}) => productos.flatMap(p => p.colores.flatMap(c => c.fotos.map(([foto]) => foto)));
    const anteriores = new Set(imagenes(actual));
    for (const foto of new Set(imagenes(nuevo))) {
      if (!fotoCargada.test(foto) || anteriores.has(foto)) continue;
      const objeto = await leerFoto(foto);
      if (!objeto || objeto.statusCode !== 200) throw new ErrorApi(400, "Volvé a cargar la foto que falta.");
      await objeto.stream.cancel();
    }
    await guardarDatos("catalogo.json", nuevo, guardado?.etag);
    res.json({catalogo: nuevo, revision: nuevo.revision});
  } catch (error) {
    enviarError(res, error);
  }
}
