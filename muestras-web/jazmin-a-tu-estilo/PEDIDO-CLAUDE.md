# Pedido: página web de Jazmín a tu estilo (bikinis, mallas y pijamas, por mayor)

> Copia para el repositorio. El link de Drive no va acá porque el repositorio es público.

**Jazmín a tu estilo** vende bikinis, mallas enteras, tankinis, pijamas, bombachas y remeras juveniles por mayor, desde un puesto de la feria Punta Mogote, en La Salada. Trabaja talles del 1 al 8: bikinis del 1 al 5 y enteras para señora hasta el 8. Hoy vende con el catálogo de WhatsApp Business: precio por prenda y, en varios modelos, por docena surtida en talles y colores.

Quiero su página web al nivel de una que un estudio con 10 años de oficio cobraría USD 3.000:
- que una revendedora entienda en 5 segundos qué vende, en qué talles, cómo se compra y cuánto sale;
- que recorra el catálogo entero cómoda desde el celular, con fotos grandes y prolijas, y encuentre rápido lo que hay en su talle;
- que arme su pedido en la página, eligiendo cuántas prendas quiere de cada talle, y lo mande por WhatsApp con un toque, con el total ya calculado;
- que se vea como una marca seria, no como un catálogo de WhatsApp pasado a la web.

Los productos salen de **un video de Google Drive**: una grabación de pantalla de su catálogo de WhatsApp (sección 1). Al terminar, la página tiene que quedar publicada en **https://jazmin-a-tu-estilo.vercel.app**.

Es una muestra para venderle la página a Jazmín a tu estilo. No le escribas ni le mandes nada a nadie.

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
  - Después tienen que existir `muestras-web/jazmin-a-tu-estilo/marca/logo-referencia.png` y `muestras-web/artu-accesorios/vercel.json`. Si no están, ese paso no salió: frená y avisame.
  - Todo va en `muestras-web/jazmin-a-tu-estilo/`. Afuera de esa carpeta solo sumás una fila a `muestras-web/README.md` (sección 10).
  - Copiá `vercel.json`, `_headers` y `.vercelignore` de `muestras-web/artu-accesorios/`. A `.vercelignore` sumale `PEDIDO-CLAUDE.md`, `PRODUCTOS.md`, `QUEDARON-AFUERA.md` y `marca/`, para que no se publiquen.
- **El repositorio es público. Por eso:**
  - el video y los cuadros sacados del video nunca entran al repositorio: trabajalos en tu carpeta temporal;
  - el link de Drive no se escribe en ningún archivo del repositorio;
  - al repositorio solo suben las fotos finales, recortadas y limpias.
- **Leé antes de empezar:** `muestras-web/README.md`, este pedido entero y las dos imágenes de referencia de `muestras-web/jazmin-a-tu-estilo/marca/`.
- **Si tu conversación se resume:** en `muestras-web/jazmin-a-tu-estilo/PEDIDO-CLAUDE.md` hay una copia de este pedido, sin el link de Drive. Guardá el link en un archivo de tu carpeta temporal, por si lo volvés a necesitar.
- **Herramientas:**
  - `ffmpeg` y `ffprobe` ya están instalados. Si faltaran, `apt-get install -y ffmpeg`.
  - Para las fotos, Pillow (Python), que ya trae WebP y AVIF.
  - Chromium y Playwright ya vienen instalados (`require('playwright')`): no los instales de nuevo. El navegador está en `/opt/pw-browsers/chromium`.
  - Para probar, levantá un servidor local con `python3 -m http.server` desde la carpeta.
- **Disco:** el video pesa 384 MB y tiene unos 12.400 cuadros. No saques todos los cuadros en tamaño completo, porque serían decenas de GB. Sacá solo los tramos que necesitás y borrá lo que no uses.

## 1. El video: de ahí salen los productos

**Qué es:**
- Archivo de Drive `ScreenRecording_12-21-2026 10-46-53_1.mp4`, de 384.452.486 bytes.
- Grabación de la pantalla de un celular: 1180 × 2556 px, 60 cuadros por segundo, 3 min 26 s.
- Recorre el catálogo de WhatsApp Business de Jazmín a tu estilo completo, hasta el final ("¿Buscas algo más? Envía un mensaje a Jazmin a tu estilo", segundos 189 a 198). El segundo 205 ya es el centro de control del celular: no sirve.
- Tiene tres tipos de pantalla:
  - **Lista** ("Catálogo"): foto redonda chiquita, nombre, el comienzo de la descripción y dos precios, el de venta y uno tachado. Las fotos de la lista no sirven: son miniaturas.
  - **Detalles:** la foto arriba, a todo el ancho (más o menos de y = 340 a y = 1518). Abajo, el nombre, los dos precios, la descripción completa y los botones.
  - **Visor:** la foto a pantalla completa sobre fondo negro (las verticales van más o menos de y = 492 a y = 2064; las apaisadas, de y = 886 a y = 1672). Arriba dice el nombre del producto. Abajo tiene una tira de miniaturas que dice cuántas fotos tiene el producto.
- A veces WhatsApp pone encima de la foto botones de edición ("Quitar perchero", "Cambiar fondo", "Cambiar a colalés", "Crear retrato"): son de WhatsApp, no del producto, y no tienen que quedar en ninguna foto.

**Bajalo** a tu carpeta temporal, fuera del repositorio. El link está en el mensaje con el que te pasaron este pedido: en esta copia no va, porque el repositorio es público. Se baja así, poniendo en lugar de `<ID>` el código del link (lo que va entre `/d/` y `/view`):

```bash
curl -L -o grabacion.mp4 "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"
```

- Controlá que pese exactamente 384.452.486 bytes y que `ffprobe` diga 206 segundos.
- Si baja una página web, otro tamaño o un error, frená y avisame. No busques otra forma de entrar.

**Cómo sacar los productos:**
1. **Índice:** sacá 1 cuadro por segundo, achicado a unos 300 px de ancho (`-vf "fps=1,scale=300:-1"`; ojo: así el archivo 001 es el segundo 0). Borrá apenas salen los archivos 101 y 102, que son los segundos 100 y 101 (sección 3.3). Armá planchas con el segundo escrito en cada cuadro y miralas todas antes de decidir nada.
2. **Mapa:** la tabla de la sección 2 dice en qué segundos aparece cada producto. Es mi relevamiento, con un margen de ±1 segundo: confirmalo con tus planchas, no lo copies a ciegas. En el visor, el nombre de arriba dice de qué producto es cada foto.
3. **Fotos:** de cada producto, sacá en tamaño completo todos los cuadros de sus segundos de Detalles y de visor (`ffmpeg -ss <inicio> -to <fin> -i grabacion.mp4 …`).
   - Descartá los cuadros de transición: los que están deslizando, agrandándose o con la foto a medio cargar ("Cargando…").
   - Algunas fotos se ven solo un instante, mientras se desliza (por ejemplo, la foto real de la bikini rosa con lunares, entre los segundos 31 y 32): buscá el cuadro más quieto.
   - De cada foto distinta, quedate con el cuadro más nítido. Medilo con Pillow (varianza de bordes) y después miralo vos.
   - Recortá solo la foto: buscá dónde termina el fondo negro, o usá las medidas de arriba.
   - Nada de la interfaz de WhatsApp: ni barra del celular, ni botones, ni miniaturas, ni la rayita blanca que marca qué foto se está viendo.
4. **Textos:** copiá letra por letra, de los cuadros, el nombre, los dos precios y la descripción. La descripción que quedó cortada (la del N.º 24) queda cortada: no la completes imaginando.

**Cómo leer los precios:**
- Los precios son **por prenda**, a precio mayorista.
- **El precio tachado no se usa nunca.** Casi siempre es $1 más que el de venta (un descuento que no es real) y a veces es un error de tipeo ($64.999 en la bikini regulable negra).
- **La descripción manda.** Cuando el negocio escribió ahí el precio mayorista o el de la docena, ese es el que va, aunque el precio grande diga otra cosa:

| Dice la descripción | Va en la página |
|---|---|
| "6500 precios mayoristas" | $6.500 por prenda, aunque el precio grande diga $6.588 o $6.488 |
| "78.000 las docenas" | docena $78.000; por prenda, $6.500 |
| "La docena $60.000" | docena $60.000; por prenda, $5.000 |
| "las docenas 108.000 unidad 10.000" | docena $108.000 ($9.000 por prenda) y suelta $10.000 |
| "138.000 las docenas" | docena $138.000; por prenda, $11.500. El "$11,50" del catálogo es un error de tipeo |
| "Por docena $102.000" | docena $102.000; por prenda, $8.500. El "$101,00" del catálogo es un error de tipeo |
| "15.000 las media docenas / por menor 5000" | media docena $15.000 ($2.500 por prenda) y suelta $5.000 |
| "precio mayoristas 13.000 / preciiscmenor 15.000" | por mayor $13.000 y suelta $15.000 |

- Si la descripción no trae precio, va el precio grande tal cual ($6.499, $6.999, $5.499…).
- Si un modelo se vende por docena y nadie escribió cuánto sale la docena, la docena es 12 veces el precio por prenda (con $6.499 da $77.988). Va así y queda en [CONFIRMAR].
- Confirmá cada número en dos cuadros distintos como mínimo: la lista y Detalles.
- En la página van con la aclaración "Precios de su catálogo de WhatsApp al 21/12/2026".

**Inventario en `PRODUCTOS.md`:** una fila por producto, en el orden del catálogo, con:
- número y nombre como figura en el catálogo;
- nombre para la página (sección 3.1);
- categoría (sección 6.5) y estampados;
- precio grande y precio tachado, tal cual;
- descripción, copiada tal cual;
- lo que va en la página: precio por prenda, docena o media docena, suelta y cómo se vende, con de dónde sale cada número (la regla de arriba);
- talles y colores que se ven;
- fotos: segundo del video, qué muestra, si es real o armada con IA (sección 3.2), tamaño, nitidez, y si se usa o por qué no;
- destino: va con foto, va sin foto (sección 3.5) o queda afuera (sección 3.4).

## 2. Mi relevamiento del catálogo (confirmalo con el video)

Son **25 productos**, todos de Jazmín a tu estilo. Los segundos son los de Detalles y visor.

**No son productos y no se usan nunca:**
- la portada del catálogo, con la cara de la dueña (arriba de la lista, segundos 2, 4 y 7);
- la notificación de un chat personal que aparece arriba de la pantalla en los segundos 100 y 101 (sección 3.3).

**Lo que dice el catálogo:**

| N.º | En el catálogo | Precio grande (tachado) | Descripción, tal cual | Segundos | Qué muestran las fotos y notas | Destino |
|---|---|---|---|---|---|---|
| 1 | lunares rosa | $6.588 ($6.599) | "6500presios mayoristas t1at4" | 0, 30–35 | 30 y 31: perchero con bikinis rosa y el cartel "Jazmín a tu estilo" (imagen armada, con su logo: no va). Entre 31 y 32, un instante: **foto real** de las bikinis rosa con lunares marrones sobre el piso de madera. 32 a 35: modelo con la bikini. | Va |
| 2 | conjuntos lunares | $6.488 ($6.499) | "t1at4 6500 precios mayoristas" | 1, 24–29 | 24 a 27: modelo con bikini celeste de lunares negros. 28 y 29: tarjeta con el logo "Jazmín" y percheros (imagen armada: no va). Revisá cuadro a cuadro si entre medio pasa una foto real. | Va |
| 3 | culote lees | $6.488 ($6.499) | "talkes1at4 6500 precios mayoristas" | 3, 19–22 | 19: modelo con bikini a rayas. 20 a 22: **fotos reales** de bikinis a rayas sobre el piso. | Va |
| 4 | pihama | $5.499 ($5.500) | "pihamat1al t5 venta mayoristas" | 5, 11–17, 37–42 | Pijamas de musculosa y short, de varios estampados (animal print, cerezas, corazones). 13: blanco con cerezas, en percha. 15: **foto real**, negro con corazones sobre el piso, con etiqueta. El resto, modelos. | Va |
| 5 | pihama pihama | $5.499 ($5.500) | "pihama t1alt5" | 6–9 | Modelo con pijama negro de cerezas (6 y 8) y pijama blanco (9). Si sus fotos son las mismas que las del N.º 4, los dos van como un solo producto: anotalo. | Va |
| 6 | rayada t1at4 | $6.999 ($7.000) | "podes surtir con otros articulo" | 44–48 | 44 a 46: selfie en el espejo. 47 y 48: **fotos reales** de bikinis a rayas blanco y negro sobre el piso. Distinguila de la N.º 3 por lo que se ve. | Va |
| 7 | enteras señoras t 3 al t8 | $13.000 ($15.000) | "precio mayoristas 13.000 preciiscmenor 15.000" | 50–54, 60–63 | 50 y 60: **foto real** de mallas enteras negras con escote estampado, con "¡Disponible! Talle 3 al Talle 8" escrito abajo (recortalo). 51, 52, 61 y 62: modelos de talle grande. 53, 54 y 63: con "Jazmín a tu estilo · Talle grande - Talle especial" escrito encima (no van). | Va |
| 8 | regulable | $6.488 ($64.999) | "talles 1 ak talle 5" | 65–68 | 65 y 67: **fotos reales** de bikinis negras sobre el piso. 66 y 68: selfie en el espejo. | Va |
| 9 | tankini | $14.000 ($18.000) | "talle 4 al t 8" | 71–76 | 72, 73, 75 y 76: modelo de talle grande. 74: el tankini solo (top con animal print y flores, bombacha negra). | Va |
| 10 | cuadrile | $6.995 ($6.999) | "talles 1 al t 5" | 78–82 | **Fotos reales** de bikinis cuadrillé negro, verde y rojo sobre el piso. | Va |
| 11 | conjuntos | $6.888 ($6.999) | "talles reales" | 85–88 | 85: modelo con bikini negra de lunares, con tiras rosa. 86 y 87: **fotos reales** sobre el piso. No dice talles: "Consultá talles". | Va |
| 12 | Bombachas tiro alto con frunce | $5.000 ($60.000) | "Del talle 3 al 7 La docena $60.000" | 89–97 | 89 a 93: **fotos reales** de bombachas negras. 94: modelo en la playa. 95 a 97: modelo de espaldas. | Va |
| 13 | regulable talles 1 al t5 | $6.499 ($6.500) | "venta por docenas" | 102–112 | Verde. 102 y 108 a 112: **foto real** de bikinis verdes sobre el piso, con "DISPONIBLES TALLE 1 AL 5" escrito arriba (recortalo). 103 a 107: modelo de talle grande en la playa. Los segundos 100 y 101 no se tocan (sección 3.3). | Va |
| 14 | regulable talles 1 al t5 | $6.499 ($6.500) | "docenas podes surtir con otros artículos del mismo valor" | 115–118 | Lila, de tela texturada. 116 y 118: **foto real** sobre el piso, con cuatro textos encima ("STOCK DISPONIBLE • Talle Especial", "Talles 1 al 5", "DISPONIBLE - ENTREGA INMEDIATA" y "Jasmine a tu estilo", mal escrito): recortá entre los textos si sale limpio y de 600 px. 117: modelo de talle grande. | Va |
| 15 | malla juvenil | $9.000 ($10.000) | "malla juvenil las docenas 108.000 unidad 10.000 talles 14.16.18.20" | 120–127 | 122 a 125: **fotos reales** de mallas enteras en un perchero (lila, negra, celeste y verde), con "Talles disponibles 14 • 16 • 18 • 20" y "@jazminatuestilo" escritos abajo (recortalos). 120, 121, 126 y 127: modelo de espaldas con la lila. | Va |
| 16 | conjuntos talles 1al t5 | $6.499 ($6.500) | "conjuntos 78.000 las docenas podes surtir talles colores" | 129–135 | Estampado tropical. 131: **foto real** de la bikini verde con tiras verde agua sobre el piso. 129: el estampado de cerca. 130: modelo junto a una pileta. 132 a 135: modelo con sombrero. | Va |
| 17 | conjuntos talles 1 al t5 78.000 las docenas | $6.499 ($6.500) | "solo por docenas podes surtir colores y talles 78.000" | 137–142 | **Fotos reales** de bikinis leopardo rosa con tiras negras sobre el piso. | Va |
| 18 | yoli conjuntos colaless | $11,50 ($138,00) | "138.000 las docenas podes surtir talles y colores" | 144–156 | 145, 147, 148, 153 y 155: **fotos reales** de tops (animal print y floreado) con bombacha negra. 146, 149, 154 y 156: modelo de talle grande. Precio: ver la regla de la sección 1. No dice talles. | Va |
| 19 | triangulo negro animales prins | $6.499 ($6.500) | "talle1 al talle 5" | 159–167 | 163 y 164: **fotos reales** de bikinis triángulo negras con animal print. 159 a 162, 165 y 166: imágenes armadas con IA (playa con el cartel "JAZMIN BIKINI BAR", un local): no van. | Va |
| 20 | conjuntos con tiras | $6.499 ($6.500) | "talle 1 al talle 5" | 169–176 | 169 a 175: imágenes armadas con IA, con carteles ("Aura", "NUEVO INGRESO"): no van. 176: bikini blanca en un maniquí. Si el maniquí también tiene letras o deformaciones, va sin foto. | Va o sin foto |
| 21 | conjuntos con estrella | $6.499 ($6.500) | "talle 1 al talle 5" | 178–182 | **Fotos reales**: bikinis roja, violeta, azul y negra colgadas, y la negra sobre el piso, con una estrella de strass en el top. | Va |
| 22 | Top V | $101,00 ($102,00) | "Del talle 2 al 5 Por docena $102.000" | 184–187 | 184 a 186: **fotos reales** de bikinis con un aro dorado en V en el top (bordó, negra y verde oliva). 187: modelo en la playa. Precio: ver la regla de la sección 1. | Va |
| 23 | conjuntos talles 1 al talle 5 | $6.499 ($6.500) | "ventas por docenas podes surtir colores y talles" | 190–193 | 190 y 192: **fotos reales** de bikinis animal print azul con tiras verde agua. 191: selfie. 193: modelo en la playa. | Va |
| 24 | conjuntos del talle 1 al t5 | $6.499 ($6.500) | "talles 1 al talle 5 solo por…" (cortada en la lista; no se abrió Detalles) | 195–197 | 196: **foto real** de bikinis leopardo dorado. 195 y 197: modelo. | Va |
| 25 | talle único adolescente | $2.499 ($2.500) | "15.000 las media docenas por menor 5000" | 199–204 | Remeras negras con el sol y "ARGENTINA" con tres estrellas. 202: **foto real** de las remeras sobre cerámica, con textos encima, el sello dorado de Jazmín y "Galaxy A17" en una esquina: recortá. 199 a 201: imagen armada con IA con el cartel de otra marca ("Elegancia · Marca Registrada"): no va nunca. 203 y 204: chica de cuerpo entero, muy chica en la imagen. | Va o sin foto |

**Lo que va en la página** (sale de la regla de precios de la sección 1):

| N.º | Por prenda | Docena o media docena | Suelta | Cómo se vende | Talles |
|---|---|---|---|---|---|
| 1 | $6.500 | — | — | por prenda | 1 al 4 |
| 2 | $6.500 | — | — | por prenda | 1 al 4 |
| 3 | $6.500 | — | — | por prenda | 1 al 4 |
| 4 | $5.499 | — | — | por prenda | 1 al 5 |
| 5 | $5.499 | — | — | por prenda | 1 al 5 |
| 6 | $6.999 | — | — | por prenda | 1 al 4 |
| 7 | $13.000 | — | $15.000 | por prenda o suelta | 3 al 8 |
| 8 | $6.488 | — | — | por prenda | 1 al 5 |
| 9 | $14.000 | — | — | por prenda | 4 al 8 |
| 10 | $6.995 | — | — | por prenda | 1 al 5 |
| 11 | $6.888 | — | — | por prenda | no dice |
| 12 | $5.000 | docena $60.000 | — | por docena | 3 al 7 |
| 13 | $6.499 | docena $77.988 (calculada) | — | por docena | 1 al 5 |
| 14 | $6.499 | docena $77.988 (calculada) | — | por docena | 1 al 5 |
| 15 | $9.000 | docena $108.000 | $10.000 | por docena o suelta | 14, 16, 18 y 20 |
| 16 | $6.500 | docena $78.000 | — | por docena | 1 al 5 |
| 17 | $6.500 | docena $78.000 | — | por docena | 1 al 5 |
| 18 | $11.500 | docena $138.000 | — | por docena | no dice |
| 19 | $6.499 | — | — | por prenda | 1 al 5 |
| 20 | $6.499 | — | — | por prenda | 1 al 5 |
| 21 | $6.499 | — | — | por prenda | 1 al 5 |
| 22 | $8.500 | docena $102.000 | — | por docena | 2 al 5 |
| 23 | $6.499 | docena $77.988 (calculada) | — | por docena | 1 al 5 |
| 24 | $6.499 | docena $77.988 (calculada) | — | por docena | 1 al 5 |
| 25 | $2.500 | media docena $15.000 | $5.000 | por media docena o suelta | único |

Resultado esperado: **25 productos en la página** (24 si los dos pijamas son la misma publicación) y **ninguno afuera**. Los N.º 20 y 25 pueden quedar sin foto si no sale un recorte limpio. Si el video dice otra cosa que mis tablas, vale el video: corregí y anotalo en `PRODUCTOS.md`.

## 3. Fotos, nombres y datos privados: reglas que no se negocian

### 3.1 Nombres para la página

Los nombres del catálogo tienen errores de tipeo y abreviaturas ("pihama", "cuadrile", "animales prins", "t1at4"). En la página van corregidos y dicen lo que se ve: tipo de prenda, color o estampado y detalle. Mi propuesta, para confirmar con las fotos:

| N.º | En el catálogo | En la página |
|---|---|---|
| 1 | lunares rosa | Bikini rosa con lunares |
| 2 | conjuntos lunares | Bikini celeste con lunares |
| 3 | culote lees | Bikini a rayas (sumale el corte de la bombacha que se vea) |
| 4 | pihama | Pijama corto estampado |
| 5 | pihama pihama | Pijama corto de cerezas |
| 6 | rayada t1at4 | Bikini a rayas blanco y negro |
| 7 | enteras señoras t 3 al t8 | Malla entera para señora |
| 8 | regulable | Bikini regulable negra |
| 9 | tankini | Tankini |
| 10 | cuadrile | Bikini cuadrillé |
| 11 | conjuntos | Bikini negra con lunares y tiras rosa |
| 12 | Bombachas tiro alto con frunce | Bombacha tiro alto con frunce |
| 13 | regulable talles 1 al t5 | Bikini regulable verde |
| 14 | regulable talles 1 al t5 | Bikini regulable lila texturada |
| 15 | malla juvenil | Malla entera juvenil |
| 16 | conjuntos talles 1al t5 | Bikini estampado tropical |
| 17 | conjuntos talles 1 al t5 78.000 las docenas | Bikini leopardo rosa |
| 18 | yoli conjuntos colaless | Conjunto Yoli colaless |
| 19 | triangulo negro animales prins | Bikini triángulo negra con animal print |
| 20 | conjuntos con tiras | Bikini con tiras |
| 21 | conjuntos con estrella | Bikini con estrella de strass |
| 22 | Top V | Bikini top V con aro dorado |
| 23 | conjuntos talles 1 al talle 5 | Bikini animal print azul |
| 24 | conjuntos del talle 1 al t5 | Bikini leopardo dorado |
| 25 | talle único adolescente | Remera juvenil Argentina |

- "culote lees" (N.º 3) puede querer decir culote o colaless: fijate en la foto qué corte tiene la bombacha.
- "Yoli" parece el nombre que el negocio le puso al modelo: se deja.
- Los que se parecen (las dos a rayas, los dos pijamas, las tres regulables) se distinguen por lo que se ve: color, estampado o corte. Nunca con números ("Bikini a rayas 2").
- Sin nombres de otras marcas en nombres, descripciones, textos alternativos, nombres de archivo ni código: "Elegancia", "Aura" y cualquier otra que aparezca en las imágenes.
- Nombres en minúscula normal, cortos, sin mayúsculas sostenidas y sin emojis.
- En `PRODUCTOS.md` queda el nombre original al lado de cada uno.

### 3.2 Fotos

- **Fotos reales primero.** Las de la prenda sobre el piso de madera, en percha o en perchero son las mejores de su catálogo: van como foto principal de la tarjeta.
- **Imágenes armadas con IA.** Muchas fotos del catálogo están armadas con inteligencia artificial: modelos en la playa o en un local, carteles y tarjetas con el logo. Se reconocen por la luz perfecta de estudio, los carteles con letras ("JAZMIN BIKINI BAR", "Aura", "NUEVO INGRESO", "Elegancia"), manos o tiras deformes y caras que se repiten. Pueden ir solo si cumplen todo esto:
  - no tienen ningún texto, cartel ni logo;
  - la prenda se ve igual que en la foto real del mismo producto;
  - no tienen deformaciones;
  - van como segunda o tercera foto, nunca como principal si hay una real.

  Ante la duda, no va. Anotá en `PRODUCTOS.md` cuáles usaste.
- **Textos escritos sobre las fotos:** "¡Disponible! Talle 3 al Talle 8", "DISPONIBLES TALLE 1 AL 5", "STOCK DISPONIBLE • Talle Especial", "DISPONIBLE - ENTREGA INMEDIATA", "Talles disponibles 14 • 16 • 18 • 20", "Talle grande - Talle especial", "@jazminatuestilo", "Jasmine a tu estilo", el sello dorado y la marca del celular ("Galaxy A17"). Se recortan.
  - Si no se pueden sacar sin cortar la prenda, esa foto no va: probá con otra del mismo producto.
  - Si no queda ninguna, el producto va sin foto (3.5).
- Está prohibido borrar textos o logos con retoque, clonado o IA: solo se recorta. Tampoco se genera ni se modifica ninguna foto con IA.
- **Tamaño mínimo:** 600 px de ancho después de recortar. Si no llega, no se estira.
- **Fotos apaisadas:** si la mejor foto real es apaisada y no da para recortarla en 4:5, va entera dentro del marco 4:5, sobre fondo `--arena`, sin estirarla. Si así queda muy chica, no va.
- Se puede recortar, enderezar y corregir un poco la luz. Está prohibido:
  - agrandar con IA;
  - cambiar colores;
  - poner filtros;
  - borrar o agregar cosas.
- **Personas:** las fotos con modelos y las selfies en el espejo de su catálogo se usan como están: no se recortan caras para esconderlas ni se retoca ningún cuerpo. Como foto principal va la prenda sola, si existe.
- Preferí las fotos que muestran el conjunto entero (top y bombacha).

### 3.3 Datos privados

- **Segundos 100 y 101:** arriba de la pantalla aparece la notificación de un chat personal. Esos cuadros no se usan, no entran en ninguna plancha y no se describen.
- **La cara de la dueña** (portada del catálogo y su foto de perfil de WhatsApp) no se usa en ningún lado.
- En la página no aparece ningún teléfono, nombre ni dirección que no sea de Jazmín a tu estilo.

### 3.4 Lo que queda afuera

Ningún producto queda afuera de entrada. Igual hacé `QUEDARON-AFUERA.md`, para que la persona decida, con:
- las fotos descartadas (por texto, por estar armadas con IA o por tamaño) y por qué;
- los nombres que cambiaste;
- si juntaste los dos pijamas en uno;
- una nota sobre la remera juvenil: dice "ARGENTINA" con tres estrellas y lleva el sol, sin escudo ni marca, por eso va. Si prefieren sacarla, se borra su bloque en `PRODUCTOS` y listo.

### 3.5 Productos sin foto

- Van en un bloque aparte, "Más modelos", con nombre, precios y talles.
- Cada uno lleva el botón "Pedí fotos por WhatsApp", con el mensaje ya escrito.
- Se pueden sumar al pedido igual que los demás.
- Las miniaturas redondas de la lista nunca se agrandan.

## 4. Datos del negocio

| Dato | Valor | De dónde sale |
|---|---|---|
| Nombre | Jazmín a tu estilo. En WhatsApp figura sin tilde ("Jazmin a tu estilo"); su sello dice "Jazmín" | WhatsApp Business y sello |
| Logo | Instagram: "Jazmin a tu estilo" en letra manuscrita fina, dentro de un círculo fino, con una rama de hojas a la izquierda; negro sobre blanco. Sello dorado: flor de jazmín de cinco pétalos, "Jazmín" en letra con serifa y "a tu estilo" abajo | `marca/logo-referencia.png` y `marca/sello-referencia.png` |
| WhatsApp | +54 9 11 3506-4106 → `https://wa.me/5491135064106` | WhatsApp Business |
| Puesto | Feria Punta Mogote, La Salada (Ingeniero Budge, Lomas de Zamora). Pasillo 7, puesto 17, planta baja | Catálogo de la feria, diciembre de 2026 |
| Instagram | @jazmin.a.tu.estilo | Catálogo de la feria |
| TikTok | @jazminatuestilo | Catálogo de la feria (también aparece escrito en una foto) |
| Cómo vende | Por mayor: por prenda en casi todo; por docena en varios modelos, surtida en talles y colores; algunos modelos también sueltos | Su catálogo |
| Talles | Del 1 al 8 según el modelo; malla juvenil 14, 16, 18 y 20; remera en talle único | Su catálogo |

- **Mapa:** un link a Google Maps con la búsqueda "Feria Punta Mogote", sin insertar el mapa.

**Lo que falta confirmar** se anota con [CONFIRMAR] en un comentario del código y en tu respuesta final:
- días y horarios del puesto;
- formas de pago;
- la cantidad mínima para precio mayorista en los modelos que no dicen "por docena";
- los N.º 1, 2 y 3 a $6.500, como dice su descripción (el precio grande dice $6.588 y $6.488);
- si la docena de los modelos a $6.499 sale $77.988 o $78.000;
- los precios corregidos: el conjunto Yoli ($11.500 por prenda; el catálogo dice $11,50) y el top V ($8.500 por prenda; el catálogo dice $101,00);
- los talles del N.º 11 ("talles reales") y del conjunto Yoli;
- si el tankini se vende suelto (en el catálogo aparece $18.000 tachado);
- el final de la descripción del N.º 24 ("solo por…");
- si hacen envíos, a dónde y cómo;
- si hacen cambios;
- las medidas de cada talle.

En la página nunca se lee "[CONFIRMAR]": se usa una frase neutra y verdadera, por ejemplo "Consultá por WhatsApp qué días abre el puesto".

**No inventes:** reseñas, testimonios, estrellas, años en el rubro, cantidad de clientes, stock, tablas de medidas, envíos, tiempos de entrega, descuentos ni medios de pago.

## 5. Dirección de arte: diseño propio

**La idea: "la curva, del 1 al 8".** En el mayorista, la "curva" es el surtido de talles de un modelo. Jazmín vende bikinis del 1 al 5 y enteras hasta el 8, y lo repite en sus fotos ("Talle grande · Talle especial", "talles reales"). La página lo dibuja en vez de explicarlo: una regla de 8 casilleros, del 1 al 8, que está en cada tarjeta, sirve de filtro y arma el pedido.

**Su marca, llevada a la web:** su logo de Instagram es una letra manuscrita fina con una rama de hojas, y su sello dorado tiene una flor de jazmín de cinco pétalos. La página toma eso:
- fondo blanco cálido, como la flor;
- verde hoja como color de marca;
- la rama, en línea fina, como único adorno;
- el dorado del sello, solo en detalles.

No copies el diseño de ninguna otra muestra de `muestras-web/`. Si se parece en la portada, la paleta o la tipografía, está mal. Tampoco caigas en lo típico de las tiendas de mallas: nada de olas, arcos, palmeras, fondos de playa ni letra manuscrita de relleno.

### 5.1 Paleta

| Nombre | Color | Uso | Por qué |
|---|---|---|---|
| `--jazmin` | `#FAF7F0` | Fondo general | Un blanco cálido, como la flor. |
| `--petalo` | `#FFFFFF` | Tarjetas, ficha y pedido | — |
| `--hoja` | `#23402F` | Títulos, botón principal, logo y talles marcados en la curva | El verde de la rama, oscuro para que se lea: da 10,6 a 1 sobre `--jazmin`. |
| `--noche` | `#1C2420` | Texto de lectura | Casi negro, con un toque de verde. |
| `--tallo` | `#56685C` | Textos secundarios, bordes de campos y de botones de cantidad | Da 5,6 a 1 sobre `--jazmin` y 4,8 a 1 sobre `--arena`: AA. |
| `--arena` | `#EFE6D6` | Fondo de bloques ("Cómo se compra", pedido vacío) | — |
| `--rosa` | `#E9A3B4` | Acento chico: docena completa y selección activa | De su bikini rosa con lunares, la primera del catálogo. Solo de fondo, con texto `--noche` encima. |
| `--dorado` | `#B08D4C` | Solo la rama y líneas finas | El de su sello. No sirve para texto: no da contraste. |
| `--linea` | `#E3DCCF` | Bordes de tarjetas y separadores | — |

- Los campos y los botones de − y + llevan borde `--tallo`, para que se vean (3 a 1 como mínimo).
- El botón de WhatsApp lleva el ícono de WhatsApp, pero va en `--hoja`, no en el verde de WhatsApp.
- Nada de degradés.
- Nada de sombras de tarjeta flotante: separá con líneas finas y espacio.
- Bordes poco redondeados, de 6 a 10 px.

### 5.2 Tipografía

- **Títulos: "Gloock"**, una letra con serifa de alto contraste y un solo peso. Recuerda a la del sello dorado y le da aire de revista de moda.
  - Peso 400, interletrado −0,01 em.
  - En minúscula normal: nunca en mayúsculas sostenidas, ni en botones, ni en precios.
- **Texto, interfaz y precios: "Host Grotesk"**, variable, de 400 a 700. Sus números tienen todos el mismo ancho, así que los precios quedan alineados sin hacer nada.
  - Texto: 400. Botones y nombres de producto: 600.
  - **Etiquetas** (categorías, "POR PRENDA", "DOCENA", talles): 600, en mayúsculas, con interletrado de +0,08 em, de 12 a 13 px.
  - **Precios:** 700.
- **Carga:** `https://fonts.googleapis.com/css2?family=Gloock&family=Host+Grotesk:wght@400..700&display=swap`, con `preconnect`.
- **Escala:**
  - 5 o 6 tamaños con `clamp()`;
  - `text-wrap: balance` en títulos y `pretty` en párrafos;
  - líneas de 60 a 70 caracteres.
- La letra manuscrita de su Instagram no se imita con ninguna fuente: queda falsa.
- **Prohibidas:**
  - porque las usa todo lo hecho con IA: Instrument Serif, DM Sans, Space Grotesk, Inter, Barlow, Poppins, Montserrat, Playfair Display y Fraunces;
  - porque ya las usan otras muestras: Archivo, Big Shoulders, Sora, Manrope, Jost, Cormorant Garamond, DM Serif Display, Bodoni Moda, Caprasimo, Onest, Saira, Hanken Grotesk, Zilla Slab, Schibsted Grotesk, IBM Plex Mono y Mona Sans.

### 5.3 El logo

- Es provisorio, en SVG con trazados (no con `<text>`), y sale del sello dorado (`marca/sello-referencia.png`), que es su versión más limpia:
  - una flor de jazmín de cinco pétalos, dibujada en línea fina;
  - "Jazmín", con tilde, en Gloock;
  - "a tu estilo" debajo, más chico, en Host Grotesk con interletrado amplio.
- Pasá las letras a trazados con fontTools (`pip install fonttools brotli`), a partir de los archivos de Google Fonts: la hoja de estilos de Google Fonts, pedida con `curl`, trae los links a los `.ttf`. No vectorices las capturas de forma automática: queda sucio.
- Del logo de Instagram (`marca/logo-referencia.png`) sale la rama de hojas, que es el adorno de la página (5.4). No va dentro del logo.
- Hacé tres versiones:
  - completa, para el pie y el bloque del puesto;
  - corta, la flor y "Jazmín" en una línea, para el encabezado;
  - un ícono, la flor sola, para la pestaña (favicon SVG y PNG de 180 px).
- Va en `--hoja` sobre fondo claro, y en `--jazmin` sobre `--hoja`. El dorado no va en el logo de la página.
- Si mandan el archivo original, se reemplaza. Anotalo en la respuesta final.

### 5.4 Recursos gráficos propios (SVG o HTML dentro del código)

- **La curva de talles:**
  - una fila de 8 casilleros del 1 al 8, con 2 px entre uno y otro;
  - los talles que tiene el modelo van llenos en `--hoja`, con el número en blanco; los que no, solo con el borde `--linea` y el número en `--tallo`;
  - la malla juvenil lleva 4 casilleros (14, 16, 18 y 20) y la remera juvenil uno solo, "Único";
  - si no se conocen los talles, no se dibuja: va el texto "Consultá talles";
  - va en cada tarjeta (chica), en la ficha (grande, y ahí cada casillero tiene su − y su +), en cada renglón del pedido y en "Cómo se compra";
  - para lectores de pantalla, lleva su texto: "Talles del 1 al 5";
  - en pantallas de 360 px tiene que entrar entera, sin cortarse.
- **La rama de jazmín:**
  - una sola línea fina continua (1,25 px), con hojas y dos o tres flores de cinco pétalos, en `--dorado` o en `--hoja` al 40 %;
  - va al costado de la portada, en "Cómo se compra", en el pedido vacío y en el pie;
  - nunca detrás de texto chico;
  - se dibuja una sola vez al aparecer (un trazo de 1,2 s) y después queda quieta. Con movimiento reducido, aparece ya dibujada.

### 5.5 Movimiento y detalles de estudio

- Transiciones de 150 a 250 ms. Las secciones aparecen con un desplazamiento de 8 a 16 px que no demora la lectura.
- Si el navegador tiene View Transitions, la foto pasa de la tarjeta a la ficha con esa transición. Si no, abre igual.
- Cuando el reparto de talles completa la docena, el contador pasa a "12 de 12" con un tilde y un fondo `--rosa` suave. Sin rebotes ni confeti.
- **Computadora:** al pasar el mouse por una tarjeta, aparece la segunda foto del producto si la tiene.
- **Celular:**
  - el encabezado se esconde al bajar y vuelve al subir;
  - abajo queda una barra fija con "Tu pedido · 30 prendas · $201.000".
- Mientras carga, cada foto muestra su color promedio de fondo.
- Con `prefers-reduced-motion`, no se mueve nada.

## 6. La página, sección por sección

### 6.1 Cinta de muestra

Arriba de todo, fina:

"Página de muestra para Jazmín a tu estilo · Precios de su catálogo de WhatsApp al 21/12/2026 · Hasta el 5 de enero de 2027"

Lleva además `noindex`.

### 6.2 Encabezado

- Logo corto.
- Menú: Catálogo, Talles, Cómo se compra y El puesto.
- Botón "Tu pedido" con la cantidad de prendas.
- Botón de WhatsApp.
- En el celular, el menú se abre en una hoja.

### 6.3 Portada

- **Título:** "Bikinis y mallas por mayor, del talle 1 al 8."
- **Bajada:** "Lunares, rayas, cuadrillé, animal print, enteras para señora y pijamas, desde nuestro puesto en Punta Mogote. Elegí cuántas querés de cada talle, armá tu pedido acá y mandalo por WhatsApp."
- **Botones:** "Ver el catálogo" (principal) y "Escribinos por WhatsApp".
- **"¿Qué talle buscás?":** debajo de los botones, la curva grande, del 1 al 8. Cada casillero dice cuántos modelos hay en ese talle (se calcula de `PRODUCTOS`) y lleva al catálogo filtrado por ese talle (`#talle-6`).
- **Fotos:** al lado en la computadora y abajo en el celular, 3 fotos reales en marcos 4:5, escalonadas, con la rama de jazmín pasando por detrás:
  - las bikinis cuadrillé (segundos 78 a 82);
  - las bikinis con estrella colgadas (178 a 180);
  - las bikinis top V (184 a 186) o las mallas juveniles en el perchero (122 a 125).
- El logo corto va chico, como sello, en una esquina de las fotos.
- Debajo, accesos a las categorías con su cantidad ("Bikinis · 18").
- Sin carrusel automático.
- **Carga:** la primera foto no lleva `loading="lazy"`, lleva `fetchpriority="high"` y va precargada en el `<head>` con `imagesrcset`.

### 6.4 Cómo se compra

Va antes del catálogo y se explica con la curva, no con párrafos:
- **Por prenda:** "Elegís cuántas querés de cada talle, a precio mayorista." Con la curva y un número en cada casillero.
- **Por docena:** "12 del mismo modelo, surtidas en talles y colores como quieras." Con la curva repartida 3 · 3 · 2 · 2 · 2.
- **Suelta:** "Algunos modelos también se venden por unidad: las enteras para señora, la malla juvenil y la remera juvenil." La lista sale de `PRODUCTOS`.
- Una línea: "Si no querés elegir talles, marcá «Que lo surta el local» y lo armamos nosotros."

Después, 4 pasos cortos:
1. Elegí el modelo y tus talles.
2. Armá tu pedido.
3. Mandalo por WhatsApp.
4. Te confirmamos stock, total y entrega.

### 6.5 Catálogo

**Categorías,** con la cantidad de cada una:

| Categoría | Cantidad | Productos |
|---|---|---|
| Bikinis | 18 | N.º 1, 2, 3, 6, 8, 10, 11, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23 y 24 |
| Enteras y tankinis | 3 | N.º 7, 9 y 15 |
| Pijamas | 2 | N.º 4 y 5 |
| Bombachas | 1 | N.º 12 |
| Remeras | 1 | N.º 25 |

Si algo cambia de destino o se juntan los pijamas, las cantidades se calculan solas.

**Herramientas del catálogo:**
- **Categoría:** chips que en el celular se deslizan de costado, con "Todo" primero.
- **Talle:** la curva del 1 al 8, más "14 a 20" y "Único". Se puede marcar más de uno: muestra los modelos que tienen alguno de esos talles. Cada talle tiene su enlace directo, `#talle-<número>`.
- **Estampado:** Lunares, Rayas, Cuadrillé, Animal print, Floreado y tropical, y Lisos. Lo asignás vos por lo que se ve en las fotos; un modelo puede tener más de uno.
- **Buscador:** sin importar tildes ni mayúsculas ("cuadrille" encuentra "Cuadrillé").
- **Orden:** como en su catálogo, o por precio por prenda, de menor a mayor o de mayor a menor.
- **Vista:** grilla o lista de precios.
- La cantidad de resultados se anuncia a lectores de pantalla ("3 productos en talle 6").
- Si no hay resultados, decilo y ofrecé limpiar los filtros.
- Cada categoría tiene su enlace directo, `#categoria-<nombre>`.

**Grilla:** 2 columnas en el celular, 3 en tablet y 4 en la computadora.

**Tarjeta:**
- foto 4:5 con punto de foco;
- nombre (2 renglones como máximo);
- la curva de talles chica y, al lado, "Talles 1 al 5" (o "Consultá talles");
- puntitos de color, si en las fotos se ven varios colores del modelo;
- el precio por prenda, grande ("$6.500 por prenda"), y abajo, en `--tallo`, una segunda línea según cómo se vende:
  - por docena, con precio escrito: "Docena $78.000";
  - por docena, sin precio escrito: "Se vende por docena";
  - por media docena y suelta: "Media docena $15.000 · suelta $5.000";
  - por prenda y suelta: "Suelta $15.000";
  - solo por prenda: "Precio por mayor";
- botón "Elegir talles", que abre la ficha. Tocar la foto o el nombre también la abre.
- Nunca se muestra el precio tachado.

**Lista de precios:** tabla compacta con nombre, talles, por prenda, docena o media docena y suelta, agrupada por categoría. Tiene estilo de impresión propio, con logo, fecha de precios y WhatsApp: con "Imprimir lista" sale prolija en papel o en PDF.

### 6.6 Ficha de producto

- **Formato:** en el celular, una hoja a pantalla completa que sube desde abajo. En la computadora, dos columnas: fotos a la izquierda y datos a la derecha.
- **Fotos:**
  - todas las del producto;
  - se recorren deslizando, con flechas y con el teclado (izquierda, derecha y Esc);
  - contador "2 de 5".
- **Datos:**
  - nombre, categoría y precios (por prenda, docena o media docena, y suelta si hay);
  - lo que dice el negocio sobre surtir, escrito prolijo ("Podés surtir talles y colores", "Podés surtir con otros artículos del mismo valor");
  - descripción: solo datos (sección 8).
- **Armá tu pedido de este modelo:**
  - Si el modelo tiene precio suelto, primero se elige "Por mayor" o "Suelta".
  - **Por docena (o media docena):** "Docenas: − 1 +". Debajo, la curva grande con un − y un + en cada talle, y el contador "12 de 12".
    - "Repartir parejo" reparte lo más parejo posible; lo que sobra va a los talles más chicos (12 en cinco talles da 3 · 3 · 2 · 2 · 2).
    - La casilla "Que lo surta el local" saltea el reparto.
    - Mientras el reparto no dé justo (y la casilla no esté marcada), "Sumar al pedido" queda apagado y dice qué pasa: "Te faltan 3 prendas para completar la docena" o "Te sobran 2".
  - **Por prenda:** la curva con − y + en cada talle, sin mínimo, y debajo: "La cantidad mínima por mayor te la confirmamos por WhatsApp". Un atajo: "Sumar una docena surtida", que reparte 12 parejo.
  - **Suelta:** la curva con − y + en cada talle (o una sola cantidad, si es talle único).
  - **Sin talles conocidos:** una cantidad (prendas o docenas, según cómo se vende) y el campo "¿Qué talles querés?".
  - Campo opcional: "¿Preferís algún color o estampado?".
  - Subtotal que se actualiza solo.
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
  - miniatura (o la curva, si no hay foto) y nombre;
  - cómo lo compra: "1 docena", "8 prendas" o "2 sueltas";
  - el reparto de talles ("1 ×3 · 2 ×3 · 3 ×2 · 4 ×2 · 5 ×2") o "Surtido por el local";
  - la preferencia de color, si la escribió;
  - subtotal;
  - "Editar", que vuelve a abrir la ficha con lo elegido, y "Sacar".
- **Resumen:** prendas en total y total en pesos.
- **Datos:**
  - nombre;
  - localidad y provincia;
  - cómo lo recibe: "Retiro en el puesto" o "Envío (lo coordinamos por WhatsApp)";
  - comentarios.
- **Número de pedido:** `JAZ-DDMM-XXXX` (día, mes y 4 cifras al azar). Se crea con el primer producto y se guarda.
- **Botones:**
  - "Enviar pedido por WhatsApp", que abre `wa.me/5491135064106` con el mensaje;
  - "Copiar pedido", por si WhatsApp no abre.
- **Aviso:** "Son los precios de nuestro catálogo al 21/12/2026. Antes de que pagues, te confirmamos stock y total."
- **Guardado:** en el navegador, con la clave `jazmin:pedido:v1`, siempre adentro de `try/catch`.
  - Al leer lo guardado, se ignoran los productos que ya no existen.
  - Los precios se toman siempre de `PRODUCTOS`, nunca de lo guardado.
  - Si un reparto guardado ya no coincide con los talles del producto, pasa a "Surtido por el local" y se avisa.
- **Pedido vacío:** fondo `--arena`, la rama de jazmín, la curva vacía y el botón "Ver el catálogo".
- **Al sumar algo:** aparece el aviso "Sumado a tu pedido", con "Ver pedido".

**El mensaje de WhatsApp, con este formato exacto:**

```
Hola, Jazmín a tu estilo. Te hago este pedido desde la página:

*Pedido JAZ-2112-4831*

1. Bikini estampado tropical — 1 docena — $78.000
   Talles: 1 ×3 · 2 ×3 · 3 ×2 · 4 ×2 · 5 ×2
   Preferencia: colores surtidos
   https://jazmin-a-tu-estilo.vercel.app/#producto-bikini-estampado-tropical
2. Malla entera juvenil — 1 docena — $108.000
   Talles: surtido por el local
   https://jazmin-a-tu-estilo.vercel.app/#producto-malla-entera-juvenil
3. Remera juvenil Argentina — media docena — $15.000
   Talle: único
   https://jazmin-a-tu-estilo.vercel.app/#producto-remera-juvenil-argentina

*Total: $201.000* · 30 prendas
(Precios de tu catálogo de WhatsApp al 21/12/2026)

Nombre: …
Localidad: …
Entrega: retiro en el puesto

¿Me confirmás stock y cómo te pago?
```

- Los productos sin foto llevan "(sin foto en la página)" al lado del nombre.
- La dirección de la página sale de una sola constante: si mañana tiene dominio propio, se cambia en un solo lugar.

### 6.9 Talles

- **Título:** "Talles del 1 al 8".
- Un cuadro hecho con la curva, armado desde `PRODUCTOS`, con los talles de cada tipo de prenda:
  - bikinis: del 1 al 4 o del 1 al 5, según el modelo (el top V, del 2 al 5);
  - enteras para señora: del 3 al 8;
  - tankini: del 4 al 8;
  - bombachas tiro alto: del 3 al 7;
  - pijamas: del 1 al 5;
  - malla juvenil: 14, 16, 18 y 20;
  - remera juvenil: talle único.
- "¿No sabés qué talle va? Mandanos tu medida de busto y de cadera y te decimos." Con un botón de WhatsApp y el mensaje ya escrito.
- Sin tabla de medidas en centímetros: el negocio no las publicó.

### 6.10 El puesto

- Logo completo, la dirección ("Punta Mogote, La Salada · Pasillo 7, puesto 17, planta baja") y el link "Cómo llegar" (Google Maps, búsqueda "Feria Punta Mogote").
- "Consultá por WhatsApp qué días abre el puesto."
- "Podés retirar tu pedido en el puesto. Si necesitás envío, consultanos por WhatsApp."
- Instagram @jazmin.a.tu.estilo y TikTok @jazminatuestilo, como links simples, sin insertar nada.

### 6.11 Preguntas frecuentes

En acordeón, solo con respuestas verdaderas:

- **¿Venden por mayor o por menor?** Por mayor. Algunos modelos también se venden sueltos: lo dice su ficha.
- **¿Puedo elegir talles y colores?** Sí: en la ficha elegís cuántas querés de cada talle y anotás los colores que preferís. Te confirmamos si hay.
- **¿Puedo combinar modelos en una docena?** En algunos modelos sí, con otros del mismo valor: lo dice su ficha. Anotalo en el pedido y te confirmamos.
- **¿Qué talles tienen?** Del 1 al 8, según el modelo. La malla juvenil viene en 14, 16, 18 y 20.
- **¿Cómo sé mi talle?** Mandanos tu medida de busto y de cadera por WhatsApp y te decimos cuál va.
- **¿Cómo pago?** Te lo confirmamos por WhatsApp junto con el total.
- **¿Hacen envíos?** Consultanos por WhatsApp. También podés retirar en el puesto.
- **¿Dónde está el puesto?** En Punta Mogote, pasillo 7, puesto 17, planta baja. Consultá por WhatsApp qué días abre.
- **¿Los precios están actualizados?** Son los de nuestro catálogo de WhatsApp al 21/12/2026. Antes de pagar te confirmamos el total.

### 6.12 Pie

- Logo y WhatsApp.
- Instagram y TikTok.
- Dirección del puesto.
- La rama de jazmín.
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
  - categoría, orden y estampados;
  - `venta`: "prenda", "docena" o "mediaDocena";
  - `precioPrenda`; `precioPack` (la docena o la media docena, solo si el negocio la escribió; si no, null) y `precioSuelta` (o null), en números;
  - talles (una lista; null si no se conocen);
  - lo que dice el negocio sobre surtir;
  - descripción;
  - fotos, cada una con archivo, ancho, alto, punto de foco, color de fondo, texto alternativo y si es real o armada con IA;
  - segundo del video de donde sale cada foto (en un comentario).

  Agregar o sacar un producto, o cambiar un precio, tiene que ser tocar un solo bloque.
- **Subtotal de cada renglón:**
  - por docena: docenas × (`precioPack`, o 12 × `precioPrenda` si es null);
  - por media docena: medias docenas × (`precioPack`, o 6 × `precioPrenda` si es null);
  - por prenda: prendas × `precioPrenda`;
  - suelta: prendas × `precioSuelta`.
- **Imágenes:**
  - WebP en 480, 800 y 1200 px de ancho, nunca más ancho que el original, con calidad cerca de 80. AVIF también, si pesa menos;
  - nombres que digan qué es y que no cambien, sin marcas: `bikini-cuadrille-1-800.webp`;
  - con `srcset`, `sizes`, `width` y `height`;
  - con `loading="lazy"` y `decoding="async"`, salvo la primera de la portada;
  - sin metadatos (EXIF);
  - nada en base64, salvo SVG chicos.
- **Precios:** con `Intl.NumberFormat('es-AR')`.
- **Accesibilidad AA:**
  - contraste correcto y foco visible;
  - ficha, pedido y menú manejables con el teclado, con el foco atrapado adentro mientras están abiertos;
  - avisos para lectores de pantalla al sumar al pedido, al filtrar y al cambiar el reparto ("8 de 12");
  - botones de 44 px o más, también los − y + de cada talle;
  - textos alternativos concretos: "Bikini cuadrillé verde con tiras para atar, sobre un piso de madera".
- **Lighthouse en celular:**
  - 95 o más en Rendimiento, Accesibilidad y Buenas prácticas;
  - en Búsqueda va a dar menos por el `noindex`, y es esperado;
  - si Rendimiento no llega, decime cuánto dio y qué lo frena.
- **Peso:** la primera carga pesa menos de 1 MB, sin contar lo que carga al bajar.
- **Para compartir el link:**
  - título "Jazmín a tu estilo · Bikinis y mallas por mayor" y descripción corta;
  - `img/og.jpg` de 1200 × 630 y menos de 250 KB: una foto real fuerte, el logo y "Bikinis y mallas por mayor · Del talle 1 al 8";
  - `?v=1` en las etiquetas de la imagen;
  - `theme-color` en `--hoja`.
- **Sin cookies, sin analítica y sin scripts de afuera,** salvo Google Fonts.

## 8. Textos

- **Voz:** rioplatense con voseo, en primera persona del plural ("te confirmamos"). Corta y concreta, con los números primero, como habla un puesto mayorista con sus revendedoras.
- **Descripciones de producto:** solo datos que salen del catálogo o de la foto:
  - tipo de prenda y corte (triángulo, regulable, tiro alto, colaless, tankini, entera);
  - estampado y colores que se ven;
  - detalles que se ven (tiras para atar, frunce, aro dorado en V, estrella de strass);
  - talles.

  Por ejemplo: "Bikini triángulo con tiras para atar, estampa cuadrillé. Talles del 1 al 5." Si un dato no se ve ni está escrito, no va: ni la tela, ni el forro, ni si tiene push up.
- **Talles y cuerpos:** "talle grande" y "talle especial" son palabras del negocio y se pueden usar. Nunca comentarios sobre cuerpos ni frases como "para todos los cuerpos", "lucí tus curvas" o "sentite cómoda".
- **Prohibido:**
  - "calidad premium", "las mejores marcas", "estilo y comodidad", "elevá tu look", "tu mejor versión", "tendencia" o "este verano la rompés";
  - "descubrí", "no es solo una malla, es…", "experiencia única", "pasión" o "a otro nivel";
  - emojis y signos de exclamación de más.

## 9. Control de calidad

Con el servidor local y Playwright:

- **Pantallas:** a 360, 390, 768, 1024 y 1440 px:
  - sin scroll horizontal;
  - sin errores en la consola;
  - sin fotos que falten. Hacé un script que busque cada `img/...` del HTML y liste las que no están.
- **Precios:**
  - un script que compare cada precio de `PRODUCTOS` con la tabla de `PRODUCTOS.md` (la que sacaste de los cuadros y de la regla de la sección 1). Tiene que dar cero diferencias;
  - buscá en el HTML que no se muestre ningún precio tachado (`<s>`, `<del>`, `line-through`).
- **Marcas y textos de las imágenes:** buscá en el HTML y en los nombres de archivo, como palabras enteras, "Elegancia", "Aura", "Bikini Bar", "Jasmine" y "Galaxy". Tiene que dar cero.
- **Fotos:** armá una plancha con todas las fotos finales y revisala a tamaño real, una por una:
  - sin textos, logos, sellos, marcas de agua ni pedazos de WhatsApp;
  - ninguna pixelada, estirada, con la prenda cortada o mostrada más ancha que su archivo;
  - en cada tarjeta, la foto principal es real cuando el producto tiene una real.
- **Recorridos:**
  - armar una docena del bikini estampado tropical repartida 3 · 3 · 2 · 2 · 2;
  - intentar sumar una docena con 11 prendas repartidas: el botón no deja y dice cuánto falta;
  - sumar la malla juvenil por docena con "Que lo surta el local", y otra vez suelta × 2;
  - sumar un modelo por prenda: 4 del talle 2 y 4 del talle 3;
  - sumar la remera juvenil por media docena;
  - sumar un producto sin foto, si hay;
  - editar un renglón desde el pedido y sacar otro;
  - mandar el pedido y mostrarme el texto completo del mensaje de WhatsApp;
  - recargar la página y que siga todo;
  - abrir directo un enlace `#producto-…`, un `#categoria-…` y `#talle-8`;
  - cerrar la ficha con el botón "atrás".
- **Catálogo:**
  - filtros de categoría, talle y estampado, juntos y por separado;
  - buscador (con y sin tildes), orden y vista de lista;
  - la vista de impresión de la lista de precios.
- **Movimiento:** con `prefers-reduced-motion`, nada se mueve.
- **Navegadores de Instagram y WhatsApp:** simulá sus navegadores y comprobá que no se rompa nada, tampoco "Compartir".
- **Prueba anti IA (todo tiene que dar "no"):**
  - ¿Hay alguna foto generada, agrandada o retocada por vos con IA?
  - ¿Alguna tarjeta tiene de principal una imagen armada con IA, habiendo una foto real del producto?
  - ¿Alguna foto tiene texto, un cartel, un sello, una marca de agua o un logo?
  - ¿Quedó algún pedazo de la pantalla de WhatsApp en una foto?
  - ¿Aparece la cara de la dueña o algo de la notificación del chat personal?
  - ¿Hay nombres de otras marcas en textos, textos alternativos o archivos?
  - ¿Algún precio no coincide con el video y la regla de precios?
  - ¿Se muestra algún precio tachado?
  - ¿Hay alguna frase que podría estar en la página de cualquier tienda de mallas?
  - ¿Hay datos inventados (medidas, envíos, pagos, stock)?
  - ¿Algún botón lleva la flecha ↗?
  - ¿Alguna etiqueta tiene una rayita adelante?
  - ¿Hay una franja de 3 datos con puntitos?
  - ¿Hay emojis?
  - ¿En el celular hay algo cortado, apretado o que se desborda?

## 10. Publicar y entregar

1. **Guardar:**
   - sumá esta fila a la tabla de `muestras-web/README.md`: `| jazmin-a-tu-estilo | Jazmín a tu estilo (La Salada) | https://jazmin-a-tu-estilo.vercel.app |`, y la aclaración de que vence el 05/01/2027;
   - hacé un commit con el mensaje "Muestra web de Jazmín a tu estilo" y subilo a la rama de esta sesión;
   - no hagas pull request.
2. **Publicar en Vercel** (proyecto nuevo):
   - Creá el proyecto `jazmin-a-tu-estilo` con las herramientas de Vercel (`create_project`):
     - en el mismo equipo que las otras muestras: `team_Y2m5GoHnWNjnBaAkxsN1VfFh` (es el de `pasteleria-de-laurita`);
     - `framework` en null y `rootDirectory` `muestras-web/jazmin-a-tu-estilo`;
     - comandos de armado, instalación y salida en null;
     - `gitRepository`: `type` github, `repo` `Tratto-app/tratto`.
   - Publicá en producción con `create_deployment`:
     - `name` y `project`: `jazmin-a-tu-estilo`;
     - `gitSource`: `type` github, `org` Tratto-app, `repo` tratto, `ref` tu rama y `sha` tu commit;
     - `target` production;
     - `projectSettings` con la misma raíz y sin framework.
   - Esperá a que quede en READY. Si falla, mirá el registro del armado y corregí.
   - Comprobá con `curl` que https://jazmin-a-tu-estilo.vercel.app responda 200 y muestre la página.
     - Si da 401, compará la protección del proyecto con la de `pasteleria-de-laurita`, que funciona, e igualala.
     - Si el nombre `jazmin-a-tu-estilo` ya existe, usá `jazmin-a-tu-estilo-mayorista` y avisame.
   - Si no tenés las herramientas de Vercel, dejá todo subido y decime el nombre de la rama: la publico desde el otro chat.
3. **Revisar la publicada:** antes de pasarme el link, abrila en el celular (390 px) y en la computadora.
4. **Tu respuesta final, en simple:**
   - el link;
   - capturas en celular y en computadora;
   - la plancha con todas las fotos usadas;
   - cuántos productos quedaron con foto, cuántos sin foto y cuántos afuera, y por qué;
   - qué imágenes armadas con IA usaste y en qué productos;
   - el texto completo de un mensaje de WhatsApp de prueba;
   - lo que hay que confirmar con Jazmín a tu estilo ([CONFIRMAR]);
   - cómo agregar o sacar un producto y cómo cambiar un precio, en pasos simples;
   - el nombre de la rama y del commit.
