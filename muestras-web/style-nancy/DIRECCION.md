# Style Nancy · dirección de arte

## Concepto

**La malla en la percha, lista para vender.** La página es un catálogo de mayorista
de mallas: fotos de estudio sobre blanco, cada prenda con su etiqueta colgante, y
un armador de pedido que se maneja con el pulgar.

## De dónde salen los recursos

De lo que se toca en un local de mallas:

- **La argolla dorada** del top asimétrico verde, que une el bretel con la copa.
- **La etiqueta de cartón** que cuelga de la percha, con su agujerito y su hilo.
  Style Nancy ya usa una (rosa, con la "N") en sus calzas: está en sus fotos.
- **La cinta métrica de la modista**, para los talles.
- **La percha**, que en su catálogo aparece en el tankini de bebé.

## Portada

Tipo "catálogo de entrada", como pide el pedido. Una foto grande de producto
sobre el blanco de estudio y, al lado, el título, un solo botón y la regla de
talles. Abajo de la foto van cuatro círculos de color (esmeralda, amarillo, floral
y negro). Al tocarlos, la foto cambia con un fundido corto y cambia el epígrafe,
que dice qué prendas son, con sus talles y su precio. En el celular los círculos
van en una columna al costado de la foto, para que el título entre en la primera
pantalla.

## Paleta y por qué

| Variable | Color | Por qué |
|---|---|---|
| `--estudio` | `#FAFAF8` | El blanco de sus fotos de estudio: las fotos se funden con el fondo. |
| `--tinta` | `#141414` | El negro de la strapless. Textos, botones principales y bandas. |
| `--esmeralda` | `#0E6B52` | El verde de la asimétrica. Precios, chips activos, pedido y tramo de talles especiales. |
| `--limon` | `#F2CF4A` | La bikini con volados. Solo en la etiqueta "Nuevo ingreso" y en el cursor de la regla de la portada. |
| `--argolla` | `#B8913A` | El dorado de la argolla. Solo en líneas finas: la argolla, el hilo de las etiquetas y las marcas de la cinta métrica. Nunca en texto. |
| rosa de su logo | `#E4B0B0` | Su logo real (el círculo rosa de "Style by Nancy"). Aparece una sola vez, en el pie, con el logo. Reemplaza al coral opcional: es el color de la marca, no de una prenda. |

Sin gradientes, sin crema con marrón y sin sombras de tarjeta flotante. Las
tarjetas se separan por aire y por una línea de 1 px.

## Tipografías y por qué

- **Títulos: Noto Serif Display, condensada al 75 %, en 500 y 600.** Es una
  didona de alto contraste, como pedía el pedido ("de revista de moda").
  **Cambio respecto del pedido:** se propuso Bodoni Moda, pero `elzar-perfumeria`
  ya la usa en sus títulos, y esta muestra no se puede parecer a otra de la
  carpeta. La versión condensada tiene el mismo origen didona y se ve de catálogo
  de moda. Además, en el celular entra el título de la portada en tres líneas sin
  achicarlo. Interletrado negativo en los tamaños grandes, nunca en cursiva.
- **Texto e interfaz: Hanken Grotesk, en 400, 500 y 600.** Grotesca de lectura
  clara en tamaños chicos, con números tabulares (`tabular-nums`) en precios,
  talles y cantidades. Así las columnas del pedido no bailan.
- Escala de 6 tamaños con `clamp()`, `text-wrap: balance` en títulos y `pretty`
  en párrafos, líneas de 60 a 70 caracteres.

## Recursos gráficos propios (SVG y CSS dentro del código)

1. **La argolla.** Un aro dorado de trazo fino. Une los cuatro pasos de "Cómo
   comprar" como si fuera el bretel que pasa por ella. Es el indicador de progreso
   del pedido por mayor y se cierra cuando llegás al mínimo. También es la viñeta
   de las listas importantes y separa "Style" de "Nancy" en el logotipo.
2. **La etiqueta colgante.** Las etiquetas ("Nuevo ingreso", "Talles especiales",
   "Más pedida") cuelgan de un hilo desde el borde de la foto, con el corte en las
   esquinas y el agujerito. Los precios van en una etiqueta horizontal de precio,
   con el agujero a la izquierda.
3. **La regla de talles como cinta métrica.** Va del 1 al 10 de punta a punta, con
   marcas finas, y el tramo de talles especiales en esmeralda. Está en la portada
   y en la guía. En la portada es un link a la guía de talles. Para ver lo que hay
   en un talle, el catálogo tiene su propio selector "Talle" al lado del buscador:
   diez tramos de 30 px en un celular quedaban por debajo de los 44 px que pide
   el pedido para tocar.
4. **El dibujo de medidas.** Una silueta de línea fina, sin rasgos y de
   proporciones comunes, con las cuatro medidas (busto, bajo busto, cintura y
   cadera) marcadas como la cinta alrededor del cuerpo.

## Qué la hace distinta de las otras muestras

- Es la única de la carpeta con fondo blanco de estudio puro. Las demás usan
  crema o hueso (`#fbf6ef`, `#faf7ef`, `#F4F2EE`…).
- Es la única con acento verde esmeralda y amarillo limón. Adictiva usa denim y
  negro; las perfumerías, azul marino, bordó, verde botella o negro.
- Tiene una tipografía didona condensada que no usa ninguna otra muestra. Adictiva
  usa Archivo ancho, Big Shoulders Stencil y DM Sans.
- La portada no es una foto a sangre con texto encima. Es una lámina de catálogo:
  foto con epígrafe, muestrario de colores y cinta métrica.
- El catálogo respeta cómo vende ella: **top y bombacha por separado**, cada uno
  con su talle y su precio (así figura en su catálogo de WhatsApp). Cuando las dos
  piezas comparten foto, van juntas en una sola tarjeta de "conjunto".

## Decisiones tomadas con el catálogo real

- Nombres, talles y precios por mayor salen de su catálogo de WhatsApp (video del
  12/12/2026). Los nombres descriptivos de los conjuntos van marcados [CONFIRMAR].
- Sus talles son numéricos (del 1 al 10), no S-M-L. La regla y la guía usan esos.
- Los precios por menor no figuran en su catálogo: son de ejemplo y lo dice la cinta.
- No se usan fotos de playa (pueden ser personales), fotos con chicas menores ni
  fotos que parecen generadas con IA. Esas tarjetas muestran el dibujo de la
  prenda y "Foto en camino".
