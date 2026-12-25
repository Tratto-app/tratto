// Portada «rampa»: rampas de skate y surfskate en 3D con sus medidas de verdad (WebGL 2). Se elige alto, ancho y color, y una tabla rueda con la gravedad: se agarra, se suelta o se le da envión.
// D = { modelos: [{ k: 'skate' | 'ola', n: nombre, h: alto, b: alto del lado bajo (ola), l: largo, w: ancho, u: id del producto, p: precio, f: foto, alt }], colores: [{ n, c: [r, g, b], p: [r, g, b] del piso, v: madera a la vista }],
//       abre: [modelo, color], ola: [modelo, color], logo: dibujo blanco del costado, wa: «Hola… {modelo} {medidas} {precio} {color}» }
// Medidas en metros: x a lo largo, y para arriba, z a lo ancho (la cámara mira desde +x +z). La superficie es una curva de NP tramos iguales y la tabla vive sobre ella.
var raiz = document.querySelector('.rampa'), e = raiz.querySelector('.escena'), lienzo = e.querySelector('canvas'), hueco = raiz.querySelector('.hueco'), envion = raiz.querySelector('.envion'), aro = raiz.querySelector('.aro'), boton = raiz.querySelector('.btn-wa');
var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, toco = false, pinto = false, anda = function () {}, cambia = function () {}, E = { m: D.abre[0], c: D.abre[1] }, ultimo = { skate: D.abre[0], ola: D.ola[0] };
function id(n) { return document.getElementById('r-' + n); }
function tope(v, a, b) { return Math.max(a, Math.min(b, v)); }
function suave(t) { t = tope(t, 0, 1); return t * t * (3 - 2 * t); }
function entre(a, b, t) { return a + (b - a) * t; }
function num(v) { return v.toFixed(2).replace('.', ','); }
function pesos(p) { return p ? '$' + p.toLocaleString('es-AR') : 'Consultar precio'; }
function todos(q) { return [].slice.call(raiz.querySelectorAll(q)); }
var tipos = todos('[name=r-tipo]'), altos = todos('[data-h]'), anchos = todos('[data-w]'), tintas = todos('[name=r-color]');
function cuenta() {
  var m = D.modelos[E.m], c = D.colores[E.c], med = num(m.h) + ' × ' + num(m.l) + ' × ' + num(m.w) + ' m';
  id('nombre').textContent = m.n + ' de ' + med; id('precio').textContent = pesos(m.p); raiz.dataset.tipo = m.k;
  tipos.forEach(function (x) { x.checked = x.value === m.k; }); tintas.forEach(function (x, i) { x.checked = i === E.c; });
  altos.forEach(function (x) { x.checked = x.dataset.k === m.k && +x.dataset.h === m.h; });
  anchos.forEach(function (x) { x.checked = x.dataset.k === m.k && +x.dataset.w === m.w; x.parentNode.classList.toggle('lejos', x.dataset.k === m.k && !D.modelos.some(function (o) { return o.k === m.k && o.h === m.h && o.w === +x.dataset.w; })); });
  boton.href = boton.href.split('?')[0] + '?text=' + encodeURIComponent(D.wa.replace('{modelo}', m.n).replace('{medidas}', med).replace('{precio}', m.p ? ' (' + pesos(m.p) + ')' : '').replace('{color}', c.n));
  if (raiz.classList.contains('sin3d')) { var i = hueco.querySelector('img'), s = hueco.querySelector('source'); if (s) s.remove(); i.src = m.f; i.alt = m.alt; }
}
function modelo(i) { if (i === E.m) return cuenta(); var a = D.modelos[i], de = D.modelos[E.m]; E.m = i; ultimo[a.k] = i; if (a.k !== de.k && !pinto) E.c = a.k === 'ola' ? D.ola[1] : D.abre[1]; cuenta(); cambia(); }
function busca(k, h, w, manda) { // la que más se parece a lo que se pidió: nunca queda un botón sin salida
  var r = -1, d = 99; D.modelos.forEach(function (m, i) { if (m.k !== k) return; var q = manda === 'h' ? Math.abs(m.h - h) * 100 + Math.abs(m.w - w) : Math.abs(m.w - w) * 100 + Math.abs(m.h - h); if (q < d - 1e-6) { d = q; r = i; } }); return r; }
tipos.forEach(function (x) { x.addEventListener('change', function () { toco = true; modelo(ultimo[x.value]); }); });
altos.forEach(function (x) { x.addEventListener('change', function () { toco = true; modelo(busca(x.dataset.k, +x.dataset.h, D.modelos[E.m].w, 'h')); }); });
anchos.forEach(function (x) { x.addEventListener('change', function () { toco = true; modelo(busca(x.dataset.k, D.modelos[E.m].h, +x.dataset.w, 'w')); }); });
tintas.forEach(function (x, i) { x.addEventListener('change', function () { toco = pinto = true; E.c = i; cuenta(); cambia(true); }); });
document.addEventListener('catalogo', function (v) { D.modelos.forEach(function (m) { v.detail.forEach(function (p) { if (p.id === m.u) m.p = p.oferta || p.precio; }); }); cuenta(); }); // si el negocio cambia un precio en su planilla, acá también

var g = lienzo.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
cuenta();
function sin3d(x) { raiz.classList.add('sin3d'); lienzo.remove(); if (envion) envion.remove(); aro.remove(); g = null; cuenta(); if (x && window.console) console.warn(x); }
if (!g) { sin3d(); return; }

// ---- la forma: medidas de un modelo → números que se pueden mezclar → la curva
var NP = 96, BASE = .10, BLO = .19, NL = 13, PAS = 36, fino = g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float');
function forma(m) { var s = m.k === 'skate', h = m.h; return [h, m.b || h, m.l, m.w, h < .5 ? 1.61 : h > 1.1 ? 2 : 1.8, s ? h < .5 ? .28 : h > 1.1 ? .68 : .62 : 0, s ? 0 : 1, s && h > .8 ? 1 : 0]; } // alto, lado bajo, largo, ancho, radio, plataforma, ola, baranda
function reparte(P) { // los puntos, a distancias iguales
  var L = [0], n = P.length, r = [], k = 0, i, s, f; for (i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  for (i = 0; i <= NP; i++) { s = L[n - 1] * i / NP; while (k < n - 2 && L[k + 1] < s) k++; f = (s - L[k]) / ((L[k + 1] - L[k]) || 1); r.push([entre(P[k][0], P[k + 1][0], f), entre(P[k][1], P[k + 1][1], f)]); } return r; }
function perfil(q) {
  var h = q[0], l = q[2], R = q[4], o = q[6], A = [], B = [], i, u, a, x;
  if (o < 1) { a = Math.acos(1 - (h - BASE) / R); x = l / 2 - q[5] - R * Math.sin(a); for (i = 0; i <= 40; i++) { u = a * (1 - i / 40); A.push([-x - R * Math.sin(u), BASE + R * (1 - Math.cos(u))]); } for (i = 40; i >= 0; i--) A.push([-A[i][0], A[i][1]]); A = reparte(A); }
  if (o > 0) { // la ola: una loma para entrar, el valle y la pared que se curva y termina en el labio
    var xm = l * .06, x2 = l / 2 - .17, y2 = h - .075, X = x2 - xm, Y = y2 - BASE, r = (X * X + Y * Y) / (2 * Y), c = Math.asin(X / r), k = (h + .12 * (x2 - l / 2) - y2) / (Math.sin(c) - .12 * Math.cos(c)), px = x2 + k * Math.cos(c), py = y2 + k * Math.sin(c);
    for (i = 0; i <= 50; i++) { u = i / 50; B.push([-l / 2 + (xm + l / 2) * u, q[1] - (q[1] - BASE) * (.06 * u + .94 * suave(u))]); } for (i = 1; i <= 40; i++) { u = c * i / 40; B.push([xm + r * Math.sin(u), BASE + r * (1 - Math.cos(u))]); }
    for (i = 1; i <= 12; i++) { u = i / 12; B.push([(1 - u) * (1 - u) * x2 + 2 * u * (1 - u) * px + u * u * l / 2, (1 - u) * (1 - u) * y2 + 2 * u * (1 - u) * py + u * u * h]); } B = reparte(B); }
  return o <= 0 ? A : o >= 1 ? B : A.map(function (p, i) { return [entre(p[0], B[i][0], o), entre(p[1], B[i][1], o)]; });
}

// ---- las mallas: cada punto lleva lugar, normal, material y dos medidas para dibujarle encima
function por(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function uno(a) { var l = Math.sqrt(por(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function malla(n) { var a = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, n * 36, g.DYNAMIC_DRAW); [0, 1, 2].forEach(function (i) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.FLOAT, false, 36, i * 12); }); g.bindVertexArray(null); return { a: a, b: b, d: new Float32Array(n * 9), c: 0 }; }
var O = null; // la malla que se está escribiendo
function pt(p, n, m, u, v) { var d = O.d, i = O.c++ * 9; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = n[0]; d[i + 4] = n[1]; d[i + 5] = n[2]; d[i + 6] = m; d[i + 7] = u || 0; d[i + 8] = v || 0; }
function cara(a, b, c, d, n, m) { pt(a, n, m); pt(b, n, m); pt(c, n, m); pt(a, n, m); pt(c, n, m); pt(d, n, m); }
function caja(x0, x1, y0, y1, z0, z1, m) {
  if (y1 - y0 < .002 || x1 - x0 < .002) return;
  cara([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0], m); cara([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], m);
  cara([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], m); cara([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1], m);
  cara([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0], m); cara([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], m);
}
function tubo(x, y, z0, z1, r, m, n) { for (var i = 0; i < n; i++) { var a = i / n * 6.28318, b = (i + 1) / n * 6.28318, u = [Math.cos(a), Math.sin(a), 0], v = [Math.cos(b), Math.sin(b), 0], p = [x + u[0] * r, y + u[1] * r], q = [x + v[0] * r, y + v[1] * r];
  pt([p[0], p[1], z0], u, m); pt([q[0], q[1], z0], v, m); pt([q[0], q[1], z1], v, m); pt([p[0], p[1], z0], u, m); pt([q[0], q[1], z1], v, m); pt([p[0], p[1], z1], u, m); [[z0, -1], [z1, 1]].forEach(function (k) { pt([x, y, k[0]], [0, 0, k[1]], m); pt([p[0], p[1], k[0]], [0, 0, k[1]], m); pt([q[0], q[1], k[0]], [0, 0, k[1]], m); }); } }
var obra = malla(9000), patineta = malla(2600), G = forma(D.modelos[E.m]), PF = [], NM = [], LAR = 0, PASO = 0;
function arma() { // la rampa entera, con las medidas de este momento
  var l = G[2] / 2, w = G[3] / 2, t = G[5], j = G[7], i, k, a, b, n = NP; PF = perfil(G); NM = []; LAR = 0; for (i = 0; i < n; i++) LAR += Math.hypot(PF[i + 1][0] - PF[i][0], PF[i + 1][1] - PF[i][1]); PASO = LAR / n;
  PF = PF.map(function (p) { return [p[0], p[1] + BLO]; }); for (i = 0; i <= n; i++) { a = PF[Math.max(0, i - 1)]; b = PF[Math.min(n, i + 1)]; k = Math.hypot(b[0] - a[0], b[1] - a[1]); NM.push([-(b[1] - a[1]) / k, (b[0] - a[0]) / k, 0]); }
  O = obra; O.c = 0; var yi = PF[0][1], yd = PF[n][1];
  for (i = 0; i < n; i++) { a = PF[i]; b = PF[i + 1]; var na = NM[i], nb = NM[i + 1], ua = (i - n / 2) * PASO, ub = ua + PASO;
    pt([a[0], a[1], -w], na, 0, ua, -w); pt([b[0], b[1], -w], nb, 0, ub, -w); pt([b[0], b[1], w], nb, 0, ub, w); pt([a[0], a[1], -w], na, 0, ua, -w); pt([b[0], b[1], w], nb, 0, ub, w); pt([a[0], a[1], w], na, 0, ua, w);
    [-1, 1].forEach(function (s) { cara([a[0], BLO, s * w], [b[0], BLO, s * w], [b[0], b[1], s * w], [a[0], a[1], s * w], [0, 0, s], 1); }); }
  [[-l, PF[0][0], yi, -1], [PF[n][0], l, yd, 1]].forEach(function (q) { var x0 = q[0], x1 = q[1], y = q[2], s = q[3], xe = s * l, d = Math.max(0, x1 - x0);
    cara([xe, BLO, -w], [xe, BLO, w], [xe, y, w], [xe, y, -w], [s, 0, 0], 1); if (d > .004) { cara([x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w], [0, 1, 0], 2); [-1, 1].forEach(function (z) { cara([x0, BLO, z * w], [x1, BLO, z * w], [x1, y, z * w], [x0, y, z * w], [0, 0, z], 1); }); if (d > .03) tubo(s < 0 ? x1 - .012 : x0 + .012, y + .010, -w - .004, w + .004, .028 * Math.min(1, d / .2), 3, 12); }
    if (j > .01) { var N = Math.max(1, Math.round(G[3] / 1.22)), T = .95 * j, xb = s * (l - .035), xf = s * (l - d + .10), z; for (i = 0; i <= N; i++) { z = entre(-w + .025, w - .025, i / N); caja(Math.min(xe, xe + s * .045), Math.max(xe, xe + s * .045), BLO - .02, y + T, z - .035, z + .035, 1); }
      [.90, .50].forEach(function (f) { var yy = y + T * f; caja(Math.min(xe, xe - s * .045), Math.max(xe, xe - s * .045), yy - .045 * j, yy + .045 * j, -w, w, 1); [-1, 1].forEach(function (u) { z = u * (w - .023); caja(Math.min(xb, xf), Math.max(xb, xf), yy - .045 * j, yy + .045 * j, z - .022, z + .022, 1); }); });
      [-1, 1].forEach(function (u) { z = u * (w - .023); caja(xf - .035, xf + .035, y, y + T, z - .022, z + .022, 1); }); } });
  for (i = 0; i < 5; i++) [-1, 1].forEach(function (s) { var x = entre(-l + .21, l - .21, i / 4), z = s * (w - .055); caja(x - .195, x + .195, 0, BLO - .002, z - .095, z + .095, 4); });
  cara([-16, 0, -16], [16, 0, -16], [16, 0, 16], [-16, 0, 16], [0, 1, 0], 5);
  g.bindBuffer(g.ARRAY_BUFFER, O.b); g.bufferSubData(g.ARRAY_BUFFER, 0, O.d, 0, O.c * 9);
}
(function () { // la tabla: lija arriba, la madera de color abajo, los ejes y las cuatro ruedas
  O = patineta; var nx = 26, L = .40, r = .1025, i, k; function an(x) { var d = Math.abs(x) - (L - r); return d <= 0 ? r : Math.sqrt(Math.max(0, r * r - d * d)); } function al(x) { var d = tope((Math.abs(x) - .235) / .165, 0, 1); return .052 * d * d * (3 - 2 * d) * .92 + .008 * d; }
  function X(i) { return -L * Math.cos(i / nx * 3.14159); }
  for (i = 0; i < nx; i++) { var a = X(i), b = X(i + 1), wa = an(a), wb = an(b), ya = al(a), yb = al(b), n = uno([-(yb - ya), b - a, 0]), h = .012;
    pt([a, ya, -wa], n, 6, a, -wa); pt([b, yb, -wb], n, 6, b, -wb); pt([b, yb, wb], n, 6, b, wb); pt([a, ya, -wa], n, 6, a, -wa); pt([b, yb, wb], n, 6, b, wb); pt([a, ya, wa], n, 6, a, wa); var m = n.map(function (v) { return -v; });
    cara([a, ya - h, -wa], [b, yb - h, -wb], [b, yb - h, wb], [a, ya - h, wa], m, 7); for (k = -1; k < 2; k += 2) { var c = uno([-(wb - wa) * 1, 0, (b - a)]); cara([a, ya - h, k * wa], [b, yb - h, k * wb], [b, yb, k * wb], [a, ya, k * wa], [c[0], 0, k * c[2]], 7); } }
  [-.19, .19].forEach(function (x) { caja(x - .028, x + .028, -.030, -.012, -.028, .028, 9); caja(x - .012, x + .012, -.066, -.030, -.062, .062, 9); [-1, 1].forEach(function (s) { tubo(x, -.058, s * .083 - .017, s * .083 + .017, .027, 8, 14); }); });
  g.bindBuffer(g.ARRAY_BUFFER, O.b); g.bufferSubData(g.ARRAY_BUFFER, 0, O.d, 0, O.c * 9);
})();

// ---- los dibujos blancos: las cotas en el piso, el alto y el logo en el costado
var tl = g.createTexture(), marca = null, letra = getComputedStyle(raiz.querySelector('h1')), LET = [0, 0, 0];
function rotulos() {
  var c = document.createElement('canvas'), x, m = D.modelos[E.m], S = new Uint8Array(512 * 160 * 4), k = 0; c.width = 512; c.height = 160; x = c.getContext('2d', { willReadFrequently: true });
  function capa(f) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 512, 160); x.fillStyle = '#fff'; f(); var d = x.getImageData(0, 0, 512, 160).data; for (var i = 0; i < 512 * 160; i++) S[i * 4 + k] = d[i * 4 + 3]; k++; }
  [num(m.l) + ' m', num(m.w) + ' m', num(m.h)].forEach(function (t, i) { capa(function () { x.font = letra.fontWeight + ' 116px ' + letra.fontFamily; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; var w = x.measureText(t).width, f = Math.min(1, 490 / w); LET[i] = w * f / 512; x.setTransform(f, 0, 0, f, 256, 122); x.fillText(t, 0, 0); }); });
  capa(function () { if (marca) x.drawImage(marca, 4, 4, 504, 504 * marca.naturalHeight / marca.naturalWidth); });
  g.bindTexture(g.TEXTURE_2D, tl); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 512, 160, 0, g.RGBA, g.UNSIGNED_BYTE, S); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  var af = g.getExtension('EXT_texture_filter_anisotropic'); if (af) g.texParameterf(g.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8);
}

var VT = ['#version 300 es', 'precision highp float;', 'layout(location=0) in vec3 A;layout(location=1) in vec3 U;layout(location=2) in vec3 k;uniform mat4 VP,M;out vec3 P,N;out vec2 Q;flat out float K;', 'void main(){vec4 p=M*vec4(A,1.);P=p.xyz;N=mat3(M)*U;Q=k.yz;K=k.x;gl_Position=VP*p;}'].join('\n');
var FS = '#version 300 es\nvoid main(){}';
// cuánto tapa la tabla mirando desde un punto hacia el sol o hacia arriba: se cruza el rayo con el plano de la tabla y se mide contra su contorno
var ST = ['uniform vec3 tp,tx,ty;uniform float tv;', 'float tapa(vec3 p,vec3 d,float w){float c=dot(d,ty);if(abs(c)<.03)return 0.;vec3 q=p-tp;float t=-dot(q,ty)/c;if(t<0.)return 0.;vec3 h=q+d*t;vec2 u=vec2(abs(dot(h,tx)),dot(h,cross(tx,ty)));float s=length(vec2(max(u.x-.2975,0.),u.y))-.1025,b=w*t+.006;return smoothstep(b,-b,s)*min(1.,.13/b)*tv;}',
  'float rue(vec3 p){vec3 q=p-tp;vec3 u=vec3(dot(q,tx),dot(q,ty)+.085,dot(q,cross(tx,ty)));vec2 v=vec2(abs(u.x)-.19,abs(u.z)-.083);return exp(-dot(v,v)*760.-u.y*u.y*500.)*tv;}'].join('\n');
var FT = ['#version 300 es', 'precision highp float;precision highp int;precision highp sampler2DShadow;', 'in vec3 P,N;in vec2 Q;flat in float K;out vec4 o;',
  'const int NL=' + NL + ';const float BL=' + BLO.toFixed(2) + ';uniform vec4 F[' + NL * 3 + '];uniform vec3 D[NL],E[NL],T[NL];uniform vec3 O,B,E0,C,G,J;uniform vec4 R,W;uniform vec2 X;uniform float mov;uniform sampler2DShadow Z;uniform sampler2D L;', ST,
  // W = largo, ancho, alto y plataforma; X = cuánto se agrandan las cotas y cuánta veta tiene la superficie; J = ancho de cada rótulo en la lámina
  'float az(float n){return fract(sin(n*91.345)*47453.5453);}',
  'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*157.;return mix(mix(az(n),az(n+1.),f.x),mix(az(n+157.),az(n+158.),f.x),f.y);}',
  'float ve(int i,vec3 p,vec3 n,vec2 d){vec4 q=vec4(p,1.);vec3 s=vec3(dot(F[3*i],q),dot(F[3*i+1],q),dot(F[3*i+2],q));s.xy+=d;s.z-=clamp((dot(n,F[3*i].xyz)*d.x+dot(n,F[3*i+1].xyz)*d.y)/min(dot(n,F[3*i+2].xyz),-1e-4),-.03,.03);if(min(s.x,s.y)<.004||max(s.x,s.y)>.996)return 1.;return texture(Z,vec3(T[i].xy+s.xy*T[i].z,s.z));}',
  'float li(float d,float a){float f=fwidth(d)+1e-5;return (1.-smoothstep(a-f*.5,a+f*.8,abs(d)))*min(1.,a*2./f);}',
  'float le(vec2 p,vec2 s,int c){vec2 u=p/s+.5;vec4 t=texture(L,vec2(u.x,1.-u.y));if(min(u.x,u.y)<0.||max(u.x,u.y)>1.)return 0.;return c==0?t.r:c==1?t.g:c==2?t.b:t.a;}',
  'void main(){vec3 n=normalize(N),V=normalize(O-P);int m=int(K+.5);vec3 z=n,a=B;float br=40.,fu=.10,gl=0.,bl=0.;',
  ' if(m==0){float s=Q.x,w=Q.y,fila=floor(s/1.22+.5);vec2 f=fwidth(Q)+1e-4;float j1=abs(fract(s/1.22)-.5)*1.22,j2=abs(fract((w+mod(fila,2.)*1.22)/2.44+.25)-.5)*2.44;float j=max((1.-smoothstep(0.,max(.006,f.x),j1))*min(1.,.006/f.x),(1.-smoothstep(0.,max(.006,f.y),j2))*min(1.,.006/f.y));',
  '  float v=ru(vec2(s*31.,w*1.3+fila*7.))*.6+ru(vec2(s*83.,w*2.7+3.))*.4,u=ru(vec2(w*7.,s*.45+5.))*ru(vec2(w*17.+9.,s*.8));a=C*(1.+(v-.5)*X.y)*(1.-.20*u*(1.-X.y));if(X.y>.3){float r=ru(vec2(s*3.1+fila*11.,w*.55))*9.;a*=mix(vec3(1.),vec3(.80,.66,.50),smoothstep(.55,1.,fract(r+v*.3))*.55);}a*=1.-.40*j;br=90.;fu=.30;gl=1.;}',
  ' else if(m==1){a=vec3(.0125,.0135,.0165)*(.75+.5*ru(vec2(P.x*4.+P.z*4.,P.y*70.)));br=16.;fu=.05;gl=.30;if(N.z>.5&&abs(P.z-W.y*.5)<.01){float k=min(1.,W.z*1.12),y=P.y-BL;vec2 c=vec2(W.x*.5-.40*k,.165*k);bl=le(vec2(P.x,y)-c,vec2(.60,.1875)*k,3);',
  '   float x=P.x-(W.x*.5-.065*k),h=W.z;if(W.w>.1){bl=max(bl,li(x,.0055)*step(.03,y)*step(y,h-.03));bl=max(bl,max(li(y-.03,.0055),li(y-h+.03,.0055))*step(abs(x),.032));bl=max(bl,le(vec2(x+.055*k+.30*k*J.z*1.9,y-h*.62),vec2(1.14,.356)*k*.52,2));}}}',
  ' else if(m==2){a=vec3(.020,.0215,.026)*(.8+.4*ru(P.xz*vec2(5.,60.)));gl=.35;fu=.08;br=20.;}else if(m==3){a=vec3(.035);br=42.;fu=1.1;gl=1.6;}',
  ' else if(m==4){a=vec3(.44,.43,.405)*(.80+.34*ru(vec2(P.x*70.+P.z*61.,P.y*83.)));}else if(m==6){a=vec3(.012)*(.7+.9*ru(Q*420.));fu=.10;br=10.;}else if(m==7){a=G;fu=.35;gl=.6;}else if(m==8){a=vec3(.86,.83,.76);fu=.25;}else if(m==9){a=vec3(.42,.43,.45);fu=1.2;br=24.;gl=2.;}',
  ' a=mix(a,vec3(.86),bl*.94);float giro=6.2831*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583)))),sn=sin(giro),cs=cos(giro);mat2 M2=mat2(cs,sn,-sn,cs);vec3 p=P+n*(m==5?.0:.006),luz=vec3(0.),sol=vec3(0.);float s=0.,nl=dot(n,D[0]),cie=0.,pes=0.;',
  ' if(nl>0.){if(mov>.5){for(int i=0;i<7;i++){float q=sqrt((float(i)+.5)/7.),t=float(i)*2.4;s+=ve(0,p,z,M2*vec2(cos(t),sin(t))*q*.0035);}s/=7.;}else s=ve(0,p,z,vec2(0.));s*=1.-tapa(P,D[0],.045);sol=E[0]*nl*s;}',
  ' for(int i=1;i<NL;i++){float c=dot(n,D[i]);if(c<=0.)continue;float q=mov>.5?.5*(ve(i,p,z,M2*vec2(.010,.003))+ve(i,p,z,M2*vec2(-.008,-.006))):ve(i,p,z,vec2(0.));luz+=E[i]*c*q;cie+=c*q;pes+=c;}',
  ' if(tv>.5){float t=1.-.62*tapa(P,n,.9);t*=1.-.55*rue(P);luz*=t;cie*=t;}float fr=dot(sol,vec3(.33))/max(dot(sol+luz,vec3(.33)),1e-4);luz+=sol;',
  ' if(m==5){vec3 u=luz/E0;vec2 b=min(gl_FragCoord.xy/R.xy,1.-gl_FragCoord.xy/R.xy);float lejos=length(P.xz*vec2(1.,1.15)),bo=smoothstep(0.,.14,min(b.x,b.y))*smoothstep(R.z,R.z*.55,lejos);u=mix(vec3(1.),u,bo);',
  '  float y=P.z+.17*sin(P.x*.95+.7*sin(P.z*.55))+.055*sin(P.x*2.5+1.7),d=(fract(y/.62)-.5)*.62;float on=(1.-smoothstep(.009,.009+fwidth(y)*1.1,abs(d)))*min(1.,.018/fwidth(y));on*=bo*.36;',
  '  float k=X.x,zc=W.y*.5+.34*k,xc=W.x*.5+.34*k,g1=.77*k*J.x+.13*k,g2=.77*k*J.y+.13*k,c=0.;c=li(P.z-zc,.010*k)*step(abs(P.x),W.x*.5)*step(g1,abs(P.x));c=max(c,li(abs(P.x)-W.x*.5,.010*k)*step(abs(P.z-zc),.10*k));c=max(c,le(vec2(P.x,zc-P.z),vec2(1.54,.77)*k,0));',
  '  c=max(c,li(P.x-xc,.010*k)*step(abs(P.z),W.y*.5)*step(g2,abs(P.z)));c=max(c,li(abs(P.z)-W.y*.5,.010*k)*step(abs(P.x-xc),.10*k));c=max(c,le(vec2(-P.z,xc-P.x),vec2(1.54,.77)*k,1));',
  '  vec3 q=mix(mix(B,vec3(1.),on),X.x>0.?vec3(1.):B,c*.96);o=vec4(q*u,fr*bo);if(mov>.5)o=vec4(pow(o.rgb,vec3(1./2.2)),1.);return;}',
  ' cie=pes>0.?cie/pes:.35;luz+=(B*.55+.12)*E0*(.5-.42*n.y)*(.14+.86*cie);vec3 col=a*luz/E0*1.02,h=normalize(D[0]+V),r=reflect(-V,n);',
  ' col+=E[0]/E0*pow(max(dot(n,h),0.),br)*fu*s*(br*.018+.4);float fe=.035+.965*pow(1.-max(dot(n,V),0.),5.);vec3 cielo=mix(vec3(1.02,1.02,1.),mix(B,vec3(.55,.75,.95),.5),smoothstep(0.,.75,r.y));col+=fe*gl*cielo*(.10+.90*cie)*.62;',
  ' col=min(col,vec3(1.));o=vec4(mov>.5?pow(col,vec3(1./2.2)):col,mov>.5?1.:fr);}'].join('\n');
// la toma fina ya sumada, con la sombra de la tabla puesta encima: el canal alfa dice cuánta de la luz de cada punto es del sol
var FC = ['#version 300 es', 'precision highp float;', 'in vec3 P,N;in vec2 Q;flat in float K;out vec4 o;uniform sampler2D I;uniform vec3 D0;', ST, 'void main(){vec4 c=texelFetch(I,ivec2(gl_FragCoord.xy),0);vec3 n=normalize(N);float s=dot(n,D0)>0.?tapa(P,D0,.045):0.,a=(1.-.62*tapa(P,n,.9))*(1.-.55*rue(P)),f=c.a*(1.-s)+(1.-c.a)*a;o=vec4(pow(max(c.rgb*f,vec3(0.)),vec3(1./2.2)),1.);}'].join('\n');
function compila(tipo, txt) { var x = g.createShader(tipo); g.shaderSource(x, txt); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }
function programa(v, f, us) { var p = g.createProgram(), u = { p: p }; g.attachShader(p, compila(g.VERTEX_SHADER, v)); g.attachShader(p, compila(g.FRAGMENT_SHADER, f)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); us.split(',').forEach(function (n) { u[n] = g.getUniformLocation(p, n); }); return u; }
var pinta, sombra, pone;
try { pinta = programa(VT, FT, 'VP,M,F,D,E,T,O,B,E0,C,G,J,R,W,X,mov,Z,L,tp,tx,ty,tv'); sombra = programa(VT, FS, 'VP,M'); pone = programa(VT, FC, 'VP,M,I,D0,tp,tx,ty,tv'); } catch (x) { sin3d(x); return; }

// ---- la cámara: se acerca y se aleja con la rampa, pero no del todo, así la chica se ve chica
var MAPA = 2048, tz = g.createTexture(), fz = g.createFramebuffer(), ta = null, fa = null, ra = null, ancho = 0, alto = 0, cw = 1, ch = 1, margen = null, cam = null, caj = null, tasa = 1;
g.bindTexture(g.TEXTURE_2D, tz); g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT24, MAPA, MAPA, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null);
[[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]].forEach(function (q) { g.texParameteri(g.TEXTURE_2D, q[0], q[1]); });
g.bindFramebuffer(g.FRAMEBUFFER, fz); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, tz, 0); g.drawBuffers([g.NONE]);
function colocar() {
  var a = hueco.getBoundingClientRect(), b = e.getBoundingClientRect(), v = innerWidth >= 900, m = v ? 110 : 34, x0 = Math.max(0, a.left - b.left - m), x1 = Math.min(b.width, a.right - b.left + m), y0 = Math.max(0, a.top - b.top - m), y1 = Math.min(b.height, a.bottom - b.top + m);
  cw = x1 - x0; ch = y1 - y0; if (cw < 20 || ch < 20) return false; lienzo.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + cw + 'px;height:' + ch + 'px';
  var p = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, Math.sqrt(1.9e6 / (cw * ch * p * p))) * tasa, w = Math.round(cw * p * k), h = Math.round(ch * p * k); margen = { x: a.left - b.left - x0, y: a.top - b.top - y0, w: a.width, h: a.height, v: v };
  if (w !== ancho || h !== alto) { ancho = lienzo.width = w; alto = lienzo.height = h;
    if (fino) { if (ta) { g.deleteTexture(ta); g.deleteRenderbuffer(ra); g.deleteFramebuffer(fa); } ta = g.createTexture(); g.bindTexture(g.TEXTURE_2D, ta); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA16F, w, h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
      ra = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, ra); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h); fa = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fa); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, ta, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, ra);
      if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) fino = null; } }
  return true;
}
function cajon(q) { var k = margen && !margen.v ? 1.35 : 1; return [-q[2] / 2 - .10, 0, -q[3] / 2, q[2] / 2 + .72 * k, BLO + q[0] + .95 * q[7], q[3] / 2 + .74 * k]; }
var GRANDE = [1.22, 1.22, 7.6, 4.88, 0, 0, 0, 1];
function meta(q) { var a = cajon(q), b = cajon(GRANDE); return a.map(function (v, i) { return entre(v, b[i], .30); }); }
function encuadre() {
  var az = tope(.40 + .34 * margen.h / margen.w, .56, .92), el = margen.v ? .40 : .47, Z = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], X = [Math.cos(az), 0, -Math.sin(az)], Y = cruz(Z, X), F = [-Z[0], -Z[1], -Z[2]], c = [0, 1, 2].map(function (i) { return (caj[i] + caj[i + 3]) / 2; }), d = 16, ty = .26, tx = ty * cw / ch, M = margen;
  var iz = M.v ? 26 : 12, de = M.v ? 14 : 12, ar = M.v ? 30 : 8, ab = M.v ? 40 : 14, x0 = (M.x + iz) / cw * 2 - 1, x1 = (M.x + M.w - de) / cw * 2 - 1, y1 = 1 - (M.y + ar) / ch * 2, y0 = 1 - (M.y + M.h - ab) / ch * 2, j, i, u, v, q, z, a, b;
  for (j = 0; j < 7; j++) { a = [9, 9]; b = [-9, -9]; for (i = 0; i < 8; i++) { q = [(i & 1 ? caj[3] : caj[0]) - c[0], (i & 2 ? caj[4] : caj[1]) - c[1], (i & 4 ? caj[5] : caj[2]) - c[2]]; if ((i & 2) && (i & 1) && (i & 4)) { q[0] -= .72; q[2] -= .74; } z = d - por(q, Z); u = por(q, X) / z / tx; v = por(q, Y) / z / ty; a = [Math.min(a[0], u), Math.min(a[1], v)]; b = [Math.max(b[0], u), Math.max(b[1], v)]; } if (j < 6) d *= Math.max((b[0] - a[0]) / (x1 - x0), (b[1] - a[1]) / (y1 - y0)); }
  cam = { X: X, Y: Y, F: F, O: [c[0] + Z[0] * d, c[1] + Z[1] * d, c[2] + Z[2] * d], tx: tx, ty: ty, sx: (a[0] + b[0] - x0 - x1) / 2, sy: (a[1] + b[1] - y0 - y1) / 2, d: d };
}
function lente(jx, jy) { var c = cam, n = 1, f = 70, a = (f + n) / (f - n), b = -2 * f * n / (f - n), r0 = [0, 1, 2].map(function (i) { return c.X[i] / c.tx - (c.sx + jx) * c.F[i]; }), r1 = [0, 1, 2].map(function (i) { return c.Y[i] / c.ty - (c.sy + jy) * c.F[i]; }), of = -por(c.O, c.F); return [r0[0], r1[0], c.F[0] * a, c.F[0], r0[1], r1[1], c.F[1] * a, c.F[1], r0[2], r1[2], c.F[2] * a, c.F[2], -por(c.O, r0), -por(c.O, r1), of * a + b, of]; }
function pantalla(p) { var c = cam, v = [p[0] - c.O[0], p[1] - c.O[1], p[2] - c.O[2]], z = por(v, c.F); return [((por(v, c.X) / z / c.tx - c.sx) * .5 + .5) * cw - margen.x, (.5 - (por(v, c.Y) / z / c.ty - c.sy) * .5) * ch - margen.y]; }

// ---- la tabla sobre la curva: s = por dónde va, v = a qué velocidad, y si pasa el borde sigue por el aire
var tab = { s: .24, v: 0, x: [1, 0, 0], y: [0, 1, 0], p: [0, 0, 0], mano: true, dedo: null, emp: 0, sale: 0, en: 0 };
function lugar(s) { if (s <= 0) return [PF[0][0] + (PF[1][0] - PF[0][0]) / PASO * s, PF[0][1] + (PF[1][1] - PF[0][1]) / PASO * s]; if (s >= LAR) return [PF[NP][0] + (PF[NP][0] - PF[NP - 1][0]) / PASO * (s - LAR), PF[NP][1] + (PF[NP][1] - PF[NP - 1][1]) / PASO * (s - LAR)]; var i = Math.min(NP - 1, Math.floor(s / PASO)), f = s / PASO - i; return [entre(PF[i][0], PF[i + 1][0], f), entre(PF[i][1], PF[i + 1][1], f)]; }
function apoya() { // las ruedas en la curva → dónde está la tabla y para dónde mira
  var a = lugar(tab.s - .19), b = lugar(tab.s + .19), x = uno([b[0] - a[0], b[1] - a[1], 0]), y = [-x[1], x[0], 0], f = 0, z, c, s; tab.p = [(a[0] + b[0]) / 2 + y[0] * .085, (a[1] + b[1]) / 2 + y[1] * .085, 0];
  if (tab.en && tab.sale > 2.2) f = 6.28318 * tab.en * suave(tope((tab.sale - Math.abs(tab.v) * (tab.v * tab.en > 0 ? 1 : -1)) / (2 * tab.sale), 0, 1)); if (f) { c = Math.cos(f); s = Math.sin(f); y = [y[0] * c, y[1] * c, s]; } tab.x = x; tab.y = y; tab.z = cruz(x, y); }
function fuera() { return tab.s < 0 || tab.s > LAR; }
function rueda(dt) {
  var ola = D.modelos[E.m].k === 'ola', n = 5, i, h = dt / n, a, q, m; if (tab.emp) { q = tab.emp > 0 ? Math.min(tab.emp, dt * 15) : Math.max(tab.emp, -dt * 15); tab.v += q; tab.emp -= q; }
  for (i = 0; i < n; i++) {
    a = lugar(tab.s - .03); q = lugar(tab.s + .03); a = -9.81 * (q[1] - a[1]) / .06; m = fuera() ? 0 : .21 + .017 * tab.v * tab.v;
    if (!ola && fuera()) { if (!tab.en) { tab.en = tab.s < 0 ? -1 : 1; tab.sale = Math.abs(tab.v); } } else tab.en = 0;
    if (Math.abs(tab.v) < .03 && Math.abs(a) < .24) { tab.v = 0; return false; }
    if (ola) { q = tab.v < 0 ? tab.s - .26 : LAR - .42 - tab.s; if (q < .95) { m += tab.v * tab.v / (2 * Math.max(q, .04)); if (q < .01) tab.v *= .5; } }
    tab.v += (a - (tab.v > 0 ? m : -m)) * h; tab.s += tab.v * h; if (ola) tab.s = tope(tab.s, .22, LAR - .22); }
  return true;
}
function tira() { var alt = G[0] - BASE, m = Math.sqrt(2 * 9.81 * alt), d = tab.v ? tab.v > 0 ? 1 : -1 : tab.s > LAR / 2 ? -1 : 1, q = Math.sqrt(tab.v * tab.v + 2 * 9.81 * (lugar(tab.s)[1] - BLO - BASE)); tab.mano = false; if (fuera()) return; if (D.modelos[E.m].k === 'ola') m = Math.sqrt(2 * 9.81 * (G[1] - BASE)) * .94; tab.emp = d * Math.max(0, Math.min(q < m * .5 ? m * .90 : q * 1.16 + .25, D.modelos[E.m].k === 'ola' ? m : Math.sqrt(2 * 9.81 * (alt + .62))) - q); }

var FF = new Float32Array(NL * 12), DD = new Float32Array(NL * 3), EE = new Float32Array(NL * 3), TT = new Float32Array(NL * 3), E0 = [1, 1, 1], SOL = uno([.50, .80, -.40]), YO = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function lin(c) { return c.map(function (v) { return Math.pow(v / 255, 2.2); }); }
var col = { c: lin(D.colores[E.c].c), p: lin(D.colores[E.c].p), v: D.colores[E.c].v ? .5 : .13, t: null };
function piso() { document.documentElement.style.setProperty('--piso', 'rgb(' + col.p.map(function (v) { return Math.round(255 * Math.pow(v, 1 / 2.2)); }).join(',') + ')'); }
function parte(x) { return x - Math.floor(x); }
function dibuja(m) { g.bindVertexArray(m.a); g.drawArrays(g.TRIANGLES, 0, m.c); }
function luces(k) { // de dónde viene cada luz en esta pasada y la lámina con sus sombras
  var q = cajon(G), c = [0, 1, 2].map(function (i) { return (q[i] + q[i + 3]) / 2; }), R = .35 + .5 * Math.hypot(q[3] - q[0], q[4] - q[1], q[5] - q[2]), i, j, l, r, u, n; E0 = [0, 0, 0];
  g.bindFramebuffer(g.FRAMEBUFFER, fz); g.viewport(0, 0, MAPA, MAPA); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.depthMask(true); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.6, 3); g.useProgram(sombra.p); g.uniformMatrix4fv(sombra.M, false, YO); g.enable(g.SCISSOR_TEST);
  for (i = 0; i < NL; i++) {
    if (!i) { l = SOL; if (k >= 0) { var p = Math.sqrt(parte(k * .7548777 + .3)) * .030, w = 6.28318 * parte(k * .5698403 + .7); l = uno([l[0] + p * Math.cos(w), l[1], l[2] + p * Math.sin(w)]); } }
    else { n = (k < 0 ? 0 : k * 12 + 12) + i; var y = .07 + .93 * parte(n * .7548777 + .11), a = 6.28318 * parte(n * .5698403 + .37), s = Math.sqrt(1 - y * y); l = [s * Math.cos(a), y, s * Math.sin(a)]; }
    r = uno(Math.abs(l[1]) > .97 ? cruz([0, 0, 1], l) : cruz([0, 1, 0], l)); u = cruz(l, r); var t = i ? [[2, 0], [3, 0], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3]][i - 1] : [0, 0], z = i ? .25 : .5; TT.set([t[0] * z, t[1] * z, z], i * 3);
    [r, u, [-l[0], -l[1], -l[2]]].forEach(function (f, m) { FF.set([f[0] / R * .5, f[1] / R * .5, f[2] / R * .5, .5 - por(c, f) / R * .5], (i * 3 + m) * 4); }); DD.set(l, i * 3);
    for (j = 0; j < 3; j++) { var ci = tope(l[1] / .7, 0, 1), v = i ? .46 * 2 / 12 * entre(entre([.92, .97, 1.04][j], col.p[j] * 1.4 + .2, .35), [.90, .98, 1.08][j], ci * ci * (3 - 2 * ci)) : .86 * [1, .955, .87][j]; EE[i * 3 + j] = v; E0[j] += v * l[1]; }
    g.viewport(TT[i * 3] * MAPA, TT[i * 3 + 1] * MAPA, z * MAPA, z * MAPA); g.scissor(TT[i * 3] * MAPA, TT[i * 3 + 1] * MAPA, z * MAPA, z * MAPA);
    g.uniformMatrix4fv(sombra.VP, false, [r[0] / R, u[0] / R, -l[0] / R, 0, r[1] / R, u[1] / R, -l[1] / R, 0, r[2] / R, u[2] / R, -l[2] / R, 0, -por(c, r) / R, -por(c, u) / R, por(c, l) / R, 1]); g.bindVertexArray(obra.a); g.drawArrays(g.TRIANGLES, 0, obra.c - 6);
  }
  g.disable(g.SCISSOR_TEST); g.disable(g.POLYGON_OFFSET_FILL);
}
function prepara(k, con) { // el pincel con todo lo que necesita saber
  var u = pinta, K = margen.v ? 1 : 1.35; g.useProgram(u.p); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tl); g.uniform1i(u.L, 1); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tz); g.uniform1i(u.Z, 0); g.uniform4fv(u.F, FF); g.uniform3fv(u.D, DD); g.uniform3fv(u.E, EE); g.uniform3fv(u.T, TT); g.uniform3fv(u.O, cam.O); g.uniform3fv(u.B, col.p); g.uniform3fv(u.E0, E0);
  g.uniform3fv(u.C, col.c); g.uniform3fv(u.G, lin(D.modelos[E.m].k === 'ola' || E.c === D.ola[1] ? [242, 106, 27] : [23, 160, 206])); g.uniform3fv(u.J, LET); g.uniform4f(u.R, ancho, alto, 7.2, 0); g.uniform4f(u.W, G[2], G[3], G[0], G[5]); g.uniform2f(u.X, K, col.v); g.uniform1f(u.mov, k < 0 ? 1 : 0); atada(u, con); g.uniformMatrix4fv(u.M, false, YO);
  g.uniformMatrix4fv(u.VP, false, lente(k < 0 ? 0 : (parte(k * .7548777 + .5) - .5) * 2.2 / ancho, k < 0 ? 0 : (parte(k * .5698403 + .5) - .5) * 2.2 / alto));
}
function atada(u, con) { g.uniform3fv(u.tp, tab.p); g.uniform3fv(u.tx, tab.x); g.uniform3fv(u.ty, tab.y); g.uniform1f(u.tv, con ? 1 : 0); }
function toma(k) { // una pasada de la toma fina: solo lo quieto, con las luces apenas corridas
  luces(k); g.bindFramebuffer(g.FRAMEBUFFER, fa); g.viewport(0, 0, ancho, alto); g.clear(g.DEPTH_BUFFER_BIT); prepara(k, false); g.colorMask(false, false, false, false); dibuja(obra); g.colorMask(true, true, true, true);
  g.enable(g.BLEND); g.blendColor(0, 0, 0, 1 / (k + 1)); g.blendFunc(g.CONSTANT_ALPHA, g.ONE_MINUS_CONSTANT_ALPHA); g.depthFunc(g.EQUAL); dibuja(obra); g.depthFunc(g.LESS); g.disable(g.BLEND);
}
function muestra(lista) { // a la pantalla: la toma fina con la sombra de la tabla, o todo dibujado de una; y la tabla encima
  if (!lista) luces(-1); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, ancho, alto); g.enable(g.DEPTH_TEST); g.clear(g.DEPTH_BUFFER_BIT);
  if (lista) { var u = pone; g.useProgram(u.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, ta); g.uniform1i(u.I, 0); g.uniform3fv(u.D0, SOL); atada(u, true); g.uniformMatrix4fv(u.M, false, YO); g.uniformMatrix4fv(u.VP, false, lente(0, 0)); dibuja(obra); }
  else { prepara(-1, true); dibuja(obra); }
  prepara(-1, false); var t = tab; g.uniformMatrix4fv(pinta.M, false, [t.x[0], t.x[1], t.x[2], 0, t.y[0], t.y[1], t.y[2], 0, t.z[0], t.z[1], t.z[2], 0, t.p[0], t.p[1], t.p[2], 1]); dibuja(patineta); g.bindVertexArray(null);
}
function sigue() { var p = pantalla(tab.p); aro.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; }

// ---- el tiempo: se dibuja solo mientras algo se mueve
var corre = false, ult = 0, pas = 0, mez = null, lentos = 0, largos = 0, suelto = 0;
cambia = function (color) {
  var c = D.colores[E.c]; col.t = { c0: col.c.slice(), p0: col.p.slice(), v0: col.v, c1: lin(c.c), p1: lin(c.p), v1: c.v ? .5 : .13, t: 0 };
  if (!color) { mez = { a: G.slice(), b: forma(D.modelos[E.m]), t: 0, s: tab.s / LAR }; tab.en = 0; tab.sale = 0; if (tab.dedo) tab.dedo = null; if (fuera()) tab.v = 0; mez.s = tope(mez.s, .02, .98); }
  if (quieto) { if (mez) mez.t = 1; col.t.t = 1; } anda();
};
function paso(dt) { // devuelve si cambió la rampa, la cámara o el color
  var cam2 = false, q, i, k;
  if (mez) { mez.t = Math.min(1, mez.t + dt / .85); k = mez.t; k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; G = mez.a.map(function (v, i) { return entre(v, mez.b[i], k); }); var s = mez.s; arma(); if (tab.mano) tab.s = .24; else if (mez.t < 1 || !tab.v) tab.s = s * LAR; cam2 = true; if (mez.t >= 1) { mez = null; if (!quieto && !tab.mano) setTimeout(function () { if (!tab.dedo && Math.abs(tab.v) < .5 && !mez) { tira(); anda(); } }, 160); } else tab.v = 0; }
  q = meta(G); for (i = 0; i < 6; i++) { k = q[i] - caj[i]; if (Math.abs(k) > .004) { caj[i] += k * (quieto ? 1 : 1 - Math.exp(-dt * 5.5)); cam2 = true; } else caj[i] = q[i]; }
  if (col.t) { q = col.t; q.t = Math.min(1, q.t + dt / .7); k = suave(q.t); col.c = q.c0.map(function (v, i) { return entre(v, q.c1[i], k); }); col.p = q.p0.map(function (v, i) { return entre(v, q.p1[i], k); }); col.v = entre(q.v0, q.v1, k); piso(); if (q.t >= 1) col.t = null; cam2 = true; }
  return cam2;
}
function cuadro(t) {
  if (!g) return; var real = (t - ult) / 1000, dt = tope(real, .001, .034), geo, va = false; ult = t;
  geo = paso(dt);
  if (tab.dedo) { var d = tab.dedo, k = 1 - Math.exp(-dt * 22), n = (d.a - tab.s) * k; tab.s += n; tab.v = entre(tab.v, n / dt, .35); tab.en = 0; va = true; } else if (!mez && !tab.mano) va = rueda(dt) || tab.v !== 0;
  if (!tab.dedo && !tab.mano && !va && raiz.classList.contains('rodando')) raiz.classList.remove('rodando'); if (va) raiz.classList.add('rodando');
  apoya(); if (geo) { pas = 0; encuadre(); }
  if (geo || !fino || pas < 7) muestra(false); if (fino && !geo && pas < PAS) toma(pas++); if (fino && !geo && pas >= 7) muestra(true); sigue();
  if (real > .034) lentos++; if (++largos >= 30) { if (lentos > 20 && tasa > .55 && !window.__fija) { tasa *= .82; colocar(); pas = 0; } lentos = largos = 0; }
  if (geo || va || (fino && pas < PAS)) requestAnimationFrame(cuadro); else corre = false;
}
anda = function () { if (!corre && cam && g) { corre = true; lentos = largos = 0; ult = performance.now(); requestAnimationFrame(cuadro); } };
function todo() { if (!g || !colocar()) return; caj = caj || meta(G); arma(); encuadre(); apoya(); pas = 0; muestra(false); sigue(); raiz.classList.add('viva'); anda(); }

// ---- la mano: agarrar la tabla en cualquier parte de la rampa, soltarla con la fuerza que traía, o darle envión
function cerca(v) { var r = hueco.getBoundingClientRect(), x = v.clientX - r.left, y = v.clientY - r.top, m = 1e9, q = 0, i, p, d; for (i = 0; i <= NP; i += 2) { p = pantalla([PF[i][0], PF[i][1] + .06, 0]); d = Math.hypot(p[0] - x, p[1] - y); if (d < m) { m = d; q = i; } } return [tope(q * PASO, D.modelos[E.m].k === 'ola' ? .3 : .21, LAR - (D.modelos[E.m].k === 'ola' ? .45 : .21)), m]; }
hueco.addEventListener('pointerdown', function (v) { if (v.button || !cam || mez || v.target.closest('.envion')) return; var c = cerca(v), p = pantalla(tab.p), r = hueco.getBoundingClientRect(), d = Math.hypot(p[0] + r.left - v.clientX, p[1] + r.top - v.clientY); if (c[1] > 70 && d > 60) return; tab.dedo = { id: v.pointerId, a: v.pointerType === 'mouse' || d < 60 ? c[0] : tab.s, x: v.clientX, lejos: 0 }; tab.mano = false; tab.emp = 0; try { hueco.setPointerCapture(v.pointerId); } catch (x) {} raiz.classList.add('agarrada'); anda(); });
hueco.addEventListener('pointermove', function (v) { var d = tab.dedo; if (!d || v.pointerId !== d.id) return; d.lejos = Math.max(d.lejos, Math.abs(v.clientX - d.x)); if (d.lejos > 3) { d.a = cerca(v)[0]; toco = true; raiz.classList.add('tocado'); } });
function suelta(v) { var d = tab.dedo; if (!d || v.pointerId !== d.id) return; tab.dedo = null; raiz.classList.remove('agarrada'); var m = Math.sqrt(2 * 9.81 * (G[0] - BASE + .62)), y = lugar(tab.s)[1] - BLO - BASE; if (D.modelos[E.m].k === 'ola') m = Math.sqrt(2 * 9.81 * (G[1] - BASE)) * .94; m = Math.sqrt(Math.max(0, m * m - 2 * 9.81 * y)); tab.v = tope(tab.v, -m, m); anda(); }
hueco.addEventListener('pointerup', suelta); hueco.addEventListener('pointercancel', suelta);
envion.addEventListener('click', function () { if (mez) return; toco = true; raiz.classList.add('tocado'); tira(); anda(); });
lienzo.addEventListener('webglcontextlost', function (v) { v.preventDefault(); sin3d(); });

// ---- arranque
if (quieto) { tab.mano = false; }
piso(); rotulos(); todo(); if (quieto) { tab.s = LAR / 2; todo(); }
var _cambia = cambia; cambia = function (color) { if (!color) rotulos(); _cambia(color); };
(function () { var im = new Image(); im.onload = function () { marca = im; rotulos(); pas = 0; anda(); }; im.src = D.logo; var n = 0, f = letra.fontWeight + ' 60px ' + letra.fontFamily.split(',')[0]; (function va() { if (!document.fonts || n++ > 20) return; document.fonts.load(f, '0123456789').then(function (r) { if (!r.length) return setTimeout(va, 200); rotulos(); pas = 0; anda(); }, function () {}); })(); })();
if (!quieto) setTimeout(function () { if (tab.mano && !tab.dedo) { tab.mano = false; anda(); } }, 1300);
if (window.ResizeObserver) new ResizeObserver(function () { if (cam && g) { colocar(); encuadre(); pas = 0; apoya(); muestra(false); sigue(); anda(); } }).observe(hueco); else addEventListener('resize', todo);
window.__rampa = function (o) { // para las pruebas y las fotos fijas
  toco = true; window.__fija = 1; if (o.m !== undefined) E.m = o.m; if (o.c !== undefined) E.c = o.c; var c = D.colores[E.c]; col = { c: lin(c.c), p: lin(c.p), v: c.v ? .5 : .13, t: null }; mez = null; G = forma(D.modelos[E.m]); if (o.de !== undefined) { var a = forma(D.modelos[o.de]), k = o.k; G = G.map(function (v, i) { return entre(a[i], v, k); }); }
  tab.mano = false; tab.dedo = null; tab.v = o.v || 0; tab.emp = 0; tab.en = 0; cuenta(); piso(); rotulos(); colocar(); caj = meta(G); arma(); tab.s = (o.s === undefined ? .5 : o.s) * LAR; if (o.aire) { tab.en = o.aire[0]; tab.sale = o.aire[1]; tab.v = o.aire[2]; } encuadre(); apoya(); corre = true; for (var i = 0; i < (o.n || 0); i++) toma(i); muestra(!!o.n); sigue(); g.finish(); return [ancho, alto, LAR]; };
