# Fotos de L’U Peluquería Unisex

Las fotos de `img/` salen de su ficha de Google Maps, subidas por el propio negocio con
el nombre "Casa Luciano, Estética integral unisex". Se recortaron de una grabación de
pantalla del 15/12/2026, así que el tamaño máximo es de unos 1170 px de ancho: no las
estires más que eso.

| Archivo | Qué muestra | Antigüedad en Maps |
|---|---|---|
| `frente` | La vidriera con plantas y productos, el cartel redondo de L’U colgando y el edificio de piedra con balcones | 1 año |
| `salon` | El salón largo y luminoso: paredes blancas, espejos de acero, sillones negros, plantas | 1 año |
| `productos` | Góndola con productos CAV Professional y Just, y el salón atrás | 1 año |
| `color-ombre` | Trabajo de color: ombré (castaño a rubio en las puntas) | 5 años |
| `color-balayage` | Trabajo de color: balayage rubio en pelo corto con ondas | 5 años |
| `color-cobrizo` | Trabajo de color: cobrizo con reflejos | 5 años |

Cada foto está en dos tamaños, recortada en 4:5: `-640.webp` y `-grande.webp`.

El logo está en `logo-blanco.png` y `logo-negro.png` (fondo transparente, sacado del PNG
de su Linktree), más `logo-blanco-480.webp` y `logo-negro-480.webp`.

## Hechas para la página

| Archivo | Qué es |
|---|---|
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Ícono de la pestaña: las letras L’U del logo (trazadas del PNG, sin redibujar) sobre un círculo negro |
| `og-lu.jpg` | Imagen de 1200 × 630 que aparece al compartir el link: la foto `frente` en su marco, el cartel con el logo, el nombre y la dirección |

## Fotos que faltan

`node revisar-fotos.mjs` (desde esta carpeta) avisa si falta algún archivo y lista lo
que todavía no tiene foto. Hoy faltan:

- Mechas o babylights y Color completo: en la carta de color muestran el mechón dibujado
  con "Foto de trabajo en camino".
- Color de raíz y Baño de color: no están en la carta, no llevan foto propia.
- Trabajos de peluquería (cortes), barbería, manos y pies, y podología: la sección
  "Trabajos" solo tiene color.

Para sumar una foto: recortala en 4:5, guardala en dos tamaños (`nombre-640.webp` de
640 × 800 y `nombre-grande.webp` de hasta 1174 × 1468), anotala en esta tabla y cargala
en `COLOR` (campo `foto`) o en `TRABAJOS` dentro de `index.html`.
