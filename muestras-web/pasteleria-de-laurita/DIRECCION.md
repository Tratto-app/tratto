# La Pastelería de Laurita · muestra

Página de muestra para Laurita, pastelería temática por encargo en CABA.
Publicada en https://pasteleria-de-laurita.vercel.app (cinta de muestra hasta el
30/12/2026 y `noindex`).

## Datos reales (de su ficha de WhatsApp Business, 16/12/2026)

- Nombre: Laurita. Instagram: @lapasteleria.delaurita (54.005 seguidores).
- WhatsApp: +54 9 11 2644-7641. Todos los botones abren `wa.me/5491126447641`
  con el mensaje ya escrito.
- Bio: "Pastelería temática & creativa · Buttercream Cakes".
- Zona: CABA (lo dice su Linktree). No figura en Google Maps ni tiene dirección
  pública, así que la página no muestra dirección ni mapa.
- Fotos: todas son trabajos suyos, sacados de una grabación de pantalla de su
  Instagram (16/12/2026). Qué foto salió de dónde, y las descartadas, en
  `FOTOS.md`.

## Falta confirmar con Laurita

En `index.html` lo provisorio está marcado con `[CONFIRMAR]` o dentro del
bloque `Datos (precios de ejemplo)`.

- **Horario.** La ficha decía "Abierto ahora 09:00 - 20:00", que es solo el
  horario de ese día. La página dice "de 9 a 20 h" sin días.
- **Precios.** Todos son de ejemplo. Están juntos en el código, en el bloque
  `Datos (precios de ejemplo)` de `index.html` (`TAMANOS`, `COBERTURAS`,
  `DECOS` y `MESA`). Los "desde" de las tarjetas de arriba salen de ahí.
- **Condiciones.** Seña del 50 %, una semana de anticipación (diez días en
  diciembre) y envío según el barrio: de ejemplo.
- **Sabores y rellenos.** Vainilla, chocolate, red velvet y limón; dulce de
  leche, chocolate, frutos rojos, avellanas y galletitas: de ejemplo.
- **Su historia.** El texto de "Quién hace tu torta" se escribió con lo que se
  ve en su perfil (marcado `[CONFIRMAR]` en `index.html`). Cambiarlo cuando
  cuente cómo trabaja y cómo empezó.
- **Fotos y nombres de los trabajos.** Las fotos son de su Instagram: antes de
  publicar la página de verdad, que diga si le parecen bien y si quiere sumar
  otras en mejor calidad (las del video llegan a 464 px de ancho). Los nombres
  ("Torta celeste con pulpo, ballena y tortugas") describen lo que se ve; ella
  puede corregirlos.
- **Logo.** Provisorio (la roseta rosa). Si tiene logo propio, se reemplaza el
  `<symbol id="i-roseta">` de `index.html`, `img/icono.svg`,
  `img/icono-192.png` y `img/og.jpg`.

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
- Dibujos de trazo grueso color cacao con sombra corrida, como stickers.
- Paleta: crema `#FFF8EF`, cacao `#2B1913`, rosa `#F4AED1`, frambuesa
  `#C42D68`, celeste `#BFE2F4`, menta `#C9EBDA`, manteca `#FFE6A6`, lila
  `#DCCDF5`. El verde de WhatsApp es `#137A3C` (contraste suficiente con texto
  blanco).
- Letras: Caprasimo para títulos y Onest para el texto. No se usaron en otras
  muestras.

## Dirección del sitio

Está en un solo lugar del código, `SITIO`, al principio del JavaScript de
`index.html`. Si cambia, cambiarla ahí y en las etiquetas del `<head>`
(canonical, `og:url`, `og:image` y el JSON-LD): el navegador de WhatsApp lee
el `<head>` sin correr el código.

## Qué hace la página

- **Inicio con fotos reales.** Dentro del arco van cinco trabajos destacados.
  Se cambia tocando la foto, deslizando o con los puntitos; no pasa sola.
  "Quiero una así" suma esa foto al pedido.
- **Trabajos de Laurita.** Catálogo con las 26 fotos. Se filtra por tipo
  (tortas, galletas, cupcakes, mesas dulces) y por el color de la invitación;
  los dos filtros se combinan y, si no hay nada, lo dice y ofrece sacarlos.
  Cada foto se abre grande en un visor (flechas, teclado, deslizar, Esc) con
  "Quiero una así" y "Compartir". Cada trabajo tiene su enlace,
  `#trabajo-<id>`, que abre el visor directo en esa foto.
- **Quiero una así.** Está en todas las fotos. Suma la foto como referencia
  (hasta 6): aparece en el ticket con una cruz para sacarla, al lado del
  dibujo del armador y en el mensaje de WhatsApp con su enlace, así Laurita ve
  exactamente cuál le gustó. Se puede mandar un pedido solo con fotos.
- **Qué le podés pedir.** Cada tarjeta lleva una foto real de ese producto.
- **Armá tu torta.** Invitados (sugiere el tamaño), sabor, cobertura y colores,
  decoración (cartelito con nombre y edad) y temática. El dibujo se arma en
  vivo con lo que se elige. Al elegir un color, abajo aparecen trabajos reales
  de Laurita en ese color.
- **Una mesa dulce de cerca.** Foto de la mesa del ganso con puntos para tocar
  (torta, cupcakes y galletas): cada uno explica qué es y lo suma a la
  calculadora o lleva al armador.
- **Calculá tu mesa dulce.** Con la cantidad de invitados sugiere cuántas
  docenas de cada cosa; se ajusta con − y +.
- **Tu pedido.** Junta la torta y la mesa dulce, queda guardado en el
  navegador y arma el mensaje de WhatsApp con todo: qué lleva, precio de la
  página, fecha, retiro o envío con barrio, nombre y comentarios. Si faltan
  menos días que la anticipación, avisa pero deja mandar igual.
- **Consulta rápida.** Al final, elegir la fecha y preguntar si está libre.

## Cómo agregar o sacar una foto

Está explicado paso a paso en `FOTOS.md`. En corto: la foto va a
`img/trabajos/` en dos anchos y en `index.html` se agrega o se borra su línea
en `TRABAJOS`. Nada más.
