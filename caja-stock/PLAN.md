# Caja y Stock · Plan de la primera versión

> **Etapa 1 de 7 · Plan terminado.** Todas las decisiones están tomadas. Si estás de acuerdo, decime "seguí" y arranco la etapa 2 (todavía no se escribió código).
> Nombre provisorio: **Caja y Stock** (se cambia cuando quieras) · Negocio piloto: **Artu Accesorios**
> Armado el 11/12/2026.

**Cómo leerlo:** las partes 1 a 4 son para vos (unos 10 minutos). De la 5 a la 12 está cómo va a funcionar. De la 13 en adelante está el detalle técnico: es para quien programa y no hace falta que lo leas entero.

---

## 1. En pocas palabras

- **Una sola aplicación para todos los negocios.** Cada negocio entra por su propio link (por ejemplo `…/artu`), la instala en el celular y en la compu con su nombre y su logo, y la ve con sus colores. Por dentro es el mismo sistema para todos: a cada negocio se lo configura, no se copia el código.
- **Funciona sin internet.** Vende, abre y cierra la caja, y cuando vuelve la conexión sube todo solo, sin duplicar ni perder nada.
- **Cierre ciego.** Quien cierra cuenta la plata billete por billete sin ver cuánto debería haber. Recién después ve si falta, si sobra o si da justo.
- **Todo queda a nombre de alguien.** Cada venta, gasto, ajuste o cambio de precio guarda quién lo hizo, cuándo y desde qué aparato.
- **Los permisos se controlan en la base de datos**, no solo escondiendo botones: aunque alguien quiera saltearse la pantalla, la base no lo deja.
- **Con qué se hace:** React + TypeScript + Vite (aplicación instalable), Supabase (base de datos y usuarios) y Cloudflare Pages para publicarla (gratis y permitido para algo que se cobra).
- **Está todo decidido:** en la parte 2 están los cambios respecto del pedido y por qué; en la 3, las 6 decisiones más importantes, cada una con la otra opción por si la preferís, y en la 4, el resto. Solo faltan unos datos de Artu que recién hacen falta en la etapa 7 (parte 20).

---

## 2. Cambios respecto del pedido

Te los aviso antes de hacer nada, como pediste.

### 2.1 Vercel gratis no se puede usar para algo que se cobra
Los términos de Vercel dicen que el plan gratis (Hobby) es **solo para uso personal o no comercial**. Un sistema con abono mensual es comercial, y Vercel puede frenar el proyecto.
Por eso lo publico en **Cloudflare Pages**, que el pedido ya permite ("Vercel o similar"): es gratis, acepta uso comercial y no cobra por visitas. Tu cuenta de Cloudflare ya está conectada.

### 2.2 Tu cuenta gratis de Supabase ya está llena
Supabase gratis permite **2 proyectos activos** por persona y ya tenés 2: "MarketPlace Servicios" (la app de Tratto) y "Tratto Staging" (donde Tratto prueba los cambios). El pedido dice "un proyecto propio y nuevo", así que hay que liberar un lugar o pagar. → Decisión **D1**.

### 2.3 Lo que en iPhone no se puede (o depende del aparato)
- **Impresora térmica:** en la compu se imprime como en cualquier impresora, con el formato de 58 u 80 mm. En Android depende del modelo: algunas se conectan directo desde la aplicación y otras necesitan una aplicación intermediaria (las hay gratis). En iPhone, las impresoras bluetooth comunes no se pueden usar desde una aplicación web, porque Apple no lo permite: ahí el comprobante sale como imagen o PDF para mandar por WhatsApp. Lo confirmo cuando me pases la marca y el modelo.
- **Botón "Instalar":** en Android aparece. En iPhone se instala desde *Compartir → Agregar a inicio* (Apple no deja poner el botón); la aplicación muestra los pasos.
- **Cámara para leer códigos:** anda en los dos. Si el navegador trae lector propio (Chrome en Android) usa ese; si no (iPhone, por ejemplo), una librería libre (ZXing), que tarda un poquito más.

### 2.4 Los mails del sistema
Sin un servicio de mails propio, Supabase manda muy pocos mails por hora y **solo a direcciones de tu equipo**, no a los dueños de los negocios. Para "olvidé mi contraseña" y para invitar dueños hace falta conectar uno. → Decisión **D2**.

### 2.5 El encargado carga mercadería con costo, pero no puede ver costos
El pedido dice las dos cosas. **Queda así:** el encargado puede **escribir** el costo de lo que entra (lo tiene en la factura del proveedor), pero **no ver** los costos guardados ni las ganancias. Si lo deja vacío, le queda al dueño para completar. → Decisión **D5**.

### 2.6 Dos límites de trabajar sin internet
- **Cerrar la caja sin internet** se puede si en ese turno la caja se usó desde **un solo aparato**. Si vendieron desde dos celulares en la misma caja, para cerrarla hace falta internet, porque hay que juntar las ventas de los dos. Si no, el cierre podría dar mal.
- **Cambiar de empleado sin internet** se puede entre quienes ya entraron en ese aparato en los últimos 7 días. Lo del dueño (precios, aumentos, empleados, configuración y números) necesita internet.

### 2.7 Las copias diarias
Supabase gratis **no hace copias** de la base (solo el plan pago, y guarda 7 días). Hacemos las nuestras: una por negocio por día, las últimas 30, en un depósito de archivos separado de la base. Tenerlas además en **otro proveedor** (Cloudflare R2, gratis hasta 10 GB) es más seguro, pero para activarlo Cloudflare pide cargar una tarjeta. Lo dejo para cuando haya negocios pagando (parte 4).

### 2.8 La clave de 4 números es débil por naturaleza
Son 10.000 combinaciones posibles. La cuidamos así: solo sirve en aparatos que autorizó el dueño; después de 5 intentos fallidos se traba 5 minutos (si siguen, 15 y después 60); al dueño le llega un aviso, y la clave nunca sirve para lo más delicado (ver **D3**).

---

## 3. Las 6 decisiones más importantes

Las tomé con lo que más te conviene. Cada una tiene la otra opción en una línea: si preferís esa, decímelo y la cambio.

**D1 · Dónde va la base de datos** (tu cuenta gratis de Supabase ya tiene sus 2 proyectos)
- **Elegí:** pausar "Tratto Staging" mientras construimos (etapas 2 a 6). Es gratis y todavía nadie usa Caja y Stock. Ahí Tratto prueba cada cambio de su base antes de pasarlo a la app (el último fue el 6/11): cuando lo necesite, pauso Caja y Stock un rato y prendo "Tratto Staging" en unos minutos, sin perder nada. Antes del piloto (etapa 7) se vuelve a mirar, porque desde ahí lo usa un negocio de verdad y no conviene pausarlo.
- **La otra opción:** una organización aparte en Supabase Pro, solo para Caja y Stock: US$25 por mes desde ahora, sin pausas y con copias diarias de la base.

**D2 · Mails del sistema** (recuperar la contraseña e invitar dueños)
- **Elegí:** sin mails mientras construimos. Das de alta a cada dueño con una contraseña provisoria que le mandás por WhatsApp y que cambia al entrar; si se la olvida, se la cambiás vos desde tu panel. Antes del piloto se conecta una cuenta nueva de Brevo, gratis hasta 300 mails por día (la de Tratto ya usa su cupo diario).
- **La otra opción:** conectar Brevo desde ahora (la creás vos y la conectamos juntos en 10 minutos).

**D3 · El dueño en el celular del negocio**
- **Elegí:** además de su mail y su contraseña, el dueño tiene una clave de 4 números para el día a día (vender, registrar un retiro), como un encargado. Para ganancias, precios, empleados o configuración le pide la contraseña. Así, si atiende el puesto, no escribe el mail en cada venta.
- **La otra opción:** que entre siempre con su mail y su contraseña, y que la sesión se cierre sola a los 10 minutos sin uso.

**D4 · El mínimo para precio mayorista** (6 unidades surtidas en Artu)
- **Elegí:** cuentan todas las unidades de la venta, como se cuenta en las ferias, y el precio mayorista se aplica a los productos que lo tienen cargado. Lo que se vende por peso no cuenta.
- **La otra opción:** que cuenten solo las unidades de productos con precio mayorista.

**D5 · El encargado y los costos**
- **Elegí:** puede escribir el costo de lo que entra, pero no ve costos guardados ni ganancias.
- **La otra opción:** que no vea ni escriba costos: carga la mercadería sin costo y el dueño lo completa.

**D6 · Devolver plata**
- **Elegí:** el cajero puede cambiar un producto por otro, pero devolver plata solo lo hacen el encargado o el dueño. Si a algún negocio le conviene otra cosa, el dueño lo prende con un permiso suelto.
- **La otra opción:** que el cajero también pueda devolver plata (queda registrado y aparece en el resumen del cierre).

---

## 4. Otras decisiones (todas se pueden cambiar)

1. **El link de cada negocio** es la dirección del sistema más el nombre del negocio (por ejemplo `…pages.dev/artu`), gratis desde el primer día. Si más adelante comprás un dominio, cada negocio puede tener el suyo (`artu.<dominio>`); hay que reinstalar la aplicación una vez.
2. **El código vive en la carpeta `caja-stock/` del repositorio de Tratto**, como hicimos siempre, y no se publica en la página de Tratto. Cuando lo vendas conviene pasarlo a un repositorio propio (se pasa con todo el historial).
3. **Todo producto tiene al menos una variante.** Si no tiene talles ni colores, tiene una sola que no se ve. Así el stock y las ventas siempre apuntan a algo concreto.
4. **Un precio por producto**, igual para todos sus talles y colores, con la opción de ponerle un precio distinto a una variante.
5. **Cada caja descuenta de un lugar:** por ejemplo, lo que se vende en la caja "Puesto feria" sale del stock del lugar "Feria".
6. **Comprobantes numerados por aparato** (por ejemplo `F1-000123`): nunca se repite un número, aunque no haya internet.
7. **Cierre ciego para todos los que cierran**, cajero y encargado. El dueño puede dejar que el encargado vea lo esperado con un permiso suelto, y él lo ve en su panel cuando quiere.
8. **Una venta se anula solo mientras su caja sigue abierta.** Si la caja ya cerró, se hace una devolución, que sale de la caja de ese momento. Así un cierre nunca cambia.
9. **Los gastos salen del efectivo de la caja.** Si uno se paga por transferencia, se anota igual pero no se resta del efectivo.
10. **Lo que queda al cerrar se sugiere al abrir.** Si al abrir cuentan otra cosa, queda anotado.
11. **Tope de diferencia de caja: $500** y **tope de descuento del cajero: 10 %**, de entrada. Se cambian en la configuración.
12. **Billetes para contar:** $20.000, $10.000, $2.000, $1.000, $500, $200 y $100, más una línea para "monedas y billetes chicos". Se cambian en la configuración.
13. **Los aumentos redondean hacia arriba** ($1.230 con redondeo a $100 queda en $1.300). Se puede cambiar a "al más cercano".
14. **Deshacer el último aumento** deja todo como estaba, salvo los precios que alguien cambió a mano después: esos te los muestra antes y elegís qué hacer.
15. **Si un precio cambió mientras un aparato vendía sin internet**, la venta se respeta tal como se hizo y al dueño le llega un aviso ("vendido con precio viejo").
16. **Productos por peso:** precio por kilo y se venden en gramos. No cuentan para el mínimo mayorista.
17. **Ventas a cuenta corriente sin internet:** se permiten a clientes ya cargados; el saldo se actualiza al subir.
18. **El aparato se bloquea solo** a los 15 minutos sin uso (se cambia en la configuración) y vuelve a preguntar quién sos.
19. **Códigos de barra internos:** EAN-13 que empiezan con 2, el rango reservado para uso interno, así no chocan con los códigos de fábrica.
20. **Comprobante:** como imagen (se ve directo en WhatsApp) y como PDF; impreso, en formato de 58 u 80 mm. Siempre dice "Documento no válido como factura".
21. **El lector de códigos USB o bluetooth** funciona en la pantalla de venta aunque no esté tocado el buscador.
22. **La base va en San Pablo (Brasil)**, la más cercana a Argentina, como los proyectos de Tratto.
23. **Las copias diarias** van, por ahora, a un depósito aparte dentro de Supabase; a Cloudflare R2 cuando haya negocios pagando.

---

## 5. Quién puede qué

✓ sí · ✗ no · **opción**: arranca apagado y el dueño lo puede prender (permiso suelto). Nadie borra nada: se anula o se desactiva, y queda registrado.

| Qué | Dueño | Encargado | Cajero |
|---|:-:|:-:|:-:|
| Vender, cobrar y mandar el comprobante | ✓ | ✓ | ✓ |
| Abrir y cerrar caja | ✓ | ✓ | ✓ |
| Registrar gastos e ingresos | ✓ | ✓ | ✓ |
| Registrar un retiro | ✓ | ✓ | opción |
| Hacer descuentos | ✓ sin tope | hasta el tope (opción: sin tope) | hasta el tope |
| Cambiar un producto por otro | ✓ | ✓ | ✓ |
| Devolver plata (D6) | ✓ | ✓ | opción |
| Anular una venta | ✓ | opción | ✗ |
| Ver las ventas del día | ✓ | ✓ | solo las suyas |
| Ver cuánto debería haber antes de contar | ✓ | opción | ✗ |
| Ver costos y ganancias | ✓ | ✗ | ✗ |
| Escribir el costo al cargar mercadería (D5) | ✓ | ✓ | ✗ |
| Cambiar precios y hacer aumentos | ✓ | opción | ✗ |
| Crear y editar productos | ✓ | opción | ✗ |
| Importar desde Excel | ✓ | ✗ | ✗ |
| Cargar mercadería | ✓ | ✓ | opción |
| Ajustar stock con motivo | ✓ | ✓ | ✗ |
| Pasar mercadería entre lugares | ✓ | ✓ | opción |
| Contar inventario | ✓ | ✓ | ✓ |
| Confirmar las diferencias del inventario | ✓ | ✗ | ✗ |
| Imprimir etiquetas | ✓ | ✓ | ✓ |
| Vender a cuenta corriente y cobrar saldos | ✓ | ✓ | ✓ |
| Crear clientes | ✓ | ✓ | opción |
| Ver los números del negocio | ✓ | ✗ | ✗ |
| Manejar empleados, claves, aparatos y permisos | ✓ | ✗ | ✗ |
| Cambiar la configuración | ✓ | ✗ | ✗ |
| Corregir un cierre | ✓ | ✗ | ✗ |
| Bajar todos los datos | ✓ | ✗ | ✗ |

---

## 6. Cómo entra cada uno

- **Dueño:** con su mail y su contraseña, desde cualquier celular o compu.
- **Autorizar un aparato:** el dueño entra en ese celular o compu y toca **"Usar este aparato en el negocio"**; le pone un nombre ("Celular feria"). Su sesión se cierra y el aparato queda listo para el equipo. Si se pierde, el dueño lo da de baja desde su panel y deja de funcionar.
- **Empleados:** en un aparato autorizado, tocan su nombre y ponen su clave de 4 números. Las claves se guardan cifradas; 5 intentos fallidos traban el ingreso unos minutos y le avisan al dueño. Todo lo que hacen queda a su nombre.
- **Vos (administrador):** con tu mail y tu contraseña entrás a tu panel.

---

## 7. Pantallas

**En el aparato del negocio** (barra de abajo: Vender · Caja · Stock · Más)
1. **¿Quién sos?** Los nombres del equipo y el teclado para la clave.
2. **Abrí la caja.** Elegís la caja y contás el efectivo inicial (te sugiere lo que quedó). Sin caja abierta no se puede vender.
3. **Vender.** Buscador, cámara, más vendidos, lo que se lleva y el aviso de mayorista.
4. **Elegir talle y color** (o el peso).
5. **Cobrar.** Medios de pago, vuelto, dividir el pago, descuento y cliente para cuenta corriente.
6. **Venta lista.** El vuelto en grande, compartir por WhatsApp e imprimir; la próxima venta arranca tocando un producto.
7. **Ventas del turno.** Buscar una venta, reimprimir, cambio o devolución, anular (con permiso).
8. **Cambio o devolución.**
9. **Movimientos de caja.** Gasto, retiro o ingreso, con foto del ticket.
10. **Cerrar caja · Contá la plata.** Billete por billete.
11. **Cerrar caja · Resultado.** Falta, sobra o da justo; explicación si pasa el tope; cuánto queda y cuánto se retira.
12. **Resumen del cierre.** El botón "Mandar resumen al dueño".
13. **Stock.** Buscar un producto y ver cuánto hay en cada lugar.
14. **Entrada de mercadería.**
15. **Ajuste de stock**, con motivo.
16. **Pase entre lugares.**
17. **Conteo de inventario**, escaneando, por sector o completo.
18. **Por agotarse y qué pedir**, agrupado por proveedor.
19. **Clientes.** Saldo, sus compras, registrar un pago y mandar el saldo por WhatsApp.
20. **Estado de la conexión.** Qué falta subir.

**Solo el dueño**
21. **Inicio.** Lo de hoy: cuánto se vendió en cada caja, el efectivo en las cajas abiertas y los avisos.
22. **Números del negocio.** Día, semana y mes contra el período anterior; ganancia real (si a un producto le falta el costo, lo avisa y no lo inventa); más vendidos; mercadería sin movimiento en 30, 60 y 90 días; ventas por empleado, por medio de pago y por caja; gastos por categoría; todo a Excel.
23. **Cierres.** Historial con filtros por caja, empleado y fecha, diferencias en rojo y correcciones.
24. **Productos.** Lista, alta y edición con variantes, códigos de barra y foto.
25. **Importar desde Excel o CSV.** Elegir qué columna es qué y vista previa con los errores.
26. **Aumento de precios.** A qué, cuánto, redondeo, vista previa, aplicar y deshacer.
27. **Historial de precios.**
28. **Etiquetas para imprimir**, en hoja A4 o en impresora de etiquetas.
29. **Historial de un producto.** Todos sus movimientos de stock.
30. **Revisar un conteo de inventario.** Confirmar las diferencias como ajuste.
31. **Avisos.** Stock negativo, diferencias de caja, precios viejos y claves trabadas.
32. **Equipo.** Empleados, roles, claves y permisos sueltos.
33. **Aparatos autorizados.**
34. **Configuración.** Datos y logo, colores, rubro, partes que se usan, reglas, medios de pago, billetes, categorías de gastos, cajas y lugares.
35. **Bajar mis datos.** Todo a Excel, una hoja por tema.

**Tu panel (administrador)**
36. **Negocios.** Lista con estado (prueba, activo, suspendido) y fecha de la última venta.
37. **Nuevo negocio**, con su dueño.
38. **Ficha de un negocio.** Suspender o reactivar y ver su configuración (queda registrado que entraste).
39. **Negocio de demostración.** Reiniciar con un botón.

**Generales**
40. **Entrar** con mail y contraseña, y "olvidé mi contraseña".
41. **Instalar la aplicación.** Pasos para Android y para iPhone.
42. **Cuenta suspendida.** Solo lectura: ver y bajar los datos.

---

## 8. Recorrido de cada uno

**Cajero, un día en la feria**
1. Abre la aplicación, toca su nombre y pone su clave.
2. "Abrí la caja": elige "Puesto feria" y cuenta el efectivo inicial (le sugiere lo que quedó ayer).
3. Vende: toca un producto o lo pasa por el lector → "Cobrar" → toca cómo paga. Listo. Si el cliente quiere el comprobante, se lo manda por WhatsApp.
4. Paga un flete: "Caja" → "Gasto", con monto, motivo y foto del ticket.
5. Al terminar: "Cerrar caja" → cuenta billete por billete → confirma → ve si falta o sobra → si pasa el tope, explica qué pasó → elige cuánto queda para mañana → "Mandar resumen al dueño".

**Encargado:** lo mismo, y además:
- Llega mercadería: "Stock" → "Entrada" → escanea o busca → cantidad y costo → guardar.
- Se rompió algo: "Ajuste", con el motivo.
- Lleva mercadería del depósito a la feria: "Pase".
- Mira las ventas del día.

**Dueño, desde la casa o en el puesto**
- En "Inicio" ve cuánto se vendió hoy en cada caja y los avisos.
- Si pasa por el puesto y se lleva plata: entra con su clave (D3) y registra el retiro.
- Le llega el resumen del cierre por WhatsApp. En "Cierres" ve el historial con las diferencias en rojo y, si hace falta, hace una corrección (queda aparte; el cierre original no se toca).
- Sube precios: "Aumento" → 10 % a una categoría, redondeo a $100 → mira la vista previa → aplica. Si se equivocó, deshace.
- Carga productos o importa su Excel, imprime etiquetas, maneja empleados, aparatos y permisos, y baja todo a Excel cuando quiere.

**Vos (administrador)**
- "Nuevo negocio": nombre, link, rubro, logo, colores y el mail del dueño. En 10 minutos está andando.
- Ves qué negocios usan el sistema (última venta) y los suspendés o reactivás.
- Le mostrás la demostración a un posible cliente y la reiniciás con un botón.

---

## 9. La venta en 3 toques

1. Tocás el producto en "Más vendidos" (o lo pasás por el lector, y no suma toques).
2. Tocás **Cobrar**.
3. Tocás cómo paga: **Justo**, el billete que te dio (**$20.000**, **$10.000**) o **Transferencia**. La venta se guarda y te muestra el vuelto en grande (en el ejemplo de abajo, con $20.000 el vuelto es $2.600).

- **Talles y colores:** el lector ya sabe cuál es, y en "Más vendidos" aparecen las combinaciones que más salen ("Vincha negra"). Solo si hay que elegirlo a mano suma un toque.
- **Dos medios de pago:** "Dividir el pago" suma un toque.
- **La próxima venta** arranca tocando un producto desde la pantalla del vuelto, sin pasos de más.

Bocetos de las pantallas (los productos y los precios son de ejemplo):

```
┌────────────────────────────────────┐
│ ARTU · Puesto feria       En línea │
│ [Buscar o escanear…    ] [Cámara]  │
│                                    │
│ MÁS VENDIDOS                       │
│ ┌────────┐ ┌────────┐ ┌────────┐   │
│ │ Aros   │ │ Pulsera│ │ Collar │   │
│ │ $3.500 │ │ $4.200 │ │ $6.900 │   │
│ └────────┘ └────────┘ └────────┘   │
│ ┌────────┐ ┌────────┐ ┌────────┐   │
│ │ Anillo │ │ Hebilla│ │ Vincha │   │
│ │ $2.800 │ │ $1.900 │ │ $2.400 │   │
│ └────────┘ └────────┘ └────────┘   │
│                                    │
│ Llevás 4 de 6 para precio mayorista│
│ 4 productos              $17.400   │
│ ┌────────────────────────────────┐ │
│ │             COBRAR             │ │
│ └────────────────────────────────┘ │
├────────────────────────────────────┤
│  Vender   Caja    Stock    Más     │
└────────────────────────────────────┘
```

```
┌────────────────────────────────────┐
│ COBRAR                   $17.400   │
│                                    │
│ Efectivo                           │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ Justo        │ │ $20.000      │  │
│ └──────────────┘ └──────────────┘  │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ $10.000      │ │ Otro monto   │  │
│ └──────────────┘ └──────────────┘  │
│ Otros medios                       │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ Transferencia│ │ Mercado Pago │  │
│ └──────────────┘ └──────────────┘  │
│ ┌──────────────┐ ┌──────────────┐  │
│ │ Débito       │ │ Crédito      │  │
│ └──────────────┘ └──────────────┘  │
│ ┌────────────────────────────────┐ │
│ │ Cuenta corriente               │ │
│ └────────────────────────────────┘ │
│                                    │
│ [Dividir el pago]     [Descuento]  │
└────────────────────────────────────┘
```

---

## 10. El cierre de caja

**Cuánto debería haber en efectivo.** Es la fórmula del pedido, con dos agregados: los pagos de cuenta corriente y los cambios y devoluciones en efectivo.

```
  efectivo al abrir
+ ventas cobradas en efectivo (lo que te dieron menos el vuelto)
+ pagos de cuenta corriente recibidos en efectivo
+ ingresos
− gastos pagados en efectivo
− retiros
± cambios y devoluciones pagados en efectivo
  (las ventas anuladas no cuentan)
```

**Ejemplo (la prueba 1 del pedido):** abrís con $20.000. Vendés 3 productos por $23.000: te pagan $15.000 en efectivo y $8.000 por transferencia. Pagás un flete de $5.000 y el dueño retira $10.000. Debería haber 20.000 + 15.000 − 5.000 − 10.000 = **$20.000**. Contás $19.000: **faltan $1.000**. Como pasa el tope de $500, te pide que cuentes qué pasó.

```
┌────────────────────────────────────┐
│ CERRAR CAJA · Puesto feria         │
│ Contá la plata                     │
│                                    │
│  $20.000  ×  [ 0 ]            $0   │
│  $10.000  ×  [ 1 ]       $10.000   │
│   $2.000  ×  [ 3 ]        $6.000   │
│   $1.000  ×  [ 2 ]        $2.000   │
│     $500  ×  [ 2 ]        $1.000   │
│  Monedas y billetes chicos    $0   │
│                                    │
│ CONTASTE                 $19.000   │
│ ┌────────────────────────────────┐ │
│ │      Confirmar el conteo       │ │
│ └────────────────────────────────┘ │
│ Lo que debería haber lo ves        │
│ recién después de confirmar.       │
└────────────────────────────────────┘
```

```
┌────────────────────────────────────┐
│ CERRAR CAJA · Puesto feria         │
│                                    │
│        FALTAN $1.000               │
│                                    │
│ Debería haber          $20.000     │
│ Contaste               $19.000     │
│                                    │
│ La diferencia pasa los $500.       │
│ Contá qué pasó (obligatorio):      │
│ [                              ]   │
│                                    │
│ Queda para mañana  [ $10.000 ]     │
│ Se retira               $9.000     │
│ ┌────────────────────────────────┐ │
│ │         Cerrar la caja         │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```

Una vez cerrada, la caja no se reabre ni se edita. Solo el dueño puede hacer una corrección, que queda registrada aparte.

**El resumen que le llega al dueño** (ejemplo; el botón abre WhatsApp con el texto listo, y además queda guardado en su panel):

```
Cierre Puesto feria · 12/12 · Juan
Vendido $23.000 · 3 ventas · 0 anuladas
Efectivo $15.000 · Transferencia $8.000
Gastos $5.000 · Retiros $10.000
Debía haber $20.000 · Contó $19.000
FALTAN $1.000: "Le di mal un vuelto"
Quedan $10.000 · Se retiran $9.000
Por agotarse: Aros perla (2), Vincha negra (1)
```

---

## 11. Sin internet

- **Se puede:** vender, cobrar, armar el comprobante, abrir y cerrar la caja (ver 2.6), registrar gastos, retiros e ingresos, hacer cambios y devoluciones, contar inventario, cargar mercadería y ajustar stock. El comprobante y el resumen se arman igual, y WhatsApp los manda cuando vuelve la señal.
- **Necesita internet:** lo del dueño (precios, aumentos, importar, empleados, aparatos, configuración y números).
- **Cómo funciona:** cada operación se guarda en el aparato con un identificador propio. Cuando vuelve la conexión se sube sola; la base la recibe una sola vez aunque llegue dos veces, y el aparato no la borra hasta que la base confirma que la guardó.
- **Siempre se ve el estado:** "En línea" o "Sin conexión · 3 ventas por subir".
- **Si hay un conflicto, gana lo que pasó y se avisa:** si dos celulares vendieron la última unidad, el stock queda en −1, marcado, y el dueño recibe el aviso; si un precio cambió en el medio, la venta se respeta y queda el aviso. Nada se pisa en silencio.

---

## 12. Cómo se va a ver

- **Primero el celular:** botones grandes (los principales de 56 px de alto; el mínimo pedido es 48) y lo importante abajo, al alcance del pulgar. Se usa con una mano.
- **Nada importante a más de 2 toques:** la barra de abajo (Vender, Caja, Stock, Más) lleva a todo. Por ejemplo, Caja → Cerrar caja.
- **Se lee a pleno sol:** buen contraste y totales grandes.
- **Los colores de cada negocio.** Si un color no se lee bien, el sistema elige solo texto blanco o negro para cumplir el contraste AA.
- **Rojo para faltantes, verde para "da justo"** y ámbar para avisos.
- **Textos cortos y en vos:** "Abrí la caja", "Contá la plata", "Te faltan $2.300". Sin palabras en inglés.
- **Cada acción responde:** "Venta guardada", "Sin conexión, se sube después".
- **En la compu** se puede usar todo con el teclado (atajos para buscar y para cobrar).
- **Sobrio y prolijo**, sin adornos.

---

## 13. Tablas de la base de datos (para quien programa)

**Reglas para todas las tablas**
- Identificador `uuid` creado en el aparato: una operación hecha sin internet ya tiene su identificador y no se duplica al subir.
- `negocio_id` en todas las tablas de un negocio, con reglas de seguridad de la base (RLS) para que nadie vea ni toque lo de otro negocio.
- **Plata en centavos enteros** (`bigint`): $1.234,50 se guarda como `123450`. Los redondeos se hacen en un solo lugar del código.
- Cantidades con hasta 3 decimales (`numeric(12,3)`), para vender por peso.
- `creado_en` (hora de la base) y, en todo lo que se puede hacer sin internet, también `hora_aparato`.
- `creado_por` (la persona) y `aparato_id`. Nada se borra: se anula o se desactiva.

**A. Negocios, personas y aparatos**

| Tabla | Qué guarda | Datos principales |
|---|---|---|
| `negocios` | Cada negocio cliente | nombre, link (`slug`), estado (prueba, activo, suspendido), si es la demostración, rubro, logo, colores, dirección, teléfono, redes, partes que usa, reglas (mínimo mayorista, tope de descuento, tope de diferencia, redondeo, bloqueo por inactividad), fin de la prueba |
| `equipo` | Las personas del negocio | nombre, rol (dueño, encargado, cajero), usuario si entra con mail, clave de 4 números cifrada, activo |
| `permisos_sueltos` | Lo que el dueño prende o apaga | rol, permiso, prendido |
| `aparatos` | Celulares y compus autorizados | nombre, letra para los comprobantes (F1), último número de comprobante, usuario técnico del aparato, quién lo autorizó, último uso, activo |
| `sesiones` | Quién usó cada aparato y cuándo | aparato, persona, desde, hasta, si fue sin internet |
| `intentos_clave` | Intentos de clave, para trabar | persona, aparato, cuándo, si acertó |
| `administradores` | Vos y quien sumes | usuario |
| `accesos_admin` | Cada vez que un administrador entra a un negocio | administrador, negocio, cuándo, para qué |

**B. Productos y precios**

| Tabla | Qué guarda | Datos principales |
|---|---|---|
| `categorias` | Categorías de productos | nombre |
| `proveedores` | Proveedores | nombre, teléfono, notas |
| `productos` | Cada producto | nombre, código interno, categoría, proveedor, foto, costo, cómo sale el precio (a mano o costo más margen), margen, precio minorista, precio mayorista, por unidad o por peso, stock mínimo, activo, `mostrar_en_web` (preparado) |
| `variantes` | Cada talle y color (o la única) | producto, talle, color, precio propio (opcional), stock mínimo propio, activo |
| `codigos_barra` | Uno o más códigos por variante | código, variante, si lo generó el sistema |
| `aumentos` | Cada aumento por porcentaje | a qué (todo, categoría o proveedor), listas, porcentaje, redondeo, cantidad de precios, quién, cuándo, si se deshizo |
| `historial_precios` | Cada cambio de precio | producto o variante, lista, antes, después, aumento del que vino, quién, cuándo |

**C. Stock**

| Tabla | Qué guarda | Datos principales |
|---|---|---|
| `lugares` | Local, depósito, puesto de feria | nombre, activo |
| `movimientos_stock` | Todo lo que entra y sale (nunca se edita) | variante, lugar, cantidad (+/−), tipo (venta, anulación, devolución, entrada, ajuste, pase, conteo), motivo, costo de compra, proveedor, a qué venta, pase o conteo pertenece, quién, hora |
| `stock_actual` | Lo que hay ahora, ya calculado | variante, lugar, cantidad, marca de negativo |
| `conteos` | Cada conteo de inventario | lugar, sector, estado (contando, para revisar, confirmado), quién, cuándo |
| `conteo_items` | Lo contado | variante, contado, lo que debería haber, diferencia |
| `avisos` | Avisos para el dueño | tipo (stock negativo, diferencia de caja, precio viejo, clave trabada, conflicto al subir), detalle, visto |

**D. Caja y ventas**

| Tabla | Qué guarda | Datos principales |
|---|---|---|
| `cajas` | "Puesto feria", "Envíos" | nombre, lugar del que sale la mercadería, activa |
| `turnos_caja` | Cada apertura de una caja | caja, quién abrió, cuándo, efectivo inicial, aparatos que la usaron, estado |
| `medios_pago` | Medios de pago del negocio | nombre, tipo (efectivo, transferencia, Mercado Pago, débito, crédito, cuenta corriente, otro), orden, activo |
| `ventas` | Cada venta | número (aparato + correlativo), turno, cliente, quién vendió, subtotal, descuento, total, si aplicó mayorista, si se hizo sin internet, estado (válida o anulada), quién la anuló, cuándo y por qué, hora |
| `venta_items` | Lo que se llevó | variante, descripción (como estaba ese día), cantidad, precio aplicado, lista (minorista o mayorista), descuento, costo de ese momento (para la ganancia) |
| `venta_pagos` | Cómo pagó | medio, monto; en efectivo, lo que entregó y el vuelto |
| `devoluciones` | Cambios y devoluciones | venta original, turno, quién, motivo, diferencia de plata y cómo se pagó |
| `devolucion_items` | Lo que vuelve y lo que se lleva | variante, cantidad, si entra o sale |
| `movimientos_caja` | Gastos, retiros e ingresos | turno, tipo, categoría, monto, medio, motivo, foto del ticket, quién, hora |
| `categorias_gasto` | Flete, proveedor, comida, limpieza… | nombre |
| `billetes` | Billetes y monedas para contar | valor, orden, activo |
| `cierres` | Cada cierre | turno, efectivo contado, efectivo esperado, diferencia, explicación, cuánto quedó, cuánto se retiró, resumen por medio de pago, quién, hora |
| `cierre_billetes` | El conteo de cada billete | valor, cantidad |
| `correcciones_cierre` | Correcciones del dueño (el cierre original no se toca) | cierre, qué se corrige, monto, motivo, cuándo |

**E. Clientes**

| Tabla | Qué guarda | Datos principales |
|---|---|---|
| `clientes` | Clientes con cuenta corriente | nombre, teléfono, saldo (calculado), activo |
| `cuenta_corriente` | Compras a cuenta y pagos | cliente, tipo (compra, pago, ajuste), monto, venta, medio de pago, turno si se cobró en una caja, quién, hora |

**F. Funcionamiento**

| Tabla | Qué guarda | Datos principales |
|---|---|---|
| `operaciones` | Cada operación recibida, para no duplicar | identificador, aparato, tipo, cuándo llegó, resultado |
| `registro` | Quién hizo qué | quién, aparato, qué hizo, sobre qué, antes y después, cuándo |
| `importaciones` | Cada importación de Excel | archivo, filas, errores, estado |
| `importacion_filas` | Las filas antes de confirmar | datos, error |
| `copias` | Las copias diarias | negocio, fecha, archivo, tamaño |

**Preparado para la segunda versión (no se construye ahora):** el campo `mostrar_en_web` en productos y una consulta pública de solo lectura por negocio (nombre, foto, precio, variantes y "hay / no hay", nunca costos ni cantidades); y una tabla `pedidos` con origen "web" y estado "pendiente".

---

## 14. Operaciones que se hacen enteras (o no se hacen)

Son funciones de la base. Cada una recibe el identificador de la operación: si ya la recibió, devuelve el mismo resultado sin repetirla.

- Caja y ventas: `abrir_caja`, `registrar_venta`, `anular_venta`, `registrar_devolucion`, `registrar_movimiento_caja`, `cerrar_caja`, `corregir_cierre`.
- Stock: `entrada_mercaderia`, `ajustar_stock`, `pasar_entre_lugares`, `confirmar_conteo`.
- Precios y productos: `vista_previa_aumento`, `aplicar_aumento`, `deshacer_aumento`, `importar_productos`.
- Clientes: `registrar_pago_cliente`.
- Ingreso: `entrar_con_clave`, `autorizar_aparato`, `dar_de_baja_aparato`.
- Administración: `crear_negocio`, `cambiar_estado_negocio`, `reiniciar_demo`.
- Copias: `copia_diaria`, una tarea programada que guarda un archivo por negocio.

`stock_actual` y el saldo de los clientes se actualizan **en la misma operación** que crea el movimiento. Todas las noches una revisión confirma que coinciden con la suma de los movimientos; si algo no coincide, aviso.

---

## 15. Seguridad

- **Cada negocio en su espacio:** reglas de la base sobre `negocio_id` en todas las tablas.
- **Permisos en la base:** una función `puede('anular_venta')` mira el rol de la persona que usa el aparato y los permisos sueltos; las reglas y las funciones la consultan. La pantalla esconde botones, pero la que decide es la base.
- **Cierre ciego en la base:** quien cierra no puede leer lo esperado; `cerrar_caja` lo calcula y lo devuelve recién después de guardar el conteo.
- **Negocio suspendido:** puede leer y bajar sus datos; las reglas de escritura lo frenan.
- **Aparatos:** cada aparato autorizado tiene su propio usuario técnico, y los empleados entran sobre ese aparato con `entrar_con_clave` (clave cifrada con bcrypt; intentos y trabas en la base).
- **Sin internet:** el aparato guarda cifradas las claves de quienes entraron ahí en los últimos 7 días y las comprueba él; lo hecho sin internet queda marcado como tal en el registro.
- **Fotos y archivos:** privados y separados por negocio.
- **Tus accesos de administrador** quedan registrados.
- Después de cada cambio en la base se corre el revisor de seguridad de Supabase.

---

## 16. Herramientas (todas libres y gratis, con versiones fijas)

| Para qué | Qué |
|---|---|
| Aplicación | React, TypeScript, Vite y React Router |
| Instalable y sin internet | vite-plugin-pwa y Dexie (guardado en el aparato) |
| Estilos | Tailwind CSS |
| Base de datos y usuarios | Supabase: base Postgres, usuarios, archivos, funciones y tareas programadas |
| Publicación | Cloudflare Pages, con una función chica que arma el nombre y el ícono de cada negocio |
| Códigos de barra | El lector del navegador y, si no está, ZXing (zxing-wasm); JsBarcode para las etiquetas |
| Excel | SheetJS, la versión oficial de su sitio (la de npm quedó vieja y tiene fallas conocidas) |
| Comprobante | Imagen y PDF armados en el aparato (html-to-image y jsPDF) |
| Pruebas | Vitest (cuentas), pgTAP (base y permisos) y Playwright (punta a punta, en celular y compu) |

---

## 17. Las 10 pruebas del pedido

| # | Prueba | Cómo se prueba |
|---|---|---|
| 1 | Cierre con faltante de $1.000 y explicación obligatoria | De punta a punta en el navegador y en la base |
| 2 | 6 surtidas con precio mayorista; con 5 no, y avisa "te falta 1" | Prueba de cuentas y en el navegador |
| 3 | 5 ventas y 1 gasto sin internet; se suben una sola vez y la caja da igual | En el navegador con internet cortado; se compara con la misma caja hecha con internet |
| 4 | Dos celulares venden la última unidad a la vez | Dos ventas al mismo tiempo contra la base: stock en −1, marcado y con aviso |
| 5 | El cajero no puede ver ganancias, cambiar precios ni anular | En la pantalla y llamando directo a la base con su sesión |
| 6 | Aumento del 10 % con redondeo a $100, y deshacer | Prueba de cuentas y en la base: vista previa igual al resultado; deshacer deja todo como estaba |
| 7 | Excel de 300 productos con talles, colores y errores | Detecta las filas con error y no importa nada a medias |
| 8 | Bajar todo a Excel | Cada hoja se compara con lo que muestra la aplicación |
| 9 | El negocio A no puede leer ni tocar nada del B | Prueba de la base sobre todas las tablas |
| 10 | Negocio suspendido | Entra, ve y baja sus datos, pero no puede vender |

---

## 18. Etapas y qué vas a poder probar en cada una

| Etapa | Qué se hace | Qué probás vos |
|---|---|---|
| 2 · Base | Negocios, usuarios, roles, aparatos y claves; configuración; aplicación instalable; tu panel básico | Crear un negocio, instalarlo en tu celular con su logo, autorizar un aparato y entrar con clave |
| 3 · Productos y stock | Productos con variantes, importar Excel, entradas, ajustes, lugares, historial y stock mínimo | Cargar productos con talles, importar un Excel, mover mercadería y ver "por agotarse" |
| 4 · Venta y caja | Apertura, venta rápida con cámara, pagos combinados, mayorista, gastos y retiros, cierre ciego, resumen y comprobante | Un día de caja completo (pruebas 1 y 2) |
| 5 · Sin internet | Cola de operaciones, subida sin duplicados y estado de la conexión | Vender en modo avión y volver (prueba 3) |
| 6 · Dueño | Números, aumentos, etiquetas, clientes, bajar a Excel, copias diarias y demostración | Todo lo del dueño |
| 7 · Piloto Artu | Configurar Artu (ropa y accesorios, mayorista con 6 surtidas, cajas "Puesto feria" y "Envíos"), importar su catálogo y probar un día | Un día real desde el celular |

Al terminar cada etapa freno y te muestro capturas en celular y en compu, cómo probarlo paso a paso y qué quedó pendiente.

---

## 19. Costos

| | Mientras se construye | Con negocios pagando |
|---|---|---|
| Publicación (Cloudflare Pages) | $0 | $0 (la parte que arma el nombre de cada negocio tiene 100.000 usos gratis por día) |
| Base de datos (Supabase) | $0, pausando "Tratto Staging" (D1) | US$25 por mes (Pro) |
| Mails (Brevo) | No hace falta (D2) | $0, hasta 300 por día |
| Dominio propio | No hace falta | Opcional: solo si querés un link propio para cada negocio |

**Cuándo pasar a pago.** Supabase gratis tiene 500 MB de base, 1 GB de archivos y 5 GB de tráfico por mes; no hace copias propias y, si pasa una semana sin uso, pausa el proyecto (se reactiva desde su panel). Calculo que un negocio con 50 ventas por día ocupa unos 60 MB de base por año, y sus fotos y sus 30 copias, entre 100 y 300 MB. Con unos 4 a 8 negocios activos se llega a algún límite durante el primer año (primero se llenan los archivos, por las copias). Igual **recomiendo pasar a Pro (US$25 por mes) desde el primer negocio que pague**, por las copias diarias de la base y para que nunca se pause; con un abono se cubre. Al final del proyecto rehago esta cuenta con el uso real.

---

## 20. El piloto con Artu (etapa 7)

Así queda configurado, con lo que dice el pedido y los valores de entrada de la parte 4 (todo se cambia desde la configuración):

| Qué | Cómo queda |
|---|---|
| Rubro | Ropa y accesorios: talle y color |
| Mínimo mayorista | 6 unidades surtidas |
| Cajas | "Puesto feria" y "Envíos" |
| Lugares de stock | Uno por caja: "Feria" y "Envíos" (si tiene un depósito aparte, se suma) |
| Medios de pago | Efectivo, transferencia, Mercado Pago, débito, crédito y cuenta corriente |
| Topes | Descuento del cajero hasta 10 % · diferencia de caja hasta $500 sin explicación |
| Comprobante | Por WhatsApp, como imagen o PDF |
| Catálogo | El Excel o JSON que me pasás vos, como dice el pedido |

No encontré la página ni las redes de Artu buscando ese nombre. Si me pasás el link de su página, saco de ahí el logo, los colores y los datos de contacto. Hasta entonces quedan marcados como pide el pedido (recién hacen falta en la etapa 7):
- logo, colores, dirección, teléfono y redes: [COMPLETAR];
- quiénes trabajan y con qué rol: [COMPLETAR];
- si usa impresora térmica o lector de códigos, marca y modelo: [COMPLETAR].

---

## 21. Fuera de esta versión

- Facturación electrónica de ARCA.
- Conexión con Mercado Pago (cobro con QR o con link).
- Proveedores con cuenta corriente y órdenes de compra completas.
- Pedir contraseñas de Mercado Pago, del banco o la clave fiscal de ARCA: **nunca**, en ninguna versión.
- Preparado pero no construido: catálogo para la página web, pedidos que entran desde la web y resumen automático por WhatsApp (necesita la conexión oficial de WhatsApp, que es paga).
