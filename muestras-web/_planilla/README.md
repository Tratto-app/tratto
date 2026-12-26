# La planilla de productos

Cada página de muestra trae su planilla, en la misma dirección: `https://<negocio>.vercel.app/gestion`.
Desde el celular, el negocio cambia precios, marca lo que se terminó, sube fotos, agrega o saca productos,
sube todos los precios de una vez y pone un aviso. Se ve al instante en la página, sin volver a publicar nada.

Cualquiera puede abrir `/gestion` y ver la lista; para cambiar algo hace falta el **link privado** del negocio
(`/gestion#editar=…`). La lista de todas las páginas, con sus links privados y los mensajes de WhatsApp listos,
está en `/mis-paginas` del servicio y se abre solo con la clave maestra.

## Dónde vive cada cosa

- Las páginas siguen en Vercel, son archivos fijos y andan aunque la planilla no responda: muestran lo último que traían.
- La planilla es un solo servicio de Cloudflare (`planilla-tiendas`), gratis: guarda los productos y las fotos de cada
  negocio por separado. Topes gratis: 100.000 visitas por día y 5 GB en total.
- El `vercel.json` de cada página manda `/gestion`, `/t/…` y `/api/…` a ese servicio. Por eso una mejora en la planilla o
  en la tienda se publica **una vez** y llega a todas las páginas.
- El servicio le pide a Vercel que no guarde los archivos de `/t/` (`Vercel-CDN-Cache-Control: no-store`). Si los guarda, le da a
  todos la primera copia comprimida que pasó, y un celular que no entiende ese formato se queda sin la tienda (pasó el 25/12/2026).

| Archivo | Qué es |
| --- | --- |
| `public/gestion.html`, `public/t/planilla.*` | La planilla |
| `public/t/tienda.*` | Lo que ve el cliente en las páginas del generador: precio, talles, pedido por WhatsApp |
| `public/mis-paginas.html`, `public/t/mis-paginas.*` | La lista privada de todas las páginas |
| `public/t/comun.js` | Las reglas que comparten todos (precios, talles, stock) |
| `src/index.js`, `src/catalogo.js` | El servicio: guardar, validar, deshacer, fotos |
| `conexion-perfumerias.js`, `paginas-a-mano.json` | Las seis perfumerías con tienda propia, conectadas a la planilla |

Las páginas de `_generador/negocios/` pueden pedir tres cosas más: `medida` (la planilla y la tienda hablan de medidas
en vez de talles), `modo: "consulta"` (el cliente arma una consulta de precio en vez de un pedido) y `opcion` (cómo se
llama lo que se elige además de la medida, por ejemplo «Terminación»). La compra mínima la carga el negocio en su
planilla, junto con la venta por mayor y el aviso.

## Claves

La clave maestra **no está en este proyecto** (es público) ni se escribe en ningún lado que se suba. `wrangler.toml` tiene
solo su huella. La clave de cada negocio sale de la maestra y de su nombre corto. Para anular un link privado, subile
`"clave_version": 2` al negocio en `_generador/puestos.json` (o en su archivo de `_generador/negocios/`) y volvé a darlo de alta.

## Cómo se usa

```bash
# publicar el servicio (después de cambiar algo de esta carpeta)
wrangler deploy

# dar de alta páginas nuevas o cambios del generador; lo que ya cargó un negocio no se toca
PLANILLA_MAESTRA=<archivo con la clave maestra> python3 scripts/alta.py [slug ...]
```

Para probar en la computadora: `wrangler dev --port 8787 --var MAESTRA_HASH:<huella de una clave de prueba>` y
`node scripts/servidor-local.mjs 3000`, que imita a Vercel (`http://<negocio>.localhost:3000`). Después:

```bash
node scripts/pruebas-api.mjs http://127.0.0.1:8787 <clave de prueba>
PLANILLA_MAESTRA=<archivo> node scripts/pruebas-navegador.cjs   # recorridos de una persona, en celular y computadora
node scripts/revisar-paginas.cjs                                # abre todas las páginas y arma un pedido en cada una
```
