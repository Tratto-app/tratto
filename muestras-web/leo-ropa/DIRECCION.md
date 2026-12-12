# Dirección de arte · Leo Ropa Mayorista

## Concepto

**Del taller al bulto.** La página cuenta el recorrido de la prenda: sale del
taller con su ficha técnica, entra en una caja de cartón y se despacha con su
etiqueta y su remito.

## De dónde salen los recursos

Todo viene del mundo del mayorista. Nada es decorado genérico.

- **El bulto:** la caja de cartón, la cinta de embalar, la etiqueta de envío
  (código de barras, destino, prendas, bulto N.º) y el remito del pedido.
- **El taller (lo que agregué):** la ficha técnica. Es el dibujo en línea de la
  prenda sobre papel de moldería punteado, con el número de artículo, como las
  que pegan los talleres en la pared.

**Por qué la ficha:** las fotos de producto que tienen hoy no se pueden usar,
porque todas llevan logos de otras marcas. La ficha reemplaza la foto de forma
digna. No es un recuadro gris vacío: es parte del concepto. Cuando lleguen
fotos propias, cada ficha se cambia por su foto sin tocar el diseño.

## Portada: vidriera de taller

- **Título:** "ROPA DE FÁBRICA, POR BULTO.", enorme y en mayúsculas condensadas.
  Se apoya sobre el marco de la prenda.
- **Prenda:** a la derecha, en 4:5, va la prenda más fuerte (la remera, que es
  lo que más muestran en sus historias). Mientras no haya foto, va su ficha
  técnica.
- **Etiqueta:** en la esquina, la etiqueta de envío con los datos reales:
  "ENVÍOS POR VÍA CARGO · RETIRO EN LA SALADA".
- **En el celular:** primero el título, el texto y el botón, que entran en la
  primera pantalla. Abajo, la prenda.

## Paleta

| Variable | Color | Para qué y por qué |
|---|---|---|
| `--noche` | `#0E0E0E` | Fondo. Oscuro, como la ropa urbana que venden (negro, sobre todo), y opuesto a las otras muestras, que son claras. |
| `--blanco` | `#F5F5F2` | Texto. Blanco apenas cálido, para que no "queme" sobre el negro. |
| `--rojo-despacho` | `#E2231A` | Acento escaso: el botón principal de cada pantalla, el sello "LISTO PARA DESPACHAR" y las etiquetas "Más pedido". Es el rojo de las remeras que más muestran. |
| `--kraft` | `#C9A46C` | El cartón del bulto. Solo en etiquetas, remito y cinta de embalar. |
| `--asfalto` | `#232323` | Superficies: tarjetas, fichas, paneles. |
| `--gris` | `#8A8A86` | Textos secundarios. |

Contraste comprobado (AA):

| Combinación | Contraste | Resultado |
|---|---|---|
| `--gris` sobre `--noche` | 5,5:1 | Pasa |
| `--gris` sobre `--asfalto` | 4,5:1 | Pasa justo |
| `--noche` sobre `--kraft` | 8,3:1 | Pasa |
| Blanco puro sobre `--rojo-despacho` | 4,7:1 | Pasa (por eso los botones rojos llevan `#FFF` y no `--blanco`) |

El rojo sobre negro da 4,1:1. Por eso solo se usa en textos grandes, como los
precios del panel, que con 3:1 alcanzan.

Sin gradientes ni sombras de tarjeta flotante.

## Tipografías

- **Saira Extra Condensed** (700 y 800, en mayúsculas): títulos, talles,
  precios y números grandes. Tiene el corte de los números de una camiseta y
  entra enorme en un celular sin partir palabras.
- **Saira** (400, 500 y 600): texto e interfaz. Es la misma familia, así que
  título y texto conversan sin sumar una tercera voz.
- **IBM Plex Mono** (500): solo en la etiqueta de envío, el remito y los
  códigos (artículo, bulto N.º, cantidades). Es la letra de la impresora
  térmica del despacho.

Cuidados:

- Escala corta con `clamp()`.
- Números tabulares en precios y talles.
- `text-wrap: balance` en títulos.
- Sin cursivas.

## Recursos gráficos propios (SVG en el código)

1. **Etiqueta de envío:** tiene borde troquelado (muescas en los costados,
   hechas con máscara CSS), código de barras dibujado (decorativo,
   `aria-hidden`) y campos en Plex Mono. Es el rótulo de precio de cada
   tarjeta y la etiqueta del pedido, que se completa sola.
2. **Cinta de embalar:** una banda kraft quieta y un poco torcida, con los
   cortes en zigzag de cuando se arranca del rollo. Cruza tres zonas: entre la
   portada y el catálogo, entre envíos y talles, y en el llamado final.
3. **Caja de cartón:** está en la barra del pedido y se llena por capas. Cada
   capa toma el color de una prenda que sumaste: el bulto se ve como lo que
   realmente lleva. Al llegar al mínimo se cierran las solapas y la cruza la
   cinta.
4. **Sello "LISTO PARA DESPACHAR":** rojo, con textura de tinta de goma
   (filtro SVG). Se estampa en 300 ms al llegar al mínimo por mayor.
5. **Ficha técnica:** ocho dibujos de prenda hechos a mano en SVG, que toman el
   color elegido. Dos más en la guía de talles, con las medidas marcadas.
6. **Etiquetas colgantes kraft numeradas:** los cuatro pasos de "Cómo comprar",
   con el ojal perforado.

## Ritmo

Cada sección tiene una forma distinta:

1. La portada.
2. La cinta.
3. El catálogo, en grilla.
4. Un dato grande solo: el mínimo, "6".
5. Las etiquetas colgantes.
6. Dos tarjetas de envío.
7. La cinta.
8. Una tabla de talles.
9. Instagram.
10. El acordeón.
11. El llamado final con la cinta cruzada.

Ninguna sección usa la fórmula "rayita + etiqueta arriba + título + párrafo".

## Qué la hace distinta de las otras muestras

| Muestra | Cómo es | Leo Ropa |
|---|---|---|
| Adictiva Jeans | Fondo hueso claro, Archivo y DM Sans, rojo de etiqueta de jean y celeste denim | Fondo negro, Saira, kraft de despacho y rojo de sello |
| Perfumerías (Arabia, Santos, Bendito, El Zar, Adonai, JYE) | Claras, Manrope y Sora, lógica de vidriera de frascos | Lógica de despacho: el pedido es un bulto, no un carrito |

`style-nancy` no está en el repositorio ni en Vercel, así que no la pude
mirar. La comparación es contra todas las que sí están.

La interacción "Armá tu bulto" (la caja que se llena, la cinta, el sello y la
etiqueta que se completa) no existe en ninguna otra muestra.
