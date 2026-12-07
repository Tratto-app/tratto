import inicial from "./catalogo-inicial.json" with { type: "json" };

export const fotoCargada = /^[a-f0-9]{32}\.(?:webp|jpg|png)$/;
const fotosLocales = new Set(inicial.productos.flatMap(p => p.colores.flatMap(c => c.fotos.map(([archivo]) => archivo))));
const estados = new Set(["activo", "borrador", "baja"]);
const idValido = /^[a-z0-9][a-z0-9 -]{0,63}$/;

export class ErrorApi extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function asegurar(valido, mensaje) {
  if (!valido) throw new ErrorApi(400, mensaje);
}

function texto(valor, max, campo, obligatorio = true) {
  asegurar(typeof valor === "string" && valor.trim().length <= max && (!obligatorio || valor.trim()), `Revisá el campo «${campo}».`);
  return valor.trim();
}

function entero(valor, min, max, campo) {
  asegurar(Number.isInteger(valor) && valor >= min && valor <= max, `Revisá el campo «${campo}».`);
  return valor;
}

function id(valor, campo) {
  asegurar(typeof valor === "string" && idValido.test(valor), `Identificador inválido en «${campo}».`);
  return valor;
}

function unicos(items, mensaje) {
  asegurar(new Set(items).size === items.length, mensaje);
}

function fotosDe(color, activo) {
  asegurar(Array.isArray(color.fotos) && color.fotos.length <= 8 && (!activo || color.fotos.length), "Cargá al menos una foto por color publicado. El máximo es 8.");
  return color.fotos.map(foto => {
    asegurar(Array.isArray(foto) && typeof foto[0] === "string" && (fotoCargada.test(foto[0]) || fotosLocales.has(foto[0])), "La foto tiene que cargarse desde el panel.");
    return [foto[0], texto(foto[1], 80, "vista de la foto")];
  });
}

function validarProducto(producto) {
  asegurar(producto && estados.has(producto.estado), "Elegí un estado válido.");
  asegurar(["dama", "hombre"].includes(producto.linea), "Elegí una línea.");
  const activo = producto.estado === "activo";
  const nombre = texto(producto.nombre, 90, "nombre");
  asegurar(Array.isArray(producto.talles) && producto.talles.length > 0 && producto.talles.length <= 25, `Revisá los talles de «${nombre}».`);
  const talles = producto.talles.map(n => entero(n, 1, 99, "talle")).sort((a, b) => a - b);
  unicos(talles, "Cada talle tiene que aparecer una sola vez.");
  asegurar(Array.isArray(producto.colores) && producto.colores.length > 0 && producto.colores.length <= 24, "Agregá entre 1 y 24 colores.");
  const colores = producto.colores.map(color => {
    asegurar(color && typeof color.hex === "string" && /^#[a-fA-F0-9]{6}$/.test(color.hex), "Elegí un color válido.");
    return {
      id: id(color.id, "color"),
      nombre: texto(color.nombre, 45, "nombre del color"),
      hex: color.hex,
      fotos: fotosDe(color, activo),
      stock: Object.fromEntries(talles.map(talle => {
        const cantidad = color.stock?.[talle];
        return [talle, cantidad === null ? null : entero(cantidad, 0, 999, `stock del talle ${talle}`)];
      }))
    };
  });
  unicos(colores.map(color => color.id), "Cada color debe tener un identificador distinto.");
  unicos(colores.map(color => color.nombre.toLowerCase()), "Cada color debe tener un nombre distinto.");
  return {
    id: id(producto.id, "producto"),
    nombre, estado: producto.estado, linea: producto.linea,
    tipo: texto(producto.tipo, 45, "tipo"),
    tela: texto(producto.tela, 45, "tela"),
    detalle: texto(producto.detalle ?? "", 180, "descripción", false),
    etiqueta: texto(producto.etiqueta ?? "", 45, "etiqueta", false),
    talles, colores,
    precioMayor: entero(producto.precioMayor, 0, 99999999, "precio por mayor"),
    precioMenor: entero(producto.precioMenor, 0, 99999999, "precio por menor"),
    precioCatalogo: entero(producto.precioCatalogo ?? 0, 0, 99999999, "precio del catálogo"),
    precioCurva: entero(producto.precioCurva ?? 0, 0, 99999999, "precio por curva"),
    precioEleccion: entero(producto.precioEleccion ?? 0, 0, 99999999, "precio a elección"),
    especial: producto.especial === true,
    destacado: producto.destacado === true,
    ejemplo: producto.ejemplo === true
  };
}

function fecha(valor, campo) {
  if (!valor) return null;
  asegurar(typeof valor === "string" && /^\d{4}-\d{2}-\d{2}T/.test(valor) && Number.isFinite(Date.parse(valor)), `Revisá el campo «${campo}».`);
  return new Date(valor).toISOString();
}

function validarPromo(promo, productos) {
  asegurar(promo && ["porcentaje", "importe"].includes(promo.tipo), "Elegí un tipo de descuento.");
  asegurar(["ambos", "mayor", "menor", "referencia"].includes(promo.modo), "Elegí a qué precios aplica el descuento.");
  const desde = fecha(promo.desde, "inicio");
  const hasta = fecha(promo.hasta, "fin");
  asegurar(!desde || !hasta || desde < hasta, "La fecha de fin tiene que ser posterior al inicio.");
  asegurar(Array.isArray(promo.productos) && promo.productos.every(p => productos.has(p)), "La promoción tiene productos que ya no existen.");
  const valor = entero(promo.valor, 1, promo.tipo === "porcentaje" ? 99 : 99999999, "descuento");
  return {id: id(promo.id, "promoción"), nombre: texto(promo.nombre, 55, "nombre de la promoción"),
    tipo: promo.tipo, modo: promo.modo, valor, productos: [...new Set(promo.productos)],
    desde, hasta, activa: promo.activa === true};
}

function tienePrecio(producto) {
  return ["precioMayor", "precioMenor", "precioCatalogo", "precioCurva", "precioEleccion"].some(campo => producto[campo] > 0);
}

export function validarCatalogo(catalogo) {
  asegurar(Array.isArray(catalogo?.productos) && catalogo.productos.length <= 300, "El catálogo admite hasta 300 productos.");
  asegurar(Array.isArray(catalogo.promociones) && catalogo.promociones.length <= 100, "Se admiten hasta 100 promociones.");
  const productos = catalogo.productos.map(validarProducto);
  for (const p of productos) {
    if (p.estado !== "activo") continue;
    asegurar(!p.ejemplo && tienePrecio(p), `Cargá un precio vigente para «${p.nombre}» o guardalo como borrador.`);
  }
  unicos(productos.map(p => p.id), "Hay identificadores de producto repetidos.");
  const ids = new Set(productos.map(p => p.id));
  const promociones = catalogo.promociones.map(p => validarPromo(p, ids));
  unicos(promociones.map(p => p.id), "Hay identificadores de promoción repetidos.");
  return {productos, promociones};
}

export const catalogoInicial = validarCatalogo(inicial);

export function publicarCatalogo(catalogo, ahora = Date.now()) {
  const promociones = catalogo.promociones.filter(p => p.activa && (!p.desde || ahora >= Date.parse(p.desde)) && (!p.hasta || ahora < Date.parse(p.hasta)));
  const productos = catalogo.productos.filter(p => p.estado === "activo" && !p.ejemplo && tienePrecio(p)).map(producto => {
    const {estado, ...publico} = producto;
    const compatibles = promociones.filter(p => !p.productos.length || p.productos.includes(producto.id));
    const promo = {};
    const campos = [
      ["mayor", "precioMayor"], ["menor", "precioMenor"], ["referencia", "precioCatalogo"],
      ["referencia", "precioCurva"], ["referencia", "precioEleccion"]
    ];
    for (const [modo, campo] of campos) {
      const base = producto[campo];
      for (const oferta of compatibles) {
        if (oferta.modo !== modo && !(oferta.modo === "ambos" && modo !== "referencia")) continue;
        const descuento = oferta.tipo === "porcentaje" ? Math.floor(base * oferta.valor / 100) : oferta.valor;
        const final = Math.max(1, base - descuento);
        if (final >= publico[campo]) continue;
        publico[campo] = final;
        const clave = modo === "referencia" ? campo : modo;
        promo[clave] = {nombre: oferta.nombre, base};
      }
    }
    return {...publico, promo};
  });
  return {productos};
}
