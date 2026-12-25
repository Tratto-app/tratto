// Portada «patio»: marcás con cinta cuánto lugar tenés y se arma, a escala, la pileta más grande que entra. Escena en 3D dibujada en vivo (WebGL 2).
// D = { modelos: [{ n: 'LM-6', l: largo, a: ancho, h: alto (metros), lt: litros, p: parantes, d: 1 si es de doble estructura, f: foto }], abre: [largo, ancho],
//       pase: [[espera en ms, largo, ancho]…], tope: [largo, ancho] del patio, piso: [r, g, b] del fondo de la página, wa: «Hola… {patio}… {modelo} {medidas}» }
// Medidas en metros: x a lo largo, y para arriba, z a lo ancho; el centro de la pileta es el cero. La esquina con la manija es la de x y z positivos.
var raiz = document.querySelector('.patio'), e = raiz.querySelector('.escena'), lienzo = e.querySelector('canvas'), hueco = raiz.querySelector('.hueco'), tirar = raiz.querySelector('.tirar');
var cotas = [].slice.call(raiz.querySelectorAll('.cota')), salidas = [].slice.call(raiz.querySelectorAll('.paso output')), otras = raiz.querySelector('.otras'), boton = raiz.querySelector('.btn-wa');
var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, T = { x: D.abre[0], z: D.abre[1], m: 0, fijo: -1 }, toco = false, anda = function () {};
function id(n) { return document.getElementById('p-' + n); }
function num(n, k) { return n.toFixed(k === undefined ? 2 : k).replace('.', ','); }
function corto(n) { return num(n, 1); }
function tope(v, a, b) { return Math.max(a, Math.min(b, v)); }
function medidas(m) { return num(m.l) + ' × ' + num(m.a) + ' × ' + num(m.h) + ' m'; }
function miles(n) { return String(n).replace(/\B(?=(\d{3})+$)/, '.'); }
// las que entran en el patio, de la más grande a la más chica
function entran() { var L = Math.max(T.x, T.z) + .001, A = Math.min(T.x, T.z) + .001; return D.modelos.map(function (m, i) { return i; }).filter(function (i) { return D.modelos[i].l <= L && D.modelos[i].a <= A; }).sort(function (a, b) { return D.modelos[b].lt - D.modelos[a].lt || D.modelos[b].h - D.modelos[a].h; }); }
function elegir() {
  var v = entran(), m; if (v.indexOf(T.fijo) < 0) T.fijo = -1; T.m = T.fijo < 0 ? v[0] : T.fijo; m = D.modelos[T.m];
  var pat = corto(T.x) + ' × ' + corto(T.z) + ' m'; id('patio').textContent = pat; id('modelo').textContent = m.n; id('medidas').textContent = medidas(m); id('litros').textContent = miles(m.lt) + ' litros'; id('detalle').textContent = m.p + ' parantes'; id('doble').hidden = !m.d;
  salidas[0].textContent = corto(T.x) + ' m'; salidas[1].textContent = corto(T.z) + ' m';
  otras.hidden = v.length < 2; [].slice.call(otras.querySelectorAll('button')).forEach(function (b, i) { var r = v.filter(function (k) { return k !== T.m; })[i]; b.hidden = r === undefined; if (r !== undefined) { b.textContent = D.modelos[r].n; b.dataset.i = r; b.setAttribute('aria-label', 'Ver la ' + D.modelos[r].n + ', ' + medidas(D.modelos[r])); } });
  boton.href = boton.href.split('?')[0] + '?text=' + encodeURIComponent(D.wa.replace('{patio}', pat).replace('{modelo}', m.n).replace('{medidas}', medidas(m) + ', ' + miles(m.lt) + ' litros'));
  if (raiz.classList.contains('sin3d')) { var i = hueco.querySelector('img'), s = hueco.querySelector('source'); if (s) s.remove(); i.src = m.f; i.alt = 'Pileta de lona ' + m.n; }
}
function pone(x, z) { T.x = Math.round(tope(x, 1, D.tope[0]) * 10) / 10; T.z = Math.round(tope(z, 1, D.tope[1]) * 10) / 10; elegir(); anda(); }
function mano() { if (!toco) { toco = true; raiz.classList.add('tocado'); raiz.querySelector('.entra').setAttribute('aria-live', 'polite'); } }
[].slice.call(raiz.querySelectorAll('.paso button')).forEach(function (b, j) {
  var t, solo = false, k = j % 2 ? .1 : -.1; function va() { T.fijo = -1; if (j < 2) pone(T.x + k, T.z); else pone(T.x, T.z + k); }
  // un toque, un paso; si lo dejás apretado, sigue solo (y si el dedo venía deslizando la página, no hace nada)
  b.addEventListener('click', function () { mano(); if (!solo) va(); solo = false; encuadra(); });
  b.addEventListener('pointerdown', function (v) { if (v.button) return; solo = false; clearTimeout(t); t = setTimeout(function f() { mano(); solo = true; va(); t = setTimeout(f, 90); }, 420); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { b.addEventListener(n, function () { clearTimeout(t); if (solo) encuadra(); }); });
  b.addEventListener('contextmenu', function (v) { v.preventDefault(); });
});
otras.addEventListener('click', function (v) { var b = v.target.closest('button'); if (!b) return; mano(); T.fijo = +b.dataset.i; elegir(); anda(); });
var encuadra = function () {}, g = lienzo.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' });
elegir();
if (!g) { raiz.classList.add('sin3d'); lienzo.remove(); elegir(); return; }

var COMUN = ['#version 300 es', 'precision highp float;precision highp int;',
  'uniform mat4 VP;uniform vec3 O,S,B;uniform vec4 T;uniform float w,t;uniform vec2 inc;',
  // T = medio largo, medio ancho, alto del borde y cuánto tiene de doble estructura; w = hasta dónde llega el agua; B = piso; a pleno sol el piso queda igual que la página
  'const vec3 SOL=vec3(.74,.725,.69),CI=vec3(.26,.275,.31);',
  'vec3 cielo(vec3 d){float y=clamp(d.y,0.,1.);vec3 c=mix(vec3(.86,.93,1.),vec3(.20,.47,.90),pow(y,.6));float n=sin(d.x*5.+1.3)*sin(d.z*6.-.4)+.5*sin(d.x*11.-d.z*7.);return mix(c,vec3(1.),smoothstep(.35,1.2,n)*.55*smoothstep(.05,.3,y));}',
  'float raya(float d,float a,float f){return clamp((a-d)/f+.5,0.,1.)*min(1.,2.*a/f);}'].join('\n');
var VP3 = COMUN + ['', 'layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 k;out vec3 P,N,K;', 'void main(){P=p;N=n;K=k;gl_Position=VP*vec4(p,1.);}'].join('\n');
var VPISO = '#version 300 es\nlayout(location=0) in vec3 p;void main(){gl_Position=vec4(p.xy,0.,1.);}';
var FPISO = COMUN + ['', 'uniform vec2 R;uniform vec3 X,Y,Z;uniform vec4 C,K;out vec4 o;',
  // K = medio largo y medio ancho del patio, hasta dónde se ven las baldosas, cuánto se ve la cinta
  'float caja(vec2 p,vec2 h){vec2 d=abs(p)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}',
  'float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
  'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}',
  'float sombra(vec2 p,vec2 h,float al){vec3 m=1./S;vec2 a=(-h-p)*m.xz,b=(h-p)*m.xz,q=min(a,b),r=max(a,b);float t0=max(max(q.x,q.y),0.),t1=min(min(r.x,r.y),al*m.y),s=.012+.055*max(t0,0.);return smoothstep(-s,s,t1-t0);}',
  'void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec3 d=normalize(Z*C.z+X*(px.x-C.x)-Y*(px.y-C.y));float l=-O.y/d.y;vec2 p=(O+d*l).xz;vec2 f=max(vec2(fwidth(p.x),fwidth(p.y)),vec2(1e-4));',
  ' float lejos=smoothstep(K.z*1.25,K.z*.62,length(p*vec2(.86,1.)));vec2 q=p+vec2(.5);vec2 id=floor(q),r=abs(fract(q-.5)-.5);',
  // baldosas de un metro: junta fina y cada una apenas distinta
  ' float ju=max(raya(r.x,.005,f.x),raya(r.y,.005,f.y));vec3 b=B*(1.+lejos*((az(id)-.5)*.034+(ru(p*3.1)-.5)*.022+(ru(p*41.)-.5)*.018));b*=1.-ju*.20*lejos;',
  ' float dp=caja(p,T.xy),so=sombra(p,T.xy-.02,T.z*.985);float oc=1.-.55*exp(-max(caja(p,T.xy-.03-.06*T.w),0.)/.10)-.10*exp(-max(dp,0.)/.45);',
  ' oc*=1.-.30*T.w*exp(-abs(dp)/.022);',
  ' vec2 h=K.xy;float an=.027,ex=.075;',
  ' vec2 u=abs(p);float t1=raya(abs(u.y-h.y),an,f.y)*clamp((h.x+ex-u.x)/f.x+.5,0.,1.),t2=raya(abs(u.x-h.x),an,f.x)*clamp((h.y+ex-u.y)/f.y+.5,0.,1.),ci=max(t1,t2)*K.w;',
  ' float den=smoothstep(.03,-.03,max(u.x-h.x,u.y-h.y))*K.w;b=mix(b,b*vec3(1.,.955,.80),den*.55);',
  ' vec3 cc=vec3(.985,.60,.018)*(.95+.09*ru(p*vec2(9.,9.))+.05*(ru(p*vec2(90.,90.))-.5));cc*=1.-.10*min(t1,t2);b=mix(b,cc,ci);',
  ' vec3 c=b*(SOL*(1.-so*.94)+CI*oc*mix(1.,.90,so)*mix(vec3(1.),vec3(.93,1.,1.14),so));c+=vec3(.004,.05,.15)*exp(-max(dp,0.)/.28)*(1.-so)*.55;',
  ' o=vec4(pow(c,vec3(1./2.2)),1.);}'].join('\n');
var FPIL = COMUN + ['', 'in vec3 P,N,K;uniform float fx[5],fz[5];uniform sampler2D E;out vec4 o;',
  'float ru1(vec2 p){return sin(p.x*7.1+sin(p.y*5.3+p.x*2.)*1.4)*sin(p.y*3.7-p.x*2.9);}',
  // separación entre la lona y el parante a una altura dada, y sombra de los cinco parantes de ese lado
  'float sep(float y){float k=1.-y/T.z;return .035+T.w*(.19*k)+(.015+.085*T.w)*k;}',
  'float palos(float s,float y,float sn,float st,float f[5]){float o=sep(y),q=o/sn;o=sep(min(y+S.y*q,T.z));q=o/sn;float y2=y+S.y*q;if(y2>T.z-.02)return 1.;float r=1.;for(int i=0;i<5;i++){float d=abs(s+st*q-f[i]);r*=1.-.62*smoothstep(.020+.05*q,.006,d);}return r;}',
  'void main(){vec3 n=normalize(N),V=normalize(O-P);if(dot(n,V)<0.)n=-n;int m=int(K.x+.5);float ao=1.,so=1.,br=40.,f0=.05,fu=.35;vec3 a=vec3(.8);',
  ' if(m==0){a=vec3(.001,.205,.70);float yy=P.y/T.z;',
  '  vec2 g=vec2(ru1(P.xy*1.7+P.z)-ru1(P.zy*1.7+P.x+.3),ru1(P.zx*2.1+P.y))*.045*(1.-.4*yy);n=normalize(n+vec3(g.x*abs(n.z),g.y*.6,g.x*abs(n.x)));',
  '  float dx=abs(n.z)>abs(n.x)?1.:0.;float sn=dx>.5?S.z*sign(n.z):S.x*sign(n.x);if(sn>.02){so=dx>.5?palos(P.x,P.y,sn,S.x,fx):palos(P.z,P.y,sn,S.z,fz);so*=smoothstep(.0,.05,(T.z-.085-.052*S.y/sn)-P.y);}',
  '  ao=(.55+.45*smoothstep(0.,.34,P.y))*(.62+.38*smoothstep(.02,.16,T.z-.07-P.y));br=26.;fu=.06;f0=.025;}',
  ' else if(m==1){a=vec3(.075,.42,.72);br=22.;fu=.14;ao=.92;}',
  ' else if(m==2){vec3 r=reflect(-V,n);vec3 q=r.y>0.?cielo(r)*mix(.42,1.05,smoothstep(-.1,.55,r.y)):B*mix(.62,.30,smoothstep(0.,-.8,r.y));q*=vec3(.66,.67,.70);q+=vec3(1.)*pow(max(dot(r,S),0.),38.)*.9;q*=.82+.18*smoothstep(0.,.1,P.y);o=vec4(pow(min(q,vec3(1.)),vec3(1./2.2)),1.);return;}',
  ' else if(m==3){a=vec3(.93,.64,.018);br=34.;fu=.22;ao=.70+.30*smoothstep(-.6,.8,n.y);}',
  ' else if(m==4){a=vec3(.060,.36,.68);float h=(P.y-w)/max(T.z-w,.02);ao=.62+.30*h;float s=sin(P.x*21.+t*1.7+sin(P.y*30.+P.z*9.-t))*sin(P.z*23.-t*1.4+sin(P.y*26.+P.x*8.+t*1.2));ao+=.42*pow(max(s,0.),3.)*(1.-h);vec3 z=P+S*((T.z-P.y)/S.y);so=dot(n,S)>0.?smoothstep(-.01,.03,min(T.x-.03-abs(z.x),T.y-.03-abs(z.z))):0.;}',
  ' else {vec4 e=texture(E,K.yz);a=pow(e.rgb,vec3(2.2))*.95;ao=.9;fu=.1;}',
  ' float nl=max(dot(n,S),0.);vec3 luz=SOL/S.y*nl*so+(CI*1.25*(.5+.5*n.y)+B*(.52-.42*n.y)*.86)*ao;vec3 c=a*luz;',
  ' vec3 h=normalize(S+V);c+=SOL*pow(max(dot(n,h),0.),br)*fu*so*2.2;vec3 r=reflect(-V,n);float fr=f0+(1.-f0)*pow(1.-max(dot(n,V),0.),5.);c=mix(c,r.y>0.?cielo(r):B*.75,fr*.55);',
  ' o=vec4(pow(min(c,vec3(1.)),vec3(1./2.2)),1.);}'].join('\n');
var FAGUA = COMUN + ['', 'in vec3 P,N,K;uniform sampler2D H;out vec4 o;',
  'vec2 az2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}',
  // la red de luz del fondo: los bordes entre celdas que se mueven
  'float celdas(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),q=az2(i+g);q=.5+.42*sin(t*1.05+6.2831*q);vec2 r=g+q-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}',
  'float red(vec2 p){p+=.13*vec2(sin(p.y*4.+t*.8),sin(p.x*4.3-t*.7));float a=celdas(p*2.7),b=celdas(p*4.4+7.3);return pow(1.-smoothstep(0.,.42,a),2.6)*.95+pow(1.-smoothstep(0.,.38,b),3.)*.45;}',
  'vec4 campo(vec2 p){return texture(H,p/(2.*T.xy)+.5);}',
  'void main(){vec3 V=normalize(O-P);vec2 p=P.xz,m=T.xy-.034;vec4 h=campo(p);vec2 g=h.xy;',
  ' g+=.030*vec2(cos(p.x*9.+p.y*4.+t*1.9),cos(p.y*10.-p.x*3.-t*1.6))+.022*vec2(cos(p.x*17.-p.y*11.+t*2.7),cos(p.y*19.+p.x*9.+t*2.3))+.012*vec2(cos(p.x*37.+p.y*23.-t*4.1),cos(p.y*41.-p.x*17.+t*3.7));',
  ' vec3 n=normalize(vec3(-g.x-inc.x,1.,-g.y-inc.y)),R=refract(-V,n,.752);',
  // el rayo que entra: pega en el fondo o en una pared
  ' vec2 tw=(sign(R.xz)*m-p)/R.xz;float tf=P.y/-R.y,tt=min(tf,min(tw.x,tw.y));vec3 Q=P+R*tt;bool fo=tt==tf;',
  ' vec3 L=refract(-S,vec3(0,1,0),.752);float su=(P.y-Q.y)/-L.y;vec2 a=Q.xz-L.xz*su,z=a+S.xz*((T.z-P.y)/S.y);float sol=smoothstep(-.02,.05+.05*(P.y-Q.y),min(m.x-abs(z.x),m.y-abs(z.y)));',
  ' float prof=P.y-Q.y,ca=red(a)*smoothstep(0.,.5,prof+.12);vec4 ha=campo(a);ca+=clamp(-ha.z*prof*1.5,-.35,1.8);',
  ' vec3 al=fo?vec3(.070,.42,.76):vec3(.055,.34,.66);float le=fo?1.:.62;le*=1.-.30*exp(-min(m.x-abs(Q.x),m.y-abs(Q.z))/.16);',
  ' vec3 c=al*(SOL*sol*(.62+1.05*ca)*le+CI*1.45*le);c*=exp(-(tt*.75+su*.55)*vec3(.62,.115,.045));c+=vec3(.0,.075,.115)*(1.-exp(-tt*.55));',
  // lo que refleja: el cielo o el borde de lona del otro lado
  ' vec3 r=reflect(-V,n);r.y=abs(r.y);vec2 tr=(sign(r.xz)*m-p)/r.xz;float yb=P.y+r.y*min(tr.x,tr.y);vec3 re=mix(vec3(.055,.33,.60)*.80,cielo(r)*1.02,smoothstep(T.z-.02,T.z+.03,yb));',
  ' float fr=.02+.98*pow(1.-max(dot(n,V),0.),5.);c=mix(c,re,min(fr*1.25,1.));vec2 zs=p+S.xz*((T.z-P.y)/S.y);float ss=smoothstep(-.02,.05,min(m.x-abs(zs.x),m.y-abs(zs.y)));',
  ' float q=max(dot(r,S),0.);c+=vec3(1.,.97,.9)*(pow(q,420.)*7.+pow(q,60.)*.10)*ss;',
  ' float bo=min(m.x-abs(p.x),m.y-abs(p.y));c=mix(c,vec3(.62,.86,.98),.30*smoothstep(.022,.0,bo));',
  ' o=vec4(pow(min(c,vec3(1.)),vec3(1./2.2)),1.);}'].join('\n');
function compila(tipo, txt) { var x = g.createShader(tipo); g.shaderSource(x, txt); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }
function programa(v, f, us) { var p = g.createProgram(), u = { p: p }; g.attachShader(p, compila(g.VERTEX_SHADER, v)); g.attachShader(p, compila(g.FRAGMENT_SHADER, f)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); us.split(',').forEach(function (n) { u[n] = g.getUniformLocation(p, n); }); return u; }
var piso, pil, agua;
try { piso = programa(VPISO, FPISO, 'O,S,B,T,R,X,Y,Z,C,K'); pil = programa(VP3, FPIL, 'VP,O,S,B,T,w,t,fx,fz,E'); agua = programa(VP3, FAGUA, 'VP,O,S,B,T,w,t,inc,H'); } catch (x) { raiz.classList.add('sin3d'); lienzo.remove(); elegir(); if (window.console) console.warn(x); return; }

// ---- la pileta: se vuelve a tejer cada vez que cambian las medidas
var V = new Float32Array(9 * 21000), nv = 0, bufP = g.createBuffer(), vaoP = g.createVertexArray(), bufA = g.createBuffer(), vaoA = g.createVertexArray();
function v(x, y, z, a, b, c, m, u, w) { var i = nv++ * 9; V[i] = x; V[i + 1] = y; V[i + 2] = z; V[i + 3] = a; V[i + 4] = b; V[i + 5] = c; V[i + 6] = m; V[i + 7] = u || 0; V[i + 8] = w || 0; }
function cara(p, n, m) { [0, 1, 2, 0, 2, 3].forEach(function (i) { v(p[i][0], p[i][1], p[i][2], n[0], n[1], n[2], m, i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0); }); }
function tubo(ax, ay, az, bx, by, bz, r, m, k, r2, tapa) {
  var dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l < 1e-4 || r < 1e-4) return; dx /= l; dy /= l; dz /= l; if (r2 === undefined) r2 = r;
  var ux, uy, uz, q; if (Math.abs(dy) < .9) { q = Math.sqrt(dx * dx + dz * dz); ux = dz / q; uy = 0; uz = -dx / q; } else { q = Math.sqrt(dx * dx + dy * dy); ux = dy / q; uy = -dx / q; uz = 0; }
  var wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux, i, a, c, s, x, y, z, X, Y, Z;
  for (i = 0; i <= k; i++) {
    a = i / k * 6.28318; c = Math.cos(a); s = Math.sin(a); X = ux * c + wx * s; Y = uy * c + wy * s; Z = uz * c + wz * s;
    if (i) { v(ax + x * r, ay + y * r, az + z * r, x, y, z, m); v(bx + x * r2, by + y * r2, bz + z * r2, x, y, z, m); v(bx + X * r2, by + Y * r2, bz + Z * r2, X, Y, Z, m); v(ax + x * r, ay + y * r, az + z * r, x, y, z, m); v(bx + X * r2, by + Y * r2, bz + Z * r2, X, Y, Z, m); v(ax + X * r, ay + Y * r, az + Z * r, X, Y, Z, m);
      if (tapa) { v(bx, by, bz, dx, dy, dz, m); v(bx + x * r2, by + y * r2, bz + z * r2, dx, dy, dz, m); v(bx + X * r2, by + Y * r2, bz + Z * r2, dx, dy, dz, m); } }
    x = X; y = Y; z = Z;
  }
}
// el esquinero amarillo, visto de arriba: u y w van para adentro desde la esquina
var ESQ = [[.235, -.034], [.262, .004], [.248, .046], [.18, .062], [.135, .088], [.105, .115], [.088, .135], [.062, .18], [.046, .248], [.004, .262], [-.034, .235], [-.056, .15], [-.056, .075], [-.034, .012], [.012, -.034], [.075, -.056], [.15, -.056]];
function esquinero(a, b, sx, sz, y, al, k) {
  if (k < .02) return; var P = ESQ.map(function (p) { return [sx * (a - p[0] * k), sz * (b - p[1] * k)]; }), n = P.length, cx = sx * (a - .085 * k), cz = sz * (b - .085 * k), i, j, p, q, h, nx, nz, l, bi = .007;
  for (i = 0; i < n; i++) { p = P[i]; q = P[(i + 1) % n]; nx = (q[1] - p[1]); nz = -(q[0] - p[0]); l = Math.sqrt(nx * nx + nz * nz) || 1; nx /= l; nz /= l; if (nx * (p[0] - cx) + nz * (p[1] - cz) < 0) { nx = -nx; nz = -nz; }
    var p2 = [p[0] + (cx - p[0]) * bi * 8, p[1] + (cz - p[1]) * bi * 8], q2 = [q[0] + (cx - q[0]) * bi * 8, q[1] + (cz - q[1]) * bi * 8];
    v(cx, y + al, cz, 0, 1, 0, 3); v(p2[0], y + al, p2[1], 0, 1, 0, 3); v(q2[0], y + al, q2[1], 0, 1, 0, 3);
    cara([[p2[0], y + al, p2[1]], [q2[0], y + al, q2[1]], [q[0], y + al - bi, q[1]], [p[0], y + al - bi, p[1]]], [nx * .6, .8, nz * .6], 3);
    cara([[p[0], y + al - bi, p[1]], [q[0], y + al - bi, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]], [nx, 0, nz], 3); }
}
function caja(c, dx, dz, l, a, h, k) { // pie de la base: va de c para afuera (dx, dz) l metros, a de ancho; más bajo en la punta
  if (k < .03) return; var tx = -dz, tz = dx, L = l * k, A = a * .5 * k, h2 = h * .55, p = function (s, o, y) { return [c[0] + dx * s + tx * o, y, c[1] + dz * s + tz * o]; };
  cara([p(0, -A, h), p(0, A, h), p(L, A, h2), p(L, -A, h2)], [dx * .12, .99, dz * .12], 3); cara([p(0, -A, 0), p(0, -A, h), p(L, -A, h2), p(L, -A, 0)], [-tx, 0, -tz], 3); cara([p(0, A, 0), p(0, A, h), p(L, A, h2), p(L, A, 0)], [tx, 0, tz], 3); cara([p(L, -A, 0), p(L, A, 0), p(L, A, h2), p(L, -A, h2)], [dx, 0, dz], 3); cara([p(0, -A, 0), p(0, A, 0), p(0, A, h), p(0, -A, h)], [-dx, 0, -dz], 3);
}
var F = { L: 1, A: 1, H: .4, d: 0, vol: 0, fx: [1, 1, 1, 1, 1], fz: [1, 1, 1, 1, 1] }, VEL = { L: 0, A: 0, H: 0, d: 0 }, px = new Float32Array(5), pz = new Float32Array(5), a2 = 1, b2 = 1, nivel = 0;
function lona(n, s, A, B, al, d) { // un paño: n = normal, s = para dónde corre, A = medio largo del paño, B = distancia al centro; se panza entre el borde y el piso
  var N = 26, M = 9, G = [], i, j, q, y, k, x, o; function pun(i, j) { return G[tope(j, 0, M) * (N + 1) + tope(i, 0, N)]; }
  for (j = 0; j <= M; j++) for (i = 0; i <= N; i++) { k = j / M; y = k * (al - .015); q = (.015 + .085 * d) * (1 - k); x = (i / N * 2 - 1); o = (.012 + .040 * d) * Math.pow(Math.sin(Math.PI * Math.min(1, k * .96 + .02)), .8) * (1 - Math.pow(Math.abs(x), 5)); G.push([n[0] * (B - q + o) + s[0] * x * (A - q), y, n[1] * (B - q + o) + s[1] * x * (A - q)]); }
  function nor(i, j) { var a = pun(i + 1, j), b = pun(i - 1, j), c = pun(i, j + 1), e = pun(i, j - 1), u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], w = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], r = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.sqrt(r[0] * r[0] + r[1] * r[1] + r[2] * r[2]) || 1; l *= r[0] * n[0] + r[2] * n[1] < 0 ? -1 : 1; return [r[0] / l, r[1] / l, r[2] / l]; }
  var R = G.map(function (p, h) { return nor(h % (N + 1), Math.floor(h / (N + 1))); });
  for (j = 0; j < M; j++) for (i = 0; i < N; i++) [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(function (c) { var h = (j + c[1]) * (N + 1) + i + c[0], p = G[h], r = R[h]; v(p[0], p[1], p[2], r[0], r[1], r[2], 0); });
}
function teje() {
  nv = 0; var d = F.d, ex = .036 + .165 * d, a = a2 = Math.max(.2, F.L / 2 - ex), b = b2 = Math.max(.2, F.A / 2 - ex), al = F.H, i, s, c = .135 * d, r = .0185, lados = [[[0, 1], [1, 0], a, b, F.fx, px], [[0, -1], [1, 0], a, b, F.fx, px], [[1, 0], [0, 1], b, a, F.fz, pz], [[-1, 0], [0, 1], b, a, F.fz, pz]];
  for (i = 0; i < 5; i++) { px[i] = (F.fx[i] * 2 - 1) * a; pz[i] = (F.fz[i] * 2 - 1) * b; }
  lados.forEach(function (q) {
    var n = q[0], t = q[1], A = q[2], B = q[3], pun = function (s, o) { return [t[0] * s + n[0] * (B + o), t[1] * s + n[1] * (B + o)]; }, p, z, m, x0, x1, C, k;
    lona(n, t, A - .01, B - .012, al, d);
    // por adentro, y el caño del borde
    var i0 = Math.max(0, nivel - .06), I = pun(-A + .034, -.034), J = pun(A - .034, -.034); cara([[I[0], i0, I[1]], [J[0], i0, J[1]], [J[0], al, J[1]], [I[0], al, I[1]]], [-n[0], 0, -n[1]], 4);
    p = pun(-A, 0); z = pun(A, 0); tubo(p[0], al, p[1], z[0], al, z[1], r, 2, 9);
    // la vaina celeste, cortada en cada parante
    C = [-A + .29]; q[5].forEach(function (s, h) { if (q[4][h] < .985) C.push(s); }); C.push(A - .29);
    for (k = 0; k + 1 < C.length; k++) { x0 = C[k] + (k ? .006 : 0); x1 = C[k + 1] - (k + 2 < C.length ? .006 : 0); if (x1 - x0 < .03) continue; p = pun(x0, .002); z = pun(x1, .002); tubo(p[0], al + .003, p[1], z[0], al + .003, z[1], .030, 1, 10);
      p = pun(x0, .032); z = pun(x1, .032); m = pun(x0, .037); s = pun(x1, .037); cara([[p[0], al + .004, p[1]], [z[0], al + .004, z[1]], [s[0], al - .088, s[1]], [m[0], al - .088, m[1]]], [n[0], .06, n[1]], 1); }
    // parantes del medio: derechos o inclinados sobre su pie
    q[5].forEach(function (s, h) { var f = 1 - tope((q[4][h] - .93) / .055, 0, 1); if (f <= 0) return; var o = .016 + .185 * d; p = pun(s, .014); z = pun(s, o); tubo(z[0], .028, z[1], p[0], al - .01, p[1], r * f, 2, 8); tubo(z[0], 0, z[1], z[0] + (p[0] - z[0]) * .06, .062, z[1] + (p[1] - z[1]) * .06, .034 * f, 3, 9, .026 * f, true); caja(pun(s, -.03), n[0], n[1], .262, .062, .036, d * f); });
    if (d > .03) { p = pun(-A, 0); z = pun(A, 0); tubo(p[0], .021, p[1], z[0], .021, z[1], r * Math.min(1, d * 1.4), 2, 8); }
  });
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q) {
    var sx = q[0], sz = q[1]; esquinero(a + .006, b + .006, sx, sz, al - .012, .040, 1); esquinero(a + .006, b + .006, sx, sz, .0, .036, d);
    [[c, 0], [0, c]].forEach(function (o, h) { if (h && d < .04) return; var x = sx * (a + .004 - o[0]), z = sz * (b + .004 - o[1]); tubo(x, .02, z, x, al - .01, z, r, 2, 9); tubo(x, al - .105, z, x, al - .01, z, .026, 3, 9, .032); if (d < .97) tubo(x, 0, z, x, .060, z, .036 * (1 - d), 3, 9, .027 * (1 - d), true); else tubo(x, .034, z, x, .085, z, .030, 3, 9, .025, true); });
  });
  // la etiqueta de la marca
  var s0 = -a + .42, y1 = al - .11, y0 = y1 - .19, zz = b + .012 + .024 * d, k = .072; cara([[s0 - k, y0, zz], [s0 + k, y0, zz], [s0 + k, y1, zz - .004], [s0 - k, y1, zz - .004]], [0, 0, 1], 5);
  for (i = 0; i < 6; i++) { var j = (nv - 6 + i) * 9; V[j + 8] = 1 - V[j + 8]; }
  g.bindBuffer(g.ARRAY_BUFFER, bufP); g.bufferData(g.ARRAY_BUFFER, V.subarray(0, nv * 9), g.DYNAMIC_DRAW);
}
[[vaoP, bufP], [vaoA, bufA]].forEach(function (q) { g.bindVertexArray(q[0]); g.bindBuffer(g.ARRAY_BUFFER, q[1]); [0, 1, 2].forEach(function (i) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.FLOAT, false, 36, i * 12); }); });
var todo = g.createBuffer(), vaoT = g.createVertexArray(); g.bindVertexArray(vaoT); g.bindBuffer(g.ARRAY_BUFFER, todo); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0); g.bindVertexArray(null);

// ---- el agua: una malla de alturas que se empujan entre vecinas
var NX = 84, NZ = 60, alto = new Float32Array(NX * NZ), rap = new Float32Array(NX * NZ), dat = new Float32Array(NX * NZ * 4), texH = g.createTexture(), mece = { x: 0, z: 0, vx: 0, vz: 0 }, viva = 0;
g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, texH); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, NX, NZ, 0, g.RGBA, g.FLOAT, dat); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); });
function gota(x, z, r, f) { // un toque en el agua, en metros
  var cx = (x / (2 * a2) + .5) * NX, cz = (z / (2 * b2) + .5) * NZ, rx = Math.max(1.2, r / (2 * a2) * NX), rz = Math.max(1.2, r / (2 * b2) * NZ), i, j, q;
  for (j = Math.max(0, Math.floor(cz - rz * 2.5)); j < Math.min(NZ, cz + rz * 2.5); j++) for (i = Math.max(0, Math.floor(cx - rx * 2.5)); i < Math.min(NX, cx + rx * 2.5); i++) { q = Math.pow((i + .5 - cx) / rx, 2) + Math.pow((j + .5 - cz) / rz, 2); alto[j * NX + i] -= f * Math.exp(-q * 1.4) * (1 - q * .7); } viva = 1;
}
function ondas() {
  var dx = 2 * a2 / NX, dz = 2 * b2 / NZ, kx = Math.min(.23, Math.pow(1.25 / 60 / dx, 2)), kz = Math.min(.23, Math.pow(1.25 / 60 / dz, 2)), i, j, h, c, m = 0;
  for (j = 0; j < NZ; j++) for (i = 0; i < NX; i++) { h = j * NX + i; c = alto[h]; rap[h] = (rap[h] + kx * ((i ? alto[h - 1] : c) + (i < NX - 1 ? alto[h + 1] : c) - 2 * c) + kz * ((j ? alto[h - NX] : c) + (j < NZ - 1 ? alto[h + NX] : c) - 2 * c)) * .986; }
  for (h = 0; h < NX * NZ; h++) { alto[h] = (alto[h] + rap[h]) * .9985; if (alto[h] > m) m = alto[h]; } viva = m > .0004 ? 1 : 0;
}
function subeAgua() {
  var dx = 2 * a2 / NX, dz = 2 * b2 / NZ, i, j, h, k = 0, c, l, r, u, d;
  for (j = 0; j < NZ; j++) for (i = 0; i < NX; i++) { h = j * NX + i; c = alto[h]; l = i ? alto[h - 1] : c; r = i < NX - 1 ? alto[h + 1] : c; u = j ? alto[h - NX] : c; d = j < NZ - 1 ? alto[h + NX] : c; dat[k++] = (r - l) / (2 * dx); dat[k++] = (d - u) / (2 * dz); dat[k++] = (l + r - 2 * c) / (dx * dx) * .1 + (u + d - 2 * c) / (dz * dz) * .1; dat[k++] = c; }
  g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, texH); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, NX, NZ, g.RGBA, g.FLOAT, dat);
}
// la etiqueta: el logo sobre blanco
var texE = g.createTexture(); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, texE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([238, 242, 246, 255]));
function etiqueta(im) { var c = document.createElement('canvas'), x = c.getContext('2d'), h; c.width = 192; c.height = 256; x.fillStyle = '#f4f7fa'; x.fillRect(0, 0, 192, 256); h = 176 * im.naturalHeight / im.naturalWidth; x.drawImage(im, 8, 126 - h / 2, 176, h); x.fillStyle = '#0a3f7d'; x.font = '700 21px sans-serif'; x.textAlign = 'center'; x.fillText('PILETAS DE LONA', 96, 40, 172); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, texE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); anda(); }

// ---- cámara
var W = 1, Al = 1, dpr = 1, nitido = 1, foco = 1000, rec = {}, dir, centro = [0, 0], o3 = [0, 0, 0], cam = { z: 10, x: 0, y: 0 }, meta = { z: 10, x: 0, y: 0 }, patio = { x: 1, z: 1 }, lejos = 6, SOLD = (function (s) { var l = Math.sqrt(s[0] * s[0] + s[1] * s[1] + s[2] * s[2]); return s.map(function (x) { return x / l; }); })([-.50, .86, .40]);
function mira(az, el) { var ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el); dir = { X: [ca, 0, -sa], Z: [-ce * sa, -se, -ce * ca], Y: [-se * sa, ce, -se * ca] }; }
function esc(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function ojo(z) { return [-dir.Z[0] * z, .32 - dir.Z[1] * z, -dir.Z[2] * z]; }
function ve(p, o, c) { var u = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], z = esc(u, dir.Z); return [c[0] + foco * esc(u, dir.X) / z, c[1] - foco * esc(u, dir.Y) / z]; }
function enPiso(x, y) { var d = [0, 1, 2].map(function (i) { return dir.Z[i] * foco + dir.X[i] * (x - centro[0]) - dir.Y[i] * (y - centro[1]); }), t = -o3[1] / d[1]; return d[1] < 0 ? [o3[0] + d[0] * t, o3[2] + d[2] * t] : null; }
encuadra = function (ya) { // la distancia y el lugar para que el patio y la pileta entren justos en el hueco
  var x = Math.max(T.x, 2.5) / 2, z = Math.max(T.z, 1.9) / 2, al = D.modelos[T.m].h, P = [[x, 0, z], [-x, 0, z], [x, 0, -z], [-x, 0, -z], [x * .92, al, -z * .92], [-x * .92, al, -z * .92], [x * .92, al, z * .92], [-x * .92, al, z * .92]], q = meta.z, i, b;
  for (i = 0; i < 7; i++) { var o = ojo(q); b = [1e9, 1e9, -1e9, -1e9]; P.forEach(function (p) { var s = ve(p, o, [0, 0]); b = [Math.min(b[0], s[0]), Math.min(b[1], s[1]), Math.max(b[2], s[0]), Math.max(b[3], s[1])]; }); q *= Math.max((b[2] - b[0]) / rec.w, (b[3] - b[1]) / rec.h); }
  meta.z = q; meta.x = rec.x + rec.w / 2 - (b[0] + b[2]) / 2; meta.y = rec.y + rec.h / 2 - (b[1] + b[3]) / 2; if (ya) { cam.z = meta.z; cam.x = meta.x; cam.y = meta.y; } anda();
};
function medir() {
  var r = e.getBoundingClientRect(), q = hueco.getBoundingClientRect(), compu; W = Math.max(1, r.width); Al = Math.max(1, r.height); compu = W >= 900;
  dpr = Math.max(1.25, Math.min(window.devicePixelRatio || 1, 2)); dpr = Math.min(dpr, Math.sqrt(2.7e6 / (W * Al))) * nitido; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(Al * dpr);
  var m = compu ? [26, 26, 26, 56] : [16, 4, 16, 50]; rec = { x: q.left - r.left + m[0], y: q.top - r.top + m[1], w: Math.max(80, q.width - m[0] - m[2]), h: Math.max(80, q.height - m[1] - m[3]) };
  foco = compu ? 1500 : 1000; mira(compu ? .60 : .62, compu ? .60 : .70); encuadra(true);
}
function matriz() { // de metros a pantalla, con el centro corrido
  var n = .5, f = 60, A = (f + n) / (f - n), Q = -2 * f * n / (f - n), X = dir.X, Y = dir.Y, Z = dir.Z, a = 2 * foco / W, b = 2 * centro[0] / W - 1, c = 2 * foco / Al, d = 1 - 2 * centro[1] / Al, tx = -esc(X, o3), ty = -esc(Y, o3), tz = -esc(Z, o3);
  return [X[0] * a + Z[0] * b, Y[0] * c + Z[0] * d, Z[0] * A, Z[0], X[1] * a + Z[1] * b, Y[1] * c + Z[1] * d, Z[1] * A, Z[1], X[2] * a + Z[2] * b, Y[2] * c + Z[2] * d, Z[2] * A, Z[2], tx * a + tz * b, ty * c + tz * d, tz * A + Q, tz];
}
var reloj = 0, BASE = D.piso.map(function (x) { return Math.pow(x / 255, 2.2); });
function comunes(u, M) { g.useProgram(u.p); if (u.VP) g.uniformMatrix4fv(u.VP, false, M); g.uniform3fv(u.O, o3); g.uniform3fv(u.S, SOLD); g.uniform3fv(u.B, BASE); g.uniform4f(u.T, a2, b2, F.H, F.d); if (u.w) g.uniform1f(u.w, nivel); if (u.t) g.uniform1f(u.t, reloj); }
function dibuja() {
  o3 = ojo(cam.z); centro = [cam.x, cam.y]; var M = matriz(), k = lienzo.width / W;
  g.viewport(0, 0, lienzo.width, lienzo.height); g.disable(g.DEPTH_TEST); g.clear(g.DEPTH_BUFFER_BIT);
  comunes(piso); g.uniform2f(piso.R, lienzo.width, lienzo.height); g.uniform3fv(piso.X, dir.X); g.uniform3fv(piso.Y, dir.Y); g.uniform3fv(piso.Z, dir.Z); g.uniform4f(piso.C, centro[0] * k, centro[1] * k, foco * k, k); g.uniform4f(piso.K, patio.x / 2, patio.z / 2, lejos, 1); g.bindVertexArray(vaoT); g.drawArrays(g.TRIANGLES, 0, 3);
  g.enable(g.DEPTH_TEST); comunes(pil, M); g.uniform1fv(pil.fx, px); g.uniform1fv(pil.fz, pz); g.uniform1i(pil.E, 1); g.bindVertexArray(vaoP); g.drawArrays(g.TRIANGLES, 0, nv);
  var a = a2 - .034, b = b2 - .034, y = function (x, z) { return nivel + mece.x * x + mece.z * z; }, q = [[-a, -b], [a, -b], [a, b], [-a, -b], [a, b], [-a, b]], A = []; q.forEach(function (p) { A.push(p[0], y(p[0], p[1]), p[1], 0, 1, 0, 9, 0, 0); });
  subeAgua(); g.bindBuffer(g.ARRAY_BUFFER, bufA); g.bufferData(g.ARRAY_BUFFER, new Float32Array(A), g.DYNAMIC_DRAW); comunes(agua, M); g.uniform2f(agua.inc, mece.x, mece.z); g.uniform1i(agua.H, 0); g.bindVertexArray(vaoA); g.drawArrays(g.TRIANGLES, 0, 6); g.bindVertexArray(null);
  // las cosas de la página que van pegadas al piso
  var x = patio.x / 2, z = patio.z / 2, s = ve([x, 0, z], o3, centro), m1 = ve([-x, 0, z], o3, centro), m2 = ve([x, 0, -z], o3, centro); tirar.style.transform = 'translate(' + (s[0] + 3).toFixed(1) + 'px,' + (s[1] + 19).toFixed(1) + 'px)';
  [[ve([-x * .12, 0, z + .24], o3, centro), Math.atan2(s[1] - m1[1], s[0] - m1[0]), patio.x], [ve([x + .24, 0, -z * .12], o3, centro), Math.atan2(m2[1] - s[1], m2[0] - s[0]), patio.z]].forEach(function (c, i) { cotas[i].style.transform = 'translate(' + c[0][0].toFixed(1) + 'px,' + c[0][1].toFixed(1) + 'px) translate(-50%,-50%) rotate(' + c[1].toFixed(4) + 'rad)'; var tx = corto(Math.round(c[2] * 10) / 10) + ' m'; if (cotas[i].textContent !== tx) cotas[i].textContent = tx; });
}
// ---- movimiento
function fines() { var m = D.modelos[T.m], q = T.x >= T.z, l = q ? m.l : m.a, a = q ? m.a : m.l, k = m.p - (m.d ? 8 : 4), c = m.d ? Math.ceil(m.a) - 2 + (m.a > 2.7 && m.a < 3.01 ? 1 : 0) : (m.a >= 1.6 ? 1 : 0); c = m.c === undefined ? c : m.c; var n = k / 2 - c; return { L: l, A: a, H: m.h, d: m.d ? 1 : 0, nx: q ? n : c, nz: q ? c : n }; }
function tira(o, w, k, a, f, dt) { w[k] += ((a[k] - o[k]) * f - w[k] * 1.62 * Math.sqrt(f)) * dt; o[k] += w[k] * dt; }
var corre = 0, antes = 0, listo = false, seVe = true, ultimo = 0, tirando = null, caja0 = '', lentos = 0, cuenta = 0;
function avanza(dt) {
  var f = fines(), mueve = false, l0 = F.L, a0 = F.A, k = 1 - Math.exp(-dt * 11), i, q; ['L', 'A', 'H', 'd'].forEach(function (n) { tira(F, VEL, n, f, n === 'd' ? 130 : 95, dt); if (Math.abs(VEL[n]) > .0004 || Math.abs(F[n] - f[n]) > .0003) mueve = true; else F[n] = f[n]; }); F.d = Math.max(0, F.d); F.H = Math.max(.12, F.H);
  for (i = 0; i < 5; i++) [['fx', f.nx], ['fz', f.nz]].forEach(function (n) { q = i < n[1] ? (i + 1) / (n[1] + 1) : 1; var p = F[n[0]]; if (Math.abs(p[i] - q) > .0004) { p[i] += (q - p[i]) * k; mueve = true; } else p[i] = q; });
  // el agua no aparece de golpe: si la pileta crece, el nivel baja y se vuelve a llenar
  var lleno = f.L * f.A * f.H * .855, sup = F.L * F.A; F.vol += (lleno - F.vol) * (1 - Math.exp(-dt * 1.75)); if (Math.abs(lleno - F.vol) > .002) mueve = true; else F.vol = lleno; var ni = tope(F.vol / sup, .012, F.H * .862); if (Math.abs(ni - nivel) > .0002) mueve = true; nivel = ni;
  mece.vx += (-(F.L - l0) * 3.2 - mece.x * 34 * dt * 1.2 - mece.vx * 1.5 * dt); mece.vz += (-(F.A - a0) * 3.2 - mece.z * 34 * dt * 1.2 - mece.vz * 1.5 * dt); mece.x = tope(mece.x + mece.vx * dt, -.09, .09); mece.z = tope(mece.z + mece.vz * dt, -.09, .09); if (Math.abs(mece.x) + Math.abs(mece.z) + Math.abs(mece.vx) > .0006) mueve = true;
  if (Math.abs(F.L - l0) + Math.abs(F.A - a0) > .002) gota((Math.random() - .5) * a2 * 1.6, (Math.random() - .5) * b2 * 1.6, .10, .010);
  k = 1 - Math.exp(-dt * (tirando ? 26 : 9)); patio.x += (T.x - patio.x) * k; patio.z += (T.z - patio.z) * k; if (Math.abs(T.x - patio.x) + Math.abs(T.z - patio.z) > .002) mueve = true;
  if (!tirando) { k = 1 - Math.exp(-dt * 4.2); cam.z += (meta.z - cam.z) * k; cam.x += (meta.x - cam.x) * k; cam.y += (meta.y - cam.y) * k; } lejos = Math.max(patio.x, patio.z) * .72 + 2.1;
  return mueve;
}
function paso(ahora) {
  corre = 0; if (!listo || !seVe) return; var dt = Math.min(.05, Math.max(.001, (ahora - (antes || ahora)) / 1000)), quiere = ahora - ultimo < 14000;
  // sin nadie tocando, a los pocos segundos baja a 30 cuadros por segundo
  if (!quiere && ahora - antes < 30) { corre = requestAnimationFrame(paso); return; } antes = ahora; reloj += dt; if (avanza(dt)) teje();
  if (Math.random() < dt * .55) gota((Math.random() - .5) * a2 * 1.7, (Math.random() - .5) * b2 * 1.7, .05 + Math.random() * .06, .006 + Math.random() * .006); if (viva) { ondas(); if (dt > .026) ondas(); }
  dibuja(); if (quiere && ++cuenta > 20) { lentos = lentos * .94 + dt * .06; if (cuenta % 40 === 0 && lentos > .030 && nitido > .5) { nitido *= .82; medirSolo(); } }
  corre = requestAnimationFrame(paso);
}
function medirSolo() { var z = { z: cam.z, x: cam.x, y: cam.y }; medir(); cam = z; }
function asienta() { var i; for (i = 0; i < 260; i++) avanza(1 / 60); cam.z = meta.z; cam.x = meta.x; cam.y = meta.y; patio.x = T.x; patio.z = T.z; mece.x = mece.z = mece.vx = mece.vz = 0; teje(); }
anda = function () { ultimo = performance.now(); if (!listo) return; if (quieto) { asienta(); dibuja(); return; } if (!corre) { antes = 0; corre = requestAnimationFrame(paso); } };
// ---- tocar: la manija estira la cinta; el agua hace ondas
function lugar(v) { var r = e.getBoundingClientRect(); return enPiso(v.clientX - r.left, v.clientY - r.top); }
tirar.addEventListener('pointerdown', function (v) { if (v.button) return; var p = lugar(v); if (!p) return; mano(); T.fijo = -1; tirando = { x: patio.x / 2 - p[0], z: patio.z / 2 - p[1], id: v.pointerId }; tirar.setPointerCapture(v.pointerId); raiz.classList.add('tirando'); v.preventDefault(); });
tirar.addEventListener('pointermove', function (v) { if (!tirando) return; var p = lugar(v); if (p) { T.fijo = -1; pone(2 * (p[0] + tirando.x), 2 * (p[1] + tirando.z)); } });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { tirar.addEventListener(n, function () { if (!tirando) return; tirando = null; raiz.classList.remove('tirando'); encuadra(); }); });
var mojo = null; function moja(v) {
  var r = e.getBoundingClientRect(), x = v.clientX - r.left, y = v.clientY - r.top, d = [0, 1, 2].map(function (i) { return dir.Z[i] * foco + dir.X[i] * (x - centro[0]) - dir.Y[i] * (y - centro[1]); }), t = (nivel - o3[1]) / d[1], p = [o3[0] + d[0] * t, o3[2] + d[2] * t];
  if (quieto || !listo || Math.abs(p[0]) > a2 || Math.abs(p[1]) > b2) { mojo = null; return; } var l = mojo ? Math.sqrt(Math.pow(p[0] - mojo[0], 2) + Math.pow(p[1] - mojo[1], 2)) : 1; if (l < .02) return; gota(p[0], p[1], .075, v.type === 'pointerdown' ? .045 : .017); mojo = p; anda();
}
e.addEventListener('pointermove', moja); e.addEventListener('pointerdown', moja); e.addEventListener('pointerleave', function () { mojo = null; });
// ---- arranque: igual que la imagen quieta; después la cinta se mueve sola una vez y muestra cómo cambia
function muestra() { var i = 0; (function f() { if (toco || i >= D.pase.length) { if (!toco) raiz.classList.add('mostro'); return; } var q = D.pase[i++]; setTimeout(function () { if (toco) return; if (!seVe) { i--; return setTimeout(f, 400); } pone(q[1], q[2]); encuadra(); f(); }, q[0]); })(); }
function arranca() {
  var im = document.querySelector('.barra img,.marca img'); if (im) { if (im.complete && im.naturalWidth) etiqueta(im); else im.addEventListener('load', function () { etiqueta(im); }); }
  medir(); asienta(); listo = true; dibuja(); raiz.classList.add('viva'); if (!quieto && !toco) muestra(); anda();
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { medir(); if (quieto) asienta(); dibuja(); anda(); }); ro.observe(e); ro.observe(hueco); }
  new IntersectionObserver(function (v) { seVe = v[0].isIntersecting; document.documentElement.classList.toggle('arriba', v[0].intersectionRatio > .3); if (seVe) anda(); }, { threshold: [0, .3] }).observe(raiz);
}
lienzo.addEventListener('webglcontextlost', function () { listo = false; raiz.classList.remove('viva'); });
window.__patio = function (x, z, i, seg) { toco = true; T.fijo = i === undefined || i === null ? -1 : i; pone(x, z); T.fijo = i === undefined || i === null ? -1 : i; elegir(); medir(); asienta(); reloj = seg || 4; dibuja(); return D.modelos[T.m].n; };
arranca();
