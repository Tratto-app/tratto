// Dibuja una pantalla de tela colgada, a escala. La usan la portada «medida» de plantilla-negocio.html y su tarjeta (og.cjs).
// o: a, b, h (ancho de arriba, ancho de abajo y alto, en cm), s (píxeles por cm), cx, y (dónde empieza), color [r, g, b],
//    luz (0 a 1), pasa (cuánta luz deja pasar esa tela) y trama (el tejido, de tejido()).
function tejido(d) {
  var c = d.createElement('canvas'), x = c.getContext('2d'), n = 7, i, y, z, l, t = 240;
  function azar() { n = (n * 16807) % 2147483647; return n / 2147483647; }
  c.width = c.height = t;
  for (i = 0; i < 3000; i++) {
    y = azar() * t; z = azar() * t; l = 8 + azar() * 46;
    x.strokeStyle = azar() < .5 ? 'rgba(0,0,0,' + (.01 + azar() * .035) + ')' : 'rgba(255,255,255,' + (.012 + azar() * .045) + ')';
    x.lineWidth = .5 + azar() * .6;
    x.beginPath(); x.moveTo(z, y); x.lineTo(z + l, y); x.moveTo(z - t, y); x.lineTo(z - t + l, y); x.stroke();
  }
  return c;
}
function lampara(x, W, H, o) {
  var K = .125, P = Math.PI, N = 84, s = o.s, cx = o.cx, A = o.a * s / 2, B = o.b * s / 2, alto = o.h * s, y0 = o.y, y1 = y0 + alto, l = o.luz, T = l * o.pasa, c = o.color, i, j, g, w = Math.max(2, Math.min(6, s * .7));
  function col(v, a) { return 'rgba(' + v.map(function (n) { return Math.max(0, Math.min(255, Math.round(n))); }).join() + ',' + (a === undefined ? 1 : a) + ')'; }
  function mezcla(p, q, t) { return p.map(function (n, i) { return n + (q[i] - n) * t; }); }
  function tela(entera) { x.beginPath(); x.ellipse(cx, y0, A, A * K, 0, P, 2 * P); x.lineTo(cx + B, y1); x.ellipse(cx, y1, B, B * K, 0, 0, entera ? P : -P, !entera); x.closePath(); }
  if (l > .01) {   // el resplandor se calcula chico, punto por punto, y se agranda: queda difuso y se apaga antes de los bordes
    var r = lampara.r = lampara.r || x.canvas.ownerDocument.createElement('canvas'), q = 5, w2 = Math.ceil(W / q), h2 = Math.ceil(H / q), z, im, px, py, t, v, cy = y0 + alto * .55, R = Math.max(alto, B) * 2.1;
    var suave = function (n) { n = Math.max(0, Math.min(1, n)); return n * n * (3 - 2 * n); };
    r.width = w2; r.height = h2; z = r.getContext('2d'); im = z.createImageData(w2, h2);
    for (j = 0; j < h2; j++) for (i = 0; i < w2; i++) {
      px = i * q + q / 2; py = j * q + q / 2;
      v = .5 * (l * .4 + T * .6) * suave(1 - Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy)) / R);
      if (py > y1) { t = (py - y1) / (H - y1); v = (v + .62 * l * (1 - t) * suave((1 - Math.abs(px - cx) / (B + (H - y1) * .95 * t)) * 1.7)) * suave((1 - t) * 1.6); }
      else if (py < y0) { t = (y0 - py) / y0; v += .42 * l * (1 - t) * suave((1 - Math.abs(px - cx) / (A + y0 * .55 * t)) * 1.7); }
      v *= suave(Math.min(px, W - px) / (W * .22)); t = (j * w2 + i) * 4;
      im.data[t] = 255; im.data[t + 1] = 226; im.data[t + 2] = 162; im.data[t + 3] = Math.min(235, v * 255);
    }
    z.putImageData(im, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(r, 0, 0, w2 * q, h2 * q);
  }
  // florón, cable y sombra en la pared
  g = x.createLinearGradient(cx - 24, 0, cx + 24, 0); g.addColorStop(0, '#d9d5cf'); g.addColorStop(.35, '#fff'); g.addColorStop(1, '#c9c4bd');
  x.fillStyle = g; x.beginPath(); x.moveTo(cx - 24, 0); x.lineTo(cx + 24, 0); x.quadraticCurveTo(cx + 22, 13, cx + 6, 15); x.lineTo(cx - 6, 15); x.quadraticCurveTo(cx - 22, 13, cx - 24, 0); x.fill();
  x.fillStyle = '#fff'; x.fillRect(cx - 1.9, 14, 3.8, y0 - 12); x.fillStyle = 'rgba(30,20,40,.2)'; x.fillRect(cx + .9, 14, 1, y0 - 12);
  if (l < .99) { x.save(); x.shadowColor = 'rgba(24,12,34,' + .34 * (1 - l) + ')'; x.shadowBlur = 44 * (o.dpr || 1); x.shadowOffsetX = 16 * (o.dpr || 1); x.shadowOffsetY = 34 * (o.dpr || 1); x.fillStyle = col(c); tela(true); x.fill(); x.restore(); }
  // la boca de abajo, con su lamparita
  x.save(); x.beginPath(); x.ellipse(cx, y1, B, B * K, 0, 0, 2 * P); x.clip();
  g = x.createLinearGradient(0, y1 - B * K, 0, y1 + B * K); g.addColorStop(0, col(mezcla([120, 112, 104], [255, 236, 186], l))); g.addColorStop(1, col(mezcla([236, 230, 222], [255, 250, 232], l)));
  x.fillStyle = g; x.fillRect(cx - B, y1 - B * K, 2 * B, 2 * B * K);
  j = Math.min(3.4 * s, B * .42); g = x.createRadialGradient(cx - j * .2, y1 - B * K * .5, 0, cx, y1 - B * K * .5, j); g.addColorStop(0, '#fff'); g.addColorStop(.7, col(mezcla([242, 238, 230], [255, 253, 240], l))); g.addColorStop(1, col(mezcla([196, 188, 178], [255, 240, 196], l)));
  x.fillStyle = g; x.beginPath(); x.arc(cx, y1 - B * K * .5, j, 0, 2 * P); x.fill(); x.restore();
  // la tela, de a tiras, para que la luz dé la vuelta
  var encendida = [c[0] * 1.06 + (255 - c[0]) * .34, c[1] * 1.06 + (232 - c[1]) * .2, c[2] * 1.04 + (180 - c[2]) * .08];
  for (i = 0; i < N; i++) {
    var t0 = -P / 2 + P * i / N, t1 = -P / 2 + P * (i + 1) / N + .014, m = (t0 + t1) / 2, d = (.58 + .47 * Math.max(0, Math.cos(m + .5))) * (1 - .34 * l), e = Math.pow(Math.max(0, Math.cos(m + .62)), 9) * 24 * (1 - l);
    x.fillStyle = col(mezcla(c.map(function (n) { return n * d + e; }), encendida.map(function (n) { return n * (.84 + .16 * Math.cos(m)); }), T));
    x.beginPath(); x.moveTo(cx + A * Math.sin(t0), y0 - A * K * Math.cos(t0)); x.lineTo(cx + A * Math.sin(t1), y0 - A * K * Math.cos(t1)); x.lineTo(cx + B * Math.sin(t1), y1 - B * K * Math.cos(t1)); x.lineTo(cx + B * Math.sin(t0), y1 - B * K * Math.cos(t0)); x.fill();
  }
  x.save(); tela(false); x.clip();
  g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(20,0,30,' + .13 * (1 - T) + ')'); x.fillStyle = g; x.fillRect(0, y0 - A, W, alto + A + B);
  if (T > .01) {
    i = Math.max(alto * .85, Math.min(B, alto * 1.7)); g = x.createRadialGradient(cx, y0 + alto * .6, 0, cx, y0 + alto * .6, i);
    g.addColorStop(0, col([c[0] * .25 + 200, c[1] * .3 + 178, c[2] * .3 + 134], .96 * T)); g.addColorStop(.4, col([c[0] * .5 + 140, c[1] * .55 + 108, c[2] * .55 + 62], .6 * T)); g.addColorStop(1, col(c, 0)); x.fillStyle = g; x.fillRect(0, y0 - A, W, alto + A + B);
  }
  if (o.trama) { x.fillStyle = o.trama; x.fillRect(0, y0 - A, W, alto + A + B); }
  x.restore();
  // los vivos de arriba y de abajo
  var vivo = c.map(function (n) { return n * (.8 - .12 * l) + 8; });
  g = x.createLinearGradient(cx - B, 0, cx + B, 0); g.addColorStop(0, col(vivo.map(function (n) { return n * .74; }))); g.addColorStop(.32, col(vivo.map(function (n) { return n * 1.12 + 10; }))); g.addColorStop(1, col(vivo.map(function (n) { return n * .7; })));
  x.strokeStyle = g; x.lineWidth = w;
  x.beginPath(); x.ellipse(cx, y0 + w * .35, Math.max(1, A - w * .4), A * K, 0, P, 2 * P); x.stroke();
  x.beginPath(); x.ellipse(cx, y1 - w * .35, Math.max(1, B - w * .4), B * K, 0, P, 2 * P); x.stroke();
  x.lineWidth = w * .6; x.beginPath(); x.ellipse(cx, y1, Math.max(1, B - w * .3), Math.max(.5, B * K - w * .3), 0, 0, P); x.stroke();
}
// Las cotas del plano: cuánto mide arriba, abajo y de alto.
function cotas(x, o, tinta, letra, txt) {
  var K = .125, A = o.a * o.s / 2, B = o.b * o.s / 2, y0 = o.y, y1 = y0 + o.h * o.s, cx = o.cx, a = y0 - A * K - 19, b = y1 + B * K + 21, d = cx + Math.max(A, B) + 24;
  function raya(p, q, r, t, v) { x.beginPath(); x.moveTo(p, q); x.lineTo(r, t); if (v) { x.moveTo(p - 6, q); x.lineTo(p + 6, q); x.moveTo(r - 6, t); x.lineTo(r + 6, t); } else { x.moveTo(p, q - 6); x.lineTo(p, q + 6); x.moveTo(r, t - 6); x.lineTo(r, t + 6); } x.stroke(); }
  x.save(); x.strokeStyle = x.fillStyle = tinta; x.lineWidth = 1.6; x.font = letra; x.textBaseline = 'middle';
  raya(cx - A, a, cx + A, a); raya(cx - B, b, cx + B, b); raya(d, y0, d, y1, 1);
  x.textAlign = 'left'; x.fillText(txt[0], cx + A + 14, a); x.textAlign = 'center'; x.fillText(txt[1], cx, b + 20);
  x.translate(d + 19, (y0 + y1) / 2); x.rotate(-Math.PI / 2); x.fillText(txt[2], 0, 0); x.restore();
}
