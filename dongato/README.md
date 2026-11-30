# Don Gato Veterinaria & Pet Shop — página de muestra

Página para mostrarle al dueño de Don Gato (Calle 12 N° 4842, Berazategui) cómo
quedaría su sitio. Pensada para el celular.

```
dongato/
├── index.html            la página (CSS y JavaScript adentro)
├── logo.png              logo tal cual lo usan (recortado de su perfil)
├── og.jpg                imagen para la vista previa al compartir el link
├── favicon.png, apple-touch-icon.png
├── fotos/                productos (de sus historias destacadas de Instagram),
│                         6 fotos de su grilla y 8 de Pexels para los EJEMPLO
├── dongato-muestra.html  todo en un solo archivo, para mandar por WhatsApp
├── tools/archivo-unico.py  arma dongato-muestra.html
└── tests/e2e.mjs         89 chequeos con Playwright
```

## Dónde se cambia cada cosa: la planilla

Don Gato edita todo en Google Sheets, sin tocar código:
**Don Gato · Catálogo de la página**
https://docs.google.com/spreadsheets/d/1BUxUclA6LWQ9ZOf9JwRdwXOTVpNbp9-7ZGWlQTTuH7k/edit
(carpeta de Drive «Don Gato · Página web», cuenta trattoapp1, compartida «cualquiera con
el link puede ver»; para que Don Gato edite hay que compartirla con su Gmail como editor).

| Pestaña | Qué cambia en la página |
|---|---|
| Productos | El catálogo (código, nombre, marca, especie, categoría, presentación, precio, precio anterior, foto, etiqueta, destacado, visible). |
| Precios | Pegan código + precio de su sistema y pisa el precio de Productos. |
| Promos | Una promo por renglón, con fechas Desde/Hasta. |
| Portada | Título, subtítulo, foto, color o foto de fondo. |
| Negocio | WhatsApp, horarios, envío, formas de pago, urgencias. |
| Servicios | Servicios de la veterinaria (Mostrar Sí/No). |

Cómo llega a la página: `api/catalogo.js` (función de Vercel) baja las pestañas como CSV,
`api/_lib.js` las convierte (precios con formato argentino, links de Drive, especie y
categoría adivinadas por el nombre si vienen vacías) y Vercel guarda la respuesta 60 s.
La página guarda el último catálogo en el navegador: abre al instante y, si Google no
responde, muestra lo último que vio. Las fotos de Drive pasan por `api/foto.js`.

## Excel base de Don Gato (`/subir`)

Don Gato maneja un Excel base (Código, Rubro, Descripción, Marca, Costo, Precio, y la
columna Especie que suman) que también cargan en su sistema. Para la página lo suben en
**dongatobegui.vercel.app/subir** con la clave (variable `SUBIR_CLAVE` en Vercel):

- El archivo se lee en el navegador (SheetJS). **La columna Costo no sale de la compu.**
- Muestra un resumen antes de publicar: productos, precios que cambian, nuevos, los que salen,
  códigos repetidos; si el archivo trae muchos menos productos que lo publicado, pide confirmar.
- `api/subir.js` lo guarda en el Blob privado `dongato-catalogo` (`catalogo/base.json`) y
  guarda la versión anterior (`catalogo/anterior.json`) para el botón «Volver a la versión anterior».
- `api/catalogo.js` combina: productos y precios del Excel + lo de la pestaña Productos de la
  planilla con el mismo código (foto, destacado, etiqueta, especie o categoría corregidas,
  Visible = No para ocultar). Productos que están solo en la planilla también se muestran.
- Especie: «Perro», «Gato», «Perro, Gato», «Todas»… Vacía = se adivina por la descripción.

`/revisar` lista los renglones con problemas (sin nombre, precio raro, código repetido).

Si se recrea la planilla: cambiar `PLANILLA` y los `gid` en `api/catalogo.js`
(o la variable de entorno `PLANILLA_ID`). `tools/armar-planilla.py` arma el Excel inicial.

El bloque JSON-LD del `<head>` (lo que lee Google) repite dirección, teléfono y horarios:
si cambian, actualizarlo también.

## Probar

```bash
cd dongato && python3 -m http.server 8765        # en una terminal
node dongato/tests/lib.test.js                   # funciones que leen la planilla
node dongato/tests/e2e.mjs                       # página (con datos guardados de la planilla)
REAL=1 BASE=https://dongatobegui.vercel.app/ node dongato/tests/e2e.mjs   # sitio publicado
python3 dongato/tools/archivo-unico.py           # rearma dongato-muestra.html
```

## Pendiente de Don Gato ([COMPLETAR] en el código)

1. Precios de todos los productos (y precio anterior si hay ofertas).
2. Lista de su catálogo de WhatsApp con fotos, presentaciones y kilos.
3. Zona de envío y monto mínimo para el envío gratis (si hay).
4. Hasta qué hora se toman pedidos para entregar en el día.
5. Formas de pago.
6. Si atienden urgencias y con qué número.
7. Qué servicios hacen además de consultas, vacunación y desparasitación.
8. Qué venden de farmacia.
9. Productos reales de aves, roedores, peces y otros (hoy hay 8 EJEMPLO).
10. Fotos de Royal Canin seco, comedero de acero y cuello inflable.
11. Vigencia de la promo del mes.
12. Confirmar los días y horarios (salen de su historia "Nuestros horarios").
13. Código postal (WhatsApp dice B1866; Google, B1880/B1884).
14. Dominio propio (hoy está en https://dongatobegui.vercel.app).
