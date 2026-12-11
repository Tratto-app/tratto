# Caja y Stock · Plan de la primera versión

**Etapa 1 de 7 · Esperando tu visto bueno.** Todavía no escribí código. Cuando me digas "seguí", arranco la etapa 2.

Nombre provisorio: **Caja y Stock**. Negocio piloto: **Artu Accesorios** (venta mayorista de accesorios, con página web y puesto en una feria).

**Cómo leerlo.** Para darme el visto bueno alcanza con las secciones 0 a 3 (unos 10 minutos). De la 4 en adelante está el detalle: cómo funciona por dentro, tablas, pantallas y pruebas. Es para consultar; no hace falta leerlo entero.

---

## 0. En un minuto

Una aplicación que se instala en el celular y en la compu, para locales, puestos de feria, almacenes, ferreterías y distribuidoras. Es **un solo sistema para todos los negocios**, pero cada uno lo ve con su nombre, su logo y sus colores, y ninguno puede ver nada de otro.

La idea que manda: **el dueño sabe cuánta plata tiene que haber, qué falta y quién vendió qué, aunque no esté en el local.** Por eso la pantalla de inicio del dueño muestra, en cada caja abierta, cuánto efectivo tendría que haber en este momento.

Tres reglas de fondo sostienen todo:

1. **Nada se borra.** Las ventas, los cierres y los movimientos de caja y de stock solo se agregan. Si algo estuvo mal, se anula o se corrige con un registro nuevo que dice quién, cuándo y por qué.
2. **Todo pasa por la misma fila de espera, haya internet o no.** El aparato guarda la operación, contesta "Venta guardada" al instante y la sube apenas puede. Que se corte internet no es un caso raro: es lo mismo de siempre, solo que sube después.
3. **Los permisos los controla la base de datos, no la pantalla.** Aunque alguien sepa programar, un cajero no puede ver ganancias, cambiar precios ni anular ventas.

---

## 1. Lo que tenés que decidir

Las cuatro primeras las necesito **antes de la etapa 2**. Las demás pueden esperar a la etapa que indico.

### 1.1 Dónde se publica la aplicación · antes de la etapa 2

El pedido propone el plan gratis de Vercel, pero **ese plan es solo para uso personal, sin fines comerciales**, y este sistema se vende con abono.

- **A. Cloudflare Pages:** gratis también para uso comercial y sin límite de visitas. Hay que crear una cuenta (gratis).
- **B. Vercel Pro:** US$20 por mes por persona del equipo; seguimos con lo que ya usan.

**Te recomiendo A:** la aplicación son archivos que no necesitan más que eso, y no se paga nada hasta tener muchos negocios.

### 1.2 La base de datos · antes de la etapa 2

Supabase da **2 proyectos gratis por persona, y los dos ya están usados** (Tratto Staging y MarketPlace Servicios, en la organización PropuestaYA). Además, en el plan gratis no se pueden bajar copias de toda la base, y el proyecto se pausa si pasa una semana sin uso.

- **A. Gratis hasta el primer cliente que pague.** Construyo con una base de datos acá, en mi entorno de trabajo. Para que lo pruebes en tu celular (fin de la etapa 2) hace falta un lugar en Supabase: se libera pausando un proyecto que no usen, o con la cuenta de otra persona del equipo.
- **B. Pro desde la etapa 2:** US$25 por mes, en una **organización aparte** (si pasan a Pro la de Tratto, se cobran también sus otros dos proyectos). Trae 8 GB de base, 100 GB de archivos y copias diarias de toda la base, y nunca se pausa.

**Te recomiendo A, y pasar a B con el primer cliente que pague:** para un sistema que guarda la plata de otros, las copias diarias de toda la base valen esos US$25.

### 1.3 Dónde vive el código · antes de la etapa 2

- **A. Un repositorio nuevo y privado**, por ejemplo `Tratto-app/caja-stock`, solo para este sistema.
- **B. Una carpeta dentro del repositorio de Tratto.**

**Te recomiendo A:** es otro producto, con otra publicación y otras reglas; mezclarlo con Tratto complica los dos. Lo creás vos en GitHub (botón "New", privado) o me autorizás a crearlo. Mientras tanto, este plan queda en `caja-stock/PLAN.md` del repositorio de Tratto, y después lo paso al nuevo.

### 1.4 La dirección de cada negocio · antes de la etapa 2

Para que cada negocio instale "su" aplicación, con su nombre y su ícono, cada uno necesita su propia dirección.

- **A. Una carpeta por negocio dentro de una sola dirección:** `[dominio]/artu`. Gratis y simple.
- **B. Una dirección propia por negocio:** `artu.[dominio]`. Se ve más "propio", pero hay que configurar más por cada negocio.

**Te recomiendo A.** Más adelante se le puede dar a un negocio su dirección propia como extra.

Y el **dominio**: [COMPLETAR] ¿tienen uno pensado? Comprar un `.com.ar` tiene costo (NIC Argentina), así que necesito tu OK. Mientras tanto uso la dirección gratis que da Cloudflare.

### 1.5 Las copias diarias "guardadas aparte" · antes de la etapa 6

- **A. En Cloudflare (servicio R2):** gratis hasta 10 GB, y queda de verdad en otro lado: si algún día falla Supabase, las copias siguen estando. Puede que pida cargar una tarjeta aunque no cobre nada.
- **B. En el mismo Supabase, en otra carpeta:** más simple, pero si falla Supabase se pierden las dos cosas, y el plan gratis tiene solo 1 GB para archivos.

**Te recomiendo A.** Cada copia es un Excel por negocio, que además se puede abrir y leer.

### 1.6 Qué costo se usa para calcular la ganancia · antes de la etapa 3

- **A. El último costo de compra:** lo que se pagó la última vez. Es el número que casi todos los dueños tienen en la cabeza.
- **B. El promedio de lo que se fue pagando:** más fino con la inflación, pero más difícil de entender y de controlar.

**Te recomiendo A.** En cada venta queda guardado el costo de ese momento, así la ganancia de un día no cambia después.

### 1.7 La impresora térmica · antes de la etapa 4

Desde una aplicación web, **el iPhone no puede mandarle directo a una impresora por Bluetooth.**

- **A. Primera versión:** el comprobante sale con el ancho justo (58 u 80 mm) por el botón "Imprimir" del sistema (anda en la compu con la impresora instalada, y en Android con la aplicación de la impresora), y además se puede compartir como imagen.
- **B. Además, conexión directa por Bluetooth:** solo en Android con Chrome, y cada marca de impresora se comporta distinto.

**Te recomiendo A ahora y B en la segunda versión**, probado con la impresora del piloto: [COMPLETAR marca y modelo, si Artu usa una].

### 1.8 Los dos sitios que me pasaste · antes de la etapa 7

Junto con el pedido me mandaste **silvinatauronails.com** (insumos de uñas, mayorista con 18 sucursales) y **fotografiadigitallp.com** (laboratorio de fotos en La Plata). El pedido dice que el piloto es Artu.

- **A. Son clientes posibles para después del piloto.** Los uso para comprobar que el diseño aguanta casos distintos: muchas sucursales (Silvina) y servicios además de productos (el laboratorio).
- **B. Querés que alguno sea piloto en lugar de Artu, o además.**

**Te recomiendo A.** Ojo con el laboratorio: vende servicios (fotos carnet, copias) que no llevan stock, y el pedido no lo contempla (ver 2.9). El punto 4.12 del pedido (catálogo para la página web) le calza justo a silvinatauronails.com, que hoy lee los precios de una planilla de Google.

### 1.9 Cuánto cuesta, en resumen

- **Mientras se construye y durante el piloto: $0** (Cloudflare gratis, base de datos acá y un lugar gratis de Supabase para que lo pruebes). Solo el dominio, si lo compran.
- **Con el primer negocio que pague: US$25 por mes** (Supabase Pro). La publicación sigue gratis.
- La cuenta fina, con cuántos negocios entran en cada plan, va en la entrega final, como pide el pedido.

---

## 2. Lo que el pedido no permite hacer tal cual (o conviene distinto)

1. **Vercel gratis no permite uso comercial.** Ver 1.1.
2. **En Supabase gratis ya no hay lugar.** Ver 1.2.
3. **En iPhone no hay botón "Instalar".** Se instala desde Safari: Compartir → Agregar a inicio. La aplicación muestra el paso a paso. En Android y en la compu sí aparece "Instalar".
4. **En iPhone hay que usarla desde el ícono instalado, no desde Safari.** Safari puede borrar lo que una página guarda en el aparato si pasan días sin abrirla; con ventas sin subir, eso sería grave. Desde el ícono no pasa, y la aplicación avisa fuerte si hay cosas sin subir.
5. **En iPhone, leer códigos con la cámara es un poco más lento**, porque Safari no trae el lector propio que tiene Chrome; se usa la librería libre ZXing. Con un lector USB o Bluetooth no hay diferencia.
6. **La clave de 4 números sirve para saber quién hizo cada cosa** y para que nadie venda a nombre de otro. No es una protección fuerte si alguien se roba el aparato: para eso está el bloqueo de pantalla del celular, y que el dueño, desde su celular, desautoriza ese aparato en un toque.
7. **Cerrar la caja sin internet:** el cajero ve el resultado en el momento. Pero si otro aparato vendió en esa misma caja sin internet, el número oficial se calcula cuando sube todo. Si cambia, el dueño recibe un aviso y la diferencia queda como corrección automática; el cierre original no se toca.
8. **"Anular" es solo para ventas de la caja que sigue abierta** (el error del momento). Para una venta de otro día se usa "Cambio o devolución", que mueve la plata en la caja de hoy. Si no, anular una venta de ayer cambiaría un cierre que ya no se puede tocar.
9. **Servicios sin stock** (no está en el pedido): si un negocio vende algo que no se cuenta, como una foto carnet o un arreglo, el sistema lo trataría como producto con stock y lo marcaría negativo. Propongo una casilla "no lleva stock" en el producto. Es chico; decime si lo sumo.
10. **Recargo o descuento por medio de pago** (no está en el pedido): en Argentina es muy común ("con crédito, 10% más"; "en efectivo, 5% menos"). Si Artu lo usa, conviene sumarlo ahora a los medios de pago. Decime si va.
11. **El resumen automático por WhatsApp** necesita la conexión oficial de WhatsApp, que es paga. Como pide el pedido, queda preparado (el texto se arma igual) y no se construye.
12. **Una aclaración sobre "venta en 3 toques":** se cumple tocando el producto en "Más vendidos" (1), "Cobrar" (2) y "Efectivo justo" (3). Si paga con un billete más grande, hay un toque más para elegir con cuánto paga ($10.000, $20.000…) y calcular el vuelto.

---

## 3. Decisiones chicas que ya tomé (decime si alguna no va)

### 3.1 Permisos de fábrica

El dueño los cambia en Configuración → Permisos. Lo que no estaba en el pedido lo marqué con un asterisco (*).

| Qué | Dueño | Encargado | Cajero |
|---|:-:|:-:|:-:|
| Vender, abrir y cerrar caja | sí | sí | sí |
| Registrar gastos e ingresos | sí | sí | sí |
| Registrar un retiro del dueño (*) | sí | sí | no |
| Vender a cuenta corriente, a clientes ya cargados (*) | sí | sí | sí |
| Registrar el pago de un cliente (*) | sí | sí | sí |
| Dar de alta clientes (*) | sí | sí | no |
| Ver las ventas de su turno, sin totales (*) | sí | sí | sí |
| Ver las ventas del día, con totales | sí | sí | no |
| Ver cuánto debería haber en la caja (fuera del cierre) | sí | sí | no |
| Cambios y devoluciones (*) | sí | sí | no |
| Cargar mercadería y pasar entre lugares | sí | sí | no |
| Ajustar stock, con motivo | sí | sí | no |
| Contar inventario (*) | sí | sí | no |
| Confirmar un conteo como ajuste | sí | no | no |
| Anular ventas | sí | no | no |
| Ver costos y ganancias | sí | no | no |
| Cambiar precios, aumentos y productos | sí | no | no |
| Empleados, aparatos, configuración y bajar los datos | sí | no | no |
| Corregir un cierre | sí | no | no |

El cajero ve sus ventas sin totales para que no pueda deducir cuánto debería haber antes de contar.

### 3.2 Reglas de fábrica (cada dueño las cambia)

- **Precio mayorista:** cuentan todas las unidades de la venta, surtidas. Al llegar al mínimo, pasan a precio mayorista todos los productos que lo tienen. Los que se venden por peso no cuentan. Mínimo del piloto: 6 unidades (dato del pedido).
- **Tope de descuento del cajero:** un porcentaje del total. Para el piloto: [COMPLETAR].
- **Diferencia de caja que pide explicación:** un monto. Para el piloto: [COMPLETAR].
- **Redondeo de precios:** $10, $50, $100 o $500. Para el piloto: [COMPLETAR].
- **Claves:** 5 intentos fallidos traban el ingreso de esa persona durante 5 minutos.
- **Stock mínimo:** se carga por variante (por ejemplo, talle M negro) y se compara con el total de todos los lugares; en "Por agotarse" se ve cuánto hay en cada lugar.
- **Stock negativo:** se permite siempre; queda marcado y le llega un aviso al dueño.
- **Precio por variante:** el precio es del producto; si un talle sale distinto, esa variante lleva su propio precio.
- **Número de venta:** cada aparato numera con su letra (A-0001, B-0001…), así dos aparatos sin internet nunca repiten número.
- **Caja y lugar:** cada caja descuenta el stock de un lugar (por ejemplo, "Puesto feria" descuenta del puesto).
- **Apertura:** propone el efectivo que quedó en el último cierre de esa caja; si se escribe otro número, le avisa al dueño.
- **Billetes y monedas:** vienen cargados los valores vigentes [COMPLETAR: confirmar la lista al arrancar], y el dueño suma o saca.
- **Moneda:** solo pesos argentinos. Los montos se muestran sin centavos ($12.500), salvo que el negocio los use.

---

## 4. Cómo funciona por dentro (en simple)

### 4.1 Un sistema, muchos negocios

Cada fila de cada tabla dice de qué negocio es, y las **reglas de seguridad de la base** (en Supabase se llaman RLS) impiden que una persona lea o cambie algo de un negocio que no es el suyo. Lo mismo con los roles: la base sabe quién pide cada cosa y con qué rol.

### 4.2 Quién entra y cómo

- **Dueño:** mail y contraseña, desde cualquier aparato.
- **Aparato del negocio:** el dueño entra una vez en ese celular o compu y toca "Autorizar este aparato". Queda guardada una llave del aparato, que el dueño puede revocar desde su celular cuando quiera.
- **Empleados:** en un aparato autorizado tocan su nombre y ponen su clave de 4 números. Una función del servidor controla el aparato, la clave y los intentos, y abre una sesión **a nombre de esa persona y atada a ese aparato**. Así todo lo que hace queda a su nombre, y la base aplica sus permisos.
- **Sin internet:** el aparato guarda una versión cifrada de las claves, para que se pueda cambiar de empleado igual.
- Las claves nunca se guardan tal cual: siempre cifradas.

### 4.3 La fila de espera (con y sin internet)

- Cada operación (una venta, un gasto, un cierre) se guarda primero en el aparato y entra a la fila. La pantalla contesta al instante: "Venta guardada".
- Cada operación nace con un **identificador único creado en el aparato**. Si se sube dos veces (por ejemplo, porque se cortó a mitad de camino), la base reconoce el identificador y la segunda vez no hace nada. **Una venta nunca se duplica.**
- Las operaciones suben en orden. Si una tiene un problema, no se descarta: queda a la vista con el motivo y le llega un aviso al dueño. **Nada se pierde en silencio.**
- Arriba siempre se ve el estado: "En línea", o "Sin conexión · 3 ventas por subir".
- Cada aparato también baja lo que cambió (productos, precios, stock, clientes, configuración) para poder trabajar sin internet.
- **Anda sin internet:** vender, abrir y cerrar caja, gastos, retiros e ingresos, registrar el pago de un cliente, cargar mercadería, pasar entre lugares y contar inventario.
- **Pide internet:** anular, devoluciones, ajustes de stock, confirmar conteos, precios y aumentos, productos, empleados y configuración.
- La regla en una línea: **lo del mostrador anda sin internet; lo que corrige, cambia precios o toca permisos pide internet**, porque ahí la base tiene que comprobar en el momento quién lo hace.

### 4.4 La plata

- Siempre en **centavos enteros**, nunca con decimales sueltos.
- **Toda cuenta que redondea** (precio por peso, descuento en porcentaje, costo más margen, aumentos) **vive en un solo archivo del programa**. La base no redondea: suma enteros y controla que las cuentas cierren (que las líneas sumen el total, que los pagos sumen el total, que el descuento del cajero no pase el tope).
- En los aumentos, la vista previa la calcula ese archivo y la base aplica exactamente esos precios. Por eso la vista previa y el resultado coinciden siempre.
- Los precios de una venta quedan como se cobraron, aunque después cambien.

### 4.5 El stock

- Se lleva como **una lista de movimientos** (venta, anulación, devolución, entrada, ajuste, pase, conteo). Siempre se puede saber por qué hay lo que hay.
- El **stock actual** se guarda ya calculado para que todo ande rápido, y lo actualiza la propia base **en el mismo momento** de cada movimiento: no puede quedar desfasado. Una prueba automática verifica que coincida con la suma de los movimientos.
- Si dos celulares venden la última unidad a la vez, se guardan las dos ventas, el stock queda en −1, marcado, y el dueño recibe el aviso.
- En un conteo se guarda lo contado y lo que había **en el momento de contar cada cosa**. Así, si se vende mientras se cuenta, el ajuste sale bien igual.

### 4.6 Nada se borra

- Las ventas anuladas quedan, marcadas como anuladas.
- Los **cierres no se pueden modificar**: la base lo impide, incluso al dueño. Las correcciones van en un registro aparte, enganchado al cierre.
- Hay una **bitácora** de todo lo que se hace: quién, qué, cuándo y desde qué aparato.

### 4.7 Negocio suspendido

Puede entrar, ver y bajar sus datos. La base rechaza vender y cualquier cambio. Lo que se vendió sin internet **antes** de la suspensión se acepta igual cuando sube.

### 4.8 Tu panel de administrador

Cuando entrás a un negocio para ayudar, la base te abre un acceso **de solo lectura por una hora** y lo deja registrado. Sin ese registro no podés ver nada de ese negocio: no es un registro opcional, es la única puerta.

### 4.9 La aplicación instalable de cada negocio

Cada negocio tiene su dirección (ver 1.4). Una pequeña función del servidor arma, para esa dirección, la ficha de instalación con el nombre, los colores y el ícono del negocio (hecho a partir de su logo). Por eso cada negocio instala "su" aplicación.

### 4.10 Herramientas (todas libres y gratis, con versiones fijas)

| Para qué | Qué |
|---|---|
| La aplicación | React con TypeScript y Vite |
| Guardar en el aparato | Dexie (sobre IndexedDB) |
| Base de datos, usuarios y archivos | Supabase (Postgres) |
| Leer códigos con la cámara | El lector del navegador, y si no hay, ZXing |
| Excel | SheetJS |
| Códigos de barra para etiquetas | JsBarcode |
| Publicación | Cloudflare Pages (ver 1.1) |
| Copias diarias | Una tarea programada de la base (pg_cron) y una función del servidor |
| Pruebas | Vitest (cuentas), pgTAP (base de datos) y Playwright (en el navegador) |

---

## 5. Las tablas de la base de datos

Reglas para todas:

- Todas las tablas de un negocio llevan `negocio_id`.
- Las filas que se crean en el aparato llevan un identificador generado ahí, así no se duplican al subir.
- Toda columna de plata termina en `_cent` y guarda **centavos enteros**. Las cantidades admiten decimales, para la venta por peso.
- Dos horas en cada operación: la del aparato cuando se hizo (`hecho_en`) y la de la base cuando llegó (`registrado_en`).

### 5.1 Negocios y personas

| Tabla | Qué guarda |
|---|---|
| `negocios` | Cada negocio: nombre, dirección corta (`artu`), rubro (ropa y accesorios, almacén o general), estado (prueba, activo o suspendido) y si es de demostración. |
| `ajustes_negocio` | La marca (logo, colores, dirección, teléfono, redes), las reglas (mínimo mayorista, tope de descuento del cajero, tope de diferencia de caja, redondeo) y qué partes del sistema están prendidas. |
| `miembros` | Las personas de cada negocio: nombre, rol (dueño, encargado o cajero), clave cifrada, intentos fallidos, hasta cuándo está trabado, activo. |
| `permisos_rol` | Los permisos que el dueño prende o apaga por rol (por ejemplo, "el encargado puede anular ventas"). |
| `aparatos` | Celulares y compus autorizados: nombre, letra para numerar ventas, llave cifrada, quién lo autorizó y si se desautorizó. |
| `administradores` | Vos (y quien sumes) para el panel de administrador. |
| `accesos_admin` | Cada vez que entrás a un negocio: quién, desde cuándo y hasta cuándo. |

### 5.2 Configuración del negocio

| Tabla | Qué guarda |
|---|---|
| `lugares` | Local, depósito, puesto de feria… |
| `cajas` | Mostrador, Feria… y de qué lugar descuenta el stock cada una. |
| `medios_pago` | Cada medio con su tipo (efectivo, transferencia, Mercado Pago, débito, crédito o cuenta corriente) y si está activo. |
| `billetes_monedas` | Los valores para contar al cerrar. |
| `categorias_gasto` | Flete, proveedor, comida, limpieza… |

### 5.3 Productos y precios

| Tabla | Qué guarda |
|---|---|
| `categorias` | Las categorías de productos. |
| `proveedores` | Nombre y teléfono (en esta versión no hay cuentas con proveedores). |
| `productos` | Nombre, código interno, categoría, proveedor, foto, cómo se vende (por unidad o por peso), cómo sale el precio (a mano o costo más porcentaje), precio minorista y mayorista, costo y si está activo. |
| `variantes` | Talle y color (o "única"), precio propio si lo tiene, stock mínimo. Todo producto tiene al menos una. |
| `codigos_barra` | Uno o más por variante, y si lo generó el sistema. No se repiten dentro de un negocio. |
| `historial_precios` | Cada cambio de precio o de costo: antes, después, qué lista, por qué (a mano, aumento, importación o deshacer), quién y cuándo. |
| `aumentos` | Cada aumento por porcentaje: a qué se aplicó, el porcentaje, el redondeo, cuántos precios cambió y si se deshizo. |
| `importaciones` y `importacion_filas` | El archivo que se subió y cada fila con sus errores, antes de confirmar. |

### 5.4 Stock

| Tabla | Qué guarda |
|---|---|
| `movimientos_stock` | Cada entrada y salida: variante, lugar, cantidad (+ o −), tipo, motivo, costo (en las entradas), quién, aparato y hora. Solo se agregan. |
| `stock_actual` | Cuánto hay de cada variante en cada lugar. Lo mantiene la base en el mismo momento de cada movimiento. |
| `entradas_mercaderia` | La cabecera de cada ingreso: proveedor, lugar y total. |
| `pases` | Cada pase de un lugar a otro. |
| `conteos` y `conteo_lineas` | Cada conteo (lugar, sector, estado) y, por producto, lo contado y lo que había al contarlo. |

### 5.5 Caja y ventas

| Tabla | Qué guarda |
|---|---|
| `turnos_caja` | Cada apertura: caja, quién, cuándo, efectivo inicial y estado. |
| `ventas` | Número, turno, vendedor, cliente, subtotal, descuento, total, si fue mayorista, estado (confirmada o anulada), y quién anuló y por qué. |
| `venta_lineas` | Variante, cantidad, precio cobrado, lista (minorista o mayorista), descuento y el costo de ese momento. |
| `venta_pagos` | Cada medio de pago de la venta: monto y, en efectivo, con cuánto pagó y el vuelto. |
| `devoluciones` y `devolucion_lineas` | Lo que volvió, lo que se llevó a cambio y la diferencia de plata. |
| `movimientos_caja` | Gastos, retiros del dueño e ingresos que no son venta: monto, categoría, motivo, foto del ticket, quién y cuándo. |
| `cierres` | El conteo billete por billete, lo contado, lo esperado, la diferencia, la explicación, lo que queda y lo que se retira, el resumen completo, quién y cuándo. **No se modifica nunca.** |
| `correcciones_cierre` | Las correcciones del dueño y las automáticas (por ventas que subieron después del cierre). |

### 5.6 Clientes

| Tabla | Qué guarda |
|---|---|
| `clientes` | Nombre, teléfono y saldo. |
| `movimientos_cuenta` | Compras a cuenta, pagos y ajustes. El saldo es la suma, y lo mantiene la base. |

### 5.7 Control

| Tabla | Qué guarda |
|---|---|
| `operaciones_recibidas` | Cada operación que subió un aparato, con su identificador y el resultado. Si llega dos veces, la segunda no hace nada. |
| `registro` | La bitácora: quién hizo qué, cuándo y desde qué aparato. Solo se agrega. |
| `avisos` | Lo que el dueño tiene que mirar: stock negativo, diferencia de caja, operación con problema, apertura con otro monto, cierre con ventas que subieron tarde. |
| `copias` | El índice de las copias diarias de cada negocio. |

### 5.8 Preparado para después (no se construye ahora)

- **Catálogo para la página web:** una vista de solo lectura por negocio (nombre, foto, precio, variantes y "hay" o "no hay"; nunca costos ni cantidades) se agrega sin cambiar ninguna tabla.
- **Pedidos de la página:** entran como ventas en estado "pendiente"; ese estado ya tiene lugar en la tabla de ventas.
- **Resumen automático por WhatsApp:** el texto ya se arma para el botón; falta solo el envío.

---

## 6. Las operaciones que no pueden quedar a medias

Cada una es **una función de la base de datos**: o se hace entera, o no se hace nada.

- **La puerta de la fila de espera:** `aplicar_operaciones` recibe lo que manda un aparato, comprueba quién lo hizo y si tenía permiso, y aplica cada operación por separado.
- **Del mostrador (andan sin internet):** `abrir_caja`, `registrar_venta`, `registrar_movimiento_caja`, `cerrar_caja`, `registrar_pago_cliente`, `registrar_entrada`, `registrar_pase` y `guardar_conteo`.
- **Con internet:** `anular_venta`, `registrar_devolucion`, `ajustar_stock`, `confirmar_conteo`, `aplicar_aumento`, `deshacer_aumento`, `confirmar_importacion` y `corregir_cierre`.
- **Ingreso:** `ingresar_con_clave` (aparato, persona y clave, con la traba a los 5 intentos), `autorizar_aparato` y `desautorizar_aparato`.
- **Para el dueño:** `esperado_ahora` (cuánto tendría que haber en una caja abierta), `numeros_del_negocio` y `bajar_todo`.
- **Para vos:** `crear_negocio`, `cambiar_estado_negocio`, `abrir_acceso_admin` y `reiniciar_demo`.
- **Todos los días a la madrugada:** la copia de cada negocio (se guardan las últimas 30).

---

## 7. Pantallas

Letras: **D** dueño · **E** encargado · **C** cajero · **A** vos (administrador).

En el celular hay una barra abajo con **Vender · Caja · Stock · Más**: nada importante queda a más de 2 toques del inicio.

### 7.1 Entrar

1. Ingreso del dueño: mail y contraseña. (D)
2. ¿Quién sos?: los nombres del equipo, y la clave de 4 números con un teclado grande. (E, C)
3. Autorizar este aparato. (D)
4. Instalar la aplicación: paso a paso para Android, iPhone y compu. (todos)

### 7.2 Inicio

5. Inicio del dueño: cada caja abierta con **cuánto tendría que haber ahora**, lo vendido hoy, la última vez que subió cada aparato y los avisos. (D)
6. Inicio de empleados: el estado de su caja, el botón grande "Vender" y lo que su rol permite. (E, C)

### 7.3 Caja y ventas

7. Abrir caja. (D, E, C)
8. **Vender:** buscador y cámara arriba, "Más vendidos" en el medio, y abajo el pedido, el botón "Cobrar" y el aviso "Llevás 4 de 6 para precio mayorista". (D, E, C)
9. **Cobrar:** medios de pago (se combinan), con cuánto paga y el vuelto, cliente para cuenta corriente, descuento. (D, E, C)
10. Venta guardada: compartir el comprobante por WhatsApp, imprimir, nueva venta. (D, E, C)
11. Gasto, retiro o ingreso, con foto del ticket. (según permiso)
12. **Cerrar caja · 1. Contá la plata:** billete por billete, sin ver cuánto debería haber. (D, E, C)
13. **Cerrar caja · 2. Resultado:** falta, sobra o da justo; explicación si pasa el tope; cuánto queda y cuánto se retira. (D, E, C)
14. **Cerrar caja · 3. Resumen:** el botón "Mandar resumen al dueño". (D, E, C)
15. Ventas del turno o del día, con anular y devolución. (según permiso)
16. Anular venta, con motivo. (D, o quien tenga el permiso)
17. Cambio o devolución. (D, E)
18. Historial de cierres: filtros por caja, empleado y fecha, y en rojo los que tuvieron diferencia; detalle y corrección. (D)

### 7.4 Stock

19. Stock por producto y por lugar, con filtros. (D, E)
20. Por agotarse, y Qué pedir agrupado por proveedor. (D, E)
21. Entrada de mercadería. (D, E)
22. Ajuste de stock, con motivo. (D, E)
23. Pase entre lugares. (D, E)
24. Conteo de inventario: escanear y contar, y revisión de diferencias. (D, E; confirma D)
25. Historial de un producto. (D, E)

### 7.5 Productos y precios

26. Productos: lista y buscador. (D; E y C la ven sin costos)
27. Producto: alta y edición con variantes, códigos, precios y foto. (D)
28. Aumento por porcentaje: paso a paso con vista previa, y "Deshacer el último". (D)
29. Importar desde Excel: subir, elegir qué columna es qué, vista previa con errores, confirmar. (D)
30. Etiquetas: elegir productos, hoja A4 o etiquetadora. (D, E)

### 7.6 Clientes

31. Clientes, con su saldo. (D, E; C solo para vender a cuenta)
32. Cliente: compras, saldo, registrar pago y mandar el saldo por WhatsApp. (D, E; C para registrar pagos)

### 7.7 Números del negocio (solo el dueño)

33. Ventas del día, la semana y el mes contra el período anterior; ganancia real; más vendidos; sin movimiento en 30, 60 y 90 días; por empleado, medio de pago y caja; gastos por categoría; todo a Excel. (D)
34. Avisos. (D)

### 7.8 Configuración (solo el dueño)

35. Datos del negocio y marca.
36. Empleados y claves.
37. Aparatos autorizados.
38. Permisos por rol.
39. Reglas: mayorista, descuentos, diferencia de caja, redondeo.
40. Cajas y lugares.
41. Medios de pago, billetes y monedas, categorías de gastos.
42. Partes del sistema: prender y apagar.
43. Bajar todos los datos y ver las copias diarias.

### 7.9 Tu panel (administrador)

44. Negocios: estado (prueba, activo o suspendido) y última venta de cada uno. (A)
45. Nuevo negocio con su dueño. (A)
46. Ver un negocio: entrar a ayudar (queda registrado), suspender o reactivar. (A)
47. Negocio de demostración: reiniciar con un botón. (A)

### 7.10 Bocetos de las tres pantallas clave

Los productos y los montos son de ejemplo.

**Vender**

```
┌─────────────────────────────┐
│ Mostrador · Juan   En línea │
│ [ Buscá o escaneá ][Cámara] │
│ Más vendidos                │
│ [ Aros    ]  [ Collar   ]   │
│ [ Pulsera ]  [ Anillo   ]   │
│ [ Vincha  ]  [ Hebilla  ]   │
│                             │
│ Llevás 4 de 6 para precio   │
│ mayorista                   │
│ 4 productos         $18.400 │
│ [      COBRAR $18.400     ] │
└─────────────────────────────┘
```

**Cobrar**

```
┌─────────────────────────────┐
│ Cobrar              $18.400 │
│ [ Efectivo justo          ] │
│ Pagó con [$20.000] [Otro]   │
│ Vuelto               $1.600 │
│ [Transferencia] [Débito   ] │
│ [Mercado Pago ] [Crédito  ] │
│ [ A cuenta de un cliente  ] │
│ + Sumar otro medio de pago  │
│ [ Descuento ] [ Cliente ]   │
│ [        CONFIRMAR        ] │
└─────────────────────────────┘
```

**Cerrar caja** (lo esperado no se ve hasta confirmar el conteo)

```
┌─────────────────────────────┐
│ Cerrar caja · 1. Contá      │
│ $20.000 x [ 0 ]          $0 │
│ $10.000 x [ 1 ]     $10.000 │
│  $2.000 x [ 4 ]      $8.000 │
│  $1.000 x [ 1 ]      $1.000 │
│ Monedas y otros [       0 ] │
│ Contaste            $19.000 │
│ [  CONFIRMAR EL CONTEO    ] │
├─────────────────────────────┤
│ 2. Resultado                │
│ FALTAN $1.000               │
│ Pasa el tope. ¿Qué pasó?    │
│ [                         ] │
│ Queda para mañana [$5.000 ] │
│ Se retira           $14.000 │
│ [       CERRAR CAJA       ] │
└─────────────────────────────┘
```

---

## 8. El recorrido de cada rol

### Cajero (un día en la feria)

1. Abre la aplicación, toca su nombre y pone su clave.
2. **Abrí la caja:** si hay una sola caja, no pregunta cuál; propone el efectivo que quedó ayer; confirma.
3. **Vende:** toca o escanea, "Cobrar", elige el medio, y listo: "Venta guardada". Si el cliente quiere, le manda el comprobante por WhatsApp.
4. **Un gasto:** Caja → Gasto: monto, categoría y foto del ticket.
5. **Cierra:** Caja → Cerrar caja. Cuenta billete por billete sin saber cuánto debería haber, y recién ahí ve si falta, sobra o da justo. Si pasa el tope, explica qué pasó. Elige cuánto queda para mañana y manda el resumen al dueño.
6. **No ve nunca:** costos, ganancias, ni cuánto debería haber antes de contar.

### Encargado

Todo lo del cajero, más: cargar mercadería, pasar mercadería entre lugares, ajustar stock con motivo, contar inventario, hacer cambios y devoluciones, y ver las ventas del día con totales. No ve costos ni ganancias, no cambia precios y no maneja empleados.

### Dueño

- Entra con mail y contraseña desde donde esté.
- **Inicio:** cada caja abierta con cuánto tendría que haber ahora, lo vendido hoy, cuándo subió por última vez cada aparato, y los avisos (diferencias, stock negativo, problemas al subir).
- Recibe el resumen de cada cierre por WhatsApp, y queda guardado en su panel.
- Maneja productos, precios, aumentos, importaciones y etiquetas.
- Mira los números del negocio y baja todo a Excel.
- Configura empleados, claves, aparatos, permisos, reglas, cajas, lugares, medios de pago, billetes y partes del sistema.
- Anula ventas, confirma conteos y corrige cierres (la corrección queda aparte).

### Vos (administrador)

- Das de alta un negocio con su dueño (le llega un mail para crear su contraseña) y le elegís el rubro.
- Ves la lista de negocios con su estado y su última venta, para saber quién lo usa.
- Suspendés o reactivás.
- Entrás a ver un negocio para ayudar, y queda registrado.
- Mostrás el negocio de demostración y lo reiniciás con un botón.

---

## 9. Cómo vamos a probarlo

Las pruebas corren contra una base de datos de prueba en mi entorno de trabajo, así no gastan lugares de Supabase.

| Prueba del pedido | Cómo la hago |
|---|---|
| 1. Cierre con faltante de $1.000 | El día completo en el navegador; y aparte, la cuenta de lo esperado. |
| 2. Mayorista: con 6 sí, con 5 no | La cuenta, y en el navegador el aviso "te falta 1". |
| 3. Sin internet: 5 ventas y 1 gasto | En el navegador con la conexión cortada; al volver, todo sube una sola vez y el cierre da igual. También fuerzo que se suba dos veces. |
| 4. Dos celulares, la última unidad | Dos navegadores a la vez: el stock queda en −1, marcado, y llega el aviso. |
| 5. Cajero sin permisos | Desde la pantalla y llamando directo a la base con su sesión: la base dice que no. |
| 6. Aumento del 10% con redondeo a $100 | La vista previa igual al resultado; "Deshacer" deja todo idéntico a antes. |
| 7. Excel de 300 productos con errores | Muestra las filas con error y no importa nada a medias. |
| 8. Bajar todo a Excel | Cada hoja coincide con lo que muestra la aplicación. |
| 9. Negocio A contra negocio B | Con la sesión de A, intentar leer y cambiar cosas de B: nada. |
| 10. Negocio suspendido | Entra, ve y baja sus datos; vender queda rechazado, también desde la fila de espera. |

Además: que el stock actual coincida siempre con la suma de los movimientos, que ningún cierre se pueda modificar y que ninguna operación se duplique.

---

## 10. Etapas y lo que queda pendiente

Las etapas quedan como en el pedido, con un solo ajuste: **la fila de espera la armo desde la etapa 4** (toda venta pasa por ahí aunque haya internet). La etapa 5 completa lo de sin internet: estado visible, conflictos, cambio de empleado sin conexión y sus pruebas. Así, lo de sin internet no es un parche agregado al final.

| Etapa | Qué | Lo que necesito de vos antes |
|---|---|---|
| 1 | Este plan | Tu visto bueno y las decisiones 1.1 a 1.4 |
| 2 | Base: negocios, personas, roles, aparatos, claves, configuración, aplicación instalable y tu panel | La cuenta de publicación (1.1), el lugar en Supabase (1.2), el repositorio (1.3) y el dominio (1.4) |
| 3 | Productos y stock | La decisión 1.6 |
| 4 | Venta y caja | La decisión 1.7 |
| 5 | Sin internet | Nada |
| 6 | Dueño: números, aumentos, etiquetas, clientes, bajar todo, copias y demostración | La decisión 1.5 |
| 7 | Piloto con Artu | Los datos de la lista de abajo |

### Datos que faltan

- [COMPLETAR] Nombre definitivo del sistema (mientras tanto, "Caja y Stock").
- [COMPLETAR] Dominio.
- [COMPLETAR] De Artu: logo, colores, dirección, teléfono y redes; lugares (¿local, depósito, puesto?); empleados y roles; medios de pago que usa; tope de descuento del cajero; tope de diferencia de caja; redondeo; impresora, si tiene.
- [COMPLETAR] La lista de billetes y monedas vigentes al arrancar.
- [COMPLETAR] Desde qué mail salen los avisos de alta y de "olvidé mi contraseña" (Tratto ya usa Brevo para mails).
- [COMPLETAR] El catálogo de Artu en Excel o JSON (en la etapa 7, como dice el pedido).
