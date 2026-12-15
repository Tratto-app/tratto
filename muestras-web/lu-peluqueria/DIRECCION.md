# Dirección de arte · L’U Peluquería Unisex

## Concepto en una frase

**La vidriera de Ayacucho:** la página es el local de Ayacucho 1584. Arriba cuelga
su cartel redondo; adentro hay un salón blanco con espejos de acero, una pizarra de
precios, la carta de color con la que se elige el tono y la tarjetita donde se anota
el próximo turno.

## De qué mundo salen los recursos

Todo sale de lo que se ve en sus fotos y en su logo, nada de "estética de peluquería"
genérica:

- **El cartel redondo** que cuelga de una ménsula de hierro sobre la vereda.
- **El poste** del logo, con franjas en diagonal.
- **La carta de tonos** de las peluquerías: mechones en fila, con una etiqueta numerada.
- **La pizarra de letras encastradas** de los locales de barrio: ranuras parejas, letras
  blancas y marco de aluminio (acá, de acero, como los espejos).
- **La tarjetita de cartón del próximo turno**, con renglones y un agujerito.
- **Las plantas del salón** (potus y costilla de Adán) y las herramientas (tijera, peine,
  navaja, pincel, lima), dibujadas en línea del mismo grosor.

Unisex de verdad: no hay calaveras, bigotes, madera ni rosa. El poste es de todos.

## Portada

Portada partida, blanca:

- **En la computadora:** a la izquierda, el título, el subtítulo, el botón y la
  **placa de la puerta** (estado de hoy, dirección y nota de Google). A la derecha, la
  foto del frente en un marco alto de acero. El cartel grande cuelga de una ménsula
  sobre el borde de la foto.
- **En el celular:** el cartel grande arriba, el título, el botón, la placa y la foto
  del frente en su marco.
- **Abajo:** la carta de color asoma como una tira de mechones colgados de su argolla.
  Cada uno lleva a su técnica.

## Paleta y por qué

| Nombre | Color | De dónde sale y para qué |
|---|---|---|
| `--negro` | `#0B0B0B` | El fondo del logo y del cartel. Pizarra, mapa, regalos, pie y botón principal. |
| `--blanco` | `#FFFFFF` | Las paredes del salón y el trazo del logo. Secciones de lectura. |
| `--piedra` | `#E9E4DA` | La piedra del frente del edificio. Bandas grandes (salón, reseñas, productos, preguntas), siempre con negro y blanco. |
| `--acero` | `#9AA0A4` | El marco de los espejos. Solo líneas, marcos y separadores (no da contraste para texto). |
| `--hoja` | `#2F5A3C` | Las plantas. "Abierto ahora" y las plantas en línea. Dosis chicas. |
| `--cobre` | `#B4572E` | El cobrizo de su trabajo de color. El acento: el poste que se llena, lo elegido y el punto del mapa. |
| `--grafito` | `#3A3D40` | No es un color nuevo: es el negro del cartel aclarado, para textos secundarios largos (respuestas del local, epígrafes). |

Contrastes medidos: cobre sobre blanco 4,8:1 (sirve para texto); cobre sobre negro 4,1:1
y sobre piedra 3,8:1 (solo en tamaños grandes o en rellenos, nunca en textos chicos);
hoja sobre blanco 7,9:1; grafito sobre blanco 10,9:1. El acero (2,6:1) nunca lleva texto
ni marca el borde de un campo: los campos y el foco usan negro.

Nada de gradientes de fondo, dorados ni sombras de tarjeta flotante. Los únicos degradés
son los de los mechones, porque representan pelo.

## Tipografías y por qué

- **Zilla Slab 600 y 700 (títulos):** serif cuadrada, conversa con la "L’U" slab del logo
  sin copiarla. Interletrado cerrado en grande. Nunca en cursiva.
- **Schibsted Grotesk 400, 500 y 600 (texto e interfaz):** grotesca de diario, firme y
  legible en el celular. Números tabulares en precios, duraciones y horarios.
- **IBM Plex Mono 500 (solo la pizarra y la tarjetita):** la sumé porque en una pizarra
  de letras encastradas cada letra ocupa una ranura del mismo ancho. La monoespaciada
  hace que la pizarra se lea como un objeto y no como una tabla. En la tarjetita de turno,
  el día y la hora van en esa letra, como un sello fechador.

Escala de 6 tamaños con `clamp()`, `text-wrap: balance` en títulos y `pretty` en párrafos,
líneas de 60 a 70 caracteres.

## Recursos gráficos propios

- **El cartel colgado:** círculo negro con el logo (el logo es el original, pasado a SVG
  con potrace y comparado píxel a píxel). Cuelga de una ménsula fina de hierro. Cuando el
  cartel es muy chico (encabezado al bajar), muestra solo la parte "L’U" del mismo logo.
- **El poste:** en SVG, con tapas y vidrio como el del logo. En la reserva se llena de
  franjas cobre por paso. En una tira fina separa Color de Servicios (una sola vez).
- **La carta de color:** cinco mechones en SVG (balayage, ombré, mechas, cobrizo y color
  pleno), cada uno con su etiqueta numerada y su forma de color de raíz a puntas.
- **La pizarra:** fondo negro con ranuras finas, marco de acero y letra monoespaciada.
- **La tarjetita de turno:** cartón blanco con el logo, renglones, el día y la hora
  "sellados" y el agujerito en una punta. Es el resumen de la reserva, el formato de las
  reseñas y una de las formas de la tarjeta de regalo.
- **Objetos y plantas en línea:** tijera, peine, navaja, pincel, lima, frasco, potus y
  costilla de Adán, todos con el mismo grosor de trazo.
- **El mapa dibujado:** las calles reales alrededor del local (verificadas en
  OpenStreetMap), giradas para que Ayacucho quede horizontal, con una flecha de norte.

## Las tres interacciones que se recuerdan

1. **El cartel que se balancea:** péndulo amortiguado con `requestAnimationFrame`. El
   scroll le da un empujón proporcional a la velocidad (tope de unos 6°) y vuelve a
   quedarse quieto; el mouse lo mueve apenas. En la computadora, cuando el cartel grande
   de la portada sale de la pantalla, el chico del encabezado entra balanceándose: el
   cartel te acompaña.
2. **Los mechones:** al pasar el mouse o tocar uno, se ondula como pelo suelto (el trazo
   del SVG se deforma con una onda que se apaga) y se adelanta. Al elegirlo, la ficha y
   la foto cambian con una transición corta.
3. **El poste de la reserva:** cada paso completo llena un tramo de franjas cobre y el
   poste gira un momento, como los de verdad.

Además: la palabra PRECIOS de la pizarra se acomoda letra por letra una sola vez, y el
total y la duración cuentan rápido al sumar un servicio. Todo se apaga con
`prefers-reduced-motion`.

## Fotos

Siempre en marcos: borde fino de acero (como los espejos), un pasepartú blanco y un
epígrafe chico en Schibsted Grotesk. Nunca más de 600 px de CSS de ancho, sin filtros,
sin duotonos. `productos` va solo en Productos; `salon` se usa entera. Las técnicas sin
foto muestran el mechón grande con "Foto de trabajo en camino".

## Cambios a la propuesta, y por qué

- **Placa de la puerta en vez de una fila de datos:** el estado, la dirección y la nota
  de Google van apilados en una placa con borde, como el cartelito de horario de una
  puerta. Así no se convierte en la típica franja de tres datos con íconos.
- **Epígrafe de la foto del frente:** "La vidriera y el cartel, sobre la vereda de
  Ayacucho". La dirección ya está en la placa, al lado; repetirla en el epígrafe sobraba.
- **Referencia para llegar más precisa:** OpenStreetMap confirma que Ayacucho 1584
  queda entre Pacheco de Melo y Av. Las Heras, a una cuadra de Av. Callao. Esa es la línea
  de referencia.
- **Reseñas justo antes de la reserva:** quien acaba de ver los precios en la pizarra se
  pregunta si vale la pena; la nota de Google contesta eso y, a continuación, está la
  reserva. Además, "4,6 en Google" en la portada baja ahí y deja la reserva a un paso.
- **Reseñas reales, elegidas:** 9 de las 97 de su ficha de Google (15/12/2026), todas de
  5 estrellas, copiadas letra por letra con sus emojis y renglones (`RESENAS.md` tiene la
  fuente de cada una). Se eligieron las que nombran un servicio o el lugar: color y
  cobrizo, cortes en pelo con rulos, barbero en inglés, manicura con Nancy. Dos están en
  inglés y se muestran así, sin traducir: le sirven al turista y no se tocan. Cada
  tarjetita lleva el link a la reseña original y, al final, "Ver las 97 reseñas en Google
  Maps". Si se vacía `RESENAS`, la sección muestra la nota, las estrellas y una tarjetita
  que invita a dejar la reseña, sin huecos.
- **Menú:** "Reservar turno" es el botón del encabezado, no un link más del menú.
- **Precios en inglés:** siguen en pesos, escritos "ARS 95,000" para que un turista no
  los confunda con dólares.

## Qué la hace distinta de las otras muestras

Las otras son tiendas (perfumes, jeans, accesorios) con portada de producto, paletas
crema con un color de marca y tipografías como Cormorant, Bodoni, DM Sans, Sora, Manrope
o Archivo. Esta es un local de barrio: portada partida con el frente real, blanco y
negro con cobre y verde, slab + grotesca + mono, y objetos propios (cartel, poste, carta
de color, pizarra, tarjetita, mapa dibujado) que no existen en ninguna de las otras.
