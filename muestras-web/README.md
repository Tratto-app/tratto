# Muestras web para clientes

Páginas de muestra del negocio de páginas web (aparte de Tratto). Cada carpeta es
un proyecto de Vercel con raíz `muestras-web/<proyecto>` y se publica en
`https://<proyecto>.vercel.app`. No se sirven desde el dominio de Tratto
(`.vercelignore` de la raíz) ni entran al mapa del código (`.graphifyignore`).

| Carpeta | Negocio | Dirección |
|---|---|---|
| arabia-perfum | Arabia Perfum (Lanús) | https://arabia-perfum.vercel.app |
| jye-internacional | JYE Internacional (Once) | https://jye-internacional.vercel.app |
| bendito-perfume | Bendito Perfume (Río Cuarto) | https://bendito-perfume.vercel.app |
| elzar-perfumeria | El Zar Perfumería (Tucumán) | https://elzar-perfumeria.vercel.app |
| santos-perfumes | Santos Perfumes (Rosario) | https://santos-perfumes.vercel.app |
| adonai-parfum | Adonai Parfum (Lanús Este) | https://adonai-parfum.vercel.app |
| adictiva-jeans | Adictiva Jeans (Flores) | https://adictiva-jeans.vercel.app |
| pasteleria-de-laurita | La Pastelería de Laurita (CABA) | https://pasteleria-de-laurita.vercel.app |
| jazmin-a-tu-estilo | Jazmín a tu estilo (La Salada) | https://jazminatuestilo.site (sitio entregado, con planilla de productos en /gestion; también https://jazmin-a-tu-estilo.vercel.app) |

Son páginas compiladas (HTML, CSS y JS adentro, fotos en `img/`). Llevan la cinta
"Página de muestra" con vencimiento el 16/12/2026 y `noindex` para que Google no
las muestre (la de Laurita vence el 30/12/2026). La de Jazmín a tu estilo ya es su sitio definitivo, en su dominio jazminatuestilo.site: sin cinta ni vencimiento, y con `noindex` solo en las direcciones de Vercel. Además tiene una planilla para que la dueña cargue productos, precios, ofertas y stock (archivos en `public/`, `api/` y `lib/`; ver `jazmin-a-tu-estilo/GESTION.md`). Su enlace de edición no va al repo. Precios de ejemplo; logos provisorios. Adonai Parfum va con su
logo, sus fotos y sus precios por menor reales (sacados de su catálogo de
WhatsApp); solo el precio por mayor es de ejemplo.

## Números de posibles clientes

Cómo se consiguen y qué se revisa: `muestras-web/prospeccion/METODO.md`. Ahí también
están las listas de ya contactados, descartados y reservas, que se actualizan en cada
entrega.
