#!/usr/bin/env python3
"""Lista las fotos que nombra PRODUCTOS en index.html y que no están en img/.

Uso:  python3 faltan-fotos.py
Cada foto necesita dos archivos: img/NOMBRE-640.webp (640x800) y img/NOMBRE-grande.webp.
También avisa qué modelos no tienen foto (muestran el dibujo y "Foto en camino").
"""
import pathlib
import re

carpeta = pathlib.Path(__file__).resolve().parent
html = (carpeta / "index.html").read_text(encoding="utf-8")
bloque = html[html.index("const PRODUCTOS = ["):html.index("const TALLES = [")]

fotos = sorted(set(re.findall(r"fotos:\s*\[([^\]]*)\]", bloque)))
nombres = sorted({n for grupo in fotos for n in re.findall(r"'([^']+)'", grupo)})

faltan = []
for n in nombres:
    for sufijo in ("-640.webp", "-grande.webp"):
        if not (carpeta / "img" / (n + sufijo)).exists():
            faltan.append(n + sufijo)

sin_foto = re.findall(r"nombre: '([^']+)'[^\n]*dibujo:", bloque)

print(f"Fotos nombradas en PRODUCTOS: {len(nombres)}")
if faltan:
    print(f"\nFaltan {len(faltan)} archivos en img/:")
    for f in faltan:
        print("  -", f)
else:
    print("No falta ningún archivo: todas las fotos nombradas están en img/.")
print(f"\nModelos sin foto todavía (muestran el dibujo): {len(sin_foto)}")
for n in sin_foto:
    print("  -", n)
