import { leerCatalogoPublicado } from "../lib/almacen.js";
import { fotoCargada } from "../lib/catalogo.js";
import { enviarError, metodo, proteger } from "../lib/http.js";

const tienda = "https://adictiva-jeans.vercel.app";
const columnas = ["Producto", "Línea", "Tipo", "Tela", "Color", "Talle", "Disponibilidad", "Por mayor",
  "Por menor", "Por curva", "A elección", "Precio de WhatsApp", "Promoción", "Precio de ejemplo", "Foto"];

function celda(valor) {
  if (typeof valor === "number") return String(valor);
  const texto = String(valor ?? "");
  const seguro = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(texto) ? "'" + texto : texto;
  return '"' + seguro.replaceAll('"', '""') + '"';
}

function fotoUrl(color) {
  const archivo = color.fotos[0]?.[0];
  if (!archivo) return "";
  const nombre = encodeURIComponent(archivo);
  return tienda + (fotoCargada.test(archivo) ? "/api/foto?archivo=" + nombre : "/img/" + nombre + "-640.webp");
}

export default async function handler(req, res) {
  proteger(res);
  try {
    metodo(req, res, ["GET"]);
    const {productos} = await leerCatalogoPublicado();
    const filas = [columnas];
    for (const p of productos) {
      const promo = [...new Set(Object.values(p.promo).map(oferta => oferta.nombre))].join(", ");
      for (const color of p.colores) {
        for (const talle of p.talles) {
          const stock = color.stock[talle];
          const disponibilidad = stock === null ? "A confirmar" : stock > 0 ? "Disponible" : "Agotado";
          filas.push([p.nombre, p.linea === "dama" ? "Dama" : "Hombre", p.tipo, p.tela, color.nombre, talle, disponibilidad,
            p.precioMayor || "", p.precioMenor || "", p.precioCurva || "", p.precioEleccion || "", p.precioCatalogo || "",
            promo, p.ejemplo ? "Sí" : "No", fotoUrl(color)]);
        }
      }
    }
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="adictiva-catalogo.csv"');
    res.send("\uFEFF" + filas.map(fila => fila.map(celda).join(";")).join("\r\n") + "\r\n");
  } catch (error) {
    enviarError(res, error);
  }
}
