# Fotos que faltan · Leo Ropa

Lo arma `node scripts/revisar-fotos.mjs` (desde `muestras-web/leo-ropa`). Volvé a correrlo cada vez que agregues fotos.

## Fotos descartadas

| Foto | Motivo |
|---|---|
| Foto de perfil de Instagram | Tiene logo ajeno, reemplazar |
| Las fotos del video de historias del 12/12 (remeras, conjuntos, zapatillas, ojotas y jeans) | Tiene logo ajeno, reemplazar. Todas las prendas tienen estampas o etiquetas de otras marcas |

Ninguna se usó en la página. Hacen falta fotos propias: prendas lisas o con diseños de Leo Ropa, sin logos ni etiquetas de otras marcas.

## Cómo tienen que venir

- En 4:5 (vertical), con la prenda entera, sobre fondo liso.
- Dos por color: de frente y de espalda. La segunda aparece al pasar el mouse.
- Cada una en dos tamaños, en `img/`: `nombre-640.webp` (640 px de ancho) y `nombre-grande.webp` (1600 px).
- Después se escribe el nombre (sin `-640.webp`) en `fotos: [...]` del color, en `PRODUCTOS`, arriba de todo en `index.html`.

## Prendas y colores sin foto (18)

| Prenda | Color | Nombre de los archivos |
|---|---|---|
| Remera de algodón | Negro | `remera-algodon-negro-1` (frente) y `remera-algodon-negro-2` (espalda) |
| Remera de algodón | Blanco | `remera-algodon-blanco-1` (frente) y `remera-algodon-blanco-2` (espalda) |
| Remera de algodón | Rojo | `remera-algodon-rojo-1` (frente) y `remera-algodon-rojo-2` (espalda) |
| Conjunto remera y short | Negro | `conjunto-remera-short-negro-1` (frente) y `conjunto-remera-short-negro-2` (espalda) |
| Conjunto remera y short | Gris melange | `conjunto-remera-short-gris-1` (frente) y `conjunto-remera-short-gris-2` (espalda) |
| Jean con roturas | Negro gastado | `jean-roturas-negro-gastado-1` (frente) y `jean-roturas-negro-gastado-2` (espalda) |
| Jean con roturas | Azul gastado | `jean-roturas-azul-gastado-1` (frente) y `jean-roturas-azul-gastado-2` (espalda) |
| Remera oversize | Negro | `remera-oversize-negro-1` (frente) y `remera-oversize-negro-2` (espalda) |
| Remera oversize | Blanco | `remera-oversize-blanco-1` (frente) y `remera-oversize-blanco-2` (espalda) |
| Remera oversize | Gris melange | `remera-oversize-gris-1` (frente) y `remera-oversize-gris-2` (espalda) |
| Short de rústico | Negro | `short-rustico-negro-1` (frente) y `short-rustico-negro-2` (espalda) |
| Short de rústico | Gris melange | `short-rustico-gris-1` (frente) y `short-rustico-gris-2` (espalda) |
| Bermuda de jean | Negro gastado | `bermuda-jean-negro-gastado-1` (frente) y `bermuda-jean-negro-gastado-2` (espalda) |
| Bermuda de jean | Azul gastado | `bermuda-jean-azul-gastado-1` (frente) y `bermuda-jean-azul-gastado-2` (espalda) |
| Jogger cargo | Negro | `jogger-cargo-negro-1` (frente) y `jogger-cargo-negro-2` (espalda) |
| Jogger cargo | Verde militar | `jogger-cargo-verde-1` (frente) y `jogger-cargo-verde-2` (espalda) |
| Buzo canguro | Gris melange | `buzo-canguro-gris-1` (frente) y `buzo-canguro-gris-2` (espalda) |
| Buzo canguro | Negro | `buzo-canguro-negro-1` (frente) y `buzo-canguro-negro-2` (espalda) |

## Otras fotos

- **Portada:** falta. Va la prenda más fuerte, en 4:5. Nombre sugerido: `portada`. Se carga en `CONFIG.portada.foto`.
- **Instagram:** faltan 4 a 6 fotos que no estén en la portada y no tengan logos ajenos. Nombres sugeridos: `instagram-1` a `instagram-6`. Se cargan en `CONFIG.instagramFotos`.
- **Logo propio:** falta. Hoy el logotipo está compuesto con letras. Ver el comentario en el encabezado de `index.html`.
