# Cómo conseguir números de posibles clientes para las páginas web

Este es el método que pidió el fundador el 12/12/2026, cuando dijo que estos datos le
sirvieron "hasta mejor" que los que salían de Firecrawl. Usalo cada vez que pida
"números", "contactos" o "potenciales clientes" para las páginas web, como hacemos
siempre.

## Qué negocio buscamos

- **Rubro:** importadoras, mayoristas o fabricantes chicos. Por ejemplo ropa, calzado,
  accesorios, marroquinería, lencería, bazar o tecnología.
- **Zona:** CABA o Provincia de Buenos Aires, sobre todo Flores, Once, Avellaneda y
  La Salada.
- **Instagram:** activo, con publicaciones del último mes.
- **Página:** sin página web propia. Son de los mejores los que tuvieron una tienda
  online y la dejaron suspendida o desactivada (Tienda Nube o Empretienda): ya
  quisieron una página y no la sostuvieron. Un catálogo en Pedix o un Linktree no
  cuenta como página.
- **WhatsApp:** número visible en el perfil, en el botón de contacto o en las
  publicaciones.
- **Contacto previo:** que no esté en `ya-contactados.txt` ni en `descartados.txt`.

## De dónde salen (lo que hace la diferencia)

No se buscan palabras como "importadora" o "mayorista": eso trae revendedores,
cuentas muertas y gente de otras provincias.

Se arranca por las **cuentas que recorren locales y galerías y etiquetan a cada
negocio que muestran**. Si una de esas cuentas muestra un negocio, ese negocio es
real, mayorista, tiene local en la zona y está activo. Muchos son fabricantes
chicos que nunca hicieron una página.

Cuentas de recorridos que ya funcionaron:

- elyflores.oficial
- tourfloresbynaty
- puntamogotelasalada
- ocean.lasalada
- galeria27demayo.lasalada
- shearim.galerias
- camibeca
- soofiferrara

Si aparece otra cuenta del mismo estilo, sumala a esta lista.

## La mejor fuente gratis: el catálogo de Punta Mogote (21/12/2026)

Punta Mogote (La Salada) publica todos los meses un catálogo oficial en PDF con sus
puestos. Es lo mismo que muestran las cuentas de recorridos, pero sin depender de
Instagram ni de Composio.

- **Dónde:** `https://puntamogote.com.ar/novedades/catalogos/AAAA/MM/indumentaria.pdf`
  y `.../calzado.pdf` (en noviembre de 2026 era `calzado_accesorios.pdf`). La lista
  está en https://puntamogote.com.ar/catalogos/. Su robots.txt lo permite.
- **Qué trae:** una página por puesto con el nombre, el pasillo y el puesto o local,
  la planta, el número con el ícono de WhatsApp y las cuentas de Instagram y TikTok.
- **Por qué es la mejor:** el puesto está activo ese mes, es mayorista de La Salada,
  paga por promocionarse y el número tiene WhatsApp seguro.
- **Cómo leerlo:** el de diciembre son imágenes sin texto. `pdftoppm -r 110` página por
  página, recortar arriba (nombre) y abajo (WhatsApp y cuentas) y leer las tiras con el
  visor de imágenes, 12 por imagen. Leído a 50 dpi coincidió todo con 110 dpi, pero los
  que se entregan se confirman a 110.
- **Después:** cruzar por número, correr `revisar-web.sh` con el nombre sin espacios y
  con cada cuenta, y ordenar así:
  1. los que tuvieron Tienda Nube o Empretienda y la dieron de baja;
  2. los que tienen local (no puesto) o dos locales;
  3. los que tienen Instagram y TikTok activos.
- **El mes siguiente:** bajar el catálogo nuevo y empezar por los puestos que no
  estaban en el anterior.
- Resultado del 21/12: de 59 puestos, 6 ya estaban contactados, 7 tienen tienda online
  activa, se entregaron 13 y 33 quedaron en reservas. Respondieron por lo menos 2
  (Jazmín a tu Estilo y Kamilyes) y se les armó muestra. Los dos habían tenido tienda
  online y la habían dado de baja (una Tienda Nube suspendida y una Empretienda
  desactivada): eso confirma que ese grupo va primero.

### Catálogos de meses anteriores (22/12/2026)

Cuando el catálogo del mes ya se usó, seguí con los de los meses anteriores (están en
la misma lista) y quedate con los puestos que no figuran en el del mes.

- **Leerlo más rápido:** `pdftoppm -r 72 -jpeg` da cada página en su tamaño real
  (1024 x 1460; a más resolución no se ve más). Después,
  `python3 -I muestras-web/prospeccion/catalogo-pm.py tiras ...` arma las tiras de a 12 y
  `... confirmar ...` muestra al doble los números elegidos, para confirmarlos antes de
  entregar. Las instrucciones están arriba de todo en el script.
- **Primero los que salen en dos catálogos:** siguen pagando para aparecer.
- **Tienda abierta y vacía:** hay Tiendas Nube que andan pero tienen los "Producto de
  ejemplo" (siempre los mismos precios: $12.000, $1.220, $3.200...). La abrieron y
  nunca cargaron nada, así que cuenta como sin web y va en el primer grupo, junto con
  las suspendidas. `revisar-web.sh` ahora las marca como VACÍA. Para estar seguro de
  que es del puesto, fijate que el Instagram del pie de la tienda sea el del catálogo.
- **Tienda en arreglo:** si dice "Estamos renovando la tienda", tienen web y la están
  arreglando. Va al final (`revisar-web.sh` la marca como EN ARREGLO).
- **Mismo puesto, otra marca:** el pasillo 6, puesto 2, planta alta salió con tres
  marcas distintas en tres meses (Universo Calzados, Calzados Morena y Mathea). Puede
  ser el mismo dueño, así que no se entregan dos marcas del mismo puesto (antes de entregar,
  `python3 -I mismo-puesto.py pasillo/número/planta` o `--reservas`). Lo mismo con
  números casi iguales (11-2630-5891 de Dulce Mica y 11-2630-5950 de Baby Luu): pueden
  ser de la misma familia.
- **Tiendas de otro lado:** además de las de Brasil, aparecieron tiendas con el mismo
  nombre de Tucumán (código 381) y de Mar del Plata (223). Fijate el teléfono del pie.
- Resultado del 22/12: de 133 páginas de octubre y noviembre salieron 63 puestos que no
  estaban en diciembre. De esos, 10 ya estaban en las listas, 3 tienen tienda que anda,
  se entregaron 15 y 35 quedaron en reservas. De los 15, 13 tuvieron tienda y la
  dieron de baja o la dejaron vacía; en los otros 2 hay una tienda con su nombre, pero
  no se sabe si es suya. Anotar acá cuántos sirvieron.
- **Mismo negocio, otro número:** en los catálogos viejos algunos ya contactados salen
  con otro número (The Prins, Creaciones Casandra, Lugui, Arcoiris). El cruce por número
  no los agarra: cruzá también por nombre y puesto, y anotá el número nuevo para no
  volver a escribirles.
- **Locales pegados:** "Anexo" (pasillo 5, local 40) está al lado de La Fábrica del Jean
  (local 41). Un nombre así puede ser del mismo dueño: si se entregan los dos, el
  segundo va como dudoso.
- **Más tiendas con el mismo nombre que no son suyas:** de La Pampa (2954), Corrientes
  (379), la Costa Atlántica (2257) y España. Una Empretienda también puede decir "Tienda
  bloqueada": cuenta como dada de baja.
- Resultado del 23/12: de los catálogos de abril a agosto (145 páginas) salieron 59
  puestos que no estaban en las listas ni en los catálogos de octubre a diciembre. Se
  entregaron 15, todos con tienda online dada de baja, suspendida o vacía; 43 quedaron en
  reservas y 1 en descartados (sin número). Los de julio (día del niño) y abril
  (accesorios) figuran en la lista pero ese día no bajaron: la web mostraba una página de
  espera ("One moment, please...") en vez del PDF. Es una protección contra robots: no
  forzarla, probar otro día. Para otros días quedan los de enero y febrero de 2026 y los
  de 2025. Anotar acá cuántos sirvieron.
- Muestras armadas para los 15 del 23/12 (`muestras-web/_generador/`): una página por
  puesto con las fotos de su página del catálogo, recortadas y con los precios viejos
  tapados por "Consultá". Para sumar puestos: agregarlos en `puestos.json`, correr
  `python3 generar.py <carpeta de páginas> <slug ...>`, `node og.cjs <slug ...>`,
  `python3 etiquetas.py <slug ...>`, `python3 generar.py --solo-html <slug ...>` y
  `_planilla/scripts/alta.py <slug ...>` (con la clave maestra), y publicar cada carpeta en
  Vercel como las otras muestras. Siempre con los nombres: sin ellos, y con una carpeta de
  páginas incompleta, `generar.py` vuelve a recortar fotos que ya están bien. Vercel gratis
  deja publicar 100 veces por día, y cada subida al proyecto gasta 5.
- Cuarta tanda (24/12/2026): 16 puestos más de las reservas, con su muestra ya publicada.
  Ese día bajaron los catálogos de abril (calzado), mayo (indumentaria) y junio (abrigos);
  los de agosto, octubre y diciembre mostraban la página de espera, así que no se tocaron.
  Si la detección confunde el color de los precios con el de la ropa (ropa rosa con
  precios celestes, jeans con precios lilas, una remera gris con precios naranjas), en la
  fuente va `"etiqueta": "celeste"` (o lima, naranja, lila). No se arman muestras con
  productos de marcas o personajes con licencia: Biankyteens quedó sin muestra porque el
  pantalón de la foto principal tiene las tres tiras de una marca, y a Elisa Calzados se le
  sacaron las pantuflas de un personaje.
- Quinta tanda (24/12/2026): Sister Style, Yuma, Roan y Celzur, de los mismos catálogos.
  GC Importados quedó afuera porque la campera de la foto principal tiene el logo de una
  marca deportiva; Wene, porque sus productos chicos se pisan con los precios y no se
  pueden recortar bien. A Celzur se le sacó el sweater a rayas celestes y blancas con
  "Argentina" bordado. El número de Roan empieza con 4: si WhatsApp no lo encuentra, es un fijo.
- Sexta tanda (24/12/2026): cuando no se puede bajar un catálogo nuevo, sirven los viejos que sí
  bajan. El de abril trae el texto (`pdftotext`), así que se cruzaron sus números con las reservas
  de octubre a diciembre: salieron Calzados AN, Mathea, Ro & Dai, Calzados Morena, TYM, Calzados
  PYS y Creaciones Sayly, y se armaron con esas fotos (ubicación del catálogo más nuevo). Calzados
  Vanely y Piscis ya estaban contactados por su Instagram; Piscis además vende zapatillas con la
  "S" de una marca. A PYS se le sacaron unas zapatillas con tres tiras y otras con dibujos de
  personaje. Con el tema oscuro (`sport`), `acc_soft` va oscuro y `acc_text` claro, y conviene
  fijar `dark` con el color de la marca (si no, la cinta de arriba queda azul). La tarjeta de
  WhatsApp ahora dice "Puesto" cuando el puesto tiene `"tipo": "puesto"`.
- Séptima tanda (24/12/2026): se cruzaron los catálogos de mayo y junio con las reservas y
  salieron Laika, Merce Importados, Luz Jeans, Pantera Jean y AC Kids. Quedaron sin muestra
  La García Rock (remeras de bandas con el nombre y la cara del Indio Solari), M.R. Sport y Agua
  Azul (la foto principal es un buzo con el sol de Argentina), Me Gusta (una sola foto, con la otra
  campera encimada) y Baby Luu (número casi igual al de Dulce Mica). Error de la sexta tanda: Mathea
  y Calzados Morena se entregaron aunque comparten puesto con Universo Calzados, porque el cruce se
  hizo solo por número. Desde ahora también se cruza el puesto con `mismo-puesto.py`. Por lo mismo,
  de Calzados PYS y Creaciones Sayly (en abril compartían el local 34) se manda una sola.
  luz-jeans.vercel.app respondió 403 una vez, así que se usó luz-denim (su TikTok). En las capturas
  de celular, una imagen grande puede salir en blanco porque carga al bajar: en la página se ve bien.
  Con eso se terminaron los catálogos bajados (abril, mayo y junio). Las 58 reservas de Punta
  Mogote que quedan salen de los catálogos de diciembre (30), octubre y noviembre (26) y julio y
  agosto: si la web sigue con la página de espera, la persona los baja desde el celular y los sube
  al chat o a Drive, y se arman igual (`catalogo-pm.py` y `generar.py`).

## Fábricas y mayoristas con una página gratis (24/12/2026)

Negocios que ya se hicieron una página gratis en Wix (`<usuario>.wixsite.com`) o Google Sites. Ya
saben que la necesitan, la que tienen suele ser floja y trae sus fotos, sus productos y su WhatsApp,
así que la muestra sale completa.

1. **Buscar** en `wixsite.com` y `sites.google.com` por rubro y zona ("fábrica de muebles a medida
   Quilmes WhatsApp", "ropa de mujer por mayor Flores"). `python3 -I paginas-gratis.py <carpeta> <url…>`
   las lee y resume: última vez que la tocaron, WhatsApp, zona, fotos y productos. En Wix la fecha que
   vale es la de las páginas; la de los productos cambia sola.
2. **Antes de armar nada, ver si ya tiene otra página.** `revisar-web.sh` con todas las formas de su
   nombre (gogobe, gogobeindumentaria, gogobemayorista) y mirar si `<nombre>.vercel.app` ya está
   ocupada. El 24/12 se armaron dos muestras de más por mirarlo al final: Distribuidora EyC ya tenía
   página nueva y Borgia vende por Tiendanube.
   Suma puntos un dominio comprado con un cartel de "Estamos preparando algo" (Lerual) o una tienda
   suspendida con su nombre (SC Muebles).
3. **Cruzar** el número con las listas, como siempre.
4. **Armar la muestra:** un archivo en `_generador/negocios/<nombre>.json` y después `negocios.py`,
   `og.cjs` y `_planilla/scripts/alta.py`. Solo va lo que el negocio dice en su página: nada de
   reseñas, plazos ni precios inventados. Afuera las fotos con marcas o personajes ajenos, los nombres
   de vendedores y los mails con el nombre de una persona. Si una foto no baja (error 403), se saltea.
5. Descartado como fuente: Pedix. Sus condiciones prohíben usar lo que publican sus tiendas sin permiso.

Primera tanda (24/12/2026): Gogobe, La Nuova Casa, SC Muebles, Lerual y Burton. Anotar acá cuántos sirvieron.

## Mayoristas de Flores en Google Maps (21/12/2026)

De 98 fichas de mayoristas de ropa, jeans y calzado de Flores, casi todos tienen web
propia que anda. Sirven solo los que la tienen caída o suspendida (el 21/12: Scasso
Jeans y Mica Shoes) y los que no tienen; los demás quedaron en `descartados.txt` y
`reservas.txt`. Para probar las webs en tanda, una línea por web:
`curl -s -L -m 15 -o /dev/null -w "%{http_code}" URL` (000 = no anda).

## Negocios de barrio: Google Maps (18/12/2026)

**No sirvieron.** El fundador dijo el 21/12/2026 "otra vez no sirvieron": los negocios
de barrio (pastelerías, peluquerías, barberías) no sienten que necesitan una página.
Lo que funciona son los mayoristas y fabricantes. Esta sección queda como registro.

Para pastelerías, peluquerías, barberías, estética o veterinarias se usó Google Maps,
gratis y sin iniciar sesión. Rinde más que Linktree porque las reseñas muestran si el
negocio sigue abierto y con clientes.

- **Rubros primero:** los que ya tienen muestra hecha (pastelería: la de Laurita;
  peluquería). De ahí salieron los clientes que respondieron.
- **Buscar** "rubro en localidad" (por ejemplo "pastelería en Banfield") y leer la
  lista. Después abrir la ficha de cada uno, de a poco (de a dos), y cortar si Google
  muestra la pantalla de tráfico inusual. El robots.txt de Google permite
  `/maps/search/` y `/maps/place/`.
- **Sirve si tiene todo esto:**
  - celular: 11 2..., 11 3..., 11 6... o con +54 9 (el 11 4... es fijo y casi nunca
    tiene WhatsApp; el 11 5... y el 11 7... pueden ser cualquiera de los dos);
  - sin web propia (solo Instagram, Facebook, un Linktree o una app de turnos cuenta
    como sin web);
  - la reseña más nueva de los últimos 2 o 3 meses;
  - 30 reseñas o más (menos, solo si el dueño responde reseñas);
  - que no sea cadena.
- **Suma puntos** que el dueño responda reseñas: le importa cómo lo ven en internet.
- **Ojo:** las webs `negocio.site` de Google cerraron en 2024; si figura una, está
  caída (sirve como argumento de venta).
- **Antes de entregar,** buscar el nombre en la web para confirmar que no tenga
  página que no puso en Maps.
- Resultado del 18/12: de 90 fichas salieron 15 para entregar y 37 de reserva. Según
  el fundador (21/12), no sirvieron.

## Paso a paso

Antes de empezar, traé lo último de la rama
(`git fetch origin claude/peaceful-lovelace-hegmm5 && git merge --no-edit FETCH_HEAD`):
hay otro chat que suma a estas mismas listas (ver "Otro chat con las mismas listas").

1. **Reservas primero.** Usá lo que haya en `reservas.txt`.
2. **Etiquetados de las cuentas de recorridos.** Traé las últimas publicaciones de
   esas cuentas y anotá los @ que etiquetan o mencionan en el texto. Algunas
   publicaciones traen también el teléfono escrito.
3. **Filtrar.** Sacá los @ que ya están en `ya-contactados.txt` o en
   `descartados.txt`, y los números que ya figuran en esas listas. Cruzá siempre
   también por número: el 17/12 se repitieron 2 porque las listas viejas tenían solo
   el @. Desde el 18/12 `ya-contactados.txt` tiene todos los números entregados desde
   el 12/12.
4. **Revisar cada uno:**
   1. **Página propia.** Corré `bash muestras-web/prospeccion/revisar-web.sh nombre`
      con el nombre de la cuenta sin puntos ni guiones bajos, más el link de la bio
      si tiene.
      - Una Empretienda desactivada pesa unos 1,9 KB y dice "La tienda se encuentra
        momentaneamente desactivada".
      - Una Tienda Nube suspendida dice "La tienda fue momentáneamente suspendida"
        o "La tienda fue dada de baja".
      - Si el aviso está en portugués ("A loja está temporariamente fora de
        serviço") o la tienda tiene precios en R$, es una tienda de Brasil
        (Nuvemshop) que se llama igual: no cuenta. El 21/12 pasó con Loira, Liz
        Importados, Poma, AC Kids y Dual Shop.
      - Una tienda con nombre genérico ("megusta", "malafama") no cuenta: puede ser
        de cualquiera. El nombre tiene que coincidir con el del negocio completo.
      - Ojo con los dominios de otro negocio que se llama igual: abrí la página y
        fijate que sea de ellos (el 21/12, flormartinez.com.ar era de un showroom de
        Rosario, no del puesto de La Salada).
   2. **Número de WhatsApp.** Puede estar en la bio, en el botón de contacto o en las
      publicaciones.
   3. **Actividad.** Que haya publicado en el último mes.
   4. **Rubro y zona.** Que sea mayorista o fabricante, de CABA o de Provincia.
5. **Anotar lo que no sirve** en `descartados.txt`, con el motivo, para no volver a
   revisarlo: `@cuenta · tiene web`, `· inactivo`, `· sin número visible`,
   `· no es mayorista`, `· fuera de zona`.
6. **Guardar lo que sobra** en `reservas.txt` (`@cuenta · 549... · nota`).
7. **Registrar, antes de entregar.**
   - Sumá los entregados a `ya-contactados.txt` con su número: `@cuenta · 549...`
     (desde el 17/12/2026, para cruzar también por número).
   - Sacá de `reservas.txt` los que se usaron.
   - Hacé el commit y subilo. Si el envío se rechaza porque el otro chat subió algo,
     uní las ramas (las listas se unen solas) y fijate que ningún @ ni número
     entregado haya quedado dos veces en `ya-contactados.txt`. Si quedó, ya lo tomó
     el otro chat: reemplazalo por otro.
8. **Entregar.**
   - Solo los enlaces `https://wa.me/549...`, sin nombres.
   - Separados en "Más seguros" y "Dudosos", con una línea por cada dudoso que diga
     por qué lo es.
   - Si pide separarlos en bloques (por ejemplo 13 y 7), hacelo.
9. **Avisar el gasto.** Al final, decí en una línea cuánto se gastó.

## Otro chat con las mismas listas

Desde el 17/12/2026 hay un segundo chat de Claude Code que trae números con este
mismo método, para otra persona del equipo. Su pedido está en `PEDIDO-OTRO-CHAT.md`.

- Usa solo lo gratis: Linktree, la búsqueda web y `curl`.
- Sube sus cambios a esta misma rama, solo dentro de esta carpeta.
- Si los dos chats suben a la vez, las listas se unen solas (`.gitattributes` con
  `merge=union`).
- Cada uno registra y sube antes de entregar, así el otro ya no los puede tomar.

## Herramientas y gasto

- **Firecrawl no se usa más.** Se terminó el 09/12/2026 y no vuelve, salvo que el
  fundador lo pida (ver `CLAUDE.md`).
- **Composio** cobra de su billetera, con un tope de 1 dólar por día. Las que sirven
  para este método:
  - Publicaciones de una cuenta de recorridos: `GETANYAPI_INSTAGRAM_USER_POSTS`,
    `SCRAPECREATORS_LIST_INSTAGRAM_USER_POSTS` o `GETANYAPI_INSTAGRAM_TAGGED_POSTS`.
  - Perfil (bio, link y cantidad de publicaciones): `SCRAPECREATORS_GET_INSTAGRAM_PROFILE`,
    a 0,001 dólar cada uno.
  - Teléfono y mail del botón de contacto: `GETANYAPI_INSTAGRAM_PROFILE_CONTACT`, desde
    1,75 dólares cada 1.000.
- **Si Composio está en cero,** no se reemplaza por otra herramienta paga. Se usan las
  reservas y se le pasa al fundador el link para cargar saldo:
  https://dashboard.composio.dev/~/org/connect/team/budget?add-funds=true
- **Lo gratis:** la revisión de páginas con `curl`.
- **Sin Composio ni Firecrawl (14/12/2026): Linktree.** Las páginas de Linktree de los
  negocios son públicas y se leen gratis. Muestran el WhatsApp, si tienen web propia y
  la fecha en que las tocaron por última vez, que sirve como señal de que siguen activos
  (no se ve Instagram, así que se toma esa fecha).
  1. Buscar con la búsqueda web limitada a `linktr.ee`, por ejemplo "mayorista Flores
     whatsapp", "La Salada puesto", "fabricantes jeans Flores", "lencería mayorista".
  2. Pasar los usuarios por `python3 -I muestras-web/prospeccion/linktree.py <carpeta
     temporal> usuario1 usuario2 ...`: muestra teléfonos, webs (y si la tienda está
     suspendida o no responde) y la fecha de la última edición.
  3. Sirven los que no tienen web, los que tienen la tienda suspendida o desactivada y los
     que tienen la web caída. Se descartan los de fuera de CABA y Provincia y los que solo
     tienen un link corto de WhatsApp (`wa.me/message/...`), porque no muestra el número.
  4. Cruzar con las listas como siempre.
  5. Resultado: el 14/12 con mayoristas rindió 5 de 15 (el fundador). El 15/12 se probó
     con negocios de barrio (estética, barberías, tatuajes, pastelerías, talleres,
     veterinarias, quintas), que usan apps de turnos o Google Sites en vez de web propia.
     Anotar acá cuántos sirvieron. El 16/12 se mezclaron negocios de barrio (estética,
     peluquerías, salones de fiestas, danza, tatuajes) con fabricantes y mayoristas de
     calzado: de 59 Linktree sirvieron 15, sobre todo porque muchos eran de otras
     provincias o de otros países. Conviene poner el barrio o la localidad en la búsqueda.
  6. Ojo con el nombre repetido: `revisar-web.sh` encuentra webs de negocios homónimos
     (otro país, otra provincia). Abrí la web y fijate que el teléfono o la dirección
     coincidan antes de descartar.
  7. **La fecha de "última edición" engaña (18/12/2026).** Linktree tocó casi todas las
     cuentas entre el 20/08 y el 30/09/2026 (y otra tanda el 29 y 30/10), así que esa
     fecha no dice si el dueño sigue activo. Por eso los del 17/12 rindieron poco: 11 de
     15 no agregaban un link desde 2021 a 2025. Lo que sí sirve es el número de cada
     link, que crece con el tiempo: `python3 -I muestras-web/prospeccion/actividad.py
     <carpeta con los html> usuario1 usuario2 ...` estima cuándo el dueño agregó su
     último link. Sirve si es de los últimos 3 meses.
- **Lo que no se hace:** Instagram sin iniciar sesión muestra la pantalla de login.
  No se esquiva, y tampoco ningún captcha.
- **TikTok, Instagram y Facebook no se usan (21/12/2026).** Su robots.txt no permite
  la entrada de los agentes de Claude: TikTok bloquea a ClaudeBot y a Claude-User,
  Instagram a ClaudeBot y Facebook solo deja `/business`. Nada de `curl` a perfiles ni
  a oEmbed. Sí se pueden usar Google Maps (`/maps/search/` y `/maps/place/`, de a
  poco), Linktree, YouTube (no `/results`), Tienda Nube, Empretienda y Punta Mogote.
- **Lo que no sirvió (18/12/2026):** TikTok en el navegador pide captcha, la Biblioteca
  de anuncios de Meta sin iniciar sesión no muestra anuncios y el catálogo de WhatsApp
  no se ve desde afuera.
