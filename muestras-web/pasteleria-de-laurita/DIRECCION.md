# La Pastelería de Laurita · muestra

Página de muestra para Laurita, pastelería temática por encargo con taller en
Lugano (CABA). Publicada en https://pasteleria-de-laurita.vercel.app (cinta de
muestra hasta el 30/12/2026 y `noindex`).

## Datos reales

De su ficha de WhatsApp Business y de su catálogo "hasta diciembre" (PDF de
19 páginas, pasado por el fundador el 16/12/2026):

- Nombre: Laurita. Instagram: @lapasteleria.delaurita (54.005 seguidores).
- WhatsApp: +54 9 11 2644-7641. Todos los botones abren `wa.me/5491126447641`
  con el mensaje ya escrito.
- Lema del catálogo: "Pastelería temática & creativa".
- Retiro en su taller de Lugano. Envíos a todo CABA y GBA con su chofer, que
  se cotizan aparte dos o tres días antes. No tiene dirección pública, así que
  la página no muestra dirección ni mapa.
- Pagos: efectivo, transferencia o tarjeta de crédito en cuotas.
- Seña: guarda la fecha y congela el precio hasta el día del evento. No es
  reembolsable. El cambio de fecha se avisa con 7 días de anticipación como
  mínimo y se coordina según su agenda.
- Productos y precios: tortas medianas, altas y de dos pisos; combos torta +
  candy (Little, Ternura, Ilusión, Full y Deluxe); mini pastelería en cajas de
  6; combos de mini pastelería (12, 18, 24 y 48 piezas); shots, tartas,
  papelería creativa y stand dulce. Todos los precios de la página son los del
  catálogo.
- Las capturas de mensajes de clientes del catálogo van en "Lo que le
  escriben", copiadas letra por letra, con su ortografía.

## Falta confirmar con Laurita

En `index.html` lo provisorio está marcado con `[CONFIRMAR]`.

- **Horario.** La ficha decía "Abierto ahora 09:00 - 20:00", que es el
  horario de ese día. La página dice "de 9 a 20 h" sin días.
- **Anticipación.** El catálogo no la dice. La página aconseja una semana
  (diez días en diciembre) y avisa sin bloquear.
- **Porcentaje de la seña.** El catálogo no lo dice; la página no da número.
- **Sabores.** El catálogo no lista bizcochuelos ni rellenos. Los de la
  página (vainilla, chocolate, red velvet y limón; dulce de leche, crema de
  chocolate, frutos rojos, crema de avellanas y crema con galletitas de
  chocolate) son de ejemplo.
- **Qué incluye el precio de lista.** La página toma como deco básica, dentro
  del precio, las granas, las flores de buttercream, las esferas y el topper
  con nombre y edad. La figura de porcelana, los toppers espejados y la
  cobertura forrada en pasta se cotizan aparte (eso sí lo dice el catálogo).
- **Combo Ilusión.** El catálogo dice "42 piezas" pero la lista suma 48, y la
  torta es de 18 cm "con cortes de relleno" (no dice cuántos; 18 cm no está
  entre los tamaños sueltos). En el combo Full dice 60 piezas y la lista suma
  62. La página no muestra esos totales de piezas.
- **Nombres cambiados por ser marcas.** "Oreos" figura como "galletitas
  bañadas"; las obleas "Opera", como "obleas"; los mini confites de marca,
  como "confites de chocolate"; los sabores de shots con nombre de marca o de
  personaje, por lo que son ("crema con galletitas de chocolate", "torta
  húmeda de chocolate"). Que diga si le parece bien.
- **Reseñas.** Se sacaron los emojis y, en un mensaje, el renglón que
  nombraba una marca. Todo lo demás está igual que en las capturas.
- **Su historia.** El texto de "Quién hace tu torta" se escribió con lo que
  muestran su Instagram y su catálogo. Cambiarlo cuando cuente cómo trabaja y
  cómo empezó.
- **Fotos.** Las de los trabajos salen de su Instagram y las de mini
  pastelería y adicionales, de su catálogo (detalle en `FOTOS.md`). Antes de
  publicar la página de verdad, que diga si le parecen bien y si quiere pasar
  originales en mejor calidad.
- **Logo.** Es un trazado del logo de la tapa del catálogo
  (`<symbol id="i-logo">` en `index.html`). Si tiene el archivo original, se
  reemplaza ahí y en `img/og.jpg`.

## Ojo: hay otra pastelería con casi el mismo nombre

@lapasteleriadelaurita (sin punto) es otra pastelería, de Río Ceballos,
Córdoba. El Linktree de Laurita (linktr.ee/lapasteleriadelaurita) dice
"Estamos en CABA" y tiene su número, pero el botón de Instagram lleva a la
cuenta de Córdoba y muestra el logo de ellos. No usar ese logo ni esas fotos.
Sirve para la venta: hoy quien la busca puede terminar en otra pastelería, y
con la página tiene una dirección propia que no se confunde.

## Dirección de arte

- Idea: un puesto de mesa dulce. Toldo a rayas con festón debajo de la
  cabecera, banderines, mantel a lunares, subrayado hecho con manga en el
  título, chorreado de chocolate en la sección oscura y granas que saltan al
  sumar algo al pedido.
- Dibujos de trazo grueso con sombra corrida, como stickers.
- Paleta tomada del catálogo: fondo `#FFFAFC`, tinta `#3B2A36`, rosa
  `#E8A9C5`, acento `#A63D6E` (botones y precios destacados), celeste
  `#ABDAE4`, malva `#E3CFDA` y durazno `#E7A99B`, más las granas de colores
  del catálogo como textura. El verde de WhatsApp es `#137A3C` (contraste
  suficiente con texto blanco).
- Letras: Caprasimo para títulos y Onest para el texto. El logo es un
  trazado (SVG), no una tipografía.
- Contraste revisado: la tinta y el acento pasan AA sobre todos los fondos
  que se usan; el acento no se usa para texto chico sobre malva.

## Dirección del sitio

Está en un solo lugar del código, `SITIO`, al principio del JavaScript de
`index.html`. Si cambia, cambiarla ahí y en las etiquetas del `<head>`
(canonical, `og:url`, `og:image` y el JSON-LD): el navegador de WhatsApp lee
el `<head>` sin correr el código.

## Carga liviana

Las secciones de más abajo (trabajos, qué hace, combos, mesa de cerca,
adicionales, tu pedido, reseñas, cómo se encarga, el pie y, en celulares y
tablets, la mini pastelería) llevan `content-visibility: auto`: el navegador
no las arma hasta que se acercan a la pantalla. Cada una tiene un alto
estimado (`contain-intrinsic-size`, sin el relleno de la sección) para
celular, tablet y computadora. Antes de ir a una sección con un enlace, o si
la página se abre con una sección en la dirección, el código pone la clase
`armada` y se arman todas, así el desplazamiento llega justo. Si se agrega
una sección o una cambia mucho de alto, ajustar esos números al final del
CSS. El armador queda afuera porque su vista acompaña al bajar.

## Precios

Están juntos en el bloque `Datos: productos y precios del catálogo de Laurita`
de `index.html` (`TAMANOS`, `MESA`, `MINICOMBOS`, `COMBOS`, `ADICIONALES`).
Para cambiar uno se cambia ahí y en el número escrito en el HTML
(`data-precio="…"`): al cargar, la página reescribe todos los precios con los
de esas listas, y los "desde" de las tarjetas de arriba salen solos.

## Qué hace la página

- **Inicio con fotos reales.** Dentro del arco van cinco trabajos destacados.
  Se cambia tocando la foto, deslizando o con los puntitos; no pasa sola.
  "Quiero una así" suma esa foto al pedido.
- **Trabajos de Laurita.** Catálogo con las 26 fotos. Se filtra por tipo y
  por el color de la invitación; los dos filtros se combinan y, si no hay
  nada, lo dice y ofrece sacarlos. Cada foto se abre grande en un visor
  (flechas, teclado, deslizar, Esc) con "Quiero una así" y "Compartir". Cada
  trabajo tiene su enlace, `#trabajo-<id>`, que abre el visor en esa foto.
- **Quiero una así.** Suma la foto como referencia (hasta 6): aparece en el
  ticket con una cruz para sacarla, al lado del dibujo del armador y en el
  mensaje de WhatsApp con su enlace. Se puede mandar un pedido solo con fotos.
- **Qué le podés pedir.** Cuatro tarjetas (tortas, combos, mini pastelería y
  adicionales) con su precio "desde".
- **Armá tu torta.** Invitados (sugiere el tamaño), forma (mediana, alta o dos
  pisos) y tamaño con el precio de lista, bizcochuelo, rellenos (uno por
  corte: 2 en las medianas y 3 en las altas y de dos pisos), cobertura y
  colores, decoración y temática. El dibujo se arma en vivo y, al elegir un
  color, abajo aparecen trabajos reales de Laurita en ese color. Lo que se
  cotiza aparte se avisa y va así en el mensaje.
- **Combos torta + candy.** Los cinco del catálogo con lo que trae cada uno,
  más piso falso, cajitas y macarons para sumarle.
- **Una mesa dulce de cerca.** Foto de una mesa con puntos para tocar.
- **Mini pastelería.** Los cuatro combos de piezas y las cajas sueltas: con
  los invitados calcula una pieza por persona y se ajusta con − y +. Abajo,
  lo que se vende por unidad.
- **Adicionales.** Carta con shots, tartas, papelería creativa y stand dulce;
  cada fila tiene "Sumar", que se vuelve un contador.
- **Tu pedido.** Junta todo, queda guardado en el navegador (clave
  `laurita:pedido:v1`; lo guardado con la versión anterior de la página se
  sigue leyendo y se pasa a los productos nuevos) y arma el mensaje de
  WhatsApp: qué lleva, precio de la página, fecha, retiro en Lugano o envío
  con barrio, nombre y comentarios. Si faltan menos días que la anticipación,
  avisa pero deja mandar igual.
- **Lo que le escriben.** Once mensajes reales de clientes; se ven seis y el
  resto con "Ver más mensajes".
- **Cómo se encarga, quién hace tu torta y preguntas frecuentes,** con las
  condiciones del catálogo.
- **¿Cuándo es la fiesta?** Al final, elegir la fecha y preguntar por
  WhatsApp si está libre.

## Cómo agregar o sacar una foto

Está explicado paso a paso en `FOTOS.md`. En corto: la foto va a
`img/trabajos/` en dos anchos y en `index.html` se agrega o se borra su línea
en `TRABAJOS`. Nada más.
