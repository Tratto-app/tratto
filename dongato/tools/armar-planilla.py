#!/usr/bin/env python3
"""Arma la planilla inicial de Don Gato (Excel) para subirla a Google Drive como
Google Sheets. Sale de tools/datos-iniciales.json (los productos de la muestra).

Uso:  python3 dongato/tools/armar-planilla.py <salida.xlsx> <link carpeta fotos> <link foto portada>
"""
import json, pathlib, sys
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter
from openpyxl.comments import Comment

RAIZ = pathlib.Path(__file__).resolve().parent.parent
datos = json.loads((RAIZ / 'tools' / 'datos-iniciales.json').read_text(encoding='utf-8'))
salida, link_fotos, link_portada = sys.argv[1], sys.argv[2], sys.argv[3]

VIOLETA, AMARILLO, CLARO = '78489A', 'FFE11A', 'F4EEF9'
titulo_font = Font(bold=True, color='FFFFFF', size=11)
titulo_fill = PatternFill('solid', fgColor=VIOLETA)
ayuda_font = Font(italic=True, color='5C5466', size=10)
borde = Border(bottom=Side(style='thin', color='E4D6F0'))
FILAS = 5000  # hasta dónde llegan las listas desplegables

ESPECIES = ['Perro', 'Gato', 'Perro y gato', 'Aves', 'Roedores', 'Peces', 'Otros', 'Todas']
CATS = [c['nombre'] for c in datos['CATEGORIAS']] + ['Varios']
ETIQUETAS = ['Promo del mes', 'Nuevo', 'Más vendido', 'Ejemplo']
SI_NO = ['Sí', 'No']
COLORES = ['violeta', 'amarillo', 'negro', 'blanco', 'rosa', 'celeste', 'verde', 'naranja', 'rojo', 'violeta oscuro']

wb = Workbook()

def encabezado(ws, columnas, anchos):
    ws.append(columnas)
    for i, ancho in enumerate(anchos, 1):
        c = ws.cell(row=1, column=i)
        c.font, c.fill = titulo_font, titulo_fill
        c.alignment = Alignment(vertical='center', wrap_text=True)
        ws.column_dimensions[get_column_letter(i)].width = ancho
    ws.row_dimensions[1].height = 30
    ws.freeze_panes = 'B2' if len(columnas) > 6 else 'A2'

def lista(ws, opciones, rango, permitir_otros=True):
    dv = DataValidation(type='list', formula1='"' + ','.join(opciones) + '"', allow_blank=True,
                        showErrorMessage=not permitir_otros, errorStyle='warning')
    dv.error = 'Elegí una opción de la lista.'
    ws.add_data_validation(dv)
    dv.add(rango)

def notas(ws, textos):
    for i, t in enumerate(textos, 1):
        if t:
            c = Comment(t, 'Don Gato'); c.width, c.height = 260, 90
            ws.cell(row=1, column=i).comment = c

def texto(ws, col):
    for r in range(2, FILAS + 1):
        ws.cell(row=r, column=col).number_format = '@'

# ---------------- Cómo usar ----------------
ws = wb.active
ws.title = 'Cómo usar'
ws.column_dimensions['A'].width = 110
ws.sheet_view.showGridLines = False
lineas = [
    ('DON GATO · CÓMO USAR ESTA PLANILLA', 'h1'),
    ('Lo que cambien acá aparece en dongatobegui.vercel.app en un minuto. No hace falta tocar nada más.', ''),
    ('', ''),
    ('LAS PESTAÑAS', 'h2'),
    ('• Productos: un renglón por producto. Lo único obligatorio es el nombre.', ''),
    ('• Precios: para cambiar muchos precios de una. Pegan el código y el precio de su sistema y pisa el precio de Productos.', ''),
    ('• Promos: una promo por renglón. Se muestra sola entre las fechas Desde y Hasta.', ''),
    ('• Portada: el título, la foto y el color del principio de la página.', ''),
    ('• Negocio: WhatsApp, horarios, envíos y formas de pago.', ''),
    ('• Servicios: los servicios de la veterinaria. Con «Sí» en Mostrar aparece en la página.', ''),
    ('', ''),
    ('PRODUCTOS', 'h2'),
    ('• Código: el mismo de su sistema de stock. Así la pestaña Precios sabe qué producto actualizar.', ''),
    ('• Especie y Categoría: elijan de la lista. Si quedan vacías, la página las adivina por el nombre («Piedras sanitarias» va a Higiene y a Gatos).', ''),
    ('• Precio: con o sin $ y puntos, como les quede cómodo. Vacío = «Precio a confirmar».', ''),
    ('• Precio anterior: si es más alto que el precio, sale tachado con la etiqueta Oferta.', ''),
    ('• Destacado «Sí»: aparece primero en el catálogo.', ''),
    ('• Visible «No»: lo esconde sin borrarlo, por ejemplo cuando no hay stock.', ''),
    ('', ''),
    ('FOTOS', 'h2'),
    ('1. Suban la foto a la carpeta Fotos (link de abajo). Desde el celular: app Drive › + › Subir.', ''),
    ('2. En la foto: tres puntitos › Compartir › Copiar link.', ''),
    ('3. Peguen el link en la columna Foto del producto. En la planilla se ve el link; en la página se ve la foto.', ''),
    (f'Carpeta de fotos: {link_fotos}', 'link'),
    ('', ''),
    ('CARGAR MUCHOS PRODUCTOS DESDE EXCEL', 'h2'),
    ('Abran su Excel, copien las columnas (código, nombre, precio…) y péguenlas en Productos en el mismo orden de columnas.', ''),
    ('Con 3.500 productos anda igual de rápido. Si especie y categoría quedan vacías, se completan solas por el nombre.', ''),
    ('', ''),
    ('CAMBIAR MUCHOS PRECIOS', 'h2'),
    ('Peguen en la pestaña Precios dos columnas: código y precio. Cuando el código coincide, la página usa ese precio.', ''),
    ('Para un aumento parejo, por ejemplo 8 %: en una columna libre escriban =G2*1,08, cópienlo hacia abajo y peguen solo los valores en Precio.', ''),
    ('', ''),
    ('REVISAR QUE ESTÉ TODO BIEN', 'h2'),
    ('Entren a dongatobegui.vercel.app/revisar: muestra los renglones con problemas (sin nombre, precio que no se entiende, código repetido).', ''),
    ('', ''),
    ('PARA QUE NO SE ROMPA', 'h2'),
    ('• No cambien el nombre de las pestañas ni la primera fila de títulos.', ''),
    ('• No pongan datos privados: cualquiera que tenga el link puede leer esta planilla.', ''),
]
for i, (t, tipo) in enumerate(lineas, 1):
    c = ws.cell(row=i, column=1, value=t)
    c.alignment = Alignment(wrap_text=True, vertical='center')
    if tipo == 'h1':
        c.font = Font(bold=True, size=16, color=VIOLETA); ws.row_dimensions[i].height = 30
    elif tipo == 'h2':
        c.font = Font(bold=True, size=12, color='17121C'); c.fill = PatternFill('solid', fgColor=AMARILLO)
    elif tipo == 'link':
        c.hyperlink = link_fotos; c.font = Font(color='1155CC', underline='single')
    else:
        c.font = Font(size=11)

# ---------------- Productos ----------------
ws = wb.create_sheet('Productos')
cols = ['Código', 'Nombre', 'Marca', 'Especie', 'Categoría', 'Presentación', 'Precio', 'Precio anterior', 'Foto', 'Etiqueta', 'Destacado', 'Visible', 'Palabras clave']
encabezado(ws, cols, [14, 38, 16, 14, 22, 34, 12, 14, 40, 15, 11, 9, 24])
cat_nombre = {c['id']: c['nombre'] for c in datos['CATEGORIAS']}
def especie_texto(e):
    e = e if isinstance(e, list) else [e]
    if set(e) == {'perro', 'gato'}: return 'Perro y gato'
    return {'perro': 'Perro', 'gato': 'Gato', 'aves': 'Aves', 'roedores': 'Roedores', 'peces': 'Peces', 'otros': 'Otros'}[e[0]]
for p in datos['PRODUCTOS']:
    ws.append([p['id'], p['nombre'], p['marca'], especie_texto(p['especie']), cat_nombre[p['categoria']], p['presentacion'],
               p['precio'], p['precioAnterior'], p['foto'], 'Ejemplo' if p.get('ejemplo') else p['etiqueta'],
               'Sí' if p['destacado'] else 'No', 'Sí', p.get('buscar', '')])
texto(ws, 1)
for r in range(2, FILAS + 1):
    for col in (7, 8):
        ws.cell(row=r, column=col).number_format = '#,##0'
notas(ws, ['El mismo código de su sistema de stock. Sirve para la pestaña Precios.', 'Obligatorio.', '', 'Elijan de la lista. Vacío = se adivina por el nombre.',
           'Elijan de la lista. Vacío = se adivina por el nombre.', 'Tamaño, peso o variantes. Ej: Bolsa 15 kg.', 'Con o sin $ y puntos. Vacío = Precio a confirmar.',
           'Opcional. Si es más alto que el precio, sale tachado con la etiqueta Oferta.', 'Link de la foto en Drive, o fotos/... para las que ya están.',
           'Opcional: Promo del mes, Nuevo, Más vendido o Ejemplo.', 'Sí = aparece primero.', 'No = se esconde sin borrarlo.', 'Otras palabras con las que lo pueden buscar.'])
lista(ws, ESPECIES, f'D2:D{FILAS}')
lista(ws, CATS, f'E2:E{FILAS}')
lista(ws, ETIQUETAS, f'J2:J{FILAS}')
lista(ws, SI_NO, f'K2:L{FILAS}')
ws.auto_filter.ref = f'A1:M{FILAS}'

# ---------------- Precios ----------------
ws = wb.create_sheet('Precios')
encabezado(ws, ['Código', 'Precio', 'Precio anterior'], [16, 14, 16])
ws.column_dimensions['E'].width = 70
ws['E1'] = 'Peguen acá código y precio de su sistema. Cuando el código coincide con Productos, la página usa este precio.'
ws['E1'].font = ayuda_font; ws['E1'].alignment = Alignment(wrap_text=True)
texto(ws, 1)
for r in range(2, FILAS + 1):
    ws.cell(row=r, column=2).number_format = '#,##0'; ws.cell(row=r, column=3).number_format = '#,##0'

# ---------------- Promos ----------------
ws = wb.create_sheet('Promos')
encabezado(ws, ['Activa', 'Título', 'Texto', 'Detalle', 'Letra chica', 'Desde', 'Hasta', 'Imagen', 'Buscar', 'Botón'], [9, 30, 46, 46, 24, 12, 12, 30, 18, 24])
pr = datos['CONFIG']['promo']
ws.append(['Sí', pr['titulo'], pr['texto'], ' | '.join(pr['detalle']), pr['letraChica'], '', '', '', pr['buscar'], 'Ver alimentos de la promo'])
for col in (6, 7): texto(ws, col)
lista(ws, SI_NO, 'A2:A200')
notas(ws, ['Sí = se ve en la página. No = guardada pero oculta.', 'Nombre de la promo.', 'Una o dos oraciones.',
           'Los renglones de la lista, separados con |', 'Por ejemplo: Hasta agotar stock.', 'Desde qué día se muestra. Así: 1/12/2026. Vacío = desde ya.',
           'Hasta qué día se muestra. Así: 31/12/2026. Vacío = hasta que la apaguen.', 'Link de una foto (opcional).',
           'Qué productos muestra el botón: una palabra o marca, por ejemplo Royal Canin.', 'Texto del botón (opcional).'])

# ---------------- Portada ----------------
ws = wb.create_sheet('Portada')
encabezado(ws, ['Campo', 'Valor', 'Ayuda'], [22, 60, 60])
portada = [
    ('Título', 'Todo para tu mascota, en Berazategui', 'El texto grande del principio.'),
    ('Subtítulo', 'Veterinaria y pet shop. Pedí por WhatsApp y te lo llevamos sin cargo.', 'Una o dos oraciones debajo del título.'),
    ('Imagen', link_portada, 'Link de la foto (de la carpeta Fotos o de cualquier página).'),
    ('Color de fondo', 'violeta', 'violeta, amarillo, negro, blanco, rosa, celeste, verde, naranja, rojo o un código como #78489A.'),
    ('Imagen de fondo', '', 'Opcional: una foto de fondo en lugar del color (queda oscurecida para que se lea el texto).'),
    ('Texto sobre la foto', 'Te lo llevamos sin cargo 🐾', 'El cartelito amarillo sobre la foto. Vacío = no se muestra.'),
    ('Huellitas de fondo', 'Sí', 'Sí o No.'),
]
for f in portada: ws.append(list(f))
for r in range(2, len(portada) + 2): ws.cell(row=r, column=3).font = ayuda_font
lista(ws, COLORES, 'B5')
lista(ws, SI_NO, 'B8')

# ---------------- Negocio ----------------
ws = wb.create_sheet('Negocio')
encabezado(ws, ['Campo', 'Valor', 'Ayuda'], [22, 52, 60])
cfg = datos['CONFIG']
negocio = [
    ('WhatsApp', cfg['whatsappVisible'], 'Adonde llegan los pedidos y los turnos.'),
    ('Dirección', cfg['direccion'], ''),
    ('Localidad', cfg['localidad'], ''),
    ('Instagram', '@' + cfg['instagram'], ''),
    ('Frase', cfg['frase'], 'Va en el pie de la página.'),
    ('Horario lunes', '9 a 13 y 16 a 19', 'Así: 9 a 13 y 16 a 19. Si no abren: Cerrado.'),
    ('Horario martes', '9 a 13 y 16 a 19', ''),
    ('Horario miércoles', '9 a 13 y 16 a 19', ''),
    ('Horario jueves', '9 a 13 y 16 a 19', ''),
    ('Horario viernes', '9 a 13 y 16 a 19', ''),
    ('Horario sábado', '9 a 13', ''),
    ('Horario domingo', 'Cerrado', ''),
    ('Envío zona', '', 'Por ejemplo: Berazategui y alrededores. Vacío = no se muestra.'),
    ('Envío mínimo', '', 'Monto mínimo para el envío sin cargo. Vacío = sin mínimo.'),
    ('Envío demora', cfg['envio']['demora'], 'Cuánto tarda el envío.'),
    ('Formas de pago', '', 'Por ejemplo: Efectivo, Transferencia, Mercado Pago.'),
    ('Urgencias', '', 'Si atienden urgencias, por ejemplo: Urgencias las 24 horas. Vacío = no se muestra.'),
    ('Urgencias teléfono', '', ''),
]
for f in negocio: ws.append(list(f))
for r in range(2, len(negocio) + 2): ws.cell(row=r, column=3).font = ayuda_font
texto(ws, 2)

# ---------------- Servicios ----------------
ws = wb.create_sheet('Servicios')
encabezado(ws, ['Servicio', 'Ícono', 'Texto', 'Mostrar'], [24, 8, 70, 10])
for s in cfg['servicios']:
    ws.append([s['nombre'], s['icono'], s['texto'], 'Sí' if s['confirmado'] else 'No'])
lista(ws, SI_NO, 'D2:D100')

wb.save(salida)
print('ok', salida)
