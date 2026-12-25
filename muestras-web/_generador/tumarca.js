// Portada «tumarca»: lo que escribe quien entra (o el logo que sube) se imprime sobre fotos de las bolsas, que no tienen fondo y dejan ver lo de atrás.
// D es «escena» y WA el número. El logo se lee en el teléfono y no se manda a ningún lado.
var d = document, raiz = d.documentElement, s = d.getElementById('variantes'), q = function (k) { return s.querySelector(k); }, qq = function (k) { return [].slice.call(s.querySelectorAll(k)); };
var campo = d.getElementById('marca'), mesa = q('.mesa'), bolsa = q('.bolsa'), foto = bolsa.querySelector('img'), fuente = bolsa.querySelector('source'), tinta = q('.tinta'), geles = q('.geles'), cual = q('.cual'), aviso = q('.aviso');
var modelos = qq('.modelo'), tintas = qq('.color'), wa = q('.btn-wa'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, pincel = d.createElement('canvas').getContext('2d');
var M = { i: D.abre[0], t: D.abre[1], texto: '', logo: null }, puesta = D.abre[0], antes = null, turno = 0, pase = quieto ? [] : D.pase.slice(), reloj;

function acomodar(texto, L, ancho, alto) { // en qué renglones entra más grande; todo en centésimos del ancho de la bolsa
  var p = texto.split(/\s+/), n = p.length, mejor = [[texto], 0], m, i, r, w, k;
  pincel.font = L[1] + ' 100px ' + L[0];
  for (m = 0; m < 1 << Math.min(n - 1, 6); m++) {
    r = [p[0]];
    for (i = 1; i < n; i++) if (m >> (i - 1) & 1) r.push(p[i]); else r[r.length - 1] += ' ' + p[i];
    if (r.length > 3) continue;
    w = Math.max.apply(0, r.map(function (x) { return pincel.measureText(x).width + L[3] * 100 * x.length; }));
    k = Math.min(ancho / w * 100, alto / (r.length * L[4]), L[5]);
    if (k > mejor[1] * 1.06) mejor = [r, k];
  }
  return mejor;
}
function imprimir() {
  var B = D.bolsas[puesta], L = B.letra, a = B.lugar, alto = a[3] / B.ar, r;
  tinta.style.cssText = 'left:' + a[0] + '%;top:' + a[1] + '%;--giro:' + (a[4] || 0) + 'deg;color:' + color(puesta);
  if (M.logo) {
    var w = Math.min(a[2], alto * M.logo.ar), i = d.createElement('i');
    i.style.cssText = 'width:' + w + 'cqw;height:' + w / M.logo.ar + 'cqw;-webkit-mask-image:url(' + M.logo.src + ');mask-image:url(' + M.logo.src + ')';
    tinta.replaceChildren(i); return;
  }
  var texto = M.texto || 'Tu marca'; if (L[2]) texto = texto.toLocaleUpperCase('es');
  r = acomodar(texto, L, a[2], alto);
  tinta.style.cssText += ';font:' + L[1] + ' ' + r[1].toFixed(2) + 'cqw/' + L[4] + ' ' + L[0] + ';letter-spacing:' + L[3] + 'em';
  tinta.replaceChildren.apply(tinta, r[0].map(function (x) { var e = d.createElement('span'); e.textContent = x; return e; }));
}
function color(i) { var T = D.tintas[M.t]; return D.bolsas[i].negra ? T.claro : T.c; }
function letra(i) { return d.fonts && d.fonts.load ? d.fonts.load(D.bolsas[i].letra[1] + ' 40px ' + D.bolsas[i].letra[0], M.texto || 'Tu marca').catch(function () {}) : Promise.resolve(); }
function decir() {
  var B = D.bolsas[M.i], T = D.tintas[M.t], n = T.n.toLowerCase();
  modelos.forEach(function (x, j) { x.setAttribute('aria-pressed', j === M.i); });
  tintas.forEach(function (x, j) { x.setAttribute('aria-pressed', j === M.t); x.disabled = !!(B.negra && !D.tintas[j].claro); });
  cual.textContent = B.n + ' · ' + n;
  T.g.forEach(function (c, j) { raiz.style.setProperty('--g' + (j + 1), c); });
  geles.dataset.i = M.i % 3; s.style.setProperty('--tu', T.campo || 'var(--acc-text)');
  bolsa.setAttribute('aria-label', B.n + ' con ' + (M.logo ? 'tu logo' : '«' + (M.texto || 'Tu marca') + '»') + ' en ' + n);
  wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(D.wa.replace('{bolsa}', B.pide).replace('{marca}', M.logo ? 'con mi logo' : M.texto ? 'con la marca «' + M.texto + '»' : 'con mi marca').replace('{tinta}', n) + (M.logo ? ' Se los paso por acá.' : ''));
  [].forEach.call(d.querySelectorAll('[data-marca]'), function (e) { e.textContent = M.texto || 'tu marca'; });
}
function anima(e, pasos, ms, curva) { return quieto || !e.animate ? Promise.resolve() : new Promise(function (listo) { var a = e.animate(pasos, { duration: ms, easing: curva || 'ease', fill: 'backwards' }); a.onfinish = a.oncancel = listo; }); }
function poner(i) {
  var B = D.bolsas[i]; puesta = i; fuente.srcset = B.f[0] + ' 1120w, ' + B.f[1] + ' 640w'; foto.src = B.f[2]; bolsa.style.setProperty('--ar', B.ar); bolsa.classList.toggle('opaca', !!B.negra); imprimir();
  return foto.decode ? foto.decode().catch(function () {}) : Promise.resolve();
}
function brillo() { bolsa.style.setProperty('--m', 'url(' + (foto.currentSrc || foto.src) + ')'); }
function cambiar(i) {
  var B = D.bolsas[i], yo = ++turno;
  if (B.negra && !D.tintas[M.t].claro) { antes = M.t; M.t = D.blanca; } else if (!B.negra && antes !== null) { M.t = antes; antes = null; }
  M.i = i; decir();
  if (i === puesta) { imprimir(); return; }
  Promise.all([letra(i), anima(bolsa, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-26%) rotate(-9deg) scale(.94)', opacity: 0 }], 230, 'cubic-bezier(.5,0,.9,.5)')]).then(function () {
    if (yo !== turno) return;
    if (!quieto) bolsa.style.opacity = 0;
    return poner(i).then(function () {
      if (yo !== turno) return;
      bolsa.style.opacity = ''; brillo();
      anima(tinta, [{ clipPath: 'inset(-20% -10% 120% -10%)' }, { clipPath: 'inset(-20% -10% -20% -10%)' }], 620, 'cubic-bezier(.6,0,.2,1)');
      return anima(bolsa, [{ transform: 'translateY(34%) rotate(10deg) scale(.92)', opacity: 0 }, { transform: 'translateY(-3%) rotate(-1.6deg) scale(1.01)', opacity: 1, offset: .62 }, { transform: 'none', opacity: 1 }], 640, 'cubic-bezier(.2,.8,.3,1)');
    });
  });
}
function entrar() { // el renglón del título se achica para que la marca se lea entera
  campo.style.fontSize = ''; var c = getComputedStyle(campo), k;
  pincel.font = c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily;
  k = (campo.clientWidth - parseFloat(c.fontSize) * .16) / (pincel.measureText(campo.value).width + (parseFloat(c.letterSpacing) || 0) * campo.value.length);
  if (campo.value && k < 1) campo.style.fontSize = Math.max(.36, k).toFixed(3) + 'em';
}
function mano() { clearTimeout(reloj); pase = []; s.classList.add('tocada'); }
function escribio() {
  mano(); M.texto = campo.value.replace(/\s+/g, ' ').trim(); if (M.logo) sacarLogo();
  entrar(); decir(); imprimir(); letra(puesta).then(imprimir);
}
campo.addEventListener('input', escribio); campo.addEventListener('focus', mano);
campo.addEventListener('keydown', function (e) { if (e.key === 'Enter') campo.blur(); });
modelos.forEach(function (x, i) { x.addEventListener('click', function () { mano(); if (i !== M.i) cambiar(i); }); });
tintas.forEach(function (x, i) { x.addEventListener('click', function () { mano(); antes = null; M.t = i; decir(); imprimir(); anima(tinta, [{ clipPath: 'inset(-20% -10% 120% -10%)' }, { clipPath: 'inset(-20% -10% -20% -10%)' }], 520, 'cubic-bezier(.6,0,.2,1)'); }); });

// El logo: queda como una tinta sola, sin su fondo
var subir = q('.subir'), archivo = subir.querySelector('input'), sacar = q('.sacar');
var guia = q('.guia'), frase = guia.textContent;
function sacarLogo() { M.logo = null; archivo.value = ''; sacar.hidden = true; subir.hidden = false; aviso.textContent = ''; guia.textContent = frase; }
function leer(g) {
  var k = Math.min(1, 900 / Math.max(g.naturalWidth || 900, g.naturalHeight || 900)), w = Math.max(1, Math.round((g.naturalWidth || 900) * k)), h = Math.max(1, Math.round((g.naturalHeight || 900) * k)), c = d.createElement('canvas'), x, z, p, i, n = 0, F = [0, 0, 0], a, x0 = w, y0 = h, x1 = -1, y1 = -1, claro;
  c.width = w; c.height = h; x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(g, 0, 0, w, h); z = x.getImageData(0, 0, w, h); p = z.data;
  for (i = 3; i < p.length; i += 4) if (p[i] < 40) n++;
  claro = n > w * h * .04;
  [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]].forEach(function (e) { i = (Math.max(0, e[1]) * w + Math.max(0, e[0])) * 4; F[0] += p[i] / 4; F[1] += p[i + 1] / 4; F[2] += p[i + 2] / 4; });
  for (i = 0; i < p.length; i += 4) {
    a = claro ? p[i + 3] : Math.max(0, Math.min(255, (Math.max(Math.abs(p[i] - F[0]), Math.abs(p[i + 1] - F[1]), Math.abs(p[i + 2] - F[2])) - 22) * 3.4));
    p[i] = p[i + 1] = p[i + 2] = 0; p[i + 3] = a;
    if (a > 40) { n = i / 4; x0 = Math.min(x0, n % w); x1 = Math.max(x1, n % w); y0 = Math.min(y0, n / w | 0); y1 = Math.max(y1, n / w | 0); }
  }
  if (x1 - x0 < 6 || y1 - y0 < 6) return null;
  x.putImageData(z, 0, 0); var r = d.createElement('canvas'); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1; r.getContext('2d').drawImage(c, -x0, -y0);
  return { src: r.toDataURL('image/png'), ar: r.width / r.height };
}
archivo.addEventListener('change', function () {
  var f = archivo.files[0]; if (!f) return; mano();
  var u = URL.createObjectURL(f), g = new Image(), mal = function (t) { URL.revokeObjectURL(u); sacarLogo(); aviso.textContent = t; };
  g.onload = function () {
    var l; try { l = leer(g); } catch (e) { l = null; } if (!l) return mal('No pudimos separar el dibujo. Probá con tu logo sobre un fondo liso.');
    URL.revokeObjectURL(u); M.logo = l; sacar.hidden = false; subir.hidden = true; guia.textContent = 'Así queda tu logo.'; aviso.textContent = 'Lo ves solo vos: no se manda a ningún lado.'; decir(); imprimir();
    anima(tinta, [{ clipPath: 'inset(-20% -10% 120% -10%)' }, { clipPath: 'inset(-20% -10% -20% -10%)' }], 700, 'cubic-bezier(.6,0,.2,1)');
  };
  g.onerror = function () { mal('Ese archivo no se puede abrir como imagen.'); }; g.src = u;
});
sacar.addEventListener('click', function () { sacarLogo(); decir(); imprimir(); });

// La bolsa se inclina y el reflejo la recorre: con el mouse, o al mover un teléfono que lo permita
var visto = true, pedido = 0, X = 0, Y = 0;
function inclinar(x, y) { X = Math.max(-1, Math.min(1, x)); Y = Math.max(-1, Math.min(1, y)); if (!pedido) pedido = requestAnimationFrame(function () { pedido = 0; s.style.setProperty('--x', X.toFixed(3)); s.style.setProperty('--y', Y.toFixed(3)); }); }
if (!quieto) {
  s.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var r = mesa.getBoundingClientRect(); s.classList.add('sigue'); inclinar((e.clientX - r.left - r.width / 2) / r.width * 1.5, (e.clientY - r.top - r.height / 2) / r.height * 1.5); });
  s.addEventListener('pointerleave', function () { s.classList.remove('sigue'); inclinar(0, 0); });
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission && matchMedia('(pointer:coarse)').matches) {
    var base = null; addEventListener('deviceorientation', function (e) { if (!visto || e.gamma === null) return; if (!base) base = [e.gamma, e.beta]; base[0] += (e.gamma - base[0]) * .01; base[1] += (e.beta - base[1]) * .01; s.classList.add('sigue'); inclinar((e.gamma - base[0]) / 24, (e.beta - base[1]) / 28); });
  }
}
new IntersectionObserver(function (e) { visto = e[0].isIntersecting; raiz.classList.toggle('arriba', e[0].intersectionRatio > .3); }, { threshold: [0, .3] }).observe(s);
qq('[hidden].con-js').forEach(function (e) { e.hidden = false; }); s.classList.add('viva');
decir(); imprimir(); letra(puesta).then(imprimir); if (foto.complete) brillo(); foto.addEventListener('load', brillo);
(function seguir() { if (pase.length) reloj = setTimeout(function () { var n = pase.shift(); if (!visto || d.hidden) { pase.unshift(n); return seguir(); } antes = null; M.t = n[2]; cambiar(n[1]); seguir(); }, pase[0][0]); })();
