const $ = id => document.getElementById(id);
const all = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const dinero = value => value ? "$" + value.toLocaleString("es-AR") : "—";
const buscar = texto => texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const fotoUrl = archivo => /\.(webp|jpg|png)$/.test(archivo) ? "/api/foto?archivo=" + encodeURIComponent(archivo) : "/img/" + encodeURIComponent(archivo) + "-640.webp";
const estados = {activo:"Publicado", borrador:"Borrador", baja:"De baja"};
const local = new Intl.DateTimeFormat("es-AR", {dateStyle:"short", timeStyle:"short"});
const params = new URLSearchParams(location.hash.slice(1));
let codigo = params.get("activar");
if (codigo) history.replaceState(null, "", location.pathname + location.search);
let datos;
let vista = "productos";
let editando;
let subiendo = 0;

async function peticion(url, method = "GET", body) {
  const response = await fetch(url, {method, cache:"no-store", ...(body ? {headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)} : {})});
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Ocurrió un error. Probá de nuevo.");
    error.status = response.status;
    throw error;
  }
  return data;
}

function mensaje(id, text = "") {
  const p = $(id);
  p.textContent = text;
  p.hidden = !text;
}

function mostrarAcceso() {
  $("gestion").hidden = true;
  $("salir").hidden = true;
  $("acceso").hidden = false;
  const form = $("acceso-form");
  form.reset();
  form.elements.clave.autocomplete = codigo ? "new-password" : "current-password";
  form.elements.clave.minLength = codigo ? 14 : 0;
  $("acceso-titulo").textContent = codigo ? "Activá tu acceso" : "Entrá al catálogo";
  $("acceso-ayuda").textContent = codigo ? "Elegí una contraseña de al menos 14 caracteres. Guardala para volver a entrar." : "Ingresá la contraseña del panel de Adictiva.";
  form.querySelector("button").textContent = codigo ? "Activar panel" : "Entrar";
}

function mostrarGestion() {
  $("acceso").hidden = true;
  $("gestion").hidden = false;
  $("salir").hidden = false;
  render();
}

async function entrar() {
  try {
    datos = await peticion("/api/gestion");
    mostrarGestion();
  } catch (error) {
    mostrarAcceso();
    if (error.status !== 401) mensaje("acceso-error", error.message);
  }
}

function detalleStock(p) {
  const values = p.colores.flatMap(c => Object.values(c.stock));
  const total = values.reduce((n, v) => n + (v || 0), 0);
  const parciales = values.includes(null);
  if (parciales && !total) return "Sin informar";
  if (parciales) return total + " informadas";
  return total ? total + " u." : "Agotado";
}

function filaProducto(p) {
  const foto = p.colores.find(c => c.fotos.length)?.fotos[0]?.[0];
  const referencia = [
    p.precioCurva && `${dinero(p.precioCurva)} por curva`,
    p.precioEleccion && `${dinero(p.precioEleccion)} a elección`,
    !p.precioCurva && !p.precioEleccion && p.precioCatalogo && dinero(p.precioCatalogo)
  ].filter(Boolean).join(" · ");
  return `<tr><td><div class="item">${foto ? `<img src="${fotoUrl(foto)}" alt="" loading="lazy">` : '<span class="thumb"></span>'}
    <div><strong>${esc(p.nombre)}</strong><small>${esc(p.tipo)} · ${p.linea === "dama" ? "Dama" : "Hombre"}${p.ejemplo ? " · Ejemplo" : ""}</small>
    ${referencia ? `<p class="note">${esc(referencia)}</p>` : ""}</div></div></td>
    <td class="money" data-campo="Por mayor">${dinero(p.precioMayor)}</td><td class="money" data-campo="Por menor">${dinero(p.precioMenor)}</td>
    <td data-campo="Stock">${detalleStock(p)}</td>
    <td data-campo="Estado"><span class="status ${p.estado === "activo" ? "ok" : ""}">${estados[p.estado]}</span></td>
    <td><button class="button secondary" data-edit="${esc(p.id)}" aria-label="Editar ${esc(p.nombre)}">Editar</button></td></tr>`;
}

function filaPromo(p) {
  const now = Date.now();
  const estado = !p.activa ? "Desactivada" : p.desde && Date.parse(p.desde) > now ? "Programada" : p.hasta && Date.parse(p.hasta) <= now ? "Vencida" : "En curso";
  const vigencia = [p.desde ? "Desde " + local.format(new Date(p.desde)) : "", p.hasta ? "hasta " + local.format(new Date(p.hasta)) : ""].filter(Boolean).join(" ");
  return `<tr><td><strong>${esc(p.nombre)}</strong></td><td class="money" data-campo="Descuento">${p.tipo === "porcentaje" ? p.valor + "%" : dinero(p.valor)}</td>
    <td data-campo="Alcance">${p.productos.length ? p.productos.length + " productos" : "Todo el catálogo"} · ${p.modo === "referencia" ? "Precios de WhatsApp" : p.modo === "ambos" ? "Mayor y menor" : "Por " + p.modo}</td>
    <td data-campo="Vigencia"><span class="status ${estado === "En curso" ? "ok" : ""}">${estado}</span><p class="note">${esc(vigencia)}</p></td>
    <td><button class="button secondary" data-edit="${esc(p.id)}" aria-label="Editar ${esc(p.nombre)}">Editar</button></td></tr>`;
}

function render() {
  const esProducto = vista === "productos";
  all("[data-vista]").forEach(b => b.setAttribute("aria-pressed", b.dataset.vista === vista));
  $("buscar-label").hidden = !esProducto;
  $("filtro-label").hidden = !esProducto;
  $("nuevo").textContent = esProducto ? "+ Agregar producto" : "+ Agregar promoción";
  const consulta = buscar($("buscar").value.trim());
  const estado = $("filtro").value;
  const registros = datos.catalogo[vista].filter(p => !esProducto || ((!estado || p.estado === estado) &&
    buscar([p.nombre, p.tipo, ...p.colores.map(c => c.nombre)].join(" ")).includes(consulta)));
  const columnas = esProducto ? ["Producto", "Por mayor", "Por menor", "Stock", "Estado"] : ["Promoción", "Descuento", "Alcance", "Vigencia"];
  $("tabla").innerHTML = registros.length
    ? `<table><thead><tr>${[...columnas, "Acciones"].map(n => `<th scope="col">${n}</th>`).join("")}</tr></thead><tbody>${registros.map(esProducto ? filaProducto : filaPromo).join("")}</tbody></table>`
    : `<p class="empty">${esProducto ? "No hay productos con esos filtros." : "Todavía no cargaste promociones."}</p>`;
  $("actualizado").textContent = datos.catalogo.actualizado ? "Último guardado · " + local.format(new Date(datos.catalogo.actualizado)) : "";
}

function defaultColor() {
  return {id:crypto.randomUUID(), nombre:"Azul", hex:"#4d6f91", fotos:[], stock:{}};
}

function nuevoProducto() {
  return {id:crypto.randomUUID(), nombre:"", linea:"dama", tipo:"Jean", tela:"Rígido", talles:[36,38,40,42,44,46], colores:[defaultColor()], estado:"activo"};
}

function nuevaPromo() {
  return {id:crypto.randomUUID(), nombre:"", tipo:"porcentaje", modo:"ambos", valor:10, productos:[], activa:true};
}

function opciones(value, items) {
  return items.map(([key, label]) => `<option value="${esc(key)}" ${value === key ? "selected" : ""}>${esc(label)}</option>`).join("");
}

function input(name, title, value, extra, css = "") {
  return `<label class="${css}">${title}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
}

function check(name, title, active) {
  return `<label><input type="checkbox" name="${name}" ${active ? "checked" : ""}>${title}</label>`;
}

function editorProducto(p) {
  return `<div class="fields three">
    ${input("nombre", "Nombre", p.nombre, "required maxlength=90", "wide")}
    <label>Línea <select name="linea">${opciones(p.linea,[["dama","Dama"],["hombre","Hombre"]])}</select></label>
    ${input("tipo", "Tipo", p.tipo, "required maxlength=45")}
    ${input("tela", "Tela", p.tela, "required maxlength=45")}
    ${input("precioMayor", "Precio por mayor ($)", p.precioMayor || "", "type=number min=1 max=99999999 inputmode=numeric")}
    ${input("precioMenor", "Precio por menor ($)", p.precioMenor || "", "type=number min=1 max=99999999 inputmode=numeric")}
    <label>Estado <select name="estado">${opciones(p.estado,Object.entries(estados))}</select></label>
    <p class="note wide">Dejá vacío el precio que se consulta por WhatsApp.</p>
    ${input("talles", "Talles separados por coma", p.talles.join(", "), "id=talles required maxlength=110 inputmode=text", "wide")}
    ${input("etiqueta", "Etiqueta opcional", p.etiqueta, "maxlength=45")}
    ${input("detalle", "Detalle opcional", p.detalle, "maxlength=180", "wide")}
  </div>
  <details ${p.precioCurva || p.precioEleccion || p.precioCatalogo ? "open" : ""}>
    <summary>Precios de referencia de WhatsApp</summary>
    <div class="fields three">
      ${input("precioCurva", "Por curva ($)", p.precioCurva || "", "type=number min=1 max=99999999")}
      ${input("precioEleccion", "A elección ($)", p.precioEleccion || "", "type=number min=1 max=99999999")}
      ${input("precioCatalogo", "Precio publicado ($)", p.precioCatalogo || "", "type=number min=1 max=99999999")}
    </div>
  </details>
  <div class="checks">${check("especial","Talles especiales",p.especial)}${check("destacado","Destacado",p.destacado)}${check("ejemplo","Precios de ejemplo",p.ejemplo)}</div>
  <div id="fotos-base"><h3>Colores, fotos y stock</h3>
    <p class="note">Indicá las unidades por talle. Usá 0 para marcarlo agotado y dejalo vacío si el stock se confirma por WhatsApp.</p>
    <div id="colores" class="color-list"></div><button type="button" class="button secondary" id="color-nuevo">+ Agregar color</button></div>`;
}

function localInput(date) {
  if (!date) return "";
  const d = new Date(date);
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function editorPromo(p) {
  return `<div class="fields">
    ${input("nombre","Nombre visible en la tienda",p.nombre,"required maxlength=55","wide")}
    <label>Tipo <select name="tipo">${opciones(p.tipo,[["porcentaje","Porcentaje"],["importe","Pesos por prenda"]])}</select></label>
    ${input("valor","Descuento",p.valor,"type=number min=1 max=99999999 required")}
    <label>Aplica a <select name="modo">${opciones(p.modo,[["ambos","Mayor y menor"],["mayor","Por mayor"],["menor","Por menor"],["referencia","Precios de WhatsApp"]])}</select></label>
    <div class="checks">${check("activa","Promoción activa",p.activa)}</div>
    ${input("desde","Empieza (opcional)",localInput(p.desde),"type=datetime-local")}
    ${input("hasta","Termina (opcional)",localInput(p.hasta),"type=datetime-local")}
  </div>
  <div><h3>Productos</h3><p class="note">Si dejás todos sin marcar, se aplica a toda la tienda. Si coinciden dos promos, se aplica el mejor precio.</p></div>
  <div class="choices">${datos.catalogo.productos.map(producto =>
    `<label><input type="checkbox" name="producto-promo" value="${esc(producto.id)}" ${p.productos.includes(producto.id) ? "checked" : ""}>${esc(producto.nombre)}${producto.estado === "activo" ? "" : " · " + estados[producto.estado]}</label>`
  ).join("")}</div>`;
}

function tallesActuales() {
  const partes = $("talles").value.trim().split(/[\s,;]+/).filter(Boolean);
  const talles = partes.map(Number);
  if (!talles.length || talles.length > 25 || talles.some(n => !Number.isInteger(n) || n < 1 || n > 99)) return [];
  return [...new Set(talles)].sort((a,b) => a-b);
}

function stock(block) {
  return Object.fromEntries(all("[data-talle]", block).map(i => [i.dataset.talle, i.value === "" ? null : Number(i.value)]));
}

function stockCampos(block, talles, previo) {
  block.querySelector(".stock-grid").innerHTML = talles.map(talle =>
    `<label>Talle ${talle}<input data-talle="${talle}" inputmode="numeric" type="number" min="0" max="999" value="${esc(previo[talle])}"></label>`
  ).join("");
}

function fotosCampos(block) {
  const color = block.dataset.color;
  block.querySelector(".photos").innerHTML = editando.fotos.get(color).map(([archivo, alt], i) =>
    `<div class="photo"><img src="${fotoUrl(archivo)}" alt="${esc(alt)}"><button class="button secondary delete-photo" type="button" data-quitar-foto="${i}" aria-label="Quitar foto ${i + 1}">×</button></div>`
  ).join("");
}

function agregarColor(color) {
  const block = document.createElement("section");
  block.className = "color-block";
  block.dataset.color = color.id;
  block.innerHTML = `<div class="color-head"><h3>Variante de color</h3><div class="edit-actions"><button class="button secondary" type="button" data-agotar-color>Agotar color</button><button class="button secondary" type="button" data-quitar-color>Quitar color</button></div></div>
    <div class="fields">${input("color-nombre","Nombre del color",color.nombre,"required maxlength=45")}${input("color-hex","Muestra",color.hex,"type=color")}</div>
    <div class="stock-grid"></div><div class="photos"></div>
    <label>Agregar fotos <input class="subir" type="file" accept="image/jpeg,image/png,image/webp" multiple></label>`;
  editando.fotos.set(color.id, structuredClone(color.fotos));
  $("colores").append(block);
  stockCampos(block, tallesActuales(), color.stock);
  fotosCampos(block);
}

function abrir(id) {
  const esProducto = vista === "productos";
  const original = id && datos.catalogo[vista].find(p => p.id === id);
  const registro = original || (esProducto ? nuevoProducto() : nuevaPromo());
  editando = {registro, vista, fotos:new Map()};
  $("editor-titulo").textContent = `${original ? "Editar" : "Agregar"} ${esProducto ? "producto" : "promoción"}`;
  $("campos").innerHTML = esProducto ? editorProducto(registro) : editorPromo(registro);
  if (esProducto) registro.colores.forEach(agregarColor);
  mensaje("editor-error");
  $("editor").showModal();
  $("editor").scrollTop = 0;
}

function opcionProducto(form) {
  const talles = tallesActuales();
  if (!talles.length) throw new Error("Ingresá talles válidos separados por coma.");
  const colores = all("[data-color]", $("colores")).map(block => ({
    id:block.dataset.color,
    nombre:block.querySelector('[name="color-nombre"]').value,
    hex:block.querySelector('[name="color-hex"]').value,
    fotos:editando.fotos.get(block.dataset.color),
    stock:stock(block)
  }));
  return {id:editando.registro.id, talles, colores,
    ...Object.fromEntries(["nombre","linea","tipo","tela","estado","etiqueta","detalle"].map(k => [k, form.get(k)])),
    ...Object.fromEntries(["precioMayor","precioMenor","precioCurva","precioEleccion","precioCatalogo"].map(k => [k, Number(form.get(k)) || 0])),
    ...Object.fromEntries(["especial","destacado","ejemplo"].map(k => [k, form.has(k)]))};
}

function opcionPromo(form) {
  const desde = form.get("desde");
  const hasta = form.get("hasta");
  return {id:editando.registro.id, nombre:form.get("nombre"), tipo:form.get("tipo"), modo:form.get("modo"), valor:Number(form.get("valor")),
    desde:desde ? new Date(desde).toISOString() : null, hasta:hasta ? new Date(hasta).toISOString() : null,
    activa:form.has("activa"), productos:form.getAll("producto-promo")};
}

async function comprimir(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 20 * 1024 * 1024) throw new Error("Usá una foto JPG, PNG o WebP de hasta 20 MB.");
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1440 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", .86));
    if (!blob || blob.size > 2097152) throw new Error("No pudimos optimizar la foto. Probá con una más chica.");
    return await new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = () => reject(new Error("No pudimos leer la foto."));
      reader.readAsDataURL(blob);
    });
  } finally {
    image.close();
  }
}

async function subirFotos(input) {
  const block = input.closest("[data-color]");
  const fotos = editando.fotos.get(block.dataset.color);
  const files = [...input.files];
  if (!files.length) return;
  if (fotos.length + files.length > 8) return mensaje("editor-error","Podés cargar hasta 8 fotos por color.");
  subiendo++;
  $("guardar").disabled = true;
  input.disabled = true;
  input.value = "";
  $("guardar").textContent = "Cargando fotos…";
  mensaje("editor-error");
  try {
    for (const file of files) {
      const {archivo} = await peticion("/api/foto","POST",{imagen:await comprimir(file)});
      fotos.push([archivo, fotos.length ? "vista adicional" : "vista principal"]);
      fotosCampos(block);
    }
  } catch (error) {
    mensaje("editor-error", error.message);
  } finally {
    subiendo--;
    input.disabled = false;
    $("guardar").disabled = Boolean(subiendo);
    if (!subiendo) $("guardar").textContent = "Guardar cambios";
  }
}

$("acceso-form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector("button");
  button.disabled = true;
  mensaje("acceso-error");
  try {
    await peticion("/api/gestion", "POST", {accion:codigo ? "activar" : "ingresar", codigo, clave:form.elements.clave.value});
    codigo = null;
    form.reset();
    await entrar();
  } catch (error) {
    mensaje("acceso-error", error.message);
  } finally {
    button.disabled = false;
  }
});
$("salir").addEventListener("click", async () => {
  try {
    await peticion("/api/gestion", "POST", {accion:"salir"});
    datos = null;
    $("tabla").replaceChildren();
    mostrarAcceso();
  } catch (error) {
    mensaje("gestion-error",error.message);
  }
});
$("clave-abrir").addEventListener("click", () => {
  $("clave-form").reset();
  mensaje("clave-error");
  $("clave-dialog").showModal();
});
$("clave-form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    await peticion("/api/gestion","POST",{accion:"clave", actual:form.elements.actual.value, clave:form.elements.clave.value});
    form.reset();
    $("clave-dialog").close();
    $("actualizado").textContent = "La contraseña cambió.";
  } catch (error) {
    mensaje("clave-error", error.message);
  } finally {
    button.disabled = false;
  }
});
$("buscar").addEventListener("input", render);
$("filtro").addEventListener("change", render);
$("nuevo").addEventListener("click", () => abrir());
document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.vista) {
    vista = button.dataset.vista;
    render();
  }
  if (button.dataset.edit) abrir(button.dataset.edit);
  if (button.dataset.cerrar && !subiendo && !$("guardar").disabled) $(button.dataset.cerrar).close();
  if (button.id === "color-nuevo") agregarColor({...defaultColor(), nombre:""});
  const block = button.closest("[data-color]");
  if (!block || subiendo) return;
  if ("agotarColor" in button.dataset) all("[data-talle]", block).forEach(input => { input.value = 0; });
  if ("quitarColor" in button.dataset) {
    if (all("[data-color]", $("colores")).length === 1) return mensaje("editor-error","El producto necesita al menos un color.");
    block.remove();
    $("color-nuevo").focus();
  } else if ("quitarFoto" in button.dataset) {
    editando.fotos.get(block.dataset.color).splice(Number(button.dataset.quitarFoto), 1);
    fotosCampos(block);
    block.querySelector(".subir").focus();
  }
});
$("campos").addEventListener("change", event => {
  if (event.target.id === "talles") {
    const talles = tallesActuales();
    if (talles.length) all("[data-color]", $("colores")).forEach(b => stockCampos(b,talles,stock(b)));
  }
  if (event.target.classList.contains("subir")) subirFotos(event.target);
});
$("editor").addEventListener("cancel", event => {
  if (subiendo || $("guardar").disabled) event.preventDefault();
});
$("editor-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (subiendo) return;
  const form = new FormData(event.currentTarget);
  const guardar = $("guardar");
  guardar.disabled = true;
  guardar.textContent = "Guardando…";
  mensaje("editor-error");
  try {
    const registro = editando.vista === "productos" ? opcionProducto(form) : opcionPromo(form);
    const catalogo = structuredClone(datos.catalogo);
    const lista = catalogo[editando.vista];
    const index = lista.findIndex(p => p.id === registro.id);
    if (index >= 0) lista[index] = registro;
    else lista.unshift(registro);
    datos = await peticion("/api/gestion","PUT",{catalogo,revision:datos.revision});
    $("editor").close();
    render();
    $("nuevo").focus();
  } catch (error) {
    mensaje("editor-error", error.message);
  } finally {
    guardar.disabled = false;
    guardar.textContent = "Guardar cambios";
  }
});

mostrarAcceso();
if (!codigo) entrar();
