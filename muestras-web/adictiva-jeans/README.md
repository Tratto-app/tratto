# Gestión del catálogo de Adictiva Jeans

La tienda lee el catálogo de `/api/catalogo` al abrirse, al regresar a la pestaña y cada 45 segundos mientras esté visible. Antes de abrir WhatsApp vuelve a comprobar los precios y las cantidades. El pedido por WhatsApp queda sujeto a la confirmación de Adictiva.

## Uso del panel

- Abrí `/panel` y entrá con la contraseña. La primera vez usá el enlace de activación para elegir una. El código del enlace vence a los siete días y funciona una vez.
- En **Productos**, elegí **Agregar producto** o **Editar**. Completá el nombre, talles, precios y fotos. Cada color tiene sus propias fotos y su propio stock por talle. Guardá con estado **Publicado** para que aparezca en la tienda.
- Para retirar un producto, guardalo **De baja**. Podés volver a publicarlo conservando la ficha. Para agotar una variante, poné **0** en el stock del talle y color. Dejá el campo vacío si Adictiva confirma stock por WhatsApp. Abrir WhatsApp no descuenta unidades.
- En **Promociones**, elegí un importe o porcentaje, los precios a los que aplica (por mayor, por menor o de WhatsApp) y las fechas, si corresponde. Podés seleccionar productos o dejar la promo para todo el catálogo. La tienda aplica el descuento que deja el mejor precio. Desmarcá **Promoción activa** para darla de baja.
- Los precios de referencia del video respetan las categorías **por curva**, **a elección** y **precio publicado**. Cargá los precios por mayor y por menor cuando estén confirmados para habilitar el pedido directo y sus promociones.

## Proyecto y almacenamiento

El proyecto de Vercel publica únicamente esta carpeta. `npm ci && npm run build` genera los archivos públicos en `dist`; las funciones de `api/` usan el almacenamiento Blob privado conectado al proyecto. En el primer guardado se escribe una copia editable de `lib/catalogo-inicial.json`. Los guardados comparan la revisión para detectar cambios de otra pestaña y evitar sobrescrituras. La carga de fotos usa archivos nuevos para que los reemplazos se vean sin esperar a que caduque la caché anterior.

El enlace de activación se construye con `/panel#activar=...`. El proyecto guarda el SHA-256 del código en `CATALOG_SETUP_HASH`, su vencimiento en milisegundos en `CATALOG_SETUP_EXPIRES` y una clave aleatoria distinta en `CATALOG_SESSION_KEY`. Para recuperar el acceso, configurá un código nuevo y su vencimiento en producción y redesplegá. La activación nueva reemplaza la contraseña anterior e invalida sus sesiones. Compartí el código de activación solo con quien gestiona el catálogo.
