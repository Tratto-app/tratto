# Pedido: llevar a otro nivel la página de La Pastelería de Laurita

La página de muestra de **La Pastelería de Laurita** ya está hecha y publicada en https://pasteleria-de-laurita.vercel.app. Laurita hace tortas temáticas de buttercream, galletas decoradas, cupcakes y mesas dulces por encargo en CABA, y vende por Instagram y WhatsApp.

Hoy la página está al nivel de una de USD 3.000, pero casi no tiene fotos reales: solo tenía recortes chicos de su portada de WhatsApp. Ahora te mando **las fotos de sus trabajos, sacadas de su Instagram**. Con eso quiero que quede al nivel de un estudio de diseño con 10 años de oficio, de los que cobran USD 5.000 o más:
- que lo primero que se vea sean sus tortas reales, bien presentadas;
- que su trabajo se pueda recorrer como un catálogo, por tipo y por color de la fiesta;
- que cualquier foto se pueda mandar a Laurita como referencia con un toque;
- que todo lo que ya funciona siga funcionando igual de bien.

Es una muestra para venderle la página a Laurita. No le escribas ni le mandes nada a nadie.

## 0. Dónde y cómo trabajar

- **Idioma:** hablame siempre en español rioplatense. No entiendo inglés: ni una frase en inglés, tampoco en los avisos de progreso. No soy técnico: explicame en simple.
- **Trabajá solo:** no me pidas permiso para cada paso. Preguntame solo si algo te bloquea de verdad.
- **Sin internet ni herramientas pagas:** no busques nada en la web, no intentes entrar a su Instagram y no uses Firecrawl ni Composio. Todo lo que necesitás está en las fotos y en la carpeta.
- **Repositorio y carpeta:**
  - Repositorio `Tratto-app/tratto`. Las muestras no están en la rama principal: están en la rama `claude/peaceful-lovelace-hegmm5`.
  - Antes de empezar, uní esa rama a la tuya: `git fetch origin claude/peaceful-lovelace-hegmm5 && git merge --no-edit FETCH_HEAD`.
  - Si después no ves `muestras-web/pasteleria-de-laurita/index.html`, ese paso no salió: frená y avisame.
  - Todo va en `muestras-web/pasteleria-de-laurita/`. No toques nada afuera de esa carpeta.
  - `vercel.json`, `_headers` y `.vercelignore` no se cambian. La única excepción: si creás otro archivo de notas (`.md`), sumalo a `.vercelignore` para que no se publique.
- **Leé antes de tocar nada:** `muestras-web/README.md` y, en la carpeta, `DIRECCION.md`, `FOTOS.md` y el `index.html` entero. `DIRECCION.md` tiene los datos reales, lo que falta confirmar y la dirección de arte.
- **Capturas de antes:** abrí la página publicada y sacá capturas a 390 y 1440 px de ancho. Al final las comparás con las nuevas.
- **Herramientas:**
  - Chromium y Playwright ya vienen instalados (`require('playwright')`): no los instales de nuevo. El navegador está en `/opt/pw-browsers/chromium`.
  - Para probar, levantá un servidor local con `python3 -m http.server` desde la carpeta.
  - Para las fotos, usá Pillow (Python), que ya trae WebP y AVIF.

## 1. Las fotos: lo primero y lo más importante

Te las mando adjuntas en este chat, en uno o varios mensajes. El sistema guarda cada adjunto en un archivo y te dice la ruta: trabajá con esos archivos, no con lo que ves en pantalla. Si llegan más fotos mientras trabajás, sumalas igual.

1. **Originales aparte:** copialos a una carpeta de trabajo fuera del repositorio (por ejemplo `fotos-originales/` en tu carpeta temporal). Los originales no se suben al repositorio.
2. **Mirá cada foto, una por una,** antes de decidir nada.
3. **Controlá que sean de ella:**
   - Hay otra pastelería con casi el mismo nombre: @lapasteleriadelaurita, sin punto, de Río Ceballos (Córdoba).
   - Si una foto muestra esa cuenta, su logo, o dice Río Ceballos o Córdoba, descartala y avisame.
   - La cuenta de Laurita es @lapasteleria.delaurita, con punto.
4. **Inventario en `FOTOS.md`:** armá una tabla con una fila por foto y estas columnas:
   - archivo original;
   - qué muestra;
   - tipo: torta, galletas, cupcakes, mesa dulce u otros (cakepops, alfajorcitos, vasitos);
   - temática, con palabras comunes: "osito con tarro de miel", "unicornio", "fútbol". Nunca nombres de personajes ni de marcas registradas, ni en los textos, ni en los textos alternativos, ni en los nombres de archivo;
   - colores: los 1 a 3 principales, con los nombres de la paleta del armador (rosa, celeste, menta, manteca, lila, durazno, blanco, chocolate, dorado). Podés sacarlos con un script, pero confirmalos mirando la foto;
   - tamaño en píxeles;
   - nitidez;
   - dónde va o por qué se descarta.
5. **Limpiá sin trucar:**
   - Si son capturas de Instagram, recortá solo la foto: nada de barra del celular, botones, nombre de usuario, texto, stickers ni íconos de reel.
   - Se puede recortar, enderezar y corregir un poco la luz y el balance de blancos.
   - Está prohibido:
     - agrandar con IA;
     - borrar o agregar cosas;
     - cambiar los colores de la torta;
     - poner filtros;
     - cualquier retoque que haga que la torta se vea distinta de lo que Laurita entrega.
   - Si aparecen chicos u otras personas que no son Laurita, recortá para que no se vean o descartá la foto.
   - Los nombres escritos en las tortas no van en ningún texto de la página.
   - Borrá los metadatos (EXIF) de todas.
   - Si te mando videos, sacá los mejores cuadros como fotos, sin estirarlos.
6. **Elegí con criterio de estudio:**
   - De cada trabajo, quedate con la mejor foto y sacá las repetidas o casi iguales.
   - Si hay muchas, mejor de 24 a 36 excelentes que 60 regulares. Las que quedan afuera van anotadas en `FOTOS.md` con el motivo.
   - Las movidas, oscuras o chicas no se estiran: se descartan.
7. **Exportá a `img/trabajos/`:**
   - Nombres que digan qué es y que no cambien. Sin números de orden: `torta-osito-miel-dos-pisos-800.webp`.
   - WebP en 480, 800 y 1200 px de ancho, nunca más ancho que el original, con calidad cerca de 80. AVIF también, si pesa menos.
   - Recorte 4:5, o el original si ya es 4:5 o cuadrado. Anotá un punto de foco por foto para que la torta nunca quede cortada en la grilla.
   - Anotá el color promedio de cada foto, para usarlo de fondo mientras carga.
   - Si las fotos actuales de `img/` (los recortes de WhatsApp) quedan sin usar, borralas.
8. **Fotos de Laurita:** si alguna la muestra a ella (decorando o en una mesa), va en "Quién hace tu torta" en lugar del recorte chico de su foto de perfil.

## 2. Lo que ya funciona y no se puede romper

- **Armá tu torta:**
  - el dibujo en vivo (`tortaSVG`), los pasos, el precio y "Sumar al pedido";
  - los precios de ejemplo, juntos en el bloque `Datos (precios de ejemplo)` del código.
- **Calculá tu mesa dulce:** invitados, sugerencia de docenas y botones − y +.
- **Tu pedido:**
  - el ticket;
  - el guardado en el navegador, con la clave `laurita:pedido:v1`. Si sumás datos nuevos a lo guardado, lo viejo se tiene que seguir leyendo: agregá los campos nuevos con un valor por defecto en `sanear`;
  - el mensaje de WhatsApp a `wa.me/5491126447641`.
- **Fechas:**
  - en hora de Buenos Aires;
  - el aviso de anticipación avisa, pero no bloquea;
  - retiro o envío, con barrio.
- **Detalles de la casa:** el toldo a rayas con festón, el subrayado hecho con manga, el chorreado de chocolate, las granas que saltan, el menú del celular, la barra de abajo y el botón flotante.
- **Muestra:** la cinta "Página de muestra… Hasta el 30 de diciembre" y el `noindex` se quedan.
- **Tipografías:** Caprasimo y Onest. No sumes otras.
- **Paleta:** la de `DIRECCION.md`. Las fotos se acomodan a esa paleta, no al revés.

Antes de cambiar nada, corré los recorridos de la sección 6 que ya existen (torta, mesa dulce y pedido) para tener con qué comparar.

## 3. Qué cambia, en orden de importancia

### 3.1 Inicio: sus tortas primero

- **Fotos reales en la vidriera:** el arco a rayas con banderines y mantel a lunares (`.escenario`) pasa a mostrar fotos reales. La foto va adentro del arco, recortada con su forma.
- **Sus mejores trabajos:** rota entre 4 y 6.
  - Se toca o se desliza para ver otro, con puntitos abajo como ahora.
  - No pasa solo: nada de carrusel automático.
- **Debajo de la foto:**
  - el nombre del trabajo ("Torta de dos pisos con osito y miel");
  - el botón "Quiero una así" (sección 3.3).
- **Carga:** la primera foto es la que más pesa en la carga.
  - No lleva `loading="lazy"`.
  - Lleva `fetchpriority="high"`.
  - Va precargada en el `<head>` con `imagesrcset`.
- **La torta dibujada no se pierde:** sigue siendo la estrella de "Armá tu torta".

### 3.2 Trabajos de Laurita: un catálogo, no un álbum

Reemplaza a "Una mesa de Laurita, de cerca" (`#de-cerca`).

- **Grilla:**
  - 2 columnas en el celular, 3 en tablet y 4 en la computadora;
  - marco simple y prolijo: bordes redondeados y una línea fina color cacao;
  - el estilo polaroid queda solo para alguna foto destacada. Que no se vea recargado.
- **Filtro por tipo:**
  - Todo, Tortas, Galletas, Cupcakes y Mesas dulces;
  - solo los tipos que tengan 3 fotos o más.
- **Filtro por color de la fiesta:**
  - una fila de círculos de color con la pregunta "¿De qué color es la invitación?";
  - solo los colores que aparezcan en 2 fotos o más;
  - se puede combinar con el filtro por tipo;
  - si no hay resultados, decirlo y ofrecer sacar el filtro.
- **Cantidad:** cuántos trabajos se ven, anunciado para lectores de pantalla ("12 trabajos en rosa").
- **Visor:** al tocar una foto, se abre grande.
  - Se recorre con flechas, con el teclado (izquierda, derecha y Esc) y deslizando el dedo.
  - Muestra un contador ("3 de 24") y el nombre del trabajo.
  - El foco queda adentro del visor y vuelve a la foto al cerrarlo.
  - Tiene dos botones:
    - "Quiero una así";
    - "Compartir": con `navigator.share` si el navegador lo tiene; si no, copia el enlace y avisa.
  - Cada trabajo tiene su enlace directo, `#trabajo-<nombre-que-no-cambia>`, que abre el visor en esa foto. Así Laurita y sus clientas se pueden pasar una foto puntual.
  - Si el navegador tiene View Transitions, la foto pasa de la grilla al visor con esa transición. Si no, abre igual.
- **Al final:**
  - una tarjeta "Hay muchas más en su Instagram", con @lapasteleria.delaurita y 54 mil seguidores (dato real del 16/12/2026);
  - nada de insertar Instagram en la página: pesa y trae cookies.

### 3.3 "Quiero una así": cualquier foto se vuelve referencia

- **Dónde está:** el botón aparece en el inicio, en la grilla y en el visor.
- **Qué hace:**
  - suma esa foto al pedido como foto de referencia, hasta 6;
  - muestra el aviso "Sumada a tu pedido", con la opción "Ver pedido".
- **En el ticket:** las fotos de referencia se ven como miniaturas con su nombre y una cruz para sacarlas.
- **En "Armá tu torta":** si hay fotos de referencia, se ven chiquitas al lado del dibujo, con el título "Tu referencia".
- **En el mensaje de WhatsApp:** se suma un bloque al principio:
  ```
  *Fotos que me gustaron*
  - Torta de dos pisos con osito y miel: https://pasteleria-de-laurita.vercel.app/#trabajo-torta-osito-miel-dos-pisos
  ```
  - Si el pedido tiene solo fotos, sin torta armada ni mesa dulce, el mensaje igual sale bien: "Me gustaron estos trabajos tuyos y quiero algo parecido".
  - La dirección de la página sale de un solo lugar del código, para que si mañana tiene dominio propio se cambie en un solo lugar.
- **Si un trabajo deja de existir:** la referencia guardada se ignora sin romper nada.

### 3.4 El color de la invitación, en el armador

- En el paso de colores de "Armá tu torta", al elegir el color de la torta aparece una tira con 3 trabajos reales de ese color: "Así le quedan en rosa".
- Si no hay trabajos de ese color, no aparece nada.
- Tocar uno abre el visor.

Es lo que une el dibujo con el trabajo real.

### 3.5 "Qué le podés pedir", con fotos reales

- Cada tarjeta (tortas, galletas, cupcakes y mesas dulces) muestra una foto real arriba, con el color de fondo de cada una como marco.
- Si un tipo no tiene una buena foto, queda el dibujo actual.

### 3.6 Una mesa dulce de cerca

Esta sección va solo si hay una foto nítida de una mesa completa. Si no la hay, no se hace.

- Una foto grande de la mesa con puntos para tocar: torta, cupcakes, galletas, cakepops y lo que haya.
- Cada punto dice qué es y lleva a sumarlo en "Calculá tu mesa dulce".

### 3.7 Quién hace tu torta

- Si hay una foto mejor de Laurita, va acá.
- El texto sigue siendo provisorio: marcá [CONFIRMAR] lo que no salga de un dato real.

### 3.8 Imagen para compartir el link

- Rehacé `img/og.jpg`:
  - 1200 × 630 y menos de 250 KB;
  - una foto real fuerte, el nombre y el texto "Tortas temáticas de buttercream · Por encargo en CABA".
- Cambiá `?v=1` por `?v=2` en las etiquetas de la imagen, para que WhatsApp tome la nueva.

### 3.9 Pulido de estudio

- **Movimiento al aparecer:** las secciones aparecen con un movimiento suave, corto, de 8 a 16 px, que no demora la lectura. Con `prefers-reduced-motion` no se mueve nada.
- **Mouse:** en la computadora, las fotos reaccionan al pasar el mouse con un leve giro, como una polaroid levantada. En el celular, nada que dependa del mouse.
- **Medidas:** revisá espacios, alineaciones y tamaños de letra a 360, 390, 768, 1024 y 1440 px. Que ningún título termine con una palabra sola en el último renglón.
- **Galería:** la sección lleva `content-visibility: auto`, para que no trabe al bajar.

## 4. Formato técnico

- **Archivos:** sigue siendo un solo `index.html` con el CSS y el JavaScript adentro, sin frameworks ni librerías. Las fotos van en `img/`.
- **Objeto `TRABAJOS`:** los trabajos van en un objeto arriba del código, bien comentado. Cada trabajo lleva:
  - id que no cambia;
  - archivo;
  - tipo;
  - nombre del trabajo;
  - colores;
  - ancho y alto;
  - punto de foco;
  - color de fondo;
  - texto alternativo;
  - si es destacado, para el inicio.

  Agregar o sacar una foto tiene que ser tocar una línea.
- **Imágenes:**
  - con `srcset` y `sizes`, y `width` y `height` declarados;
  - con `loading="lazy"` y `decoding="async"`, salvo la primera del inicio;
  - con el color de fondo mientras cargan;
  - nada en base64, salvo SVG chicos.
- **Accesibilidad AA:**
  - contraste correcto y foco visible;
  - filtros y visor manejables con el teclado;
  - botones de 44 px o más;
  - textos alternativos concretos: "Torta de dos pisos color manteca con chorreado dorado y un osito arriba".
- **Lighthouse en celular:**
  - 95 o más en Rendimiento, Accesibilidad y Buenas prácticas;
  - en Búsqueda va a dar menos por el `noindex`, y es esperado;
  - si Rendimiento no llega por las fotos, decime cuánto dio y qué lo frena.
- **Peso:** la primera carga pesa menos de 1 MB, sin contar lo que carga al bajar.

## 5. Textos

- **Voz:** rioplatense con voseo, corto y concreto, como le habla una pastelera de CABA a sus clientas.
- **Nombres de los trabajos:** dicen lo que se ve: tamaño, color, decoración y temática. No inventes sabores, rellenos ni para qué fiesta fue, si no se ve.
- **Prohibido:**
  - "endulzamos tus momentos", "hecho con amor", "momentos inolvidables", "sabores que enamoran" o "deliciosas creaciones";
  - "cada torta cuenta una historia", "pasión por la pastelería", "calidad premium", "experiencia única" o "no es solo una torta, es…";
  - emojis y signos de exclamación de más.
- **No inventes:**
  - reseñas, testimonios ni estrellas;
  - años de experiencia, cantidad de tortas o clientes ni premios;
  - dirección, horarios por día ni zonas de envío.

  Los precios, la seña y la anticipación siguen siendo de ejemplo, avisados en la cinta.
- **Comentarios de clientas:**
  - Si te paso capturas de comentarios o mensajes reales, transcribilos letra por letra, solo con el nombre de pila, en una sección "Lo que le escriben".
  - Si no te paso ninguna, esa sección no existe.

## 6. Control de calidad

Con el servidor local y Playwright:

- **Pantallas:** a 360, 390, 768, 1024 y 1440 px:
  - sin scroll horizontal;
  - sin errores en la consola;
  - sin fotos que falten. Hacé un script que busque cada `img/...` del HTML y liste las que no están.
- **Fotos:** ninguna se ve pixelada ni estirada, ninguna se muestra más ancha que su archivo y ninguna corta la torta.
- **Recorridos:**
  - armar una torta de tres pisos con chorreado, granas, flores, cartelito y velitas: tiene que dar $239.500, igual que ahora;
  - mesa dulce para 60 invitados: 15 docenas y $335.000, igual que ahora;
  - sumar 2 fotos de referencia desde la grilla y 1 desde el visor;
  - mandar el pedido y mostrarme el texto completo del mensaje de WhatsApp;
  - recargar la página y que siga todo: torta, mesa, fotos de referencia y datos;
  - mandar un pedido solo con fotos de referencia.
- **Galería:**
  - los filtros por tipo y por color, solos y combinados;
  - el visor con teclado y deslizando;
  - un enlace `#trabajo-…` abierto directo;
  - el botón "Compartir".
- **Movimiento:** con `prefers-reduced-motion`, nada se mueve.
- **Navegadores de Instagram y WhatsApp:** simulá sus navegadores y comprobá que no se rompa nada.
- **Prueba anti IA (todo tiene que dar "no"):**
  - ¿Hay alguna foto de banco, generada o retocada con IA?
  - ¿Alguna foto está pixelada, estirada o con la torta cortada?
  - ¿Quedó algún pedazo de la pantalla de Instagram en una foto?
  - ¿Aparece algún chico o alguna persona que no sea Laurita?
  - ¿Hay nombres de personajes o de marcas en los textos?
  - ¿Hay alguna frase que podría estar en la página de cualquier pastelería?
  - ¿Hay datos inventados, fuera de los de ejemplo avisados?
  - ¿Algún botón lleva la flecha ↗?
  - ¿Alguna etiqueta tiene una rayita adelante?
  - ¿Hay una franja de 3 datos con puntitos?
  - ¿En el celular hay algo cortado, apretado o que se desborda?

## 7. Publicar y entregar

1. **Guardar:** hacé un commit con el mensaje "Muestra Laurita: fotos reales, catálogo de trabajos y referencias en el pedido" y subilo a la rama de esta sesión. No hagas pull request.
2. **Publicar en Vercel:**
   - El proyecto `pasteleria-de-laurita` ya existe, en el mismo equipo que las otras muestras.
   - Tiene raíz `muestras-web/pasteleria-de-laurita`, sin framework y sin comando de armado.
   - Publicá en producción con las herramientas de Vercel: `create_deployment` con:
     - `gitSource`: `type` github, `org` Tratto-app, `repo` tratto, `ref` tu rama y `sha` tu commit;
     - `target` production.
   - La dirección sigue siendo https://pasteleria-de-laurita.vercel.app.
   - Si no tenés las herramientas de Vercel, dejá todo subido y decime el nombre de la rama: la publico desde el otro chat.
3. **Revisar la publicada:** antes de pasarme el link, abrila en el celular (390 px).
4. **Tu respuesta final, en simple:**
   - el link;
   - las capturas de antes y después, en celular y en computadora;
   - qué cambió, en una lista corta;
   - cuántas fotos usaste, cuántas descartaste y por qué;
   - el texto completo de un mensaje de WhatsApp de prueba;
   - lo que hay que confirmar con Laurita ([CONFIRMAR]);
   - cómo agregar o sacar una foto, en pasos simples;
   - el nombre de la rama y del commit.
