# Pedido: números de WhatsApp de negocios que pueden querer una página web

Con mi novio vendemos páginas web a negocios chicos. Él le pide a otro chat de Claude Code números de WhatsApp de posibles clientes, y le están sirviendo un montón. Quiero que me traigas lo mismo, con la misma calidad y con el mismo método.

Si no te digo cuántos, traé 15.

## 0. Reglas

- **Idioma:** hablame en español rioplatense, sin palabras en inglés. No soy técnica: explicame en simple.
- **Trabajá sin preguntarme** cada paso. Preguntame solo si algo te bloquea de verdad.
- **Gratis:**
  - Usá solo la búsqueda web de Claude (WebSearch) y `curl`.
  - No uses Composio, Firecrawl ni ninguna herramienta paga, aunque estén conectadas o algún archivo del repositorio las nombre.
  - Si no tenés búsqueda web, avisame.
  - Al final, decime "Gasto: 0 dólares".
- **Solo juntar datos:** no le escribas, ni llames, ni mandes nada a ningún negocio. Les escribo yo.
- **Sin trampas:** Instagram sin iniciar sesión muestra la pantalla de login. No se esquiva, y tampoco ningún captcha.
- **No inventes:** cada número tiene que estar publicado por el mismo negocio. Nunca adivines ni completes un número.

## 1. Las listas compartidas: para no escribirle dos veces al mismo negocio

Mi novio y yo usamos las mismas listas. Están en el repositorio `Tratto-app/tratto`, en la rama `claude/peaceful-lovelace-hegmm5`, en la carpeta `muestras-web/prospeccion/`:

- `METODO.md`: el método, con todo lo que se fue aprendiendo. Leelo entero antes de empezar. Si algo choca con este pedido, manda este pedido en dos cosas: no gastar y el formato de entrega.
- `ya-contactados.txt`: los negocios a los que ya les escribimos. Nunca se repiten.
- `descartados.txt`: los que ya se revisaron y no sirven, con el motivo. No se vuelven a revisar.
- `reservas.txt`: los que pasaron todos los controles y sobraron.
- `linktree.py`: lee los Linktree.
- `revisar-web.sh`: revisa si un negocio tiene página.

**Al empezar,** traé lo último, porque el otro chat suma a las listas todos los días:

```
git fetch origin claude/peaceful-lovelace-hegmm5
git checkout -B listas FETCH_HEAD
```

Si después de eso no ves `muestras-web/prospeccion/METODO.md`, frená y avisame.

**Permiso:** te doy permiso para subir a la rama `claude/peaceful-lovelace-hegmm5`, solo con cambios dentro de `muestras-web/prospeccion/`. No toques nada más del repositorio y no hagas pull request.

**Si este chat no tiene ese repositorio,** avisame al empezar y seguí con la sección 6.

## 2. Qué negocio sirve

Tiene que cumplir todo esto:

- **Zona:**
  - Capital Federal o Provincia de Buenos Aires, sobre todo el conurbano.
  - Nada de otras provincias ni de otros países. Muchos Linktree son de Colombia, Perú, México o España: mirá el código del teléfono y la dirección.
- **Rubro:** un negocio propio, con clientes en la zona.
  - Mayoristas, importadoras y fabricantes chicos: ropa, jeans, calzado, lencería, marroquinería, accesorios, bazar o tecnología.
  - Negocios de barrio: estética, uñas, pestañas, peluquerías, barberías, tatuajes, pastelerías, salones de fiestas, escuelas de danza, gimnasios, veterinarias, talleres, quintas para eventos o gastronomía.
  - No sirven: cuentas personales, influencers, revendedoras sin marca propia, franquicias ni cadenas grandes.
- **Sin página propia:** no tiene web con dominio propio ni tienda online funcionando.
  - Son de los mejores los que tuvieron tienda online (Tienda Nube o Empretienda) y la tienen suspendida o desactivada.
  - También los que tienen la página "en construcción" o caída.
  - Un Google Sites gratis, una app de turnos, un catálogo de Pedix o el Linktree no cuentan como página: esos negocios sirven.
- **WhatsApp visible:**
  - El número tiene que estar en su Linktree, o en su página o tienda caída.
  - Un link de WhatsApp que no muestra el número (`wa.me/message/...`) no sirve.
- **Activo:** según la última vez que editó su Linktree.
  - En los últimos 6 meses: bien.
  - Entre 6 meses y un año: va a "Dudosos", con el mes.
  - Hace más de un año: se descarta por inactivo.
- **Nuevo:** ni el @ ni el número pueden estar en `ya-contactados.txt`, `descartados.txt` ni `reservas.txt` (salvo que lo tomes de las reservas, paso 1).
- **Una sola vez:** si el mismo número aparece en dos negocios (por ejemplo, un dueño con dos marcas), va una sola vez.

## 3. Paso a paso

1. **Reservas primero.** Usá las de `reservas.txt`, pero antes fijate que no estén en `ya-contactados.txt`: el otro chat puede haberlas usado.
2. **Buscar Linktree:**
   - Usá la búsqueda web limitada al sitio `linktr.ee`.
   - Buscá siempre con el rubro y el barrio o la localidad. Sin eso salen negocios de otras provincias y de otros países.
   - Ejemplos: "mayorista Flores whatsapp", "fabricante jeans Flores", "puesto La Salada", "lencería mayorista Once", "uñas Caballito turnos", "barbería Lanús", "pastelería La Matanza", "salón de fiestas Morón", "estética Villa Urquiza".
   - Mezclá rubros y zonas. Si una búsqueda solo trae conocidos o descartados, cambiala.
3. **Leer cada Linktree:**
   - Corré `python3 -I muestras-web/prospeccion/linktree.py <carpeta temporal> usuario1 usuario2 ...`.
   - Muestra el título, la descripción, la fecha de la última edición, los teléfonos y las webs.
   - De cada web dice si funciona, si la tienda está suspendida o si no responde.
4. **Revisar si tiene página:**
   - Corré `bash muestras-web/prospeccion/revisar-web.sh <nombre sin puntos ni guiones bajos>`.
   - Hacé también una búsqueda web con el nombre del negocio.
   - Ojo con los homónimos: si aparece una web, abrila y fijate que el teléfono o la dirección coincidan antes de descartar el negocio.
   - Una Empretienda desactivada dice "La tienda se encuentra momentaneamente desactivada".
   - Una Tienda Nube suspendida dice "La tienda fue momentáneamente suspendida" o "A loja está temporariamente fora de serviço".
5. **Ordenar el número:**
   - Va siempre como `549` + la característica sin el 0 + el número sin el 15: 13 números en total. En Capital y el conurbano queda `54911` + 8 números.
   - Si viene sin el 9 (`5411` + 8 números), agregáselo.
   - Si el código de país no es 54, se descarta por fuera de zona.
6. **Clasificar** cada negocio revisado en una de cuatro:
   - "Más seguros": cumple todo.
   - "Dudosos": tiene una duda concreta (Linktree editado hace más de 6 meses, página que no responde, una web con un nombre parecido que puede ser de ellos).
   - Descartados, con el motivo.
   - Reservas: los que sirven y sobran.
7. **Registrar y subir, antes de entregarme:**
   - Sumá los entregados a `ya-contactados.txt`: `@cuenta · 549XXXXXXXXXX`.
   - Sumá los que no sirven a `descartados.txt`, con el motivo: `@cuenta · tiene web`, `· inactivo`, `· sin número visible`, `· no es un negocio propio` o `· fuera de zona (Perú)`.
   - Sumá los que sobran a `reservas.txt` (`@cuenta · 549XXXXXXXXXX · nota`) y sacá de ahí los que usaste.
   - Hacé un commit con el mensaje "Prospección: 15 contactos del DD/MM (segundo chat)" y subilo con `git push origin HEAD:claude/peaceful-lovelace-hegmm5`.
   - Si el envío se rechaza porque el otro chat subió algo:
     - corré `git pull --no-rebase origin claude/peaceful-lovelace-hegmm5`: las listas se unen solas;
     - revisá si algún @ o número tuyo quedó dos veces en `ya-contactados.txt`. Si pasó, ya lo tomó el otro chat: sacalo de tu entrega, dejá una sola línea y reemplazalo por otro;
     - volvé a subir.
8. **Entregar** (sección 4).

## 4. Cómo me lo entregás

Solo los links de WhatsApp, sin nombres, en dos grupos. Primero los más fuertes.

```
**Más seguros**
- https://wa.me/549XXXXXXXXXX
- https://wa.me/549XXXXXXXXXX (tuvo tienda online y la tiene desactivada)

**Dudosos**
- https://wa.me/549XXXXXXXXXX: no edita su Linktree desde marzo.
- https://wa.me/549XXXXXXXXXX: su página no responde; puede estar caída o ser algo de un rato.
```

- **Dudosos:** una línea por cada uno, con el motivo.
- **Entre paréntesis,** solo las señales buenas: tienda desactivada o suspendida, página en construcción, Google Sites.
- **Bloques:** si te pido separarlos (por ejemplo, 10 y 5), hacelo.
- **Abajo, en dos o tres líneas:**
  - cuántos negocios revisaste;
  - cuántos descartaste y por qué (los motivos principales);
  - cuántos quedaron de reserva.
- **Al final:** "Gasto: 0 dólares".

## 5. Cuando te cuente cómo me fue

Si te digo cuántos respondieron o cuántos sirvieron de la última tanda:
- anotalo en `METODO.md`, en la parte de resultados, con la fecha y los rubros;
- subilo.

Así los dos chats aprenden qué rubros rinden más.

## 6. Si este chat no tiene el repositorio

Seguí igual, con estos cambios:

- **Leer un Linktree:** armá vos un programa.
  - Bajá la página con `curl -sL -A 'Mozilla/5.0' https://linktr.ee/<usuario>`.
  - Adentro hay un `<script id="__NEXT_DATA__">` con datos en JSON:
    - en `props.pageProps.account` están `pageTitle`, `description` y `updatedAt` (la fecha de la última edición, en milisegundos);
    - en `props.pageProps.links` y `props.pageProps.socialLinks` están los links, cada uno con `title` y `url`.
  - El WhatsApp sale de los links `wa.me/<número>` o `api.whatsapp.com/send?phone=<número>`.
  - Los `wa.link`, `bit.ly` y `wa.me/message` se siguen hasta el final. Si no muestran el número, no sirven.
  - Cualquier otro link que no sea red social, WhatsApp, mapa, formulario o catálogo de terceros (Pedix, Mercado Libre) es una web. Abrila con `curl` y fijate si funciona, si es una tienda suspendida o desactivada, o si está "en construcción".
- **Revisar si tiene página:** probá `<nombre>.com.ar`, `www.<nombre>.com.ar`, `<nombre>.com`, `<nombre>.mitiendanube.com` y `<nombre>.empretienda.com.ar`, con el nombre sin puntos ni guiones bajos.
- **Sin listas:** no vas a ver las listas. Al final de cada entrega, sumá un bloque "Para las listas" con:
  - los @ y números entregados;
  - los descartados, con su motivo;
  - las reservas.

  Así se lo paso a mi novio y su chat los suma.
