# Pedido: página de muestra de Adictiva Jeans

Diseñá y programá la página web de ADICTIVA JEANS COMPANY: fabricantes directos de jeans de Flores (zona Avellaneda) que venden por mayor y por menor y hacen envíos a todo el país. Tienen dos marcas: **ADICTIVA**, jeans de mujer, y **ADICTOS**, jeans de hombre.

Es una muestra para presentarle a la dueña o al dueño. Tiene que parecer el sitio de una marca de denim de primer nivel, del tipo que una agencia cobra USD 3.000: diseño de autor, cuidado en cada detalle, animaciones sutiles y una compra que se sienta como una app. Nada de plantilla genérica ni de "tienda de galería".

## 0. Dónde y cómo trabajar

- Repositorio `tratto-app/tratto`, rama `claude/peaceful-lovelace-hegmm5`. Todo lo tuyo va en la carpeta `muestras-web/adictiva-jeans/`. No toques nada afuera, salvo la fila nueva en la tabla de `muestras-web/README.md` (sección 9).
- Ya están en la carpeta:
  - `img/`: las fotos reales de producto, ya recortadas y en WebP, en dos tamaños (`-640.webp` y `-grande.webp`), más los 4 logos en PNG con fondo transparente. En la sección 6 está qué es cada una.
  - `vercel.json`, `_headers` y `.vercelignore`: la configuración de publicación, igual que en las otras muestras. No los cambies.
- Leé `muestras-web/README.md` y mirá `muestras-web/adonai-parfum/index.html` para seguir las mismas convenciones: cinta de muestra, `noindex`, fotos en `img/` y HTML con todo adentro. El diseño tiene que ser nuevo y propio de Adictiva, no una copia de esa página.
- No necesitás internet para armarla: no bajes nada. Google Fonts se carga en el navegador de quien visita la página.
- No hace falta correr graphify: `muestras-web` está afuera del mapa del código.
- No publiques en Vercel (no tenés acceso): lo publica Claude después.

## 1. Objetivo de la página

Que una revendedora o dueña de un local que entra desde Instagram o WhatsApp, en el celular:

1. Entienda en 3 segundos qué es Adictiva: fábrica de jeans de mujer y de hombre, por mayor y por menor, con envíos a todo el país.
2. Arme su pedido eligiendo modelo, color y cuántas prendas de cada talle, sin fricción.
3. Lo mande por WhatsApp ya armado, con el detalle de modelos, colores, talles, unidades y total.

Objetivos secundarios:

- Que una clienta o un cliente por menor también pueda pedir su jean.
- Que quien quiere revender entienda cuánto puede ganar.
- Que vuelva a pedir cuando entra un modelo nuevo.

## 2. Formato técnico

- Un solo `index.html` con el CSS y el JavaScript adentro: JavaScript moderno, sin frameworks ni librerías. Puede usar Google Fonts.
- Las fotos se cargan desde `img/` con `srcset`: el archivo `-640.webp` para pantallas chicas y el `-grande.webp` para las grandes. No metas imágenes en base64.
- Pensada primero para el celular (375 px) y que escale de forma impecable a tablet y computadora (1440 px).
- Rendimiento de primera: 90 o más en todas las categorías de Lighthouse.
  - Fotos con `loading="lazy"` (menos la de la portada, que lleva `fetchpriority="high"`).
  - `width` y `height` declarados, para que nada salte al cargar.
  - Fuentes con `display=swap`.
  - Nada que trabe el scroll.
- Todo el contenido editable va arriba del código, en objetos de JavaScript bien comentados:
  - `CONFIG`: nombre, WhatsApp, Instagram, zona, dirección (vacía hasta confirmarla), horarios, mínimo por mayor en prendas, textos de envíos y pagos, `esMuestra` y `preciosDeEjemplo`.
  - `PRODUCTOS`: id, nombre, línea (`dama` o `hombre`), tipo (baggy, wide leg, cargo, clásico, etc.), tela (rígido o elastizado), colores (cada color con sus fotos), talles, precio por mayor, precio por menor, etiqueta opcional ("Nuevo ingreso", "Más pedido", "Talles especiales") y destacado (sí o no).
  - `TALLES`: tablas de medidas por línea (vacías hasta que las pasen, ver 5.11).
- Muestra:
  - Si `CONFIG.esMuestra` es `true`: una cinta fina arriba de todo con la clase `cinta-muestra` y `<meta name="robots" content="noindex">`.
  - El texto de la cinta es: "Página de muestra para Adictiva Jeans · Los precios son de ejemplo · Disponible hasta el 18 de diciembre".
  - Si `preciosDeEjemplo` es `false`, se saca la parte de los precios de la cinta.
  - Con `esMuestra` en `false` desaparecen la cinta y el `noindex`.
- Accesibilidad AA:
  - Contraste correcto y foco visible.
  - Navegación con teclado en los modales y en el pedido.
  - Textos alternativos que describan el jean ("Jean baggy con regulador, celeste, de frente").
  - Botones de al menos 44 px.
  - Respeto de `prefers-reduced-motion`.
- En el `<head>`:
  - Título y descripción para búsquedas como "jeans por mayor Flores", "fábrica de jeans Avellaneda", "jean baggy por mayor", "jeans de mujer por mayor", "jeans de hombre por mayor" y "jeans talles especiales por mayor".
  - JSON-LD de tipo `ClothingStore`, con `sameAs` al Instagram, el teléfono, el área de servicio Argentina y la zona "Flores, Ciudad de Buenos Aires" (sin calle ni coordenadas hasta confirmarlas).
  - Open Graph y Twitter Card con `img/logo-adictiva-negro.png`, para que el link se vea bien al compartirlo por WhatsApp.
  - Favicon hecho con el logo.

## 3. Marca e identidad visual

**Logos (en `img/`):**

| Archivo | Qué es | Dónde va |
|---|---|---|
| `logo-adictiva-negro.png` | Isotipo de triángulo partido con "ADICTIVA" abajo, en letras anchas con cortes, como esténcil | Fondos claros |
| `logo-adictiva-blanco.png` | El mismo, en blanco | Fondos oscuros |
| `logo-adictos-blanco.png` | El mismo triángulo con "ADICTOS jeans" | Fondos oscuros |
| `logo-adictos-negro.png` | Ídem | Fondos claros |

Usá los PNG tal cual: no redibujes los logos.

**Concepto visual: "denim de fábrica, con actitud".**

- Base en blanco y negro, como sus logos y sus fotos de estudio, con el azul del jean como color protagonista.
- Una estética de marca de denim de calle: editorial, contrastada, fotos grandes y tipografía ancha en mayúsculas.
- Dos mundos que conviven:
  - ADICTIVA (dama): más luminosa, con fondos claros.
  - ADICTOS (hombre): más oscura, con fondos negros, como sus fotos de hombre.

**Tokens de diseño (como variables CSS):**

- Colores base:
  - `--negro: #0E0E0F` (textos, fondos de la línea hombre, botones principales)
  - `--blanco: #FFFFFF`
  - `--hueso: #F4F2EE` (fondo general)
  - `--gris-humo: #8B8E92` (el gris del baggy, textos secundarios)
  - `--borde: #E2DFD8`
- Azules del jean:
  - `--denim: #2F5D8C` (color protagonista: precios, chips activos, detalles)
  - `--denim-oscuro: #1B2A3A`
  - `--celeste-nevado: #A9C1D9` (fondos suaves de la línea dama)
- Acentos de denim, en dosis chicas:
  - `--hilo: #C98A2E`: el color del pespunte del jean.
  - `--rojo-etiqueta: #D7262E`: la palabra "DENIM" de su etiqueta, para "Nuevo ingreso" y poco más.
- Radios: 4 px en tarjetas (estética de etiqueta, no de app redondeada) y 999 px solo en chips.
- Sombras casi nulas: el contraste lo dan los fondos y las fotos.
- Espaciado en múltiplos de 4 y 8 px, con mucho aire entre secciones (80 a 120 px en la computadora y 56 a 72 px en el celular).

**Tipografías (Google Fonts):**

- Títulos: "Archivo", con el eje de ancho al máximo (`wdth` 125) y peso 800. En mayúsculas y con algo de espacio entre letras, para que dialogue con el logo.
- Etiquetas chicas ("NUEVO INGRESO", "36 AL 46", "TALLES ESPECIALES"): "Big Shoulders Stencil Display" en 700, que repite los cortes de las letras del logo. Nunca en párrafos.
- Texto e interfaz: "DM Sans" (400, 500 y 700).
- Escala fluida con `clamp()`: el título de portada entre 40 px (celular) y 96 px (computadora). Las líneas de texto, de no más de 65 caracteres.

**Elementos gráficos propios (en CSS o SVG dentro del código):**

- El pespunte: doble línea punteada color `--hilo`, como la costura de un jean. Va en separadores, en el borde de tarjetas especiales y en el anillo de progreso del pedido. Es la firma de la página: usalo con medida.
- Las etiquetas: los rótulos de producto tienen forma de la etiqueta de cartón de su jean (blanca, texto negro, la palabra "DENIM" en rojo, una esquina con agujerito).
- Los remaches: círculos chicos color cobre como viñetas de las listas.
- Una textura de sarga muy sutil (líneas diagonales finas en baja opacidad) en las secciones de fondo azul.

**Prohibido:**

- Gradientes genéricos.
- Emojis como decoración.
- Íconos de plantilla mezclados.
- Fotos de banco y cualquier prenda que no sea de Adictiva.

Las únicas fotos son las de `img/`.

**Micro-interacciones (suaves, de 150 a 300 ms):**

- Las tarjetas suben 4 px al pasar el mouse y la foto cambia a la vista de espalda, si la hay.
- Al agregar prendas, una etiquetita "vuela" hacia el pedido y el contador rebota.
- El anillo de progreso hacia el mínimo por mayor se completa como un pespunte que se cose solo. Al llegar aparece la etiqueta "PEDIDO POR MAYOR LISTO".
- Las secciones aparecen con un fade-up suave al hacer scroll (IntersectionObserver), solo una vez.

## 4. Datos del negocio (usar tal cual)

- Nombre: ADICTIVA JEANS COMPANY.
  - Marcas: ADICTIVA ("los mejores jeans de dama") y ADICTOS ("los mejores jeans de hombre").
- Instagram: @adictivajeanscompany (https://www.instagram.com/adictivajeanscompany), con más de 33 mil seguidores.
- WhatsApp para pedidos: +54 9 11 7128-2566 (`wa.me/5491171282566`). Es un WhatsApp Business con catálogo.
- Quiénes son, con sus palabras: "Somos fabricantes directos", "Venta mayorista y minorista", "Hacemos envíos a todo el país", "Envíos y entregas todos los días", "Stock permanente".
- Zona: Flores, zona Avellaneda (Ciudad de Buenos Aires). Tienen local propio con el cartel "ADICTIVA JEANS" (foto `local-adictiva`).
  - Dirección exacta: [COMPLETAR]. Mientras tanto, mostrá "Flores, zona Avellaneda" y "Pedinos la dirección por WhatsApp".
  - También aparecen en un video grabado en la feria Urkupiña de La Salada [CONFIRMAR si tienen puesto ahí]. No lo muestres hasta confirmarlo.
- Horarios: [COMPLETAR].
- Talles:
  - Dama: del 36 al 46.
  - Talles especiales de dama: 48, 50, 52, 54 y 56.
  - Hombre: del 38 al 48.
  - Baggy de hombre: del 38 al 50.
- Revendedoras, con sus palabras: "¿Ya sos parte de nuestra marca? Pedí el catálogo y empezá a generar ingresos."
- Mínimo para el precio por mayor: [COMPLETAR]. Mientras tanto usá 6 prendas surtidas en `CONFIG`, marcado [CONFIRMAR], y que se cambie en un solo lugar.
- Medio y costo de envío: [COMPLETAR].
- Formas de pago: [COMPLETAR].
- Cambios: [COMPLETAR].
- Precios: no los publican.
  - Como en las otras muestras, van precios de ejemplo (sección 6), avisados en la cinta.
  - Que sea fácil reemplazarlos por los reales.

## 5. Estructura y secciones

### 5.1 Barra superior de anuncios

Una línea fina en negro con texto blanco que va rotando:

- "Fábrica de jeans · Por mayor y por menor"
- "Envíos a todo el país"
- "Dama del 36 al 46 · Hombre del 38 al 48"
- "Talles especiales hasta el 56"

### 5.2 Encabezado

- Fondo hueso con leve transparencia y desenfoque al hacer scroll. Se achica un poco al bajar.
- Logo ADICTIVA a la izquierda.
- Menú: Dama, Hombre, Talles especiales, Cómo comprar, Revendé y Talles.
- A la derecha:
  - el selector "Por mayor / Por menor" (ver 5.5);
  - el buscador (un ícono que se despliega);
  - el pedido con contador.
- En el celular, menú hamburguesa con accesos grandes a Dama y Hombre y el botón de WhatsApp.

### 5.3 Portada

**Composición partida:**

- En la computadora:
  - Mitad izquierda: dama, fondo claro, con `dama-baggy-regulador-celeste-frente`.
  - Mitad derecha: hombre, fondo negro, con `hombre-clasico-negro`.
  - En el centro, el bloque de texto.
- En el celular: una foto grande (dama) con el texto encima, en una franja oscura legible, y abajo dos botones grandes "DAMA" y "HOMBRE".

**Textos:**

- Etiqueta chica: "Fabricantes directos · Flores".
- Título: "JEANS DE FÁBRICA. POR MAYOR Y POR MENOR."
- Subtítulo: "Somos fabricantes. Baggy, wide leg y clásicos de dama y de hombre, con envíos a todo el país."
- Botones: "Armar mi pedido" (negro, principal) y "Ver catálogo" (con borde).
- Debajo, 3 datos con ícono fino: "Fábrica propia", "Por mayor y por menor" y "Envíos todos los días".

**Cinta animada:**

- Lenta y continua, con fondo denim y texto blanco: "BAGGY · WIDE LEG · CARGO · CLÁSICOS · DAMA · HOMBRE · TALLES ESPECIALES ·".
- Se detiene al pasar el mouse y si se pidió menos movimiento.

### 5.4 Dos líneas, dos mundos

**Tarjeta ADICTIVA · DAMA:**

- Fondo `--celeste-nevado`, con el logo negro.
- Foto `dama-wideleg-azul-nevado-pose`.
- "Del 36 al 46 · Talles especiales hasta el 56".
- Botón "Ver dama".

**Tarjeta ADICTOS · HOMBRE:**

- Fondo negro, con el logo blanco.
- Foto `hombre-clasico-celeste-local`.
- "Del 38 al 50".
- Botón "Ver hombre".

Al tocar una tarjeta, filtra el catálogo y baja con scroll suave.

### 5.5 Catálogo y armador de pedido (el corazón de la página)

**Selector de modo**, bien visible arriba de la sección: "Compro por mayor" / "Compro por menor".

- Por mayor: muestra el precio por mayor, el mínimo de prendas y el anillo de progreso.
- Por menor: muestra el precio por menor y deja pedir desde 1 prenda.
- El modo elegido se recuerda en el navegador.

**Filtros** en chips (con scroll horizontal en el celular):

- Línea: Todos, Dama, Hombre.
- Tipo: Baggy, Wide leg, Cargo, Clásico (según lo que haya).
- Talles especiales.
- Orden: Novedades, Menor precio, Mayor precio.

**Grilla de productos:** 2 columnas en el celular, 3 en tablet y 4 en computadora. Cada tarjeta lleva:

- Foto en proporción 4:5, con fondo `--hueso` mientras carga. Al pasar el mouse, cambia a la de espalda.
- Etiqueta opcional con forma de etiqueta de cartón.
- Nombre ("Baggy con regulador"), línea y tela ("Dama · Rígido").
- Muestras de color: círculos con el color real del jean. Al tocarlos, cambia la foto.
- Precio por prenda según el modo ("$20.000 c/u").
- Botón "Elegir talles".

**Vista rápida** al tocar un producto (panel desde abajo en el celular, modal en la computadora):

- Galería de fotos del color elegido, que se desliza con el dedo, con puntitos.
- Nombre, línea, tela y precio por mayor y por menor (el del modo elegido, más grande).
- Selector de color.
- Selector por talle con + y − para cada talle por separado (por ejemplo, 38: 2, 40: 3, 42: 1).
- Botón "Sumar una curva", que agrega una prenda de cada talle del modelo.
- Link "¿Qué talle soy?".
- Subtotal en vivo y botón "Agregar al pedido".

**Buscador** que filtra mientras escribís, sin importar tildes ni mayúsculas.

### 5.6 Barra fija del pedido (clave para que se sienta una app)

- En el celular, barra fija abajo; en la computadora, tarjeta flotante abajo a la derecha. Aparece apenas hay algo en el pedido.
- Por mayor:
  - anillo de pespunte con el progreso ("4 de 6 prendas"), el total en pesos y "Ver pedido";
  - mientras faltan prendas, dice "Te faltan 2 prendas para el precio por mayor";
  - al llegar, se cierra el anillo y aparece la etiqueta "PEDIDO POR MAYOR LISTO".
- Por menor: cantidad de prendas, total y "Ver pedido".

### 5.7 Panel del pedido

- Panel lateral en la computadora y de pantalla completa en el celular.
- Cada prenda con:
  - foto chica, nombre y color;
  - desglose por talle ("38 ×2 · 40 ×3 · 42 ×1");
  - subtotal y opciones para editar y quitar.
- Arriba, el anillo de progreso (por mayor). Abajo, el total de prendas y el total en pesos.
- Datos para el envío:
  - nombre;
  - ciudad y provincia;
  - "¿Te lo enviamos o lo retirás?";
  - comentario opcional.
- Botón "Enviar pedido por WhatsApp":
  - Por mayor queda deshabilitado, con un mensaje amable, hasta llegar al mínimo. Por menor se habilita desde 1 prenda.
  - Al tocarlo abre `wa.me/5491171282566` con este mensaje, codificado con `encodeURIComponent`:

```
Hola Adictiva! Quiero hacer este pedido POR MAYOR 👖
• Baggy con regulador, celeste — 38 ×2, 40 ×2, 42 ×1 (5 u.) — $100.000
• Clásico de hombre, negro — curva 38 al 48 (6 u.) — $132.000
Total: 11 prendas — $232.000
Nombre: …
Ciudad / provincia: …
Entrega: envío / retiro
Comentario: …
```

  - Por menor, el mismo formato con "POR MENOR".
- El pedido se guarda en `localStorage` (con try/catch, para que no se rompa si no está disponible).
- En la próxima visita se ofrece "Repetir mi último pedido".

### 5.8 Revendé Adictiva

- Banda con fondo denim, textura de sarga y título blanco: "¿YA SOS PARTE DE ADICTIVA?"
- Texto: "Pedí el catálogo y empezá a generar ingresos con jeans de fábrica."
- Calculadora "¿Cuánto ganás revendiendo?", en una tarjeta blanca con borde de pespunte:
  - Elegís "Mi pedido actual" o un modelo y una curva.
  - Ponés a cuánto vas a vender cada prenda. El sugerido es el precio por menor de Adictiva, editable con un deslizador y un campo.
  - Te muestra con números grandes y animados lo que invertís, lo que cobrás si vendés todo y tu ganancia.
  - Aclaración chica: "Es un cálculo de ejemplo; el precio de venta lo definís vos."
- Botones "Armar este pedido" y "Pedir catálogo por WhatsApp".

### 5.9 Cómo comprar

Dos columnas (una arriba de la otra en el celular), con números grandes en Archivo y un pespunte que une los pasos.

**Por mayor:**

1. Elegís modelos, colores y talles (mínimo [según CONFIG] prendas surtidas).
2. Mandás el pedido por WhatsApp.
3. Te confirmamos stock y cómo pagar.
4. Te lo enviamos o lo retirás.

**Por menor:**

1. Elegís tu jean.
2. Nos escribís por WhatsApp.
3. Te confirmamos stock y cómo pagar.
4. Te lo enviamos o lo retirás.

### 5.10 Por qué Adictiva

Grilla de 4 tarjetas con ícono fino:

- "Fabricantes directos: precio de fábrica, sin intermediarios."
- "Dama y hombre: Adictiva y Adictos, en el mismo pedido."
- "Talles reales: dama del 36 al 46, especiales hasta el 56, hombre del 38 al 50."
- "Stock permanente y envíos todos los días."

Abajo, el dato real "Más de 33 mil personas nos siguen en Instagram", con botón al perfil.

No inventes reseñas, testimonios, cantidad de clientes ni años en el rubro. Dejá un bloque comentado "Testimonios" listo para cargar reales [COMPLETAR].

### 5.11 Tabla de talles

- Modal y sección propia, con dos pestañas: Dama (36 al 46 y especiales 48 al 56) y Hombre (38 al 50).
- Columnas: talle, cintura, cadera y largo, en centímetros.
- Las medidas quedan con guiones y [COMPLETAR] hasta que Adictiva las pase: no inventes centímetros.
- Cómo medirte, en 3 pasos con un dibujito SVG: cintura, cadera y largo de entrepierna.
- Consejo: "¿Dudás entre dos talles? Escribinos y te asesoramos."

### 5.12 El local

- Foto `local-adictiva` grande, con el título "VENÍ A CONOCERNOS".
- Texto: "Flores, zona Avellaneda. Pedinos la dirección por WhatsApp" (mientras `CONFIG.direccion` esté vacío; si se completa, se muestra la dirección y un botón "Cómo llegar" a Google Maps).
- Horarios: de `CONFIG` [COMPLETAR].
- Botón "Avisanos que venís", por WhatsApp.

### 5.13 Instagram

- Título "SEGUINOS EN @ADICTIVAJEANSCOMPANY".
- Grilla de 6 fotos (4 en el celular) con efecto al pasar el mouse. Usá fotos que no estén en la portada:
  - `dama-baggy-regulador-azul-frente`
  - `dama-cargo-negro-oxido-pose`
  - `hombre-clasico-azul-local`
  - `dama-baggy-regulador-detalles`
  - `hombre-clasico-gris`
  - `dama-wideleg-azul-nevado-costado`
- Botón "Ver Instagram".

### 5.14 Preguntas frecuentes (acordeón animado)

- ¿Venden por menor? Sí, vendemos por mayor y por menor.
- ¿Cuál es el mínimo por mayor? [COMPLETAR] (hoy sale de `CONFIG`).
- ¿Qué talles tienen? Dama del 36 al 46, talles especiales del 48 al 56 y hombre del 38 al 48 (baggy hasta el 50).
- ¿Hacen envíos? Sí, a todo el país, todos los días. Medio y costo: [COMPLETAR].
- ¿Cómo pago? [COMPLETAR]
- ¿Puedo ir al local? Sí, en Flores, zona Avellaneda. Pedinos la dirección por WhatsApp.
- ¿Puedo cambiar una prenda? [COMPLETAR]
- ¿Puedo revender con mi marca? [COMPLETAR] (no lo prometas).

### 5.15 Llamado final

- Banda grande en negro, con el logo ADICTOS a un lado y ADICTIVA al otro.
- Título blanco: "TU PRÓXIMO PEDIDO, EN 5 MINUTOS."
- Botones "Armar mi pedido" (blanco) y "Escribinos por WhatsApp" (con borde blanco).

### 5.16 Pie

- Fondo negro.
- Los dos logos en blanco, la frase "Fabricantes directos de jeans · Por mayor y por menor" y links a Dama, Hombre y Talles especiales.
- WhatsApp, Instagram, "Flores, Buenos Aires" y © Adictiva Jeans Company.

### 5.17 Botón flotante de WhatsApp

- Discreto. Se esconde mientras la barra del pedido está visible, para no tapar nada.
- Mensaje: "Hola Adictiva! Quiero ver el catálogo".

## 6. Productos (cargalos así)

Todos los precios son de ejemplo (`CONFIG.preciosDeEjemplo = true`). Los saqué de lo que cobran hoy fabricantes de jeans de Flores: baggy de mujer entre $19.000 y $23.000 por mayor y entre $25.000 y $37.000 por menor. Comentá en el código que hay que reemplazarlos por los de Adictiva.

### 1. Baggy con regulador · Dama

- Tela rígida, con regulador en la cintura.
- Talles del 36 al 46. Etiqueta "Más pedido".
- Precio de ejemplo: $20.000 por mayor y $30.000 por menor.
- Colores y fotos:
  - Celeste: `dama-baggy-regulador-celeste-frente`, `dama-baggy-regulador-celeste-espalda`, `dama-baggy-regulador-bolsillo` y `dama-baggy-regulador-detalles`.
  - Gris: `dama-baggy-regulador-gris-frente`, `dama-baggy-regulador-gris-espalda` y `dama-baggy-regulador-gris-detalles`.
  - Azul: `dama-baggy-regulador-azul-frente` y `dama-baggy-regulador-azul-espalda`.

### 2. Wide leg elastizado azul nevado · Dama

- Tela elastizada.
- Talles 36, 38, 40, 42, 44 y 46. Etiqueta "Nuevo ingreso".
- Precio de ejemplo: $21.000 por mayor y $32.000 por menor.
- Fotos: `dama-wideleg-azul-nevado-frente`, `dama-wideleg-azul-nevado-pose` y `dama-wideleg-azul-nevado-costado`.

### 3. Wide leg cargo negro óxido · Dama · Talles especiales

- Tela rígida, con bolsillos cargo.
- Talles 48, 50, 52, 54 y 56. Etiqueta "Talles especiales".
- Precio de ejemplo: $24.000 por mayor y $36.000 por menor.
- Fotos: `dama-cargo-negro-oxido-frente`, `dama-cargo-negro-oxido-espalda` y `dama-cargo-negro-oxido-pose`.

### 4. Clásico rígido · Hombre (ADICTOS)

- Con bigote y localizado.
- Talles del 38 al 48. Etiqueta "Directo de fábrica".
- Precio de ejemplo: $22.000 por mayor y $33.000 por menor.
- Colores y fotos (las de estudio, sobre negro, primero):
  - Negro: `hombre-clasico-negro` y `hombre-clasico-negro-local`.
  - Gris: `hombre-clasico-gris`.
  - Celeste: `hombre-clasico-celeste` y `hombre-clasico-celeste-local`.
  - Celeste claro: `hombre-clasico-celeste-claro` y `hombre-clasico-celeste-claro-local`.
  - Azul: `hombre-clasico-azul-local`.

Las fotos de estudio de hombre tienen el logo ADICTOS de marca de agua: es de ellos, dejalas así.

### Otros modelos (sin fotos)

Publicaron también otros modelos que no tienen foto acá: baggy con strass de dama (36 al 46), baggy con recorte de dama, baggy de hombre (38 al 50), bermudas de hombre con roturas y shorts de dama en talles grandes (estos dos últimos están en su catálogo de WhatsApp).

- No los cargues como productos.
- Dejá en el código un comentario con la lista y cómo sumarlos cuando haya fotos.
- En el catálogo, al final, poné una tarjeta "¿Buscás otro modelo? Pedinos el catálogo completo por WhatsApp".

## 7. Textos y tono

- Castellano rioplatense con voseo ("armá", "elegí", "escribinos", "vení"), directo y con actitud, como una marca de denim que le habla a revendedoras y a gente que quiere su jean.
- Frases cortas y concretas, con números cuando sirven (del 36 al 46, hasta el 56, todo el país).
- Títulos en mayúsculas, textos en minúscula normal.
- Prohibido:
  - Frases de folleto: "calidad premium", "experiencia única", "soluciones integrales", "no es solo X, es Y", "llevá tu negocio al siguiente nivel", "elevá tu estilo".
  - Emojis en los textos de la página (solo en el mensaje de WhatsApp).
  - Signos de exclamación en cada oración.
  - Palabras en inglés innecesarias. "Baggy", "wide leg" y "cargo" sí van, porque así se llaman los modelos.
- No inventes datos: ni productos, ni mínimos que no estén en `CONFIG`, ni cantidad de clientes, ni reseñas, ni medidas, ni plazos de envío, ni formas de pago, ni direcciones. Los únicos datos inventados permitidos son los precios de ejemplo, avisados en la cinta.

## 8. Control de calidad (hacelo antes de terminar)

Revisá y corregí hasta que todo esto se cumpla:

- Todas las fotos existen en `img/` con el nombre exacto que usa el HTML. Comprobalo con un script que busque cada `img/...` del HTML en la carpeta.
- Si tenés Playwright o Chromium:
  - abrí la página con un servidor local (`python3 -m http.server`);
  - sacá capturas a 375, 768 y 1440 px;
  - revisá que no haya scroll horizontal ni errores en la consola.
- Si no tenés navegador: revisá el JavaScript con `node --check` (sacándolo a un archivo aparte) y probá la lógica del pedido con un script de Node.
- El selector mayor/menor cambia precios, mínimo y mensajes en toda la página.
- El armador por talle suma bien.
  - "Sumar una curva" agrega una prenda de cada talle del modelo.
  - El anillo llega al mínimo con su animación.
  - El botón de enviar se habilita cuando corresponde.
  - El mensaje de WhatsApp sale bien armado: probalo con 2 modelos de dama, una curva de hombre y los dos modos.
- El pedido se guarda y se puede repetir.
- La calculadora da números correctos y se actualiza en vivo.
- La cinta de muestra y el `noindex` aparecen con `esMuestra` en `true`.
- Las animaciones se apagan con `prefers-reduced-motion`.
- La página no parece una plantilla. Tiene identidad Adictiva en cada sección:
  - blanco y negro con azul denim;
  - pespunte color hilo;
  - etiquetas de cartón;
  - títulos anchos en mayúsculas;
  - el mundo dama claro y el mundo hombre oscuro.

## 9. Qué entregar

1. `muestras-web/adictiva-jeans/index.html`.
2. Una fila nueva en la tabla de `muestras-web/README.md`: `| adictiva-jeans | Adictiva Jeans (Flores) | https://adictiva-jeans.vercel.app |`.
3. Un commit en la rama `claude/peaceful-lovelace-hegmm5` (o el PR contra esa rama) con el mensaje "Muestra web de Adictiva Jeans".
4. En tu respuesta final:
   - la lista de todo lo que quedó en [COMPLETAR] y [CONFIRMAR], para pedírselo a Adictiva;
   - cómo cambiar un precio, el mínimo por mayor, agregar un producto o reemplazar una foto, en pasos simples.
