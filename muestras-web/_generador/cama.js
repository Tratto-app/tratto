// Portada «cama»: camas de pino armadas tabla por tabla en 3D (WebGL 2). Se tira del carrito y sale la otra cama; al cambiar de modelo, las mismas tablas se reacomodan.
// D = { modelos: [{ k: 'carrito' | 'superpuestas' | 'nido', n: nombre, t: título, p: precio escrito, f: foto, alt }], piso: [r, g, b] del fondo, wa: «Hola… {modelo} {precio}{colchon}», colchon: lo que se suma }
// Medidas en centímetros: x a lo largo (la cabecera en −x), y para arriba, z hacia el lado por donde sale el carrito.
var raiz = document.querySelector('.cama'), e = raiz.querySelector('.escena'), lienzo = e.querySelector('canvas'), hueco = raiz.querySelector('.hueco'), tirar = raiz.querySelector('.tirar'), boton = raiz.querySelector('.btn-wa');
var radios = [].slice.call(raiz.querySelectorAll('.modelos input')), llave = document.getElementById('c-colchon'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, toco = false;
var T = { m: 0, de: 0, t: 1, s: 0, sa: 1, c: 0, ca: 0, giro: 0, ga: 0 }, anda = function () {};
function id(n) { return document.getElementById('c-' + n); }
function tope(v, a, b) { return Math.max(a, Math.min(b, v)); }
function suave(t) { t = tope(t, 0, 1); return t * t * (3 - 2 * t); }
function cuenta() {
  var m = D.modelos[T.m]; id('titulo').textContent = m.t; id('nombre').textContent = m.n; id('precio').innerHTML = m.p.replace(/^desde /, '<small>desde</small> '); id('mas').hidden = !llave.checked;
  boton.href = boton.href.split('?')[0] + '?text=' + encodeURIComponent(D.wa.replace('{modelo}', m.n.toLowerCase()).replace('{precio}', m.p).replace('{colchon}', llave.checked ? D.colchon : ''));
  tirar.hidden = m.k === 'superpuestas'; tirar.setAttribute('aria-valuenow', Math.round(T.sa * 100)); tirar.setAttribute('aria-valuetext', T.sa > .5 ? 'Afuera' : 'Guardada');
  if (raiz.classList.contains('sin3d')) { var i = hueco.querySelector('img'), s = hueco.querySelector('source'); if (s) s.remove(); i.src = m.f; i.alt = m.alt; }
}
document.addEventListener('catalogo', function (v) { // si el negocio cambia un precio en su planilla, la portada también
  function dice(u) { var p = v.detail.filter(function (x) { return x.id === u; })[0]; return p && (p.precio ? (p.desde ? 'desde ' : '') + '$' + Number(p.precio).toLocaleString('es-AR') : 'precio a consultar'); }
  D.modelos.forEach(function (m) { m.p = dice(m.u) || m.p; }); var c = dice(D.mas_u); if (c) id('mas').textContent = D.mas.replace(/(desde )?\$[\d.]+ cada uno/, c + (/\$/.test(c) ? ' cada uno' : '')); cuenta();
});
function mano() { if (!toco) { toco = true; raiz.classList.add('tocado'); raiz.querySelector('.elige').setAttribute('aria-live', 'polite'); } }
function modelo(i) { if (i === T.m && T.t >= 1) return; T.de = T.m; T.m = i; T.t = 0; T.sa = 1; radios[i].checked = true; cuenta(); anda(); }
radios.forEach(function (r, i) { r.addEventListener('change', function () { mano(); modelo(i); }); });
llave.addEventListener('change', function () { mano(); T.ca = llave.checked ? 1 : 0; cuenta(); anda(); });

// ---- las tablas: cada modelo dice dónde va cada una [x, y, z, largo, alto, ancho, giro]; d = cuánto salió el carrito (0 a 1)
var X4 = [-72, -24, 24, 72];
function base(L, y, w, n, xl) { var i; for (i = 0; i < n; i++) L['s' + i] = [0, y + 2.4, (i - (n - 1) / 2) * 13.4, xl, 1.8, 7]; X4.forEach(function (x, j) { L['c' + j] = [x, y, 0, 4.5, 3, w]; }); }
function bajo(L, d, xl, z, w) { // el carrito
  L.tf = [0, 12.5, z + 1 + d, xl, 20, 1.8]; L.tb = [0, 11, z - w + d, xl - 6, 8, 2]; for (var i = 0; i < 6; i++) L['ts' + i] = [0, 16.4, z - w + 7 + i * (w - 14) / 5 + d, xl - 6, 1.8, 7];
  X4.forEach(function (x, j) { L['tc' + j] = [x * xl / 192, 14, z - w / 2 + d, 4.5, 3, w - 1]; L['b' + j] = [(j < 2 ? -1 : 1) * xl * .37, 3, j % 2 ? z - 8 + d : z - w + 8 + d, 3, 5.6, 5.6]; }); L.k0 = [-xl * .24, 14, z + 3.4 + d, 3.8, 3.8, 3.8]; L.k1 = [xl * .24, 14, z + 3.4 + d, 3.8, 3.8, 3.8];
}
var HACE = {
  carrito: function (s) {
    var L = { p0: [-96, 43, -40, 4.5, 86, 10], p1: [-96, 43, 40, 4.5, 86, 10], p2: [96, 21.5, -40, 4.5, 43, 10], p3: [96, 21.5, 40, 4.5, 43, 10], e0: [-96, 77, 0, 2.6, 11, 70], e1: [-96, 60, 0, 2.6, 9, 70], e2: [96, 34, 0, 2.6, 11, 70], e3: [96, 12, 0, 2.6, 6.5, 70], e4: [-96, 31, 0, 2.6, 11, 70],
      r0: [0, 31, -43.6, 187, 11, 2.5], r1: [0, 31, 43.6, 187, 11, 2.5], t0: [98.4, 31, 40, .9, 2, 2], t1: [98.4, 31, -40, .9, 2, 2], M0: [0, 43.4, 0, 184, 16, 80], A0: [-71, 57, 0, 38, 12, 62] };
    base(L, 31, 84, 6, 186); bajo(L, 80 * s, 185, 43, 80); L.M1 = [0, 22.8, 3 + 80 * s, 176, 11, 74]; L.A1 = [-68, 33, 3 + 80 * s, 36, 11, 56]; return L;
  },
  superpuestas: function () {
    var L = { e0: [-96, 151, 0, 2.6, 11, 70], e1: [-96, 62, 0, 2.6, 9, 70], e2: [96, 151, 0, 2.6, 11, 70], e3: [96, 62, 0, 2.6, 9, 70], e4: [-96, 31, 0, 2.6, 11, 70], e5: [96, 31, 0, 2.6, 11, 70], e6: [-96, 119, 0, 2.6, 11, 70], e7: [96, 119, 0, 2.6, 11, 70],
      r0: [0, 31, -43.6, 187, 11, 2.5], r1: [0, 31, 43.6, 187, 11, 2.5], tf: [0, 119, 43.6, 187, 11, 2.5], tb: [0, 119, -43.6, 187, 11, 2.5], t0: [98.4, 31, 40, .9, 2, 2], t1: [98.4, 31, -40, .9, 2, 2], t2: [98.4, 119, 40, .9, 2, 2], t3: [98.4, 119, -40, .9, 2, 2],
      l0: [6, 66, 46.6, 7, 130, 2.8], l1: [44, 66, 46.6, 7, 130, 2.8], l5: [25, 128, 49.2, 58, 9, 2.4], M0: [0, 43.4, 0, 184, 16, 80], A0: [-71, 57, 0, 38, 12, 62], M1: [0, 131.4, 0, 184, 16, 80], A1: [-71, 145, 0, 38, 12, 62] }, i;
    [-96, -96, 96, 96].forEach(function (x, j) { L['p' + j] = [x, 79, j % 2 ? 40 : -40, 4.5, 158, 10]; }); base(L, 31, 84, 6, 186);
    for (i = 0; i < 6; i++) L['ts' + i] = [0, 121.4, (i - 2.5) * 13.4, 186, 1.8, 7]; X4.forEach(function (x, j) { L['tc' + j] = [x, 119, 0, 4.5, 3, 84]; }); for (i = 0; i < 3; i++) L['l' + (2 + i)] = [25, 38 + i * 27, 46.6, 31, 7, 2.3]; return L;
  },
  nido: function (s) {
    var d = 76 * s, i, j, L = { e0: [-97, 80, 0, 2.6, 11, 71], e1: [-97, 50, 0, 2.6, 11, 71], e2: [97, 80, 0, 2.6, 11, 71], e3: [97, 50, 0, 2.6, 11, 71], g0: [-97, 87.2, 0, 11, 2.4, 98], g1: [97, 87.2, 0, 11, 2.4, 98], q0: [-97, 27, 0, 1.4, 36, 71], q1: [97, 27, 0, 1.4, 36, 71],
      r0: [0, 54, -43, 189, 16, 2.5], r1: [0, 51, 43, 189, 12, 2.5], t0: [99.4, 51, 40, .9, 2, 2], t1: [99.4, 51, -40, .9, 2, 2], M0: [0, 62.8, 0, 184, 15, 80], A0: [-71, 76, 0, 38, 12, 62],
      n0: [-88, 35, 2 + d, 2.6, 10, 64], n1: [88, 35, 2 + d, 2.6, 10, 64], n2: [-88, 9, 2 + d, 2.6, 7, 64], n3: [88, 9, 2 + d, 2.6, 7, 64], n4: [0, 32.5, -35 + d, 171, 9, 2.3], n5: [0, 32.5, 38.6 + d, 171, 9, 2.3], t2: [90.4, 32.5, 37 + d, .9, 2, 2], t3: [90.4, 32.5, -33 + d, .9, 2, 2], M2: [0, 41.8, 2 + d, 166, 11, 68], A2: [-63, 52, 2 + d, 34, 11, 52] };
    [-97, -97, 97, 97].forEach(function (x, j) { L['p' + j] = [x, 43, j % 2 ? 40 : -40, 4.5, 86, 9]; L['m' + j] = [tope(x, -88, 88), 20.5, (j % 2 ? 37 : -33) + d, 4.5, 41, 8]; });
    for (i = 0; i < 2; i++) for (j = 0; j < 4; j++) L['x' + (i * 4 + j)] = [i ? 97 : -97, 65, j < 2 ? -17.5 : 17.5, 2 + j % 2 * .3, 4.4, 38, j % 2 ? .56 : -.56];
    base(L, 51.6, 84, 6, 188); for (i = 0; i < 5; i++) L['u' + i] = [0, 35.4, (i - 2) * 13 + 2 + d, 170, 1.8, 7]; X4.forEach(function (x, j) { L['v' + j] = [x * .9, 33, 2 + d, 4.5, 3, 70]; });
    bajo(L, 148 * s, 167, 40, 72); L.M1 = [0, 22.8, 4 + 148 * s, 160, 11, 66]; L.A1 = [-61, 33, 4 + 148 * s, 34, 11, 50]; return L;
  }
};
// de dónde sale la tabla que un modelo no usa: queda adentro de otra
var SALE = { e4: 'e1', e5: 'e3', e6: 'e0', e7: 'e2', g0: 'e0', g1: 'e2', q0: 'e1', q1: 'e3', n0: 'e1', n1: 'e3', n2: 'e1', n3: 'e3', n4: 'tb', n5: 'tf', m0: 'p0', m1: 'p1', m2: 'p2', m3: 'p3', t2: 't0', t3: 't1', M2: 'M1', A2: 'A1', M1: 'M0', A1: 'A0' }, i;
for (i = 0; i < 8; i++) SALE['x' + i] = i < 4 ? 'e0' : 'e2'; for (i = 0; i < 5; i++) SALE['u' + i] = 'ts' + i; for (i = 0; i < 4; i++) SALE['v' + i] = 'tc' + i; for (i = 0; i < 6; i++) SALE['l' + i] = 'tf';
var LLAVES = []; Object.keys(HACE).forEach(function (k) { Object.keys(HACE[k](0)).forEach(function (n) { if (LLAVES.indexOf(n) < 0) LLAVES.push(n); }); });
function lista(k, s) { var L = HACE[k](s); LLAVES.forEach(function (n) { if (L[n]) return; var p = L[SALE[n]], o = /^[bkt]\d/.test(n) || /^[MA]/.test(n) ? 0 : .86; if (!p) p = L.tf || L.r1; L[n] = [p[0], p[1], p[2], p[3] * o, p[4] * o, p[5] * o, p[6] || 0, 1]; }); return L; }

var g = lienzo.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
cuenta();
function sin3d(x) { raiz.classList.add('sin3d'); lienzo.remove(); cuenta(); if (x && window.console) console.warn(x); }
if (!g) { sin3d(); return; }
var NL = 13, fino = g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float');
var VT = ['#version 300 es', 'precision highp float;precision highp int;', 'layout(location=0) in vec3 A;layout(location=1) in vec3 U;layout(location=2) in vec3 c;layout(location=3) in vec3 h;layout(location=4) in vec4 k;layout(location=5) in float g;',
  // A = esquina o punto de la malla, U = normal; c = centro, h = medias medidas, k = giro, semilla, material y canto redondeado, g = cómo corre la veta
  'uniform mat4 VP;out vec3 P,N,Q,J;flat out vec3 H,K;',
  'vec3 ejes(vec3 l){int i=int(g+.5);return i==0?l:i==1?l.xzy:i==2?l.yzx:i==3?l.yxz:i==4?l.zyx:l.zxy;}',
  'void main(){vec3 l=A*max(h-k.w,0.)+U*min(vec3(k.w),h);float s=sin(k.x),o=cos(k.x);P=c+vec3(l.x,l.y*o-l.z*s,l.y*s+l.z*o);N=vec3(U.x,U.y*o-U.z*s,U.y*s+U.z*o);Q=ejes(l);J=ejes(U);H=ejes(h);K=vec3(k.yz,g);gl_Position=VP*vec4(P,1.);}'].join('\n');
var FS = '#version 300 es\nvoid main(){}';
var FT = ['#version 300 es', 'precision highp float;precision highp int;precision highp sampler2DShadow;', 'in vec3 P,N,Q,J;flat in vec3 H,K;out vec4 o;',
  'const int NL=' + NL + ';uniform vec4 F[' + NL * 3 + '];uniform vec3 D[NL],E[NL],T[NL];uniform vec3 O,B,E0;uniform vec4 R;uniform float mov;uniform sampler2DShadow Z;',
  // F = las tres filas de cada luz (dónde cae el punto en su mapa), D = de dónde viene, E = cuánto alumbra, T = su lugar en la lámina de sombras
  'float az(float n){return fract(sin(n*91.345)*47453.5453);}',
  'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*157.;return mix(mix(az(n),az(n+1.),f.x),mix(az(n+157.),az(n+158.),f.x),f.y);}',
  'float ve(int i,vec3 p,vec3 n,vec2 d){vec4 q=vec4(p,1.);vec3 s=vec3(dot(F[3*i],q),dot(F[3*i+1],q),dot(F[3*i+2],q));s.xy+=d;s.z-=clamp((dot(n,F[3*i].xyz)*d.x+dot(n,F[3*i+1].xyz)*d.y)/min(dot(n,F[3*i+2].xyz),-1e-4),-.03,.03);if(min(s.x,s.y)<.004||max(s.x,s.y)>.996)return 1.;return texture(Z,vec3(T[i].xy+s.xy*T[i].z,s.z));}',
  // el pino: cada tabla está cortada de otro lugar del tronco, con sus anillos, sus nudos y su fibra
  'vec3 pino(vec3 q,vec3 h,float s,float punta){float a=az(s),b=az(s+7.),c=az(s+13.),x=q.x+s*3.7;',
  ' vec2 d=vec2(q.y-(a-.5)*1.7*h.y-.016*sin(x*1.6+s*5.)-.006*sin(x*4.7+s),q.z+(.016+.075*b*b)*(c>.5?1.:-1.));float r=length(d)+.004*(ru(vec2(x*2.3,q.y*17.+s))-.5),nu=0.,an=0.;',
  ' float ce=floor(x/.40);for(int i=-1;i<=1;i++){float m=(ce+float(i))*3.1+s*17.;if(az(m)<.52)continue;float t=.0045+.0088*az(m+23.);vec2 v=(vec2(x,q.y)-vec2((ce+float(i)+.15+.7*az(m+9.))*.40,(az(m+57.)-.5)*1.75*h.y))*vec2(.62,1.);float l=length(v);',
  '  r+=.019*exp(-l*l/(t*t*9.));nu=max(nu,smoothstep(t*1.05,t*.62,l));an=max(an,smoothstep(t*2.1,t*.9,l));}',
  ' float f=r/.0125+s*.7,w=fwidth(f),fr=fract(f),os=.45+.55*az(floor(f)+s*3.),ta=smoothstep(.22,.86,fr)*(1.-smoothstep(.90,1.,fr));ta=mix(ta*os,.30,smoothstep(.35,1.1,w));',
  ' vec3 k=mix(vec3(.86,.675,.415),vec3(.66,.355,.140),ta*.90);k*=mix(vec3(1.05,1.03,1.),vec3(.93,.86,.76),ru(vec2(x*.9,q.y*13.+s)));k*=mix(vec3(1.05,1.05,1.05),vec3(.97,.86,.76),az(s+3.)*.8);',
  ' float fi=ru(vec2(x*21.,q.y*620.+q.z*410.));k*=1.-.10*fi*(1.-smoothstep(.4,1.4,fwidth(q.y*620.)));k=mix(k,vec3(.42,.175,.055),an*.42);k=mix(k,vec3(.115,.040,.014),nu*.86);return k*mix(vec3(1.),vec3(.74,.66,.56),punta);}',
  // el matelasseado: rombos cosidos
  'float ma(vec2 p){vec2 g=vec2(p.x+p.y,p.x-p.y)/.118;vec2 s=abs(sin(3.14159*g));return pow(s.x*s.y,.36);}',
  'void main(){vec3 n=normalize(N),V=normalize(O-P);int m=int(K.y+.5);if(m==5)n=vec3(0,1,0);vec3 z=n;vec3 a=B;float br=30.,fu=.10,oc=1.;',
  ' if(m==0){a=pino(Q,H,K.x,smoothstep(.6,.9,abs(J.x)));vec3 c=H-abs(Q);float bo=min(max(c.x,c.y),min(max(c.x,c.z),max(c.y,c.z)));a*=1.-.10*smoothstep(.004,.0,bo);}',
  ' else if(m==1){vec2 u=vec2(Q.x,Q.z)+K.x;float ar=smoothstep(.5,.95,J.y),e=.004,h=ma(u);vec2 d=vec2(ma(u+vec2(e,0))-h,ma(u+vec2(0,e))-h)/e;n=normalize(n-vec3(d.x,0.,d.y)*.0125*ar);oc=mix(1.,.66+.34*h,ar);',
  '  float v=(H.y-abs(Q.y));float ri=smoothstep(.0045,.0015,abs(v-.018))*(1.-ar);a=mix(vec3(.86,.85,.825),vec3(.70,.72,.75),.5*(1.-ar));a*=1.-.38*ri;vec2 fl=u*vec2(23.,23.);a*=1.-.045*smoothstep(.55,.8,ru(fl)*ru(fl*2.1+9.)*2.)*ar;fu=.03;}',
  ' else if(m==2){float w=ru(vec2(atan(Q.x,Q.z)*4.,length(Q.xz)*9.)+K.x);n=normalize(n+vec3(ru(Q.xz*13.+K.x)-.5,0.,ru(Q.zx*15.+K.x+5.)-.5)*.30);a=vec3(.90,.895,.88)*(1.-.05*w);fu=.02;}',
  ' else if(m==3){a=vec3(.46,.40,.30);br=18.;fu=1.6;}else if(m==4){a=vec3(.035);fu=.3;}',
  // la luz: la ventana (0) con su sombra y doce del ambiente, cada una con la suya
  ' float giro=6.2831*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583)))),sn=sin(giro),cs=cos(giro);mat2 G=mat2(cs,sn,-sn,cs);vec3 p=P+n*(m==5?.0:.0035),luz=vec3(0.);float s=0.,nl=dot(n,D[0]),cie=0.,pes=0.;',
  ' if(nl>0.){if(mov>.5){for(int i=0;i<7;i++){float q=sqrt((float(i)+.5)/7.),t=float(i)*2.4;s+=ve(0,p,z,G*vec2(cos(t),sin(t))*q*.0085);}s/=7.;}else s=ve(0,p,z,vec2(0.));luz=E[0]*nl*s;}',
  ' for(int i=1;i<NL;i++){float c=dot(n,D[i]);if(c<=0.)continue;float q=mov>.5?.5*(ve(i,p,z,G*vec2(.010,.003))+ve(i,p,z,G*vec2(-.008,-.006))):ve(i,p,z,vec2(0.));luz+=E[i]*c*q;cie+=c*q;pes+=c;}',
  ' if(m==5){vec3 u=luz/E0;vec2 b=min(gl_FragCoord.xy/R.xy,1.-gl_FragCoord.xy/R.xy);u=mix(vec3(1.),u,smoothstep(0.,.16,min(b.x,b.y))*smoothstep(R.z,R.z*.6,length(P.xz-vec2(0.,R.w)))*smoothstep(-1.15,-.42,P.z));o=vec4(B*u,1.);if(mov>.5)o.rgb=pow(o.rgb,vec3(1./2.2));return;}',
  ' cie=pes>0.?cie/pes:.3;luz+=(B*.62+.10)*E0*(.5-.42*n.y)*(.12+.88*cie);vec3 col=a*luz*oc/E0*1.04;',
  ' vec3 h=normalize(D[0]+V);col+=E[0]/E0*pow(max(dot(n,h),0.),br)*fu*s;float fr=.03+.97*pow(1.-max(dot(n,V),0.),5.);col+=fr*cie*.16*(m==3?4.:1.);',
  ' col=min(col,vec3(1.));o=vec4(mov>.5?pow(col,vec3(1./2.2)):col,1.);}'].join('\n');
var VC = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}';
var FC = '#version 300 es\nprecision highp float;uniform sampler2D I;out vec4 o;void main(){o=vec4(pow(texelFetch(I,ivec2(gl_FragCoord.xy),0).rgb,vec3(1./2.2)),1.);}';
function compila(tipo, txt) { var x = g.createShader(tipo); g.shaderSource(x, txt); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }
function programa(v, f, us) { var p = g.createProgram(), u = { p: p }; g.attachShader(p, compila(g.VERTEX_SHADER, v)); g.attachShader(p, compila(g.FRAGMENT_SHADER, f)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); us.split(',').forEach(function (n) { u[n] = g.getUniformLocation(p, n); }); return u; }
var pinta, sombra, copia;
try { pinta = programa(VT, FT, 'VP,F,D,E,T,O,B,E0,R,mov,Z'); sombra = programa(VT, FS, 'VP'); copia = programa(VC, FC, 'I'); } catch (x) { sin3d(x); return; }

// ---- las mallas: tabla con los cantos matados, bolita, colchón y almohada
function malla(P, I) {
  var a = g.createVertexArray(), b = g.createBuffer(), i = g.createBuffer(), n = g.createBuffer(); g.bindVertexArray(a);
  g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(P), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 24, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 24, 12);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, i); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), g.STATIC_DRAW);
  g.bindBuffer(g.ARRAY_BUFFER, n); g.bufferData(g.ARRAY_BUFFER, 44 * 90, g.DYNAMIC_DRAW); [[2, 3, 0], [3, 3, 12], [4, 4, 24], [5, 1, 40]].forEach(function (q) { g.enableVertexAttribArray(q[0]); g.vertexAttribPointer(q[0], q[1], g.FLOAT, false, 44, q[2]); g.vertexAttribDivisor(q[0], 1); });
  g.bindVertexArray(null); return { a: a, n: n, c: I.length, k: 0, d: new Float32Array(11 * 90) };
}
function tabla() {
  var P = [], I = [], idx = function (s, n) { return ((s[0] > 0 ? 1 : 0) + (s[1] > 0 ? 2 : 0) + (s[2] > 0 ? 4 : 0)) * 3 + n; }, i, j, k, a, b, c, s, q;
  for (i = 0; i < 8; i++) { s = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]; for (j = 0; j < 3; j++) { P.push(s[0], s[1], s[2]); for (k = 0; k < 3; k++) P.push(k === j ? s[j] : 0); } }
  function cuatro(w, x, y, z) { I.push(w, x, y, w, y, z); }
  for (a = 0; a < 3; a++) { b = (a + 1) % 3; c = (a + 2) % 3; for (i = -1; i < 2; i += 2) { q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (u) { s = []; s[a] = i; s[b] = u[0]; s[c] = u[1]; return idx(s, a); }); cuatro(q[0], q[1], q[2], q[3]);
    for (j = -1; j < 2; j += 2) { var v = function (z, n) { s = []; s[a] = z; s[b] = i; s[c] = j; return idx(s, n); }; cuatro(v(-1, b), v(1, b), v(1, c), v(-1, c)); } } }
  for (i = 0; i < 8; i++) I.push(i * 3, i * 3 + 1, i * 3 + 2); return malla(P, I);
}
function red(n, m, f) { var P = [], I = [], i, j, q; for (j = 0; j <= m; j++) for (i = 0; i <= n; i++) { q = f(i / n, j / m); P.push.apply(P, q); if (i < n && j < m) { var z = j * (n + 1) + i; I.push(z, z + 1, z + n + 2, z, z + n + 2, z + n + 1); } } return { P: P, I: I }; }
function une(L) { var P = [], I = [], n = 0; L.forEach(function (r) { P = P.concat(r.P); r.I.forEach(function (i) { I.push(i + n); }); n = P.length / 6; }); return malla(P, I); }
function bolita() { var r = red(14, 9, function (u, v) { var a = u * 6.28318, b = v * 3.14159, p = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; return p.concat(p); }); return malla(r.P, r.I); }
function acolchado() { // caja blanda de 184 x 16 x 80 con las esquinas redondeadas
  var h = [.92, .08, .40], r = .052, L = [], a, s, pas = [-1, -.72, -.40, 0, 0, .40, .72, 1];
  function eje(t, k) { var i = Math.round(t * 7), q = h[k] - r; return i < 3 ? -q + pas[i] * r : i < 4 ? -q : i < 5 ? q : q + pas[i] * r; }
  for (a = 0; a < 3; a++) for (s = -1; s < 2; s += 2) (function (a, s) { var b = (a + 1) % 3, c = (a + 2) % 3; L.push(red(7, 7, function (u, v) { var p = []; p[a] = s * h[a]; p[b] = eje(u, b); p[c] = eje(v, c); var d = p.map(function (x, k) { var q = h[k] - r; return x - tope(x, -q, q); }), l = Math.hypot(d[0], d[1], d[2]) || 1; return p.map(function (x, k) { return (x - d[k] + d[k] / l * r) / h[k]; }).concat(d.map(function (x) { return x / l; })); })); })(a, s);
  return une(L);
}
function plumas() {
  function pt(u, v, s) { var q = (1 - u * u * u * u) * (1 - v * v * v * v), y = s * Math.pow(Math.max(q, 0), .42) * (1 - .10 * (u * u + v * v)); return [u * (1 - .085 * (1 - v * v)), y, v * (1 - .055 * (1 - u * u))]; }
  function cara(s) { return red(18, 18, function (a, b) { var f = function (t) { return Math.sin((t - .5) * 3.14159); }, u = f(a), v = f(b), k = .012, p = pt(u, v, s), x = pt(tope(u + k, -1, 1), v, s), X = pt(tope(u - k, -1, 1), v, s), z = pt(u, tope(v + k, -1, 1), s), Z = pt(u, tope(v - k, -1, 1), s), d = [x[0] - X[0], (x[1] - X[1]) * .32, x[2] - X[2]], w = [(z[0] - Z[0]) * .62, (z[1] - Z[1]) * .32, z[2] - Z[2]];
    d[0] *= .62; d[2] *= 1; var n = [w[1] * d[2] - w[2] * d[1], w[2] * d[0] - w[0] * d[2], w[0] * d[1] - w[1] * d[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; if (n[1] * s < 0) l = -l; return p.concat(n.map(function (c) { return c / l; })); }); }
  return une([cara(1), cara(-1)]);
}
var MALLAS = [tabla(), bolita(), acolchado(), plumas()], piso = tabla(); piso.k = 1; piso.d.set([0, 0, 0, 14, 0, 14, 0, 0, 5, 0, 0]); g.bindBuffer(g.ARRAY_BUFFER, piso.n); g.bufferSubData(g.ARRAY_BUFFER, 0, piso.d);
var CLASE = LLAVES.map(function (n, i) { // [malla, material, veta, canto, demora]
  var a = n[0], b = n[1], j = +n.replace(/\D/g, '') || 0, s = i * 1.37 + 2.1;
  if (a === 'M') return [2, 1, 0, 0, .10 + .12 * j, s]; if (a === 'A') return [3, 2, 0, 0, .20 + .12 * j, s]; if (a === 't' && b >= '0' && b <= '9') return [1, 3, 0, 0, 0, s]; if (a === 'b') return [1, 4, 0, 0, .1, s]; if (a === 'k') return [1, 0, 4, 0, .1, s];
  if (a === 'p' || a === 'm') return [0, 0, 2, .0045, .04 * j, s]; if (a === 'q') return [0, 0, 2, .001, .1, s]; if (a === 'e' || a === 'x' || (a === 'n' && j < 4)) return [0, 0, 4, .003, .06 + .02 * j, s]; if (a === 'g') return [0, 0, 5, .006, .16, s];
  if (a === 's' || a === 'u' || (a === 't' && b === 's')) return [0, 0, 1, .0025, .10 + .035 * j, s]; if (a === 'c' || a === 'v' || (a === 't' && b === 'c')) return [0, 0, 5, .002, .08 + .02 * j, s]; if (a === 'l') return [0, 0, j < 2 ? 3 : 0, .003, .22 + .04 * j, s]; return [0, 0, 0, .0035, .05, s];
});

function entre(a, b, t) { return a + (b - a) * t; }
function arma() { // dónde está cada tabla en este momento
  var m = D.modelos[T.m].k, n1 = lista(m, T.s), n0 = T.t < 1 ? lista(D.modelos[T.de].k, T.sd || 0) : null; MALLAS.forEach(function (x) { x.k = 0; });
  LLAVES.forEach(function (n, i) {
    var q = CLASE[i], a = n1[n], t = 1, y = 0, z = 0, k = 1, x = MALLAS[q[0]], j = x.k * 11, r = a[6] || 0, d = x.d; if (n0) { var b = n0[n]; t = suave((T.t * 1.4 - q[4]) / 1); r = entre(b[6] || 0, r, t); if (/^(t[fbsc]|[MA][12])/.test(n) && a[1] !== b[1]) z = 34 * Math.sin(3.14159 * t); a = a.map(function (v, h) { return h > 2 && h < 6 && v > .01 && b[h] > .01 ? b[h] * Math.pow(v / b[h], t) : entre(b[h], v, t); }); }
    if (q[1] === 1 || q[1] === 2) { var o = +n[1], c = suave(T.c * 1.45 - .15 * o - (q[1] === 2 ? .12 : 0)), dentro = o && m !== 'superpuestas' ? suave((T.s - .55) / .35) : 1; k = Math.min(1, c * 3.2); y = (1 - c) * 46 * dentro; if (q[1] === 2) k *= dentro; }
    if (Math.min(a[3], a[4], a[5]) * k < .12) return;
    d[j] = a[0] * .01; d[j + 1] = (a[1] + y) * .01; d[j + 2] = (a[2] + z) * .01; d[j + 3] = a[3] * .005 * k; d[j + 4] = a[4] * .005 * k; d[j + 5] = a[5] * .005 * k; d[j + 6] = r; d[j + 7] = q[5]; d[j + 8] = q[1]; d[j + 9] = q[3]; d[j + 10] = q[2]; x.k++;
  });
  MALLAS.forEach(function (x) { if (!x.k) return; g.bindBuffer(g.ARRAY_BUFFER, x.n); g.bufferSubData(g.ARRAY_BUFFER, 0, x.d, 0, x.k * 11); });
}
function tablas() { MALLAS.forEach(function (x) { if (!x.k) return; g.bindVertexArray(x.a); g.drawElementsInstanced(g.TRIANGLES, x.c, g.UNSIGNED_SHORT, 0, x.k); }); }
function limites(k) { var L = lista(k, 1), a = [9, 0, 9], b = [-9, 0, -9]; LLAVES.forEach(function (n) { var q = L[n]; if (q[7] || /^[MA]/.test(n)) return; for (var i = 0; i < 3; i++) { a[i] = Math.min(a[i], q[i] * .01 - q[i + 3] * .005); b[i] = Math.max(b[i], q[i] * .01 + q[i + 3] * .005); } }); return a.concat(b); }
var LIM = D.modelos.map(function (m) { return limites(m.k); }), caj = LIM[0].slice(), cam = null, MAPA = 2048;
function por(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function uno(a) { var l = Math.sqrt(por(a, a)); return [a[0] / l, a[1] / l, a[2] / l]; }

// la lámina de sombras y la toma fina, donde se van sumando las pasadas
var tz = g.createTexture(), fz = g.createFramebuffer(), ta = null, fa = null, ra = null, ancho = 0, alto = 0, cw = 1, ch = 1, margen = null;
g.bindTexture(g.TEXTURE_2D, tz); g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT24, MAPA, MAPA, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null);
[[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]].forEach(function (q) { g.texParameteri(g.TEXTURE_2D, q[0], q[1]); });
g.bindFramebuffer(g.FRAMEBUFFER, fz); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, tz, 0); g.drawBuffers([g.NONE]);
function colocar() {
  var a = hueco.getBoundingClientRect(), b = e.getBoundingClientRect(), v = innerWidth >= 900, m = v ? 90 : 26, x0 = Math.max(0, a.left - b.left - m), x1 = Math.min(b.width, a.right - b.left + m), y0 = Math.max(0, a.top - b.top - m), y1 = Math.min(b.height, a.bottom - b.top + m);
  cw = x1 - x0; ch = y1 - y0; if (cw < 20 || ch < 20) return false; lienzo.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + cw + 'px;height:' + ch + 'px';
  var p = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, Math.sqrt(1.9e6 / (cw * ch * p * p))), w = Math.round(cw * p * k), h = Math.round(ch * p * k); margen = { x: a.left - b.left - x0, y: a.top - b.top - y0, w: a.width, h: a.height, v: v };
  if (w !== ancho || h !== alto) { ancho = lienzo.width = w; alto = lienzo.height = h;
    if (fino) { if (ta) { g.deleteTexture(ta); g.deleteRenderbuffer(ra); g.deleteFramebuffer(fa); } ta = g.createTexture(); g.bindTexture(g.TEXTURE_2D, ta); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA16F, w, h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
      ra = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, ra); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h); fa = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fa); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, ta, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, ra);
      if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) fino = null; } }
  return true;
}
function encuadre() { // la cámara se aleja o se acerca hasta que la cama entra justo en su lugar
  var az = .66 + T.giro, el = .43, Z = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], X = [Math.cos(az), 0, -Math.sin(az)], Y = cruz(Z, X), F = [-Z[0], -Z[1], -Z[2]], c = [0, 1, 2].map(function (i) { return (caj[i] + caj[i + 3]) / 2; }), d = 7, ty = .20, tx = ty * cw / ch, M = margen;
  var iz = M.v ? 34 : 14, de = M.v ? 20 : 12, ar = M.v ? 26 : 6, ab = M.v ? 50 : 34, x0 = (M.x + iz) / cw * 2 - 1, x1 = (M.x + M.w - de) / cw * 2 - 1, y1 = 1 - (M.y + ar) / ch * 2, y0 = 1 - (M.y + M.h - ab) / ch * 2, j, i, u, v, q, z, a, b;
  for (j = 0; j < 6; j++) { a = [9, 9]; b = [-9, -9]; for (i = 0; i < 8; i++) { q = [(i & 1 ? caj[3] : caj[0]) - c[0], (i & 2 ? caj[4] : caj[1]) - c[1], (i & 4 ? caj[5] : caj[2]) - c[2]]; z = d - por(q, Z); u = por(q, X) / z / tx; v = por(q, Y) / z / ty; a = [Math.min(a[0], u), Math.min(a[1], v)]; b = [Math.max(b[0], u), Math.max(b[1], v)]; } if (j < 5) d *= Math.max((b[0] - a[0]) / (x1 - x0), (b[1] - a[1]) / (y1 - y0)); }
  cam = { X: X, Y: Y, F: F, O: [c[0] + Z[0] * d, c[1] + Z[1] * d, c[2] + Z[2] * d], tx: tx, ty: ty, sx: (a[0] + b[0] - x0 - x1) / 2, sy: (a[1] + b[1] - y0 - y1) / 2, d: d };
}
function lente(jx, jy) { var c = cam, n = .5, f = 30, a = (f + n) / (f - n), b = -2 * f * n / (f - n), r0 = [0, 1, 2].map(function (i) { return c.X[i] / c.tx - (c.sx + jx) * c.F[i]; }), r1 = [0, 1, 2].map(function (i) { return c.Y[i] / c.ty - (c.sy + jy) * c.F[i]; }), of = -por(c.O, c.F); return [r0[0], r1[0], c.F[0] * a, c.F[0], r0[1], r1[1], c.F[1] * a, c.F[1], r0[2], r1[2], c.F[2] * a, c.F[2], -por(c.O, r0), -por(c.O, r1), of * a + b, of]; }
function pantalla(p) { var c = cam, v = [p[0] - c.O[0], p[1] - c.O[1], p[2] - c.O[2]], z = por(v, c.F); return [((por(v, c.X) / z / c.tx - c.sx) * .5 + .5) * cw - margen.x, (.5 - (por(v, c.Y) / z / c.ty - c.sy) * .5) * ch - margen.y]; }
function mesa(cx, cy) { // punto del dedo sobre el plano del carrito
  var r = lienzo.getBoundingClientRect(), c = cam, x = ((cx - r.left) / r.width * 2 - 1 + c.sx) * c.tx, y = (1 - (cy - r.top) / r.height * 2 + c.sy) * c.ty, d = [0, 1, 2].map(function (i) { return c.F[i] + c.X[i] * x + c.Y[i] * y; }), t = (.13 - c.O[1]) / d[1]; return [c.O[0] + d[0] * t, c.O[2] + d[2] * t]; }
var FF = new Float32Array(NL * 12), DD = new Float32Array(NL * 3), EE = new Float32Array(NL * 3), TT = new Float32Array(NL * 3), PB = D.piso.map(function (v) { return Math.pow(v / 255, 2.2); }), LUZ = uno([-.20, .80, .60]);
function parte(x) { return x - Math.floor(x); }
function toma(k) { // k < 0: en movimiento, directo; k >= 0: una pasada de la toma fina, con las luces apenas corridas
  var c = [0, 1, 2].map(function (i) { return (caj[i] + caj[i + 3]) / 2; }), R = .06 + .5 * Math.hypot(caj[3] - caj[0], caj[4] - caj[1] + (T.c > 0 ? .3 : 0), caj[5] - caj[2]), i, j, l, r, u, E0 = [0, 0, 0], n; c[1] += T.c > 0 ? .08 : 0;
  g.bindFramebuffer(g.FRAMEBUFFER, fz); g.viewport(0, 0, MAPA, MAPA); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.depthMask(true); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 3); g.useProgram(sombra.p);
  for (i = 0; i < NL; i++) {
    if (!i) { l = LUZ; if (k >= 0) { var q = Math.sqrt(parte(k * .7548777 + .3)) * .062, w = 6.28318 * parte(k * .5698403 + .7); l = uno([l[0] + q * Math.cos(w), l[1], l[2] + q * Math.sin(w)]); } }
    else { n = (k < 0 ? 0 : k * 12 + 12) + i; var y = .09 + .91 * parte(n * .7548777 + .11), a = 6.28318 * parte(n * .5698403 + .37), s = Math.sqrt(1 - y * y); l = [s * Math.cos(a), y, s * Math.sin(a)]; }
    r = uno(Math.abs(l[1]) > .97 ? cruz([0, 0, 1], l) : cruz([0, 1, 0], l)); u = cruz(l, r); var t = i ? [[2, 0], [3, 0], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3]][i - 1] : [0, 0], z = i ? .25 : .5; TT.set([t[0] * z, t[1] * z, z], i * 3); if (i) TT.set([t[0] * .25, t[1] * .25, .25], i * 3);
    [r, u, [-l[0], -l[1], -l[2]]].forEach(function (f, m) { FF.set([f[0] / R * .5, f[1] / R * .5, f[2] / R * .5, .5 - por(c, f) / R * .5], (i * 3 + m) * 4); }); DD.set(l, i * 3);
    for (j = 0; j < 3; j++) { var ci = tope(l[1] / .7, 0, 1), v = i ? .42 * 2 / 12 * entre(entre(.75, PB[j] * 1.6 + .12, .55), 1, ci * ci * (3 - 2 * ci)) : .80 * [1, .965, .90][j]; EE[i * 3 + j] = v; E0[j] += v * l[1]; }
    g.viewport(TT[i * 3] * MAPA, TT[i * 3 + 1] * MAPA, z * MAPA, z * MAPA); g.enable(g.SCISSOR_TEST); g.scissor(TT[i * 3] * MAPA, TT[i * 3 + 1] * MAPA, z * MAPA, z * MAPA);
    g.uniformMatrix4fv(sombra.VP, false, [r[0] / R, u[0] / R, -l[0] / R, 0, r[1] / R, u[1] / R, -l[1] / R, 0, r[2] / R, u[2] / R, -l[2] / R, 0, -por(c, r) / R, -por(c, u) / R, por(c, l) / R, 1]); tablas();
  }
  g.disable(g.SCISSOR_TEST); g.disable(g.POLYGON_OFFSET_FILL); g.bindFramebuffer(g.FRAMEBUFFER, k < 0 ? null : fa); g.viewport(0, 0, ancho, alto); g.clear(g.DEPTH_BUFFER_BIT);
  if (k >= 0) { g.enable(g.BLEND); g.blendColor(0, 0, 0, 1 / (k + 1)); g.blendFunc(g.CONSTANT_ALPHA, g.ONE_MINUS_CONSTANT_ALPHA); g.depthFunc(g.LESS); }
  g.useProgram(pinta.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tz); g.uniform1i(pinta.Z, 0); g.uniform4fv(pinta.F, FF); g.uniform3fv(pinta.D, DD); g.uniform3fv(pinta.E, EE); g.uniform3fv(pinta.T, TT); g.uniform3fv(pinta.O, cam.O); g.uniform3fv(pinta.B, PB); g.uniform3fv(pinta.E0, E0); g.uniform4f(pinta.R, ancho, alto, 3.1, .3); g.uniform1f(pinta.mov, k < 0 ? 1 : 0);
  g.uniformMatrix4fv(pinta.VP, false, lente(k < 0 ? 0 : (parte(k * .7548777 + .5) - .5) * 2.2 / ancho, k < 0 ? 0 : (parte(k * .5698403 + .5) - .5) * 2.2 / alto));
  if (k >= 0) { g.disable(g.BLEND); g.colorMask(false, false, false, false); g.bindVertexArray(piso.a); g.drawElementsInstanced(g.TRIANGLES, piso.c, g.UNSIGNED_SHORT, 0, 1); tablas(); g.colorMask(true, true, true, true); g.enable(g.BLEND); g.depthFunc(g.EQUAL); }
  tablas(); g.bindVertexArray(piso.a); g.drawElementsInstanced(g.TRIANGLES, piso.c, g.UNSIGNED_SHORT, 0, 1); g.depthFunc(g.LESS); g.disable(g.BLEND); g.bindVertexArray(null);
}
function muestra() { g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, ancho, alto); g.disable(g.DEPTH_TEST); g.useProgram(copia.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, ta); g.uniform1i(copia.I, 0); g.drawArrays(g.TRIANGLES, 0, 3); }
function manija() { var m = D.modelos[T.m].k; tirar.style.opacity = T.t < 1 ? 0 : ''; if (m === 'superpuestas') return; var z = m === 'nido' ? .425 + 1.48 * T.s : .455 + .80 * T.s, a = pantalla([0, .13, z]), b = pantalla([0, .13, z + .5]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); tirar.style.transform = 'translate(' + (a[0] + (b[0] - a[0]) / l * 26).toFixed(1) + 'px,' + (a[1] + (b[1] - a[1]) / l * 26).toFixed(1) + 'px)'; }

// ---- el tiempo: se dibuja solo mientras algo se mueve; al quedar quieta, la toma se va afinando
var corre = false, ult = 0, pas = 0, vs = 0, agarra = null, PAS = 36;
function cuadro(t) {
  var dt = tope((t - ult) / 1000, .001, .05), L = LIM[T.m], mov = false, k; ult = t;
  if (T.t < 1) { T.t = Math.min(1, T.t + dt / 1.25); mov = true; }
  if (agarra && agarra.tira) { if (Math.abs(T.s - T.sa) > 1e-4) mov = true; T.s = T.sa; vs = 0; } else if (Math.abs(T.sa - T.s) > .0006 || Math.abs(vs) > .002) { vs += ((T.sa - T.s) * 34 - vs * 11.2) * dt; T.s = tope(T.s + vs * dt, 0, 1.02); mov = true; } else T.s = T.sa;
  if (T.c !== T.ca) { k = dt / .85; T.c = T.ca > T.c ? Math.min(T.ca, T.c + k) : Math.max(T.ca, T.c - k * 1.4); mov = true; }
  if (Math.abs(T.ga - T.giro) > .0008) { T.giro += (T.ga - T.giro) * (1 - Math.exp(-dt * 12)); mov = true; } else T.giro = T.ga;
  for (k = 0; k < 6; k++) { var q = L[k] - caj[k]; if (Math.abs(q) > .002) { caj[k] += q * (1 - Math.exp(-dt * 5)); mov = true; } else caj[k] = L[k]; }
  if (mov) { pas = 0; arma(); encuadre(); toma(-1); manija(); }
  else if (fino && pas < PAS) { toma(pas++); if (pas > 5) muestra(); }
  else { corre = false; return; }
  requestAnimationFrame(cuadro);
}
anda = function () { pas = 0; if (!corre && cam) { corre = true; ult = performance.now(); requestAnimationFrame(cuadro); } };
function todo() { if (!colocar()) return; arma(); encuadre(); toma(-1); manija(); raiz.classList.add('viva'); anda(); }
tirar.addEventListener('pointerdown', function (v) { if (v.button) return; v.preventDefault(); tirar.focus({ preventScroll: true }); toma3(v, true); });
hueco.addEventListener('pointerdown', function (v) { if (v.button || v.target.closest('.tirar')) return; var p = mesa(v.clientX, v.clientY), m = D.modelos[T.m].k, f = m === 'nido' ? .43 + 1.48 * T.s : .46 + .80 * T.s; toma3(v, m !== 'superpuestas' && Math.abs(p[0]) < .98 && p[1] > .5 && p[1] < f + .06); });
function toma3(v, tira) { mano(); var p = mesa(v.clientX, v.clientY), el = tira && v.target.closest('.tirar') ? tirar : hueco; agarra = { id: v.pointerId, tira: tira, x: v.clientX, y: v.clientY, lejos: 0, antes: T.sa, z: p[1], s: T.s, g: T.ga, r: D.modelos[T.m].k === 'nido' ? 1.48 : .80, u: 0 }; try { el.setPointerCapture(v.pointerId); } catch (x) {} raiz.classList.add('agarrada'); }
raiz.addEventListener('pointermove', function (v) { if (!agarra || v.pointerId !== agarra.id) return; agarra.lejos = Math.max(agarra.lejos, Math.hypot(v.clientX - agarra.x, v.clientY - agarra.y)); if (agarra.tira) { if (agarra.lejos < 5) return; var s = tope(agarra.s + (mesa(v.clientX, v.clientY)[1] - agarra.z) / agarra.r, 0, 1); agarra.u = s - T.sa || agarra.u; T.sa = s; } else T.ga = tope(agarra.g - (v.clientX - agarra.x) * .0065, -.62, .80); anda(); });
function suelta(v) { if (!agarra || v.pointerId !== agarra.id) return; if (agarra.tira) { var q = Math.abs(T.sa - agarra.s); T.sa = agarra.lejos < 5 ? (agarra.antes > .5 ? 0 : 1) : q < .12 ? (T.sa > agarra.s ? 1 : 0) : T.sa > .5 ? 1 : 0; cuenta(); } agarra = null; raiz.classList.remove('agarrada'); anda(); }
raiz.addEventListener('pointerup', suelta); raiz.addEventListener('pointercancel', suelta);
tirar.addEventListener('keydown', function (v) { var k = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: 0, ArrowUp: 0, Enter: T.sa > .5 ? 0 : 1, ' ': T.sa > .5 ? 0 : 1, Home: 0, End: 1 }[v.key]; if (k === undefined) return; v.preventDefault(); mano(); T.sa = k; cuenta(); anda(); });
lienzo.addEventListener('webglcontextlost', function (v) { v.preventDefault(); sin3d(); });
function arranca() { T.s = quieto ? 1 : 0; T.sa = T.s; cuenta(); todo(); if (!quieto) setTimeout(function () { if (!toco && T.sa === 0) { T.sa = 1; cuenta(); anda(); } }, 1100); }
arranca(); if (window.ResizeObserver) new ResizeObserver(function () { if (cam) { colocar(); encuadre(); arma(); toma(-1); manija(); anda(); } }).observe(hueco); else addEventListener('resize', todo);
window.__cama = function (o) { toco = true; T.m = T.de = o.m || 0; T.t = o.t === undefined ? 1 : o.t; if (o.de !== undefined) { T.de = o.de; T.sd = 1; } T.s = T.sa = o.s === undefined ? 1 : o.s; T.c = T.ca = o.c || 0; T.giro = T.ga = o.g || 0; caj = LIM[T.m].slice(); if (o.piso) PB = o.piso.map(function (v) { return Math.pow(v / 255, 2.2); }); cuenta(); colocar(); arma(); encuadre(); manija(); corre = true; for (var i = 0; i < (o.n || 0); i++) toma(i); if (o.n) muestra(); else toma(-1); g.finish(); return [ancho, alto]; };
