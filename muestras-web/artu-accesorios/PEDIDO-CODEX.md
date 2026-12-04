# Pedido: página de muestra de Accesorios Artu

Diseñá y programá la página web de ACCESORIOS ARTU: mayoristas de carteras, mini bags, bandoleras, mochilas y accesorios, con puesto en la feria Punta Mogote (La Salada). Venden artículos importados y también fabrican artículos nacionales. Venden por mayor con un mínimo de 6 unidades surtidas, combinando todo el catálogo, y hacen envíos a todo el país.

Es una muestra para presentarle a la dueña o al dueño. Tiene que parecer el sitio de una marca de accesorios de primer nivel, del tipo que una agencia cobra USD 3.000: diseño de autor, cuidado en cada detalle, animaciones sutiles y una compra que se sienta como una app. Nada de plantilla genérica ni de "tienda de galería".

## 0. Dónde y cómo trabajar

- Repositorio `tratto-app/tratto`, rama `claude/peaceful-lovelace-hegmm5`. Todo lo tuyo va en la carpeta `muestras-web/artu-accesorios/`. No toques nada afuera, salvo la fila nueva en la tabla de `muestras-web/README.md` (sección 9).
- Ya están en la carpeta:
  - `img/`: las fotos reales de producto, ya recortadas en 4:5 y en WebP, en dos tamaños (`-640.webp` y `-grande.webp`); los logos en PNG con fondo transparente, y la imagen para compartir (`og-artu.jpg`). En las secciones 3 y 6 está qué es cada una.
  - `vercel.json`, `_headers` y `.vercelignore`: la configuración de publicación, igual que en las otras muestras. No los cambies.
- Leé `muestras-web/README.md` y mirá `muestras-web/adonai-parfum/index.html` para seguir las mismas convenciones: cinta de muestra, `noindex`, fotos en `img/` y HTML con todo adentro. El diseño tiene que ser nuevo y propio de Artu, no una copia de esa página ni de la de Adictiva.
- No necesitás internet para armarla: no bajes nada. Google Fonts se carga en el navegador de quien visita la página.
- No hace falta correr graphify: `muestras-web` está afuera del mapa del código.
- No publiques en Vercel (no tenés acceso): lo publica Claude después.

## 1. Objetivo de la página

Que una emprendedora o dueña de un local que entra desde Instagram, TikTok o WhatsApp, en el celular:

1. Entienda en 3 segundos qué es Artu: carteras, mochilas y accesorios por mayor en La Salada, con mínimo de 6 unidades surtidas y envíos a todo el país.
2. Arme su surtido combinando productos y colores, sin fricción.
3. Lo mande por WhatsApp ya armado, con el detalle de productos, colores, unidades y total.

Un dato importante para el diseño: en noviembre Artu avisó en Instagram que su catálogo de WhatsApp "está funcionando muy mal" y que mandan el link a mano a cada persona. Esta página tiene que ser ese catálogo, siempre funcionando y más fácil de usar que el de WhatsApp.

Objetivos secundarios:

- Que quien nunca compró por mayor arranque rápido, con combos armados.
- Que quien quiere ir a la feria sepa qué días abren y cómo llegar al puesto.
- Que se sume al canal de novedades y vuelva cuando entra mercadería nueva.

## 2. Formato técnico

- Un solo `index.html` con el CSS y el JavaScript adentro: JavaScript moderno, sin frameworks ni librerías. Puede usar Google Fonts.
- Las fotos se cargan desde `img/` con `srcset`: el archivo `-640.webp` para pantallas chicas y el `-grande.webp` para las grandes. No metas imágenes en base64.
- Pensada primero para el celular (375 px) y que escale de forma impecable a tablet y computadora (1440 px).
- Rendimiento de primera: 90 o más en todas las categorías de Lighthouse.
  - Fotos con `loading="lazy"` (menos las de la portada, que llevan `fetchpriority="high"`).
  - `width` y `height` declarados, para que nada salte al cargar.
  - Fuentes con `display=swap`.
  - Nada que trabe el scroll.
- Todo el contenido editable va arriba del código, en objetos de JavaScript bien comentados:
  - `CONFIG`: nombre, WhatsApp, Instagram, TikTok, canal de WhatsApp, puesto, días y horario de feria, horario de atención por WhatsApp, mínimo de unidades (6), textos de envíos y pagos, `esMuestra` y `preciosDeEjemplo`.
  - `CATEGORIAS`: id, nombre y foto de cada categoría (sección 5.4).
  - `PRODUCTOS`: id, nombre, categoría, detalle corto, colores (cada color con su nombre, el tono para el circulito y sus fotos), talles (solo las sandalias), precio por mayor por unidad, si el precio es "desde", etiqueta opcional, fecha de ingreso y un comentario con de dónde salió el precio (sección 6).
  - `COMBOS`: los surtidos armados de la sección 5.9.
- Muestra:
  - Si `CONFIG.esMuestra` es `true`: una cinta fina arriba de todo con la clase `cinta-muestra` y `<meta name="robots" content="noindex">`.
  - El texto de la cinta es: "Página de muestra para Accesorios Artu · Los precios son de ejemplo · Disponible hasta el 18 de diciembre".
  - Si `preciosDeEjemplo` es `false`, se saca la parte de los precios de la cinta.
  - Con `esMuestra` en `false` desaparecen la cinta y el `noindex`.
- Accesibilidad AA:
  - Contraste correcto (comprobalo, sobre todo el texto encima del lila y del rosa) y foco visible.
  - Navegación con teclado en los modales y en el surtido.
  - Textos alternativos que describan el producto ("Mini bag Rock negra con tachas y hebillas").
  - Botones de al menos 44 px.
  - Respeto de `prefers-reduced-motion`.
- En el `<head>`:
  - Título y descripción para búsquedas como "carteras por mayor La Salada", "mini bags por mayor", "bandoleras por mayor", "mochilas por mayor", "accesorios por mayor Punta Mogote" y "mayorista de carteras importadas".
  - JSON-LD de tipo `Store`, con `sameAs` al Instagram y al TikTok, el teléfono, el área de servicio Argentina y la ubicación "Feria Punta Mogote, La Salada, Buenos Aires" (sin calle ni coordenadas).
  - Open Graph y Twitter Card con `img/og-artu.jpg` (1200 × 630), para que el link se vea bien al compartirlo por WhatsApp.
  - Favicon hecho con `img/logo-artu-redondo.png`.

## 3. Marca e identidad visual

**Logos (en `img/`):**

| Archivo | Qué es | Dónde va |
|---|---|---|
| `logo-artu-redondo.png` | El logo completo: círculo lila con "ARTU" en letras blancas de pincel, "ACCESORIOS" y la frase "CREER ES PODER" (309 × 309 px) | Encabezado (a 44 a 56 px), favicon y pie |
| `logo-artu-letras-blanco.png` | Solo la palabra "ARTU" en pincel, en blanco | Grande sobre lila o negro (portada, llamado final) |
| `logo-artu-letras-negro.png` | Ídem, en negro | Sobre fondos claros |
| `logo-artu-letras-lila.png` | Ídem, en violeta oscuro | Sobre crema, como detalle |
| `og-artu.jpg` | Imagen para compartir el link | Solo en las etiquetas Open Graph |

Usá los PNG tal cual: no redibujes el logo ni lo imites con una tipografía.

**Concepto visual: "la pared del puesto".**

En los videos de Artu se ve su puesto: paredes de rejilla de punta a punta, con carteras y mochilas colgadas de ganchos y etiquetas de precio escritas a mano. La página lleva esa sensación a un sitio de marca: ordenado, lila y con onda, pero que se note que es de la feria y que hay de todo.

- Base crema, con el lila del logo como color protagonista y el negro para contrastar.
- Fotos grandes de producto. Las fotos son reales, sacadas en el puesto: no las tapes con filtros.
- Un toque de pincel (el de su logo) en detalles chicos: subrayados, precios escritos a mano.

**Tokens de diseño (como variables CSS):**

- Colores base:
  - `--lila: #D6B4E6` (el del logo: fondos de portada, bandas, chips activos)
  - `--lila-claro: #F1E6F7` (fondos suaves, tarjetas de categoría)
  - `--lila-rejilla: #C49ED8` (los agujeritos de la rejilla sobre lila)
  - `--violeta: #5B3A7A` (textos sobre lila, precios, enlaces)
  - `--negro: #151316` (textos, botones principales, barra de anuncios, pie)
  - `--crema: #FBF8F3` (fondo general)
  - `--papel: #FFFDF6` (las etiquetas de precio)
  - `--borde: #E6DDEA`
- Acentos, en dosis chicas:
  - `--rosa: #D6337F`: el rosa de los carteles de sus videos, para "Nuevo ingreso" y poco más (con texto blanco, comprobá el contraste).
  - `--verde-listo: #1F7A55`: solo para "SURTIDO LISTO".
- Radios: 10 px en tarjetas, 999 px en chips y botones. Las etiquetas de precio llevan las esquinas de arriba cortadas en diagonal, como una etiqueta colgante de verdad.
- Sombras suaves y cortas, como de objeto colgado sobre la pared. Nada de sombras grandes difusas.
- Espaciado en múltiplos de 4 y 8 px, con mucho aire entre secciones (80 a 120 px en la computadora y 56 a 72 px en el celular).

**Tipografías (Google Fonts):**

- Títulos: "Bricolage Grotesque", peso 800, con el ancho más angosto (`wdth` 75) en los títulos grandes. En mayúsculas en los títulos de sección.
- Precios escritos a mano y notas cortas ("¡llegó!", "desde $4.200"): "Permanent Marker", que conversa con el pincel del logo. Solo en precios de las etiquetas y en frases de 1 a 4 palabras, nunca en párrafos.
- Texto e interfaz: "Figtree" (400, 500 y 700).
- Escala fluida con `clamp()`: el título de portada entre 38 px (celular) y 92 px (computadora). Las líneas de texto, de no más de 65 caracteres.

**Elementos gráficos propios (en CSS o SVG dentro del código):**

- La rejilla: el fondo de la portada y de algunas bandas es lila con agujeritos en cuadrícula, como la rejilla de su puesto (`radial-gradient` repetido). Usala en 2 o 3 lugares, no en toda la página.
- Los ganchos: un gancho de rejilla en SVG, finito y negro, arriba de las fotos que "cuelgan" en la portada y en los 6 lugares del medidor del surtido.
- Las etiquetas colgantes: el precio de cada producto va en una etiqueta de papel con agujerito y un hilito, levemente girada, con el número en Permanent Marker.
- Los stickers: "Nuevo ingreso" (rosa), "Nacional" (negro), "Impermeable" (violeta). Forma de cápsula, girados 2 o 3 grados, como los carteles de sus videos.
- El trazo de pincel: un subrayado en SVG, color lila, debajo de 1 o 2 palabras clave de los títulos.

**Prohibido:**

- Gradientes genéricos.
- Emojis como decoración.
- Íconos de plantilla mezclados.
- Fotos de banco, fotos de personas y cualquier producto que no sea de Artu.
- Marcas ajenas: no menciones ni dibujes logos de otras marcas.

Las únicas fotos son las de `img/`.

**Micro-interacciones (suaves, de 150 a 300 ms):**

- Las tarjetas suben 4 px al pasar el mouse, y la etiqueta de precio se balancea un poquito, como si colgara.
- Al sumar un producto, una etiquetita "vuela" hacia el surtido y se cuelga en el próximo gancho libre del medidor.
- Al llegar a 6 unidades, los ganchos se completan y aparece el sticker "SURTIDO LISTO" con un pequeño rebote.
- Las secciones aparecen con un fade-up suave al hacer scroll (IntersectionObserver), solo una vez.

## 4. Datos del negocio (usar tal cual)

- Nombre: ACCESORIOS ARTU (en su Instagram también firman "ARTU ACCESORIOS").
  - Frase del logo: "Creer es poder".
  - Con sus palabras: "Somos mayoristas de artículos importados y fabricantes de artículos nacionales".
  - En su perfil se presentan como "Relojes · Bandoleras · Minibags · Mayoristas · Fabricantes".
- Instagram: @artu_accesorios (https://www.instagram.com/artu_accesorios), con más de 26 mil seguidores.
- TikTok: @accesoriosartu (https://www.tiktok.com/@accesoriosartu).
- Canal de novedades de WhatsApp: https://whatsapp.com/channel/0029VbCexAW1yT2FVYzyRt27
- WhatsApp para pedidos: +54 9 11 3373-7165 (`wa.me/5491133737165`). Es un WhatsApp Business con catálogo (`https://wa.me/c/5491133737165`).
- Puesto: feria Punta Mogote, La Salada. Sector calzados, planta alta ("arriba"). Pasillo 7, puesto 37.
  - Tienen un video de cómo llegar al puesto: https://www.instagram.com/reel/DbqglysRJu_/
  - Para "Cómo llegar", abrí Google Maps con la búsqueda "Punta Mogote La Salada". No pongas una dirección de calle.
- Días y horario de feria: lunes, miércoles y sábados de 7 a 12:30 (lo publicaron en agosto de 2026) [CONFIRMAR].
- Atención por WhatsApp: de 8 a 18 hs (lo publicaron en julio de 2025) [CONFIRMAR].
- Venta por mayor:
  - Mínimo 6 unidades surtidas.
  - Se pueden combinar todos los artículos.
  - Este mínimo lo repiten en muchas publicaciones: es real. Igual, que se cambie en un solo lugar (`CONFIG`).
  - ¿Venden por unidad en el puesto? [CONFIRMAR]. No lo prometas.
- Envíos: a todo el país. Medio y costo: [COMPLETAR].
- Pagos: en su perfil dicen "Todos los medios de pago". Cuáles exactamente: [CONFIRMAR] (efectivo, transferencia y tarjeta, según sus íconos).
- Cambios: [COMPLETAR].
- Precios:
  - Muchos los publicaron en Instagram entre agosto y noviembre de 2026; otros no.
  - Usá los de la sección 6. Pueden haber cambiado, así que todos se avisan como precios de ejemplo en la cinta.
  - Que sea fácil reemplazarlos por los actuales.

## 5. Estructura y secciones

### 5.1 Barra superior de anuncios

Una línea fina en negro con texto crema que va rotando:

- "Mayoristas · Mínimo 6 unidades surtidas"
- "Combiná todos los artículos"
- "Envíos a todo el país"
- "Punta Mogote · Pasillo 7, puesto 37"

### 5.2 Encabezado

- Fondo crema con leve transparencia y desenfoque al hacer scroll. Se achica un poco al bajar.
- Logo redondo a la izquierda, con "Accesorios Artu" al lado en la computadora.
- Menú: Catálogo, Combos, Cómo comprar, El puesto y Preguntas.
- A la derecha:
  - el buscador (un ícono que se despliega);
  - el surtido, con contador de unidades.
- En el celular, menú hamburguesa con accesos grandes a las categorías y el botón de WhatsApp.

### 5.3 Portada: la pared

**Composición:**

- Fondo `--lila` con la rejilla.
- En la computadora:
  - A la izquierda, el bloque de texto.
  - A la derecha, 3 productos que cuelgan de ganchos, como fotos enmarcadas en papel, levemente giradas y a distintas alturas: `minibag-rock`, `minibag-luna-roja` y `carterita-nena-roja`. Cada una con su etiqueta de precio colgando.
  - Detrás, muy grande y con baja opacidad, la palabra ARTU de `logo-artu-letras-blanco.png`.
- En el celular: el texto arriba y, abajo, las 3 fotos en abanico (una grande en el centro y dos más chicas detrás), sin scroll horizontal.

**Textos:**

- Etiqueta chica: "Mayoristas · La Salada".
- Título: "CARTERAS, MOCHILAS Y ACCESORIOS POR MAYOR." Con el trazo de pincel debajo de "POR MAYOR".
- Subtítulo: "Importados y nacionales, directo del puesto. Armá tu surtido de 6 o más combinando todo, y te lo mandamos a cualquier punto del país."
- Botones: "Armar mi surtido" (negro, principal) y "Ver catálogo" (con borde).
- Debajo, 3 datos con ícono fino: "Mínimo 6 surtidos", "Envíos a todo el país" y "Todos los medios de pago".

**El estado de la feria hoy**, en un chip arriba del título, calculado con el día y la hora de Argentina (`America/Argentina/Buenos_Aires`) según `CONFIG`:

- Día de feria, antes de que cierre: "Hoy estamos en la feria hasta las 12:30".
- Día de feria, después de que cerró: "Hoy ya cerró la feria · Pedí por WhatsApp".
- Otro día: "Próxima feria: miércoles de 7 a 12:30" (o el día que toque).

### 5.4 Categorías

Una fila de tarjetas con foto, nombre y "desde $X" (el precio más bajo de esa categoría, calculado de `PRODUCTOS`). Scroll horizontal en el celular y grilla de 4 en la computadora. Al tocar una, filtra el catálogo y baja con scroll suave.

| Categoría | Foto |
|---|---|
| Mini bags | `minibag-denim` |
| Carteras | `cartera-aurora-rosa` |
| Bandoleras y riñoneras | `bandolera-impermeable-negra` |
| Mochilas y bolsos | `mochila-viajera-rosa` |
| Fiesta | `sobre-fiesta-strass` |
| Para nenas | `carterita-nena-tweed` |
| Sandalias | `sandalias-faja` |
| Accesorios | `quencher` |

### 5.5 Catálogo y armador del surtido (el corazón de la página)

**Filtros** en chips (con scroll horizontal en el celular):

- Categorías: Todo, más las de 5.4.
- "Nuevos ingresos".
- Orden: Novedades, Menor precio, Mayor precio.

**Grilla de productos:** 2 columnas en el celular, 3 en tablet y 4 en computadora. Cada tarjeta lleva:

- Foto en proporción 4:5, con fondo `--lila-claro` mientras carga.
- Sticker opcional ("Nuevo ingreso", "Nacional", "Impermeable").
- Nombre ("Mini bag Rock") y detalle corto ("Tachas y hebillas · correa regulable").
- Muestras de color: circulitos con el tono real. Al tocarlos, cambia la foto si ese color tiene foto propia.
- La etiqueta de precio colgante: "$22.000" y abajo, chiquito, "c/u por mayor". Si el precio es "desde", la etiqueta dice "desde $23.000".
- Botón "+ Sumar": suma 1 unidad del color elegido, sin abrir nada. Si el producto tiene talles (las sandalias), abre la vista rápida.

**Vista rápida** al tocar la foto o el nombre (panel desde abajo en el celular, modal en la computadora):

- Galería de las fotos del producto, que se desliza con el dedo, con puntitos.
- Nombre, detalle, medidas si las hay y precio por mayor.
- Cantidad por color, con + y − para cada color por separado (por ejemplo, negro: 2, crema: 1, verde: 1).
- En las sandalias: cantidad por talle del 35 al 40 para el color elegido. Botón "Sumar una curva" (un par de cada talle).
- Subtotal en vivo y botón "Sumar al surtido".

**Al final de la grilla**, una tarjeta "¿Buscás otra cosa? Pedinos el catálogo completo por WhatsApp".

**Buscador** que filtra mientras escribís, sin importar tildes ni mayúsculas.

### 5.6 También tenemos

Una banda angosta en `--lila-claro`, debajo del catálogo, con lo que venden y no tiene foto acá. Cada ítem es un chip que abre WhatsApp con "Hola Artu! Quiero ver [ítem]":

- Relojes (están primeros en su perfil: que se note).
- Billeteras, desde $4.000.
- Mochilas chicas, desde $4.800.
- Cartera 3 en 1 (cartera, billetera y tarjetero), $26.000.
- Tote de eco cuero con correa desmontable.
- Bufandas en invierno: $9.000 c/u o $90.000 la docena (precio de mayo de 2026).

### 5.7 Barra fija del surtido (clave para que se sienta una app)

- En el celular, barra fija abajo; en la computadora, tarjeta flotante abajo a la derecha. Aparece apenas hay algo en el surtido.
- El medidor: 6 ganchos en fila.
  - Cada unidad cuelga una mini cartera (un dibujito SVG simple) en un gancho.
  - Texto: "4 de 6 · te faltan 2 para el mínimo".
  - Al llegar a 6: "SURTIDO LISTO", en verde. Las unidades que pasan de 6 suman en el contador ("8 unidades").
- El total en pesos y el botón "Ver surtido".

### 5.8 Panel del surtido

- Panel lateral en la computadora y de pantalla completa en el celular.
- Cada producto con:
  - foto chica y nombre;
  - desglose por color ("negro ×2 · crema ×1") o por talle en las sandalias ("marrón · 37 ×1, 38 ×1");
  - subtotal y opciones para editar y quitar.
- Arriba, el medidor de ganchos. Abajo, el total de unidades y el total en pesos.
- Datos para el envío:
  - nombre;
  - ciudad y provincia;
  - "¿Te lo enviamos o lo retirás en el puesto?";
  - comentario opcional.
- Botón "Enviar pedido por WhatsApp":
  - Queda deshabilitado, con un mensaje amable, hasta llegar al mínimo ("Sumá 2 unidades más y listo").
  - Al tocarlo abre `wa.me/5491133737165` con este mensaje, codificado con `encodeURIComponent`:

```
Hola Artu! Quiero hacer este pedido por mayor 👜
• Mini bag Rock — negro ×2 — $44.000
• Bandolera impermeable — verde ×1 · crema ×1 — $20.000
• Sandalias de faja — marrón: 37 ×1, 38 ×1 — $35.800
Total: 6 unidades — $99.800
Nombre: …
Ciudad / provincia: …
Entrega: envío / retiro en el puesto
Comentario: …
```

- El surtido se guarda en `localStorage` (con try/catch, para que no se rompa si no está disponible).
- En la próxima visita se ofrece "Repetir mi último pedido".

### 5.9 Combos para arrancar

- Banda con fondo `--lila` y rejilla. Título: "¿PRIMERA VEZ POR MAYOR? ARRANCÁ CON UN COMBO."
- 3 tarjetas, cada una con un collage de 3 fotos, la lista de lo que trae, las unidades y el total (calculado de `PRODUCTOS`, no escrito a mano):
  - **Combo Mini bags** (6 u.): 2 Mini bag Rock, 2 Mini bags denim y 2 Mini bag Luna.
  - **Combo Feria** (6 u.): 2 Bandoleras impermeables (negra y crema), 2 Riñoneras y 2 Cintos.
  - **Combo Nenas** (6 u.): 2 carteritas de cada modelo (moño rojo, moño rosa y tweed con perlas).
- Botón "Sumar este combo": agrega todo al surtido de una vez (y se puede editar después).
- Debajo: "Los combos son una idea para arrancar: cambiá lo que quieras."

### 5.10 Cómo comprar

Cuatro pasos con números grandes en Bricolage, unidos por un hilito punteado como el de las etiquetas:

1. Elegí 6 o más unidades. Combiná todo el catálogo.
2. Mandanos el pedido por WhatsApp.
3. Te confirmamos stock y pagás con el medio que prefieras.
4. Te lo despachamos a todo el país o lo retirás en el puesto.

### 5.11 Por qué Artu

Grilla de 4 tarjetas con ícono fino:

- "Importados y nacionales: también fabricamos."
- "Combiná todo: carteras, mochilas, sandalias y accesorios en el mismo surtido."
- "Envíos a todo el país."
- "Todos los medios de pago."

Abajo, el dato real "Más de 26 mil personas nos siguen en Instagram", con botón al perfil.

No inventes reseñas, testimonios, cantidad de clientes ni años en el rubro. Dejá un bloque comentado "Testimonios" listo para cargar reales [COMPLETAR].

### 5.12 El puesto

- Foto `puesto-pared` grande y, al lado o abajo, `puesto-rinoneras`.
- Título "VENÍ AL PUESTO".
- Un cartel como los de la feria, en negro con letras crema: "PASILLO 7 · PUESTO 37".
- Texto: "Feria Punta Mogote, La Salada. Sector calzados, planta alta."
- Días y horario de feria, de `CONFIG` [CONFIRMAR], con el mismo estado de "hoy" que la portada.
- Botones:
  - "Ver el video de cómo llegar" (el reel de la sección 4);
  - "Cómo llegar" (Google Maps con la búsqueda "Punta Mogote La Salada");
  - "Avisanos que venís", por WhatsApp.

### 5.13 Redes y novedades

- Título "SEGUÍ LOS NUEVOS INGRESOS".
- Grilla de 6 fotos (4 en el celular), con efecto al pasar el mouse. Usá fotos que no estén en la portada:
  - `mochila-viajera-crema`
  - `cartera-aurora-negra`
  - `bandolera-impermeable-verde`
  - `mochila-nala-rosa-marron`
  - `carterita-nena-rosa`
  - `bolso-deportivo`
- Botones "Instagram", "TikTok" y "Sumarme al canal de novedades" (el canal de WhatsApp).

### 5.14 Preguntas frecuentes (acordeón animado)

- ¿Cuál es el mínimo? 6 unidades surtidas. Podés combinar todos los artículos.
- ¿Venden por unidad? [CONFIRMAR] (no lo prometas).
- ¿Hacen envíos? Sí, a todo el país. Medio y costo: [COMPLETAR].
- ¿Cómo pago? Con todos los medios de pago [CONFIRMAR cuáles].
- ¿Dónde están? En la feria Punta Mogote, La Salada: sector calzados, planta alta, pasillo 7, puesto 37.
- ¿Qué días abren? Lunes, miércoles y sábados de 7 a 12:30 [CONFIRMAR]. Por WhatsApp te atendemos de 8 a 18 [CONFIRMAR].
- ¿Los precios son por unidad? Sí, son precios por mayor por unidad.
- ¿Tienen más modelos que los de la página? Sí: pedinos el catálogo completo por WhatsApp.
- ¿Puedo cambiar un artículo? [COMPLETAR]

### 5.15 Llamado final

- Banda grande en `--lila` con rejilla y la palabra ARTU enorme en blanco (`logo-artu-letras-blanco.png`).
- Debajo, en una cápsula negra como la del logo: "CREER ES PODER".
- Título: "TU SURTIDO, LISTO EN 5 MINUTOS."
- Botones "Armar mi surtido" (negro) y "Escribinos por WhatsApp" (con borde negro).

### 5.16 Pie

- Fondo negro.
- Logo redondo, la frase "Carteras, mochilas y accesorios por mayor" y links a las categorías.
- WhatsApp, Instagram, TikTok, canal de novedades, "Punta Mogote, La Salada · Pasillo 7, puesto 37" y © Accesorios Artu.

### 5.17 Botón flotante de WhatsApp

- Discreto. Se esconde mientras la barra del surtido está visible, para no tapar nada.
- Mensaje: "Hola Artu! Quiero ver el catálogo".

## 6. Productos (cargalos así)

`CONFIG.preciosDeEjemplo = true`. En cada producto, dejá un comentario con de dónde sale el precio:

- "Instagram dd/mm/2026": lo publicaron ellos en esa fecha (puede haber cambiado).
- "ejemplo": no lo publicaron; lo puse yo, comparando con productos parecidos de Artu.

Todos los precios son por mayor y por unidad. Las fotos se nombran sin el final: `minibag-rock` quiere decir `img/minibag-rock-640.webp` y `img/minibag-rock-grande.webp`.

### Mini bags

1. **Mini bag Rock**
   - Tachas y hebillas, correa regulable. Color: negro.
   - $22.000 (Instagram 29/08/2026).
   - Foto: `minibag-rock`.
2. **Mini bags denim**
   - Símil jean gastado, con hebillas y cierres. Etiqueta "Nuevo ingreso" (ingresó el 23/11/2026).
   - $18.000 (ejemplo). Colores: denim gris y denim azul [CONFIRMAR].
   - Foto: `minibag-denim`.
3. **Mini bag Luna**
   - Correa corta y larga. Color: rojo charol (en su publicación hay más colores [CONFIRMAR]).
   - $15.000 (ejemplo).
   - Foto: `minibag-luna-roja`.

### Carteras

4. **Cartera Tania**
   - Artículo nacional. Etiqueta "Nacional".
   - $12.500 (Instagram 24/08/2026).
   - Colores: negro, choco y marrón. Solo hay foto del marrón: `cartera-tania-marron`. Los otros colores se eligen igual, con la misma foto.
5. **Cartera Aurora**
   - Tres compartimientos, manijas y correa larga. "Un color para cada día".
   - $19.000 (ejemplo).
   - Colores: rosa (`cartera-aurora-rosa`) y negro (`cartera-aurora-negra`). En su video hay más colores (verde, rojo, gris) [CONFIRMAR].
6. **Cartera mochila**
   - Se usa como cartera o como mochila.
   - $20.000 (ejemplo).
   - Colores: gris perla (`cartera-mochila-gris`) y negro (`cartera-mochila-negra`).
7. **Cartera camisa**
   - Se puede usar como mochila; viene con accesorios.
   - $21.000 (ejemplo).
   - Color: suela (`cartera-camisa-suela`).
8. **Carteras Ardilla Roja**
   - Etiqueta "Nuevo ingreso" (31/10/2026). "Todos los modelos vienen en varios colores".
   - Desde $23.000 (Instagram 31/10/2026). Mostralo como "desde".
   - Foto: `ardilla-roja-suela`.
9. **Bolso de lona con estrella**
   - Lona con tachas: "el tamaño ideal para llevar de todo".
   - $17.000 (ejemplo). Color: verde militar.
   - Foto: `bolso-lona-estrella`.
10. **Tote impermeable engomada**
    - Etiquetas "Nuevo ingreso" (05/11/2026) e "Impermeable".
    - $17.500 (Instagram 05/11/2026). Color: negro.
    - Foto: `tote-impermeable-negra`.

### Bandoleras y riñoneras

11. **Bandolera impermeable de 4 cierres**
    - Mide 15 × 24 cm. Etiqueta "Impermeable".
    - $10.000 (Instagram 17/09/2026).
    - Colores: negro (`bandolera-impermeable-negra`), crema (`bandolera-impermeable-crema`) y verde (`bandolera-impermeable-verde`; en esa foto también se ve la marrón).
12. **Riñoneras**
    - "Todos los estilos": lisas, con tachas, deportivas y de colores.
    - Desde $4.200 (Instagram 07/11/2026). Mostralo como "desde".
    - Foto: `puesto-rinoneras` (es la pared del puesto con riñoneras y mini bags).

### Mochilas y bolsos

13. **Mochila viajera impermeable**
    - Etiqueta "Impermeable".
    - $27.000 (Instagram 25/09/2026).
    - Colores: rosa (`mochila-viajera-rosa`) y crema (`mochila-viajera-crema`).
14. **Mochila Nala**
    - Tamaño universitario, "para llevar de todo". Viene con llavero de colores.
    - $24.000 (ejemplo).
    - Colores: negro (`mochila-nala-negra`), rosa y marrón (las dos en `mochila-nala-rosa-marron`) y crema (`mochila-nala-crema`).
15. **Bolso deportivo**
    - $18.500 (Instagram 13/09/2026). Estampa animal print rosa (en su video también hay blanco y negro [CONFIRMAR]).
    - Foto: `bolso-deportivo`.

### Fiesta

16. **Sobre de fiesta**
    - Con brillos y strass. "Dos modelos para elegir".
    - $13.000 (Instagram 15/09/2026).
    - Colores: plateado, dorado y negro [CONFIRMAR].
    - Foto: `sobre-fiesta-strass`.

### Para nenas

17. **Carteritas para nenas**
    - Etiqueta "Nuevo ingreso" (04/11/2026).
    - $9.000 (ejemplo).
    - Modelos, como si fueran colores: moño rojo con lunares (`carterita-nena-roja`), moño rosa con lunares (`carterita-nena-rosa`) y tweed con perlas (`carterita-nena-tweed`).

### Sandalias

18. **Sandalias de faja con hebilla**
    - Talles del 35 al 40 ("talles reales"). Precio de lanzamiento.
    - $17.900 (Instagram 21/09/2026).
    - Colores: marrón, suela, animal print y negro.
    - Foto: `sandalias-faja` (se ven los tres primeros).

### Accesorios

19. **Vaso térmico Quencher 1,2 litros**
    - Con tapa de seguridad y sorbete: "para llevarlo a todos lados sin que se derrame nada".
    - $14.000 (ejemplo).
    - Colores: crema, celeste, rosa y negro [CONFIRMAR].
    - Foto: `quencher`.
20. **Cintos con hebilla**
    - Hebilla grande de metal labrado.
    - $3.900 (Instagram 30/08/2026).
    - Colores: marrón y suela.
    - Foto: `cintos`.

### Lo que dejé afuera a propósito

- En el código, dejá un comentario con estos productos y cómo sumarlos cuando haya fotos propias.
- No los cargues como productos.

Son:

- Los relojes, la cartera 3 en 1, la tote de eco cuero y las bufandas: no hay fotos que sirvan (están en "También tenemos", 5.6).
- El bolso "Rock" (la única foto es de otra persona).
- Billeteras con escudos de clubes de fútbol (escudos ajenos).

## 7. Textos y tono

- Castellano rioplatense con voseo ("armá", "elegí", "escribinos", "vení"), cercano y con onda, como Artu en sus redes, pero ordenado y claro.
- Frases cortas y concretas, con números cuando sirven (6 unidades, todo el país, pasillo 7, puesto 37).
- Títulos de sección en mayúsculas, textos en minúscula normal.
- Prohibido:
  - Frases de folleto: "calidad premium", "experiencia única", "soluciones integrales", "no es solo X, es Y", "llevá tu negocio al siguiente nivel", "elevá tu estilo".
  - Emojis en los textos de la página (solo en el mensaje de WhatsApp).
  - Signos de exclamación en cada oración.
  - Palabras en inglés innecesarias. "Mini bag", "tote" y "Quencher" sí van, porque así se llaman los productos.
- No inventes datos: ni productos, ni medidas, ni cantidad de clientes, ni reseñas, ni plazos de envío, ni costos de envío, ni direcciones. Los únicos datos inventados permitidos son los precios marcados "ejemplo", avisados en la cinta.

## 8. Control de calidad (hacelo antes de terminar)

Revisá y corregí hasta que todo esto se cumpla:

- Todas las fotos existen en `img/` con el nombre exacto que usa el HTML. Comprobalo con un script que busque cada `img/...` del HTML en la carpeta.
- Si tenés Playwright o Chromium:
  - abrí la página con un servidor local (`python3 -m http.server`);
  - sacá capturas a 375, 768 y 1440 px;
  - revisá que no haya scroll horizontal ni errores en la consola.
- Si no tenés navegador: revisá el JavaScript con `node --check` (sacándolo a un archivo aparte) y probá la lógica del surtido con un script de Node.
- El surtido suma bien:
  - "+ Sumar" agrega 1 del color elegido.
  - La vista rápida suma por color, y en las sandalias por talle.
  - "Sumar una curva" agrega un par de cada talle.
  - Cada combo agrega sus 6 unidades.
  - El medidor llega a 6 con su animación.
  - El botón de enviar se habilita recién en 6.
  - El mensaje de WhatsApp sale bien armado: probalo con un combo, una sandalia por talles y un producto con dos colores.
- El surtido se guarda y se puede repetir.
- El estado de la feria "hoy" cambia bien: probalo forzando un lunes a las 9, un lunes a las 15 y un jueves.
- Los "desde $X" de las categorías salen de los precios de `PRODUCTOS`.
- La cinta de muestra y el `noindex` aparecen con `esMuestra` en `true`.
- Las animaciones se apagan con `prefers-reduced-motion`.
- La página no parece una plantilla. Tiene identidad Artu en cada sección:
  - lila, negro y crema;
  - la rejilla y los ganchos;
  - etiquetas de precio colgantes escritas a mano;
  - stickers como los de sus videos;
  - el pincel del logo.

## 9. Qué entregar

1. `muestras-web/artu-accesorios/index.html`.
2. Una fila nueva en la tabla de `muestras-web/README.md`: `| artu-accesorios | Accesorios Artu (Punta Mogote, La Salada) | https://artu-accesorios.vercel.app |`.
3. Un commit en la rama `claude/peaceful-lovelace-hegmm5` (o el PR contra esa rama) con el mensaje "Muestra web de Accesorios Artu".
4. En tu respuesta final:
   - la lista de todo lo que quedó en [COMPLETAR] y [CONFIRMAR], para pedírselo a Artu;
   - cómo cambiar un precio, el mínimo, los días de feria, agregar un producto o reemplazar una foto, en pasos simples.
