// Portada «amanecer»: una sola foto que vive el día entero. Se arrastra el sol y cambian el cielo, la luz y el mar;
// de noche el techo del camper está arriba y con la luz prendida, y de día baja para seguir viaje.
// La foto trae el techo levantado de verdad: bajarlo es correr esa misma chapa y plegar la lona (el mar que tapaba va aparte, arriba de la hoja).
// D = { g: [hoja, máscara, x0, escala, ancho, alto], c: ídem para celulares, hora: con cuál arranca (0 a 1000), fin: en cuál termina la muestra (0 a 1),
//       frases: [noche, amanece, mañana, día], arriba y abajo: qué dice el botón invisible que está sobre el techo }
// Coordenadas de la escena: las unidades de la foto original (el vehículo va de x 40 a 546 y el horizonte está cerca de y 365).
var raiz = document.querySelector('.amanecer'), e = raiz.querySelector('.escena'), lienzo = e.querySelector('canvas'), hora = document.getElementById('hora'), dice = document.getElementById('momento'), tapa = e.querySelector('.tapa');
var g = lienzo.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
if (!g) return;
var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- El día: por cada momento, cuatro colores del cielo (de abajo a arriba) y cómo se ve lo demás ----------
//           hora  cielo: horizonte    60           180          420         luz del suelo     color  mar              sol: color      altura estrellas lámpara
var DIA = [[0,     28, 42, 84,   19, 29, 66,   10, 16, 42,   5, 7, 22,    .15, .19, .34,   .30,   .11, .16, .30,   .9, .4, .2,    -95,   1,        1],
           [.16,   222, 122, 90, 150, 86, 112, 58, 56, 114,  17, 22, 62,  .27, .28, .45,   .50,   .26, .27, .44,   1, .5, .24,    -27,   .7,       1],
           [.34,   255, 190, 116, 240, 144, 112, 128, 100, 150, 40, 50, 112, .60, .50, .55, .80,   .62, .50, .56,   1, .66, .36,   9,     .08,      .9],
           [.55,   255, 226, 184, 220, 208, 214, 134, 166, 218, 74, 118, 190, .92, .84, .78, .96,  .90, .86, .86,   1, .88, .66,   95,    0,        0],
           [.80,   178, 205, 231, 165, 204, 238, 128, 179, 239, 88, 138, 213, 1, 1, 1,     1,     1, 1, 1,         1, .97, .9,    270,   0,        0],
           [1,     173, 202, 229, 165, 204, 238, 125, 176, 238, 80, 131, 210, 1, 1, 1,     1,     1, 1, 1,         1, 1, .96,     450,   0,        0]];
function momento(p) {
  var i = 1; while (i < DIA.length - 1 && DIA[i][0] < p) i++;
  var a = DIA[i - 1], b = DIA[i], k = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0]))); return a.map(function (x, j) { return x + (b[j] - x) * k; });
}

// ---------- Dibujo ----------
var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
var FS = ['precision highp float;',
'uniform vec2 R;uniform vec3 C;uniform vec4 A;uniform float t,h,s,sat,est,lam,ref;uniform vec3 S0,S1,S2,S3,L,Ma,Sc;uniform vec2 Sp;uniform sampler2D F,M;',
'float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}',
'float fb(vec2 p){return ru(p)*.55+ru(p*2.1+7.)*.3+ru(p*4.3+3.)*.15;}',
'vec2 uv(vec2 q){return vec2((abs(q.x+480.)*2.-A.x)*A.y*A.z,((q.y-340.)*2.+184.)*A.y*A.w);}',
'vec3 fo(vec2 q){return texture2D(F,uv(q)).rgb;}',
'float hz(float x){return 368.-.0125*x;}',
// borde de abajo de la chapa del techo y borde de abajo de la lona, según x
'float ch(float x){return x<77.?mix(432.,437.,(x-45.)/32.):432.25+(x-77.5)*.0262;}',
'float lo(float x){return x<76.?mix(487.,494.,(x-43.)/32.):488.2+(x-76.)*.0075;}',
'vec3 cielo(float a){vec3 c=mix(S0,S1,smoothstep(0.,60.,a));c=mix(c,S2,smoothstep(40.,190.,a));return mix(c,S3,smoothstep(150.,430.,a));}',
'void main(){',
' vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 q=C.xy+px*C.z;float y0=hz(q.x),a=y0-q.y;vec3 c;',
' float ds=length(vec2(q.x-Sp.x,(q.y-Sp.y)));float halo=.46*exp(-ds/15.)+.30*exp(-ds/58.)+.11*exp(-ds/190.);',
' vec3 cie=cielo(max(a,0.));',
' if(a>-1.5){',
// cielo: degradé, nubes finas cerca del horizonte, estrellas y sol
'  float nu=smoothstep(.50,.86,fb(vec2(q.x*.0052+t*.002,a*.036)))*smoothstep(6.,40.,a)*smoothstep(250.,70.,a);cie=mix(cie,mix(S0*1.04,vec3(1.),.10),nu*.30*(1.-sat*.35));',
'  if(est>.01){vec2 z=q/11.,i=floor(z);float r=az(i),b=step(.80,r);vec2 o=vec2(az(i+3.1),az(i+8.7))*.7+.15;float d=length(fract(z)-o);float br=.35+.65*az(i+1.7);',
'   float vl=fb(vec2(q.x*.006+a*.010,a*.012-q.x*.003)+2.);cie+=vec3(.16,.17,.26)*smoothstep(.46,.86,vl)*est*smoothstep(60.,240.,a)*.55;',
'   cie+=vec3(.92,.95,1.)*b*br*smoothstep(.16*br+.03,0.,d)*(.72+.28*sin(t*(1.+r*2.)+r*40.))*est*smoothstep(18.,130.,a);}',
'  cie+=Sc*halo;cie=mix(cie,vec3(1.,.985,.94),smoothstep(13.6,11.6,ds)*step(.02,Sc.r));',
' }',
// foto: mar que se mueve, y el pedazo de mar de atrás del techo
' vec4 m=texture2D(M,uv(q));float d=max(q.y-y0,0.),pr=1./(1.+d*.045);',
' vec2 w=vec2(ru(vec2(q.x*.045*(.6+pr*2.),d*.30*pr*2.6-t*.34))-.5,ru(vec2(q.x*.030+9.,d*.24*pr*2.2+t*.42))-.5);vec2 k=q+w*vec2(3.4,2.2)*m.r*min(1.,d*.03+.12);',
' bool atras=q.x>25.&&q.x<380.&&q.y>406.5&&q.y<lo(q.x);',
' c=atras?texture2D(F,vec2((clamp(k.x,24.5,380.)-24.)*2.*A.y*A.z,(clamp(k.y,406.5,494.)-406.)*2.*A.y*A.w)).rgb:fo(k);',
' float gr=dot(c,vec3(.3,.59,.11));vec3 mu=mix(L,Ma,m.r);c=mix(vec3(gr),c,sat)*mu;',
// el mar refleja el cielo cerca del horizonte y brilla debajo del sol
' c=mix(c,S0*.80,m.r*ref*.72*exp(-d/34.));c=mix(c,mix(S1,S2,.45)*.52,m.r*ref*.34);',
' float dx=q.x-Sp.x,an=7.+d*.30,cx=exp(-dx*dx/(an*an)),ch2=smoothstep(.46,.84,ru(vec2(dx*(.05+.34*pr)+40.+t*.35,d*(.20+1.5*pr)-t*.8))*.6+ru(vec2(dx*(.09+.5*pr)-t*.45,d*(.34+2.2*pr)+t*.6))*.4);',
' c+=Sc*cx*ch2*m.r*smoothstep(-46.,6.,hz(Sp.x)-Sp.y)*smoothstep(330.,60.,hz(Sp.x)-Sp.y)*smoothstep(176.,120.,d)*1.25;',
' vec3 W=vec3(1.,.64,.30);float em=0.,te=0.;',
' em=m.b*step(lo(q.x),q.y);',
// techo: la chapa baja y la lona se pliega
' if(q.x>38.&&q.x<372.&&q.y>405.&&q.y<498.){float b=ch(q.x),f=lo(q.x),dy=(f-b)*(1.-h);vec2 v=vec2(q.x,q.y-dy);',
'  if(v.y<b){float al=texture2D(M,uv(v)).g;if(al>.01){vec3 z=fo(v);float n=dot(z,vec3(.3,.59,.11));c=mix(c,mix(vec3(n),z,sat)*L,al);te=al;em*=1.-al;}}',
'  else if(h>.02&&q.y<f){float u=(q.y-b-dy)/max(f-b-dy,.01);vec2 o=vec2(q.x,b+u*(f-b));vec4 mo=texture2D(M,uv(o));if(mo.g>.01){vec3 z=fo(o);float n=dot(z,vec3(.3,.59,.11));',
'   float pl=mix(.72+.28*sin(u*22.),1.,smoothstep(.55,1.,h));c=mix(c,mix(vec3(n),z,sat)*L*pl,mo.g);te=mo.g;em=mo.b*mo.g*(.80+.34*smoothstep(0.,.75,u));}}}',
// luz de adentro, lo que se escapa y lo que cae en la arena
' float luzx=q.x>240.?(q.x-301.)/37.:q.x>90.?(q.x-156.)/49.:(q.x-62.)/10.,luzy=(q.y-452.)/20.;if(q.y>lo(q.x)){luzx=(q.x-205.)/20.;luzy=(q.y-508.)/16.;}float ven=smoothstep(.45,.75,em);c=mix(c,mix(W*em*1.55+c*.5,mix(vec3(1.,.62,.28),vec3(1.,.88,.62),smoothstep(-.15,1.05,1.15-abs(luzx)*.8-abs(luzy)*.5)),ven),clamp(em*1.25,0.,1.)*lam);',
' vec2 bx=max(abs(q-vec2(206.,mix(500.,464.,h)))-vec2(158.,mix(8.,30.,h)),0.);c+=W*lam*(1.-te*.6)*(.13*h+.03)*exp(-length(bx)/34.);',
' c+=fo(q)*W*lam*step(560.,q.y)*(.62*exp(-length((q-vec2(-6.,694.))/vec2(74.,34.)))+.30*exp(-length((q-vec2(120.,742.))/vec2(230.,42.))));',
' c=mix(c,cie,smoothstep(-.9,.9,a));',
// sombra detrás de los textos (compu), y un grano mínimo para que el degradé no haga rayas
' c=mix(c,vec3(.035,.05,.13)+c*.16,s*smoothstep(150.,-330.,q.x)*.84);c+=(az(px+fract(t))-.5)*.010;',
' gl_FragColor=vec4(c,1.);}'].join('\n');
function compila(tipo, txt) { var x = g.createShader(tipo); g.shaderSource(x, txt); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }
var pr = g.createProgram(), U = {};
try { g.attachShader(pr, compila(g.VERTEX_SHADER, VS)); g.attachShader(pr, compila(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return; } catch (x) { return; }
g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
['R', 'C', 'A', 't', 'h', 's', 'sat', 'est', 'lam', 'ref', 'S0', 'S1', 'S2', 'S3', 'L', 'Ma', 'Sc', 'Sp', 'F', 'M'].forEach(function (n) { U[n] = g.getUniformLocation(pr, n); });
g.uniform1i(U.F, 0); g.uniform1i(U.M, 1);
function textura(n, im) { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); }); }

// ---------- Encuadre ----------
function textos() { var r = document.createRange(), x = 0, b = e.getBoundingClientRect().left; [].forEach.call(raiz.querySelectorAll('h1,.bajada,.acciones .btn'), function (t) { r.selectNodeContents(t); x = Math.max(x, r.getBoundingClientRect().right + (t.className.indexOf('btn') < 0 ? 0 : 28) - b); }); return Math.min(x, W * .52); }
var W = 0, H = 0, K = 1, X0 = 0, Y0 = 0, compu = false, listo = false, nitido = 1, lentos = 0;
function medir() {
  W = e.clientWidth; H = e.clientHeight; compu = W >= 1000; if (!W || !H) return;
  // en la compu el vehículo arranca donde terminan los textos (las reposeras están en x -75); más a la izquierda de -480 la foto sigue en espejo, en la sombra
  var ab = compu && W > 1280 ? 840 : compu ? 884 : 862; K = compu ? Math.max(Math.min(1330 / W, 620 / H), 817 / (W - textos() - 18)) : Math.max(716 / W, 837 / H);
  var an = W * K; X0 = an < 812 ? -72 - (an - 716) * .1 : 742 - an; Y0 = ab - H * K;
  var dpr = Math.min(window.devicePixelRatio || 1, 2); dpr = Math.min(dpr, Math.sqrt(2.3e6 / (W * H))) * nitido; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); g.viewport(0, 0, lienzo.width, lienzo.height);
  g.uniform2f(U.R, lienzo.width, lienzo.height); g.uniform3f(U.C, X0, Y0, K * W / lienzo.width); g.uniform1f(U.s, compu ? 1 : 0);
  tapa.style.left = (36 - X0) / K + 'px'; tapa.style.top = (404 - Y0) / K + 'px'; tapa.style.width = 340 / K + 'px'; tapa.style.height = 150 / K + 'px';
}
var p = +hora.value / 1000, meta = p, vel = 0, h = 1, hm = 1, hv = 0, seg = 0, frase = -1, aMano = false;
function dibuja() {
  var m = momento(p), i = 1, c3 = function (u, d) { g.uniform3f(u, m[i] / d, m[i + 1] / d, m[i + 2] / d); i += 3; };
  c3(U.S0, 255); c3(U.S1, 255); c3(U.S2, 255); c3(U.S3, 255); c3(U.L, 1); g.uniform1f(U.sat, m[i++]); c3(U.Ma, 1); var alt = m[i + 3], f = Math.min(1, Math.max(0, (alt + 60) / 60)) * (1 - Math.max(0, alt - 180) / 330); g.uniform3f(U.Sc, m[i] * f, m[i + 1] * f, m[i + 2] * f); i += 3;
  g.uniform1f(U.ref, Math.min(1, Math.max(0, 1 - (alt - 20) / 210))); var x = (compu ? 568 : 616) - Math.max(0, alt) * .12; g.uniform2f(U.Sp, x, 368 - .0125 * x - alt); i++; g.uniform1f(U.est, m[i++]); g.uniform1f(U.lam, m[i]); g.uniform1f(U.h, h); g.uniform1f(U.t, quieto ? 3 : seg); g.drawArrays(g.TRIANGLES, 0, 3);
}
function contar() {
  raiz.classList.toggle('de-dia', p > .45); raiz.classList.toggle('de-noche', p < .24); var n = p < .24 ? 0 : p < .46 ? 1 : p < .74 ? 2 : 3; if (n === frase) return; frase = n; dice.textContent = D.frases[n]; hora.setAttribute('aria-valuetext', D.frases[n]);
}
function techo(v) { hm = v; tapa.setAttribute('aria-label', v ? D.abajo : D.arriba); tapa.setAttribute('aria-pressed', String(!!v)); }

// ---------- Movimiento ----------
var ultimo = 0, antes = 0, corre = 0, seVe = true, dia = false;
function paso(ahora) {
  corre = 0; if (!listo || !seVe) return; var dt = Math.min(.05, (ahora - antes) / 1000 || .016);
  // si el teléfono no llega, se dibuja con menos detalle en lugar de trabarse
  if (ahora - antes > 45 && ahora - antes < 400) { if (++lentos > 14 && nitido > .5) { nitido *= .78; lentos = 0; medir(); } } else if (lentos) lentos -= .5;
  if (ahora - antes >= 22) {
    antes = ahora; seg += dt;
    if (quieto) { p = meta; h = hm; } else { p += (meta - p) * Math.min(1, dt * 9); if (Math.abs(meta - p) < .0004) p = meta; hv += ((hm - h) * 62 - hv * 11.5) * dt; h += hv * dt; if (h < 0) { h = 0; hv = 0; } }
    var d = p > .76; if (d !== dia) { dia = d; if (!aMano || (hm === 1) === d) techo(d ? 0 : 1); }
    contar(); dibuja();
  }
  if (quieto ? p !== meta || h !== hm : ahora - ultimo < 24000 || p !== meta || Math.abs(hm - h) > .002) corre = requestAnimationFrame(paso);
}
function anda() { ultimo = performance.now(); if (!corre && listo) { antes = Math.min(antes || ultimo, ultimo); corre = requestAnimationFrame(paso); } }

// ---------- La muestra sola: sale el sol, baja el techo y vuelve a caer la tarde ----------
var toco = false, turno = 0;
function suave(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
function lleva(a, ms, luego) { var de = meta, t0 = performance.now(), n = ++turno; (function f() { if (toco || n !== turno) return; var k = Math.min(1, (performance.now() - t0) / ms); meta = de + (a - de) * suave(k); hora.value = Math.round(meta * 1000); anda(); if (k < 1) requestAnimationFrame(f); else if (luego) luego(); })(); }
function espera(ms, f) { var n = turno; setTimeout(function () { if (!toco && n === turno) f(); }, ms); }
function muestra() { espera(1300, function () { lleva(.9, 4600, function () { espera(2100, function () { lleva(D.fin || .27, 3600); }); }); }); }
function mano() { if (!toco) { toco = true; turno++; raiz.classList.add('tocado'); } anda(); }

hora.addEventListener('input', function () { mano(); meta = hora.value / 1000; anda(); });
tapa.addEventListener('click', function () { if (arrastro) return; mano(); aMano = true; techo(hm ? 0 : 1); anda(); });
var de = null, arrastro = false;
e.addEventListener('pointerdown', function (v) { if (v.button) return; de = { x: v.clientX, p: meta, id: v.pointerId }; arrastro = false; });
window.addEventListener('pointermove', function (v) { if (!de || v.pointerId !== de.id) return; var dx = v.clientX - de.x; if (!arrastro && Math.abs(dx) < 7) return; if (!arrastro) { arrastro = true; mano(); } meta = Math.min(1, Math.max(0, de.p + dx / Math.min(W, 900) * 1.15)); hora.value = Math.round(meta * 1000); anda(); });
['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { de = null; setTimeout(function () { arrastro = false; }, 0); }); });

var F = e.clientWidth < 600 ? D.c : D.g, faltan = 2, a = new Image(), b = new Image();
a.onload = b.onload = function () {
  if (--faltan) return; g.pixelStorei(g.UNPACK_ALIGNMENT, 1); textura(0, a); textura(1, b); g.uniform4f(U.A, F[2], F[3], 1 / F[4], 1 / F[5]);
  listo = true; tapa.hidden = raiz.querySelector('.sol').hidden = false; medir(); techo(1); contar(); dibuja(); raiz.classList.add('viva');
  if ('ResizeObserver' in window) new ResizeObserver(function () { medir(); dibuja(); anda(); }).observe(e);
  new IntersectionObserver(function (v) { seVe = v[0].isIntersecting; document.documentElement.classList.toggle('arriba', v[0].intersectionRatio > .3); if (seVe) anda(); }, { threshold: [.08, .3] }).observe(e);
  if (!quieto) muestra(); anda();
};
lienzo.addEventListener('webglcontextlost', function () { listo = false; raiz.classList.remove('viva'); });
a.src = F[0]; b.src = F[1];
window.__amanecer = function (x, y, sombra, k, ab) { if (k) { K = k; X0 = 742 - W * K; Y0 = (ab || 806) - H * K; g.uniform3f(U.C, X0, Y0, K * W / lienzo.width); } if (sombra !== undefined) g.uniform1f(U.s, sombra); toco = true; turno++; p = meta = x; h = hm = y; hv = 0; dia = p > .76; hora.value = x * 1000; contar(); dibuja(); };
