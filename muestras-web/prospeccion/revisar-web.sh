#!/bin/bash
# Revisa si un negocio tiene página propia o tienda online.
# Uso: bash muestras-web/prospeccion/revisar-web.sh nombre1 nombre2 ...
# (nombres sin puntos ni guiones bajos, por ejemplo "calzadosvanely")
tmp=$(mktemp)
for n in "$@"; do
  for u in "https://$n.com.ar" "https://www.$n.com.ar" "https://$n.com" "https://$n.mitiendanube.com" "https://$n.empretienda.com.ar"; do
    r=$(curl -s -L -m 8 -o "$tmp" -w "%{http_code}" "$u" 2>/dev/null)
    if [ "$r" = "200" ]; then
      t=$(grep -oi '<title>[^<]*' "$tmp" | head -1 | cut -c8-90)
      v=""
      grep -q -i 'Producto de ejemplo' "$tmp" && v="  [VACÍA: abierta con los productos de ejemplo, cuenta como sin web]"
      grep -q -i 'Estamos renovando la tienda' "$tmp" && v="  [EN ARREGLO: dice que están renovando la tienda]"
      echo "$n  $u  $(wc -c < "$tmp") bytes  $t$v"
    fi
  done
done
rm -f "$tmp"
