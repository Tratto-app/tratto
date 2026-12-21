# Pedido: página web de Kamilyes Import (ropa deportiva importada, por mayor)

> Copia para el repositorio. El link de Drive no va acá porque el repositorio es público.

**Kamilyes Import** (marca KML, "Kamil Yes") vende ropa deportiva importada por mayor desde un puesto de la feria Punta Mogote, en La Salada: calzas, conjuntos, camperas, tops, bikinis y algo para bebés. Hoy vende con el catálogo de WhatsApp Business, con precio por docena y por media docena.

Quiero su página web al nivel de una que un estudio con 10 años de oficio cobraría USD 3.000:
- que una revendedora entienda en 5 segundos qué vende, cómo se compra (media docena o docena) y cuánto sale;
- que recorra el catálogo entero cómoda desde el celular, con fotos grandes y prolijas;
- que arme su pedido en la página y lo mande por WhatsApp con un toque, con el total ya calculado;
- que se vea como una marca seria, no como un catálogo de WhatsApp pasado a la web.

Los productos salen de **un video de Google Drive**: una grabación de pantalla de su catálogo de WhatsApp (sección 1). Al terminar, la página tiene que quedar publicada en **https://kamilyes-import.vercel.app**.

Es una muestra para venderle la página a Kamilyes. No le escribas ni le mandes nada a nadie.

## 0. Dónde y cómo trabajar

- **Idioma:** hablame siempre en español rioplatense. No entiendo inglés: ni una frase en inglés, tampoco en los avisos de progreso. No soy técnico: explicame en simple.
- **Trabajá solo:** no me pidas permiso para cada paso. Preguntame solo si algo te bloquea de verdad.
- **Internet, lo justo:**
  - Solo podés bajar el video de Drive (sección 1), usar Google Fonts, instalar con `pip` lo que haga falta y usar las herramientas de Vercel.
  - No busques nada en la web.
  - No entres a su Instagram ni a su TikTok: no está permitido y piden iniciar sesión.
  - No uses Firecrawl ni Composio.
- **Repositorio y carpeta:**
  - Repositorio `Tratto-app/tratto`. Las muestras no están en la rama principal: están en la rama `claude/peaceful-lovelace-hegmm5`.
  - Antes de empezar, uní esa rama a la tuya: `git fetch origin claude/peaceful-lovelace-hegmm5 && git merge --no-edit FETCH_HEAD`.
  - Después tienen que existir `muestras-web/kamilyes-import/marca/logo-referencia.png` y `muestras-web/artu-accesorios/vercel.json`. Si no están, ese paso no salió: frená y avisame.
  - Todo va en `muestras-web/kamilyes-import/`. Afuera de esa carpeta solo sumás una fila a `muestras-web/README.md` (sección 10).
  - Copiá `vercel.json`, `_headers` y `.vercelignore` de `muestras-web/artu-accesorios/`. A `.vercelignore` sumale `PEDIDO-CLAUDE.md`, `PRODUCTOS.md`, `QUEDARON-AFUERA.md` y `marca/`, para que no se publiquen.
- **El repositorio es público. Por eso:**
  - el video y los cuadros sacados del video nunca entran al repositorio: trabajalos en tu carpeta temporal;
  - el link de Drive no se escribe en ningún archivo del repositorio;
  - al repositorio solo suben las fotos finales, recortadas y limpias.
- **Leé antes de empezar:** `muestras-web/README.md`, este pedido entero y las dos imágenes de referencia de `muestras-web/kamilyes-import/marca/`.
- **Si tu conversación se resume:** en `muestras-web/kamilyes-import/PEDIDO-CLAUDE.md` hay una copia de este pedido, sin el link de Drive. Guardá el link en un archivo de tu carpeta temporal, por si lo volvés a necesitar.
- **Herramientas:**
  - `ffmpeg` y `ffprobe` ya están instalados. Si faltaran, `apt-get install -y ffmpeg`.
  - Para las fotos, Pillow (Python), que ya trae WebP y AVIF.
  - Chromium y Playwright ya vienen instalados (`require('playwright')`): no los instales de nuevo. El navegador está en `/opt/pw-browsers/chromium`.
  - Para probar, levantá un servidor local con `python3 -m http.server` desde la carpeta.
- **Disco:** el video pesa 392 MB y tiene unos 12.500 cuadros. No saques todos los cuadros en tamaño completo, porque serían decenas de GB. Sacá solo los tramos que necesitás y borrá lo que no uses.

## 1. El video: de ahí salen los productos

**Qué es:**
- Archivo de Drive `ScreenRecording_12-21-2026 09-48-53_1.mp4`, de 391.915.301 bytes.
- Grabación de la pantalla de un celular: 1180 × 2556 px, 60 cuadros por segundo, 3 min 28 s.
- Recorre el catálogo de WhatsApp Business de Kamilyes Import completo, hasta el final ("¿Buscas algo más? Envía un mensaje a Kamilyes Import").
- Tiene tres tipos de pantalla:
  - **Lista** ("Catálogo"): foto redonda chiquita, nombre, "MEDIA DOCENA: …" y el precio grande. Las fotos de la lista no sirven: son miniaturas.
  - **Detalles:** la foto arriba, a todo el ancho (más o menos de y = 340 a y = 1516). Abajo, el nombre, el precio grande, "MEDIA DOCENA: …", la descripción cortada con "Ver más" y los botones.
  - **Visor:** la foto a pantalla completa sobre fondo negro (las verticales van más o menos de y = 492 a y = 2064). Abajo tiene una tira de miniaturas que dice cuántas fotos tiene el producto.

**Bajalo** a tu carpeta temporal, fuera del repositorio. El link está en el mensaje con el que te pasaron este pedido: en esta copia no va, porque el repositorio es público. Se baja así, poniendo en lugar de `<ID>` el código del link (lo que va entre `/d/` y `/view`):

```bash
curl -L -o grabacion.mp4 "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"
```

- Controlá que pese exactamente 391.915.301 bytes y que `ffprobe` diga 208 segundos.
- Si baja una página web, otro tamaño o un error, frená y avisame. No busques otra forma de entrar.

**Cómo sacar los productos:**
1. **Índice:** sacá 1 cuadro por segundo, achicado a unos 300 px de ancho (`-vf "fps=1,scale=300:-1"`; ojo: así el archivo 001 es el segundo 0). Armá planchas con el segundo escrito en cada cuadro y miralas todas antes de decidir nada.
2. **Mapa:** la tabla de la sección 2 dice en qué segundos aparece cada producto. Es mi relevamiento, con un margen de ±1 segundo: confirmalo con tus planchas, no lo copies a ciegas.
3. **Fotos:** de cada producto, sacá en tamaño completo todos los cuadros de sus segundos de Detalles y de visor (`ffmpeg -ss <inicio> -to <fin> -i grabacion.mp4 …`).
   - Descartá los cuadros de transición: los que están deslizando, agrandándose o con la foto a medio cargar ("Cargando…").
   - De cada foto distinta, quedate con el cuadro más nítido. Medilo con Pillow (varianza de bordes) y después miralo vos.
   - Recortá solo la foto: buscá dónde termina el fondo negro, o usá las medidas de arriba.
   - Nada de la interfaz de WhatsApp: ni barra del celular, ni botones, ni miniaturas, ni la rayita blanca que marca qué foto se está viendo.
4. **Textos:** copiá letra por letra, de los cuadros, el nombre, los dos precios, la descripción visible y los talles. La descripción cortada con "Ver más" queda cortada: no la completes imaginando.

**Cómo leer los precios:**
- El precio grande es por **docena** (12 prendas).
- "MEDIA DOCENA: 77MIL" es el precio de la media docena (6 prendas): $77.000. "42.500" es $42.500.
- Por prenda, la media docena sale un poco más cara que la docena. Es lo esperable.
- Confirmá cada precio en dos cuadros distintos como mínimo: la lista y Detalles.
- En la página van tal cual, con la aclaración "Precios de su catálogo de WhatsApp al 21/12/2026".

**Inventario en `PRODUCTOS.md`:** una fila por producto, en el orden del catálogo, con:
- número y nombre como figura en el catálogo;
- nombre para la página (sección 3.1);
- categoría (sección 6.5);
- precio de media docena y de docena;
- talles y colores, y de dónde salen (descripción u hoja del proveedor);
- descripción visible, copiada tal cual;
- fotos: segundo del video, qué muestra, tamaño, nitidez, y si se usa o por qué no;
- destino: va con foto, va sin foto (sección 3.5) o queda afuera (sección 3.4).

## 2. Mi relevamiento del catálogo (confirmalo con el video)

Son 52 renglones: 47 productos y 5 que no son productos.

**No son productos y no se usan nunca:**
- "REFERENCIAS DE ENVIOS" (segundos 4 y 5), "REFERENCIAS VIA CARGO" (11 a 13), "REFERENCIAS", "Envios" y "REFERENCIA CORREO ARGENTINO" (195).
- Son fotos de comprobantes y etiquetas de envío con nombres, direcciones y teléfonos de sus clientes.
- No saques cuadros de esos segundos, no los guardes y no los describas.
- De ahí se toma un solo dato: despachan por Vía Cargo y por Correo Argentino.

**Los 47 productos**, en el orden del catálogo. MD es media docena. Los segundos son los de Detalles y visor; "—" quiere decir que no se abrió en el video.

| N.º | En el catálogo | MD | Docena | Segundos | Qué muestran las fotos y notas | Destino |
|---|---|---|---|---|---|---|
| 1 | Capsuit nuevo modelo | $195.000 | $380.000 | 1–2 | Hoja del proveedor: vestido deportivo con lazo adelante, espalda descubierta y short interno; 90 % nylon y 10 % spandex. Tiene título, código y texto: recortá solo a la modelo. | Va |
| 2 | Calza solo negro | $77.000 | $150.000 | 7–8 | 7: foto real de la calza colgada, con una etiqueta de marca (recortala). 8: hoja "levanta cola, faja de 16 cm", con código. | Va |
| 3 | Conjunto I-RUN frizado | $195.000 | $380.000 | 15–16 | Hoja con 6 fotos de conjuntos en un gimnasio, texto en chino y logo arriba a la derecha. Cada panel es chico. | Va |
| 4 | Capsuit nuevo modelo (2.º) | $195.000 | $380.000 | 18–19 | Hoja "LTY8001 · 96 PCS": vestidos negro, marrón y gris, con números encima. | Va |
| 5 | Calzas Oxford | $84.000 | $160.000 | 20–26 | 20 y 21: hoja lila con logo. 23 a 25: **foto real**, calza oxford celeste en la calle. | Va |
| 6 | Calza push up | $85.000 | $160.000 | 29–32 | 29: hoja con logo grande (no va). 30 a 32: calza negra; en 30 asoma el logo al costado (recortalo). Desc.: "Talles: S/M - L/XL". | Va |
| 7 | Campera Frizada | $150.000 | $300.000 | 34–36 | Hoja: campera violeta con cierre corto, "con friza", logo arriba a la izquierda y muestras de color. | Va |
| 8 | Calza Aurora | $68.000 | $130.000 | 38–39 | Hoja rosa con logo y "SURTIDO 10 COLORES". Desc.: talles S/M y L/XL. | Va |
| 9 | Enterizo con tutu | $55.000 | $100.000 | 41 | Enteritos de bebé con tutú, de varios colores. | Va |
| 10 | Remerones | $45.000 | $85.000 | 43–51 | Estampas de personajes. | **Afuera** |
| 11 | Chomba I-RUN | $120.000 | $230.000 | 53–57 | 53: grilla de chombas de colores. 54 a 57: modelo con chomba lila y con chomba blanca; logo en una esquina. Desc.: con botones, talles S al 3XL. | Va |
| 12 | Musculosa I-RUN | $120.000 | $230.000 | — | Solo la miniatura de la lista. | Sin foto |
| 13 | Conjunto I-RUN | $195.000 | $380.000 | 59–60 | **Fotos reales**: conjunto oscuro extendido. | Va |
| 14 | Ropa de baño 2 piezas | $55.000 | $100.000 | 63–64 | Hoja con bikinis sobre fondo de color y código arriba. Fijate por los talles si es de mujer o de nena. | Va |
| 15 | Campera | $205.000 | $400.000 | 66–70 | **Fotos reales**: camperas inflables gris y azul. | Va |
| 16 | Remeras I-RUN | $95.000 | $180.000 | 73–74 | Grilla de remeras de colores. | Va |
| 17 | Puperas | $42.500 | $80.000 | 76–83 | Estampas de personajes. | **Afuera** |
| 18 | Campera I-RUN impermeable con piel | $215.000 | $420.000 | 85–87 | Hoja con camperas de colores y logo arriba. | Va |
| 19 | Conjunto 3 piezas | $130.000 | $250.000 | 89–90 | Hoja: conjunto rojo, con logo y código. | Va |
| 20 | Puperas ALO bordada | $42.500 | $80.000 | 92–93 | Lleva bordada la marca de otra empresa. | **Afuera** |
| 21 | Conjunto | $115.000 | $220.000 | 95–97 | Hoja: conjunto rosa, con logo y código. | Va |
| 22 | Chaleco | $220.000 | $430.000 | 99–100 | Hoja: chalecos inflables de colores, con textos de talle. | Va |
| 23 | Bikini | $45.000 | $80.000 | 102–110 | 102 a 104: hoja con código. 105 a 110: **fotos reales** de bikinis estampadas en percha. Desc.: "la docena y media docena viene surtidos con estampa y talles". | Va |
| 24 | Enterizo | $55.000 | $100.000 | 112–114 | Hoja: mallas enterizas de bebé (rojo, violeta, azul), logo arriba a la izquierda. | Va |
| 25 | Calzas prelavadas | $70.000 | $135.000 | 116–117 | Hoja rosa con logo y código. | Va |
| 26 | Calzas importadas | $95.000 | $180.000 | 119–122 | **Fotos reales**: calza color camel colgada, con etiqueta. | Va |
| 27 | Campera rompe viento | $155.000 | $300.000 | 124–127 | Copia de la campera de la selección, con escudo y tres tiras. | **Afuera** |
| 28 | Conjunto prelavado | $115.000 | $220.000 | 129–131 | Hoja: conjuntos azul y rosa "levanta cola", con textos. | Va |
| 29 | Conjunto I-RUN con friza | $195.000 | $380.000 | 134–135 | Hoja con grilla de conjuntos en un gimnasio. Paneles chicos. | Va |
| 30 | Conjunto batik | $118.000 | $225.000 | — | Solo la miniatura de la lista. | Sin foto |
| 31 | Calza termina SSJ | $80.000 | $150.000 | 137–138 | Hoja: modelo con calza beige, logo, código y muestras de color. "termina" puede ser "térmica": fijate en la descripción. | Va |
| 32 | Calza I-RUN | $125.000 | $240.000 | 141–144 | 141: hoja con calzas azul y naranja, talles "XS-S-M-L-XL". 142 a 144: modelo con calza verde agua. Desc.: lycra, cordones adelante y bolsillo, sin push up. | Va |
| 33 | Remerones (2.º) | $45.000 | $85.000 | 147–153 | Estampas de personajes. | **Afuera** |
| 34 | Calza SIN frunce | $90.000 | $170.000 | 156–157 | Hoja con logo: calzas negras "sin push up". | Va |
| 35 | Calzas prelavadas (2.º) | $68.000 | $130.000 | 159–162 | 159: hoja con código. 160 a 162: **fotos reales**, calza marrón y calzas azul jean. | Va |
| 36 | CALZAS BATIK CALIDAD PREMIUM | $68.000 | $130.000 | 164–168 | **Fotos reales**: calzas batik de varios colores. Talles S, M y L. | Va |
| 37 | Conjunto SIN frunce | $125.000 | $245.000 | 172–173 | Hoja: conjunto rojo, código, "S M L" y muestras de color. | Va |
| 38 | Calzas importadas (2.º) | $95.000 | $180.000 | 175–177 | **Fotos reales**: calza crema colgada, con etiqueta. Desc.: con nudo adelante, de lycra, sin push up. | Va |
| 39 | Calzas prelavadas (3.º) | $70.000 | $135.000 | 179–182 | 179: hoja con logo. 180 a 182: **fotos reales**, calzas fucsia, roja y rosa. | Va |
| 40 | conjunto 3 Piezas SIN frunce | $130.000 | $250.000 | 184–187 | 184: hoja azul con logo. 185 a 187: **fotos reales** de conjuntos doblados (negro, bordó y gris). | Va |
| 41 | Conjunto 3 piezas (2.º) | $125.000 | $235.000 | 189–190 | Hoja: conjunto verde oliva, código y muestras de color. | Va |
| 42 | Calza oxford | $75.000 | $140.000 | 192–193 | **Fotos reales**: calza oxford batik rosa. | Va |
| 43 | Pollera tableada con short I-RUN | $120.000 | $230.000 | — | Solo la miniatura de la lista. | Sin foto |
| 44 | Top | $45.000 | $85.000 | 198–199 | Hoja con tops deportivos (rosa, gris y otros) y logo arriba. | Va |
| 45 | Biker I-Run | $100.000 | $190.000 | 203–204 | Hoja con bikers, código y logo abajo. | Va |
| 46 | Conjunto SIN frunce (2.º) | $115.000 | $210.000 | 200–201 | Hoja: conjunto azul, código, "S M L" y muestras de color. | Va |
| 47 | Conjunto oxford | $130.000 | $250.000 | 205–207 | Hoja con conjuntos de calza oxford (lila, fucsia y azul) y el cartel "MJ-3030 x 20 doc" en el medio. Desc.: "Conjunto liso con calza oxford". | Va |

Resultado esperado: **42 productos en la página** (39 con foto y 3 sin foto) y **5 afuera**. Si una hoja del proveedor queda pixelada o con la marca imposible de recortar (sección 3.2), ese producto pasa a "sin foto". Si el video dice otra cosa que mi tabla, vale el video: corregí y anotalo en `PRODUCTOS.md`.

## 3. Marcas, personajes y datos privados: reglas que no se negocian

### 3.1 Nombres para la página

- **Sin marcas de otras empresas** en nombres, descripciones, textos alternativos, nombres de archivo ni código: I-RUN, D'Lirio, S.S.J, Vicblack, Victoria's, ALO, Capi y cualquier otra que aparezca.
- Los nombres dicen lo que se ve: tipo de prenda, corte y detalle. Por ejemplo:
  - "Chomba I-RUN" → "Chomba deportiva con botones";
  - "Calza I-RUN" → "Calza con cordón y bolsillo";
  - "Campera I-RUN impermeable con piel" → "Campera impermeable con piel";
  - "Biker I-Run" → "Biker";
  - "Capsuit nuevo modelo" → "Vestido deportivo con short interno";
  - "CALZAS BATIK CALIDAD PREMIUM" → "Calza batik".
- Los nombres repetidos del catálogo (tres "Calzas prelavadas", dos "Calzas importadas", dos "Conjunto SIN frunce", dos "Capsuit" y dos "Conjunto 3 piezas") se distinguen por lo que se ve en cada uno: color, corte o detalle. Nunca con números ("Calza prelavada 2").
- Nombres en minúscula normal, cortos, sin mayúsculas sostenidas y sin los 🔥 y 👖 del catálogo.
- En `PRODUCTOS.md` queda el nombre original al lado de cada uno.

### 3.2 Fotos

- Recortá logos, marcas, códigos de proveedor ("SY-135", "LTY8001", "MJ-3030", "x 20 doc", "30DOZ/CAJA"), textos en chino y precios escritos en la foto.
- Está prohibido borrar logos o textos con retoque, clonado o inteligencia artificial: solo se recorta.
- Si el logo queda sobre la prenda o sobre la modelo y no se puede sacar sin cortar el producto:
  - esa foto no va: probá con otra del mismo producto;
  - si no queda ninguna, el producto va sin foto (3.5).
- Las etiquetas colgantes con marca (por ejemplo, la de la calza negra del segundo 7) se recortan. Si no se puede, la foto se descarta.
- **Hojas del proveedor con varias fotos:** recortá un solo panel, el más nítido y sin textos.
- **Tamaño mínimo:** 600 px de ancho después de recortar. Si no llega, no se estira: el producto va sin foto.
- Se puede recortar, enderezar y corregir un poco la luz. Está prohibido:
  - agrandar con IA;
  - cambiar colores;
  - poner filtros;
  - borrar o agregar cosas.
- Preferí las fotos que muestran la prenda entera. Las fotos reales van primero: son las que más venden.

### 3.3 Datos privados

- Ningún cuadro de "Referencias" ni de "Envíos" entra a la página, al repositorio ni a tus planchas finales.
- En la página no aparece ningún teléfono, nombre ni dirección que no sea de Kamilyes.

### 3.4 Lo que queda afuera

Van en `QUEDARON-AFUERA.md`, con nombre, precios y motivo, para que la persona decida:
- Remerones (los dos) y Puperas: estampas de personajes con dueño.
- Puperas ALO bordada: lleva bordada la marca de otra empresa.
- Campera rompe viento: copia de la campera de la selección, con escudo y tres tiras.

En ese archivo anotá también:
- los nombres de marca que sacaste;
- las fotos descartadas por logo o por tamaño;
- que, si Kamilyes es distribuidor oficial de alguna marca y tiene permiso, se puede sumar después.

### 3.5 Productos sin foto

- Van en un bloque aparte, "Más modelos", con nombre, los dos precios y los talles si se conocen.
- Cada uno lleva el botón "Pedí fotos por WhatsApp", con el mensaje ya escrito.
- Se pueden sumar al pedido igual que los demás.
- Las miniaturas redondas de la lista nunca se agrandan.

## 4. Datos del negocio

| Dato | Valor | De dónde sale |
|---|---|---|
| Nombre | Kamilyes Import | WhatsApp Business |
| Marca | KML · "Kamil Yes" · "Indumentaria deportiva" · "Ropa importada" | Foto de perfil (`marca/logo-referencia.png`) |
| WhatsApp | +54 9 11 3841-5258 → `https://wa.me/5491138415258` | WhatsApp Business |
| Puesto | Feria Punta Mogote, La Salada (Ingeniero Budge, Lomas de Zamora). Pasillo 8, puesto 2, planta baja | Catálogo de la feria, diciembre de 2026 |
| Instagram | @kamilyes0806 | Catálogo de la feria |
| TikTok | @kamilyes.import | Catálogo de la feria |
| Envíos | Vía Cargo y Correo Argentino | Sus fotos de comprobantes (que no se usan) |
| Cómo vende | Por media docena (6) y por docena (12), en general surtido de talles y colores | Su catálogo |

- **Portada de WhatsApp** (`marca/portada-referencia.png`): letras KML grandes en negro sobre fondo blanco con manchas de acuarela celeste y rosa. La tapa en el centro la foto de perfil redonda.
- **Empretienda:** tuvo tienda ahí, hoy desactivada. No la enlaces.
- **Mapa:** un link a Google Maps con la búsqueda "Feria Punta Mogote", sin insertar el mapa.

**Lo que falta confirmar** se anota con [CONFIRMAR] en un comentario del código y en tu respuesta final:
- días y horarios del puesto;
- formas de pago;
- si se pueden elegir colores y talles, o siempre va surtido;
- si hay compra mínima total;
- a qué destinos envían, cuánto tarda y quién paga el envío;
- si hacen cambios.

En la página nunca se lee "[CONFIRMAR]": se usa una frase neutra y verdadera, por ejemplo "Consultá por WhatsApp qué días abre el puesto".

**No inventes:** reseñas, testimonios, estrellas, años en el rubro, cantidad de clientes, stock, tiempos de envío, envío gratis, descuentos ni medios de pago.

## 5. Dirección de arte: diseño propio

**La idea: "la docena, a la vista".** Todo gira alrededor de cómo venden, por media docena y por docena. La página lo dibuja en vez de explicarlo.

**Su marca, llevada a la web:** el logo es una KML negra de letra fina y gruesa (Didone), sobre blanco con acuarela celeste y rosa. La página toma eso:
- fondo claro;
- texto negro;
- la acuarela solo como ambiente.

No copies el diseño de ninguna otra muestra de `muestras-web/`. Si se parece en la portada, la paleta o la tipografía, está mal.

### 5.1 Paleta

| Nombre | Color | Uso | Por qué |
|---|---|---|---|
| `--tiza` | `#F6F4F1` | Fondo general | Un blanco cálido, más amable que el blanco puro. |
| `--papel` | `#FFFFFF` | Tarjetas, ficha y pedido | — |
| `--tinta` | `#121212` | Textos, botón principal y logo | El negro del logo. |
| `--grafito` | `#5E5E66` | Textos secundarios | Revisá que dé contraste AA sobre `--tiza` y `--papel`. |
| `--linea` | `#E4E0DA` | Bordes finos | — |
| `--acuarela-celeste` | `#BFE3F5` | Manchas de acuarela y fondos suaves | De su portada. |
| `--acuarela-rosa` | `#F6C5D8` | Manchas de acuarela y fondos suaves | De su portada. |
| `--lycra` | `#5B3FD0` | Acento único: selección activa, foco, cantidades y precio por prenda | Sale de mezclar el celeste y el rosa, y es el color que más se repite en sus calzas. |

- El botón de WhatsApp lleva el ícono de WhatsApp, pero va en `--tinta`, no en el verde de WhatsApp.
- Nada de degradés, salvo las manchas de acuarela.
- Nada de sombras de tarjeta flotante: separá con líneas finas y espacio.
- Bordes poco redondeados, de 6 a 10 px.

### 5.2 Tipografía

- **Una sola familia: "Mona Sans"**, variable en ancho (75 a 125) y en peso. Un solo archivo pesa menos y todo queda coherente. Cargala así: `https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,400..800&display=swap`, con `preconnect`.
- **Títulos:** ancho 125 (expandida) y peso 800, con interletrado apenas ajustado (−0,02 em). En minúscula normal, no en mayúsculas.
- **Etiquetas** ("MEDIA DOCENA", "DOCENA", categorías, talles): ancho 75 (condensada), peso 600, en mayúsculas con interletrado de +0,06 em.
- **Texto e interfaz:** ancho 100, pesos 400, 500 y 600.
- **Precios:** peso 700, con números tabulares.
- **Escala:**
  - 5 o 6 tamaños con `clamp()`;
  - `text-wrap: balance` en títulos y `pretty` en párrafos;
  - líneas de 60 a 70 caracteres.
- La letra Didone queda solo en el logo.
- **Prohibidas:**
  - porque las usa todo lo hecho con IA: Instrument Serif, DM Sans, Space Grotesk, Inter, Barlow, Poppins, Montserrat, Playfair Display y Fraunces;
  - porque ya las usan otras muestras: Archivo, Big Shoulders, Sora, Manrope, Jost, Cormorant Garamond, DM Serif Display, Bodoni Moda, Caprasimo, Onest, Saira, Hanken Grotesk, Zilla Slab, Schibsted Grotesk e IBM Plex Mono.

### 5.3 El logo

- Redibujalo en SVG con trazados (no con `<text>`), lo más fiel posible a `marca/logo-referencia.png`:
  - "KML" en una Didone de alto contraste;
  - "KAMIL YES" espaciado, cruzando el medio de las letras, con su franja blanca detrás;
  - "INDUMENTARIA DEPORTIVA" y, debajo, "ROPA IMPORTADA" entre dos líneas.
- Para las letras podés partir de una Didone libre (Libre Bodoni o Bodoni Moda, de Google Fonts, licencia OFL), convertirlas en trazados con fontTools (`pip install fonttools brotli`) y ajustarlas a ojo. No vectorices la captura de forma automática: queda sucio.
- Hacé tres versiones:
  - completa, para el pie y el bloque del puesto;
  - solo "KML", para el encabezado;
  - un ícono para la pestaña (favicon SVG y PNG de 180 px).
- La acuarela no va dentro del logo: es del fondo de la página.
- Es una versión provisoria: si mandan el archivo original, se reemplaza. Anotalo en la respuesta final.

### 5.4 Recursos gráficos propios (SVG dentro del código)

- **El pack:**
  - media docena: 6 marcas en 2 filas de 3;
  - docena: 12 marcas en 3 filas de 4;
  - cada marca es un rectángulo chico de puntas redondeadas, como una prenda doblada;
  - se pintan con los colores del producto si se conocen; si no, en `--tinta` al 15 %.
  - Aparece en el selector de cada tarjeta, en la ficha, en cada renglón del pedido y en "Cómo se compra".
  - Al pasar de 6 a 12, las 6 marcas nuevas aparecen una tras otra (20 ms entre cada una). Con movimiento reducido, aparecen de golpe.
- **La acuarela:**
  - 2 o 3 manchas suaves, celeste y rosa;
  - van detrás de la portada, en "Cómo se compra" y en el pedido vacío;
  - nunca detrás de texto chico.
  - Si el filtro SVG en vivo traba el scroll, pasala a una imagen WebP chica (menos de 40 KB) agrandada con desenfoque.

### 5.5 Movimiento y detalles de estudio

- Transiciones de 150 a 250 ms. Las secciones aparecen con un desplazamiento de 8 a 16 px que no demora la lectura.
- Si el navegador tiene View Transitions, la foto pasa de la tarjeta a la ficha con esa transición. Si no, abre igual.
- **Computadora:** al pasar el mouse por una tarjeta, aparece la segunda foto del producto si la tiene.
- **Celular:**
  - el encabezado se esconde al bajar y vuelve al subir;
  - abajo queda una barra fija con "Tu pedido · 3 packs · $450.000".
- Mientras carga, cada foto muestra su color promedio de fondo.
- Con `prefers-reduced-motion`, no se mueve nada.

## 6. La página, sección por sección

### 6.1 Cinta de muestra

Arriba de todo, fina:

"Página de muestra para Kamilyes Import · Precios de su catálogo de WhatsApp al 21/12/2026 · Hasta el 5 de enero de 2027"

Lleva además `noindex`.

### 6.2 Encabezado

- Logo KML.
- Menú: Catálogo, Cómo se compra, Envíos y El puesto.
- Botón "Tu pedido" con la cantidad de packs.
- Botón de WhatsApp.
- En el celular, el menú se abre en una hoja.

### 6.3 Portada

- **Título:** "Ropa deportiva importada, por media docena y docena."
- **Bajada:** "Calzas, conjuntos, camperas y más, desde nuestro puesto en Punta Mogote. Elegí, armá tu pedido acá y mandalo por WhatsApp."
- **Botones:** "Ver el catálogo" (principal) y "Escribinos por WhatsApp".
- **Fotos:** al lado en la computadora y abajo en el celular, una composición de 3 fotos reales en marcos 4:5, escalonados sobre una mancha de acuarela:
  - la calza oxford celeste (segundos 23 a 25);
  - la campera inflable gris (66 a 70);
  - una de calzas batik (164 a 168) o una bikini estampada (105 a 110).
- El logo redondo KML va como sello, montado sobre las fotos.
- Debajo, accesos a las categorías con su cantidad ("Calzas y bikers · 15").
- Sin carrusel automático.
- **Carga:** la primera foto no lleva `loading="lazy"`, lleva `fetchpriority="high"` y va precargada en el `<head>` con `imagesrcset`.

### 6.4 Cómo se compra

Va antes del catálogo y se explica con el dibujo del pack, no con párrafos:
- "Media docena · 6 prendas del mismo modelo", con la grilla de 2 × 3;
- "Docena · 12 prendas del mismo modelo", con la grilla de 3 × 4;
- una línea: "En la mayoría de los modelos el pack viene surtido de talles y colores. Si preferís algo, anotalo en el pedido y te confirmamos si hay."

Después, 4 pasos cortos:
1. Elegí los modelos.
2. Armá tu pedido.
3. Mandalo por WhatsApp.
4. Te confirmamos stock, total y envío.

### 6.5 Catálogo

**Categorías,** con la cantidad de cada una:

| Categoría | Cantidad | Productos |
|---|---|---|
| Calzas y bikers | 15 | N.º 2, 5, 6, 8, 25, 26, 31, 32, 34, 35, 36, 38, 39, 42 y 45 |
| Conjuntos | 12 | N.º 3, 13, 19, 21, 28, 29, 30, 37, 40, 41, 46 y 47 |
| Vestidos deportivos | 2 | N.º 1 y 4 |
| Remeras, tops y polleras | 5 | N.º 11, 12, 16, 43 y 44 |
| Camperas y chalecos | 4 | N.º 7, 15, 18 y 22 |
| Bikinis y mallas | 2 | N.º 14 y 23 |
| Bebés | 2 | N.º 9 y 24 |

Si en la sección 3 alguno cambia de destino, las cantidades se calculan solas.

**Herramientas del catálogo:**
- **Filtro por categoría:** chips que en el celular se deslizan de costado, con "Todo" primero.
- **Buscador:** sin importar tildes ni mayúsculas ("calza" encuentra "Calzas").
- **Orden:** como en su catálogo, precio de menor a mayor o de mayor a menor.
- **Vista:** grilla o lista de precios.
- La cantidad de resultados se anuncia a lectores de pantalla ("15 productos en Calzas y bikers").
- Si no hay resultados, decilo y ofrecé limpiar la búsqueda.
- Cada categoría tiene su enlace directo, `#categoria-<nombre>`.

**Grilla:** 2 columnas en el celular, 3 en tablet y 4 en la computadora.

**Tarjeta:**
- foto 4:5 con punto de foco;
- nombre (2 renglones como máximo);
- talles ("Talles S/M · L/XL") o "Consultá talles";
- colores: puntitos si se ven en la foto, o "10 colores surtidos" si lo dice la hoja;
- precios: "Media docena · $77.000" y "Docena · $150.000";
- debajo, en `--grafito`, el precio por prenda en la docena: la docena dividida 12. Si da justo, va tal cual ("$12.500 por prenda en la docena"). Si no, redondeado a la centena y con "aprox." ($160.000 da "aprox. $13.300 por prenda en la docena");
- selector "6 | 12" con el dibujo del pack y botón "Sumar";
- tocar la foto o el nombre abre la ficha.

**Lista de precios:** tabla compacta con nombre, media docena y docena, agrupada por categoría. Tiene estilo de impresión propio, con logo, fecha de precios y WhatsApp: con "Imprimir lista" sale prolija en papel o en PDF.

### 6.6 Ficha de producto

- **Formato:** en el celular, una hoja a pantalla completa que sube desde abajo. En la computadora, dos columnas: fotos a la izquierda y datos a la derecha.
- **Fotos:**
  - todas las del producto;
  - se recorren deslizando, con flechas y con el teclado (izquierda, derecha y Esc);
  - contador "2 de 5".
- **Datos:**
  - nombre, categoría y los dos precios, con el precio por prenda;
  - selector de pack y cantidad de packs (− y +);
  - colores ("Colores que se ven en las fotos") y talles;
  - campo opcional "¿Preferís algún color o talle?";
  - descripción: solo datos (sección 8).
- **Botones:**
  - "Sumar al pedido" (principal);
  - "Preguntar por este modelo": WhatsApp con el nombre y el enlace del producto;
  - "Compartir": con `navigator.share` si existe; si no, copia el enlace y avisa.
- **Enlace directo:** cada producto tiene el suyo, `#producto-<id-que-no-cambia>`, que abre la ficha.
- El botón "atrás" del celular cierra la ficha, con `history.pushState`.
- El foco queda adentro de la ficha y vuelve a la tarjeta al cerrarla.

### 6.7 Más modelos

Los productos sin foto (sección 3.5), en una lista prolija debajo de la grilla.

### 6.8 Tu pedido

- **Formato:** panel lateral en la computadora y hoja desde abajo en el celular.
- **Cada renglón:**
  - miniatura (o el dibujo del pack si no hay foto) y nombre;
  - media docena o docena, con el dibujo del pack;
  - cantidad de packs (− y +);
  - preferencia de color o talle, si la escribió;
  - subtotal y botón para sacarlo.
- **Resumen:** packs, prendas en total y total en pesos.
- **Datos:**
  - nombre;
  - localidad y provincia;
  - cómo lo recibe: "Retiro en el puesto", "Envío por Vía Cargo" o "Envío por Correo Argentino";
  - comentarios.
- **Número de pedido:** `KML-DDMM-XXXX` (día, mes y 4 cifras al azar). Se crea con el primer producto y se guarda.
- **Botones:**
  - "Enviar pedido por WhatsApp", que abre `wa.me/5491138415258` con el mensaje;
  - "Copiar pedido", por si WhatsApp no abre.
- **Aviso:** "Son los precios de nuestro catálogo al 21/12/2026. Antes de que pagues, te confirmamos stock y total."
- **Guardado:** en el navegador, con la clave `kamilyes:pedido:v1`, siempre adentro de `try/catch`.
  - Al leer lo guardado, se ignoran los productos que ya no existen.
  - Los precios se toman siempre de `PRODUCTOS`, nunca de lo guardado.
- **Pedido vacío:** acuarela suave, el pack dibujado y el botón "Ver el catálogo".
- **Al sumar algo:** aparece el aviso "Sumado a tu pedido", con "Ver pedido".

**El mensaje de WhatsApp, con este formato exacto:**

```
Hola, Kamilyes. Te hago este pedido desde la página:

*Pedido KML-2112-4831*

1. Calza oxford celeste — docena × 2 — $320.000
   https://kamilyes-import.vercel.app/#producto-calza-oxford-celeste
2. Conjunto 3 piezas rojo — media docena × 1 — $130.000
   Preferencia: negro y bordó, si hay
   https://kamilyes-import.vercel.app/#producto-conjunto-3-piezas-rojo

*Total: $450.000* · 30 prendas
(Precios de tu catálogo de WhatsApp al 21/12/2026)

Nombre: …
Localidad: …
Entrega: envío por Vía Cargo

¿Me confirmás stock y cómo te pago?
```

- Los productos sin foto llevan "(sin foto en la página)" al lado del nombre.
- La dirección de la página sale de una sola constante: si mañana tiene dominio propio, se cambia en un solo lugar.

### 6.9 Envíos y retiro

- "Despachamos por Vía Cargo y Correo Argentino."
- "También podés retirar en el puesto: pasillo 8, puesto 2, planta baja de Punta Mogote."
- "El costo y el tiempo de envío dependen del destino: consultalo por WhatsApp."
- Nada de fotos de comprobantes.

### 6.10 El puesto

- Logo completo, dirección del puesto y link "Cómo llegar" (Google Maps, búsqueda "Feria Punta Mogote").
- "Consultá por WhatsApp qué días abre el puesto."
- Instagram @kamilyes0806 y TikTok @kamilyes.import, como links simples, sin insertar nada.

### 6.11 Preguntas frecuentes

En acordeón, solo con respuestas verdaderas:

- **¿Cómo se compra?** Por media docena (6 prendas) o por docena (12 prendas) de cada modelo.
- **¿Los talles y colores vienen surtidos?** En la mayoría de los modelos sí. Si preferís algún color o talle, anotalo en el pedido y te confirmamos si hay.
- **¿Hacen envíos?** Sí, por Vía Cargo y Correo Argentino. El costo y el tiempo dependen del destino.
- **¿Cómo pago?** Te lo confirmamos por WhatsApp junto con el total.
- **¿Puedo pasar por el puesto?** Sí: Punta Mogote, pasillo 8, puesto 2, planta baja. Consultá por WhatsApp qué días abre.
- **¿Los precios están actualizados?** Son los de nuestro catálogo de WhatsApp al 21/12/2026. Antes de pagar te confirmamos el total.

### 6.12 Pie

- Logo y WhatsApp.
- Instagram y TikTok.
- Dirección del puesto.
- "Página de muestra".

## 7. Formato técnico

- **Archivos:**
  - un solo `index.html`, con el CSS y el JavaScript adentro, sin frameworks ni librerías;
  - las fotos van en `img/productos/` y las de la portada y el logo en `img/`.
- **La portada va escrita en el HTML,** para que cargue rápido. El catálogo se arma con JavaScript desde `PRODUCTOS`. Sin JavaScript, se ve un aviso con el botón de WhatsApp.
- **`NEGOCIO`:** un objeto arriba del código, bien comentado, con nombre, WhatsApp, puesto, redes, fecha de precios y dirección de la página.
- **`PRODUCTOS`:** otro objeto arriba del código, bien comentado. Cada producto lleva:
  - id que no cambia;
  - nombre en la página y nombre en su catálogo (en un comentario);
  - categoría y orden;
  - precio de media docena y de docena, en números;
  - talles y colores;
  - descripción;
  - fotos, cada una con archivo, ancho, alto, punto de foco, color de fondo y texto alternativo;
  - segundo del video de donde sale cada foto (en un comentario).

  Agregar o sacar un producto, o cambiar un precio, tiene que ser tocar un solo bloque.
- **Imágenes:**
  - WebP en 480, 800 y 1200 px de ancho, nunca más ancho que el original, con calidad cerca de 80. AVIF también, si pesa menos;
  - nombres que digan qué es y que no cambien, sin marcas: `calza-oxford-celeste-1-800.webp`;
  - con `srcset`, `sizes`, `width` y `height`;
  - con `loading="lazy"` y `decoding="async"`, salvo la primera de la portada;
  - sin metadatos (EXIF);
  - nada en base64, salvo SVG chicos.
- **Precios:** con `Intl.NumberFormat('es-AR')` y números tabulares.
- **Accesibilidad AA:**
  - contraste correcto y foco visible;
  - ficha, pedido y menú manejables con el teclado, con el foco atrapado adentro mientras están abiertos;
  - avisos para lectores de pantalla al sumar al pedido y al filtrar;
  - botones de 44 px o más;
  - textos alternativos concretos: "Calza oxford celeste de tiro alto, vista de espalda".
- **Lighthouse en celular:**
  - 95 o más en Rendimiento, Accesibilidad y Buenas prácticas;
  - en Búsqueda va a dar menos por el `noindex`, y es esperado;
  - si Rendimiento no llega, decime cuánto dio y qué lo frena.
- **Peso:** la primera carga pesa menos de 1 MB, sin contar lo que carga al bajar.
- **Para compartir el link:**
  - título "Kamilyes Import · Ropa deportiva importada por mayor" y descripción corta;
  - `img/og.jpg` de 1200 × 630 y menos de 250 KB: una foto real fuerte, el logo y "Ropa deportiva importada · Por media docena y docena";
  - `?v=1` en las etiquetas de la imagen;
  - `theme-color` en `--tinta`.
- **Sin cookies, sin analítica y sin scripts de afuera,** salvo Google Fonts.

## 8. Textos

- **Voz:** rioplatense con voseo, en primera persona del plural ("te confirmamos"). Corta y concreta, con los números primero, como habla un puesto mayorista con sus revendedoras.
- **Descripciones de producto:** solo datos que salen del catálogo o de la foto:
  - tipo de prenda y corte;
  - tela, si la dice el catálogo o la hoja;
  - detalles que se ven (frunce, cordón, bolsillo, cierre);
  - talles y colores.

  Por ejemplo: "Calza oxford de tiro alto, con efecto lavado. Talles S/M y L/XL." Si un dato no se ve ni está escrito, no va.
- **Prohibido:**
  - "calidad premium" (aunque lo diga su catálogo), "las mejores marcas", "estilo y comodidad", "elevá tu look", "tu mejor versión" o "tendencia";
  - "descubrí", "no es solo ropa, es…", "experiencia única", "pasión" o "a otro nivel";
  - emojis y signos de exclamación de más.

## 9. Control de calidad

Con el servidor local y Playwright:

- **Pantallas:** a 360, 390, 768, 1024 y 1440 px:
  - sin scroll horizontal;
  - sin errores en la consola;
  - sin fotos que falten. Hacé un script que busque cada `img/...` del HTML y liste las que no están.
- **Precios:** un script que compare cada precio de `PRODUCTOS` con la tabla de `PRODUCTOS.md` (la que sacaste de los cuadros). Tiene que dar cero diferencias.
- **Marcas:** buscá en el HTML y en los nombres de archivo, como palabras enteras, "I-RUN", "IRUN", "Dlirio", "D'Lirio", "SSJ", "S.S.J", "Vicblack", "Victoria", "ALO", "Capi" y los códigos de proveedor. Tiene que dar cero.
- **Fotos:** armá una plancha con todas las fotos finales y revisala a tamaño real, una por una:
  - sin logos, textos, códigos ni pedazos de WhatsApp;
  - ninguna pixelada, estirada, con la prenda cortada o mostrada más ancha que su archivo.
- **Recorridos:**
  - sumar 3 productos: uno por media docena, uno por docena × 2 y uno con preferencia de color;
  - sumar un producto sin foto;
  - cambiar cantidades y sacar uno;
  - mandar el pedido y mostrarme el texto completo del mensaje de WhatsApp;
  - recargar la página y que siga todo;
  - abrir un enlace `#producto-…` y un `#categoria-…` directo;
  - cerrar la ficha con el botón "atrás".
- **Catálogo:**
  - filtros, buscador (con y sin tildes), orden y vista de lista;
  - la vista de impresión de la lista de precios.
- **Movimiento:** con `prefers-reduced-motion`, nada se mueve.
- **Navegadores de Instagram y WhatsApp:** simulá sus navegadores y comprobá que no se rompa nada, tampoco "Compartir".
- **Prueba anti IA (todo tiene que dar "no"):**
  - ¿Hay alguna foto de banco, generada o retocada con IA?
  - ¿Alguna foto tiene un logo, una marca, un código o texto en chino?
  - ¿Quedó algún pedazo de la pantalla de WhatsApp en una foto?
  - ¿Aparece algún dato o foto de un cliente?
  - ¿Hay nombres de marcas o de personajes en textos, textos alternativos o archivos?
  - ¿Algún precio no coincide con el video?
  - ¿Hay alguna frase que podría estar en la página de cualquier tienda de ropa?
  - ¿Hay datos inventados?
  - ¿Algún botón lleva la flecha ↗?
  - ¿Alguna etiqueta tiene una rayita adelante?
  - ¿Hay una franja de 3 datos con puntitos?
  - ¿Hay emojis?
  - ¿En el celular hay algo cortado, apretado o que se desborda?

## 10. Publicar y entregar

1. **Guardar:**
   - sumá esta fila a la tabla de `muestras-web/README.md`: `| kamilyes-import | Kamilyes Import (La Salada) | https://kamilyes-import.vercel.app |`, y la aclaración de que vence el 05/01/2027;
   - hacé un commit con el mensaje "Muestra web de Kamilyes Import" y subilo a la rama de esta sesión;
   - no hagas pull request.
2. **Publicar en Vercel** (proyecto nuevo):
   - Creá el proyecto `kamilyes-import` con las herramientas de Vercel (`create_project`):
     - en el mismo equipo que las otras muestras: `team_Y2m5GoHnWNjnBaAkxsN1VfFh` (es el de `pasteleria-de-laurita`);
     - `framework` en null y `rootDirectory` `muestras-web/kamilyes-import`;
     - comandos de armado, instalación y salida en null;
     - `gitRepository`: `type` github, `repo` `Tratto-app/tratto`.
   - Publicá en producción con `create_deployment`:
     - `name` y `project`: `kamilyes-import`;
     - `gitSource`: `type` github, `org` Tratto-app, `repo` tratto, `ref` tu rama y `sha` tu commit;
     - `target` production;
     - `projectSettings` con la misma raíz y sin framework.
   - Esperá a que quede en READY. Si falla, mirá el registro del armado y corregí.
   - Comprobá con `curl` que https://kamilyes-import.vercel.app responda 200 y muestre la página.
     - Si da 401, compará la protección del proyecto con la de `pasteleria-de-laurita`, que funciona, e igualala.
     - Si el nombre `kamilyes-import` ya existe, usá `kamilyes-import-mayorista` y avisame.
   - Si no tenés las herramientas de Vercel, dejá todo subido y decime el nombre de la rama: la publico desde el otro chat.
3. **Revisar la publicada:** antes de pasarme el link, abrila en el celular (390 px) y en la computadora.
4. **Tu respuesta final, en simple:**
   - el link;
   - capturas en celular y en computadora;
   - la plancha con todas las fotos usadas;
   - cuántos productos quedaron con foto, cuántos sin foto y cuántos afuera, y por qué;
   - el texto completo de un mensaje de WhatsApp de prueba;
   - lo que hay que confirmar con Kamilyes ([CONFIRMAR]);
   - cómo agregar o sacar un producto y cómo cambiar un precio, en pasos simples;
   - el nombre de la rama y del commit.
