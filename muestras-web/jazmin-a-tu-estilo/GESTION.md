# Planilla de productos de Jazmín a tu estilo

Desde el 22/12/2026 la dueña carga y cambia sus productos desde
**https://jazminatuestilo.site/gestion**, con el enlace de edición. Es la misma
idea que la gestión de Artu Accesorios, con los productos de Jazmín.

Desde la planilla puede:

- cargar un producto nuevo con hasta 8 fotos sacadas del celular;
- cambiar nombre, precio por prenda, precio suelta, talles, colores, estampado y descripción;
- poner una oferta con fecha de inicio y de fin (la tienda muestra el precio de antes tachado);
- marcar stock: con 0 aparece «Agotado», al final del catálogo, y no se puede sumar al pedido;
- ocultarlo sin borrarlo, o eliminarlo;
- buscar, filtrar y descargar la lista para Excel.

Los cambios se ven en la tienda en un minuto como mucho.

## El enlace de edición

Es `https://jazminatuestilo.site/gestion#editar=<clave>`. La clave **no está en
este repositorio** porque es público: se le pasó a la persona por el chat el
22/12/2026. En Vercel solo está su huella SHA-256, en la variable sensible
`JAZMIN_EDITOR_HASH` del proyecto `jazmin-a-tu-estilo`.

Sin la clave, `/gestion` muestra la lista publicada, solo para leer.

Si la clave se pierde o se filtra, se cambia así:

1. Clave nueva: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` (43 caracteres).
2. Huella: `printf %s '<clave nueva>' | sha256sum`.
3. En Vercel, reemplazar el valor de `JAZMIN_EDITOR_HASH` por la huella y volver a publicar producción.
4. El enlace viejo deja de andar. Pasar el nuevo solo por chat, nunca a un archivo del repo.

## Dónde quedan los datos

En un Blob privado de Vercel del proyecto (`jazmin-a-tu-estilo-catalogo`):

- `catalogo/productos.json`: los productos de la tienda de verdad. También guarda los eliminados.
- `catalogo/fotos/<sha256>`: las fotos que se suben desde la planilla.
- `pruebas/...`: lo mismo para las vistas previas de Vercel, así las pruebas no tocan la tienda.

Mientras nadie guardó nada, se usa `lib/catalogo-inicial.json`: los 25 productos
de su catálogo de WhatsApp al 21/12/2026 (los mismos de `PRODUCTOS.md`).

## Archivos

| Archivo | Qué hace |
|---|---|
| `public/index.html` | La tienda. Trae adentro el catálogo con que se armó y lo muestra enseguida; después pide `/api/catalogo` y, si cambió algo, lo reemplaza. Sin conexión sigue andando con el de adentro. |
| `public/gestion.html`, `gestion.js`, `gestion.css` | La planilla. Achica las fotos en el celular antes de subirlas (1200 × 1600 y una chica de 600 × 800, en WebP). |
| `public/catalogo-comun.js` | Lo que comparten la planilla y el servidor: categorías, talles, colores y fechas. |
| `api/catalogo.js` | Público: solo los productos publicados, con la oferta del día ya aplicada. |
| `api/gestion.js` | Con la clave: leer todo, guardar, eliminar y subir fotos. Solo acepta pedidos desde la misma página. |
| `api/foto.js` | Sirve las fotos subidas. |
| `lib/` | Validaciones, guardado con control de cambios simultáneos, acceso con la clave y rutas. |

## Reglas

- El precio por prenda es obligatorio. La docena (o media docena) se calcula: 12 × (o 6 ×) el precio por prenda, o el de oferta mientras dure.
- Las fechas de las ofertas son de Buenos Aires.
- Si dos personas (o dos pestañas) cambian el mismo producto a la vez, la segunda recibe un aviso y no pisa el cambio de la primera.
- Desde la planilla no se cambian las tres fotos de la portada, los textos de la página ni los datos del negocio (WhatsApp, puesto, envíos y pago): eso está en el código. Para rearmar `public/index.html` se usa el armador de la muestra; si se rearma, `lib/catalogo-inicial.json` sale del mismo catálogo.

## Pruebas

Se probó en local con un Blob falso (no está en el repo): el servidor (permisos,
validaciones, ofertas, agotados, fotos y cambios simultáneos), la planilla en el
navegador (escritorio y celular, fotos de celular, CSV) y la tienda con el
catálogo al día (precio nuevo, producto nuevo con foto, oferta, agotado, oculto,
eliminado, pedido guardado y conexión lenta o caída). Las 128 pruebas de la
tienda de antes siguen dando bien.

## Guía para la clienta

`entrega/guia-planilla.pdf`: paso a paso en tamaño celular (entrar, cambiar un
precio, cargar un producto, ofertas, agotados, ocultar o eliminar, ver la
tienda y qué hacer con cada aviso), con capturas de la planilla sacadas en
local, sin tocar la tienda. No tiene el link de edición: el link se manda
aparte, por WhatsApp. No se publica en la página (está en `.vercelignore`).
