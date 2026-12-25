// Portada «cartel»: el título es un cartel. Lo que se escribe se arma en letras corpóreas, en neón o en un medallón sobre una pared de
// ladrillo, con la luz que se elija, de noche o de día (WebGL2, sin librerías). D es «escena» y WA el número.
var d = document, raiz = d.documentElement, s = d.getElementById('variantes'), q = function (k) { return s.querySelector(k); }, qq = function (k) { return [].slice.call(s.querySelectorAll(k)); };
var lienzo = q('canvas'), sitio = q('h1'), campo = d.getElementById('nombre'), wa = q('.btn-wa'), hora = q('.hora'), aa = q('.aa'), tipos = qq('.tipos input'), luces = qq('.luz');
var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, gl = lienzo.getContext('webgl2', { antialias: false, alpha: false }), DPR, W, H;
var LUGAR = [s, d.querySelector('.cierre.de-cartel')].filter(Boolean).map(function (x) { return { s: x, h: x.querySelector('h1,.letrero'), p: x.querySelector('.pared') }; }), aca = 0, tope = 9, lentos = 0, visible = true, tocado = false, suyo = null;
var M = { t: D.abre[0], l: D.abre[1], f: 0, texto: '', noche: 1 }, V = { n: 1, sale: quieto ? 1 : 0, ex: 0, ey: 0, zoom: 1 }, P, letras = [], ahora = 0, pedido = 0, sucio = true, mira = [0, 0], entra = 0, aparte = d.createElement('canvas'), pincel = aparte.getContext('2d', { willReadFrequently: true });

/* ---- qué dice y cómo entra más grande ---- */
function fuente() { var T = D.tipos[M.t]; return T.f[M.f % T.f.length]; }
function dice() { var x = M.texto.replace(/\s+/g, ' ').trim(); return x || (D.tipos[M.t].k === 'medallon' ? D.corto : D.dice); }
function renglones(texto, F, an, al, r) { if (!r) { an *= W > 560 ? .90 : .95; al *= W > 560 ? .80 : .94; } // r: radio del medallón, si el texto va adentro de un círculo
  var p = texto.split(' '), n = p.length, mejor = null, m, i, L, c;
  pincel.font = F.w + ' 100px "' + F.f + '"';
  function tinta(x) { var m = pincel.measureText(x), k = F.e * (x.length - 1); return { a: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 100 + k, c: (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 200 + k / 2 }; }
  var fijos = texto === D.dice && !r && D.cortes;
  for (m = 0; m < (fijos ? fijos.length : 1 << Math.min(n - 1, 6)); m++) {
    if (fijos) L = fijos[m]; else { L = [p[0]]; for (i = 1; i < n; i++) if (m >> (i - 1) & 1) L.push(p[i]); else L[L.length - 1] += ' ' + p[i]; }
    if (L.length > (r ? 5 : 4)) continue;
    var I = L.map(tinta), a = I.map(function (x) { return x.a; }), sube = pincel.measureText(L[0]).actualBoundingBoxAscent / 100, baja = pincel.measureText(L[L.length - 1]).actualBoundingBoxDescent / 100, alto = (L.length - 1) * F.a + sube + baja;
    if (!r) c = Math.min(an / Math.max.apply(0, a), al / alto, F.x * al);
    else for (var lo = 0, hi = r * 1.5, k = 0; k < 18; k++) { c = (lo + hi) / 2; var entraBien = a.every(function (w, j) { var y = (j * F.a - alto / 2) * c, x = w * c / 2; return Math.hypot(x, Math.max(Math.abs(y), Math.abs(y + F.a * .92 * c))) < r; }); if (entraBien) lo = c; else hi = c; }
    var p0 = c * (1 - .12 * (1 - Math.min.apply(0, a) / Math.max.apply(0, a))) * (L.slice(0, -1).some(function (x) { return /(^|\s)(&|y|e|o|a|de|del|la|las|el|los|en|con|al|para|por|un|una)$/i.test(x); }) ? .93 : 1);
    if (!mejor || p0 > mejor.p * (L.length > mejor.l.length ? 1.16 : L.length < mejor.l.length ? .87 : 1)) mejor = { l: L, c: c, p: p0, m: I, sube: sube, alto: alto };
  }
  return mejor;
}
/* distancia a cada letra: con eso se calculan el volumen, las sombras y la luz */
function edt1(g, o, paso, n, f, v, z) {
  var k = 0, i, r, x; v[0] = 0; z[0] = -1e20; z[1] = 1e20; f[0] = g[o];
  for (i = 1; i < n; i++) { f[i] = g[o + i * paso]; do { r = v[k]; x = (f[i] - f[r] + i * i - r * r) / (i - r) / 2; } while (x <= z[k] && --k > -1); k++; v[k] = i; z[k] = x; z[k + 1] = 1e20; }
  for (i = 0, k = 0; i < n; i++) { while (z[k + 1] < i) k++; r = v[k]; g[o + i * paso] = f[r] + (i - r) * (i - r); }
}
function edt(g, w, h, f, v, z) { for (var x = 0; x < w; x++) edt1(g, x, w, h, f, v, z); for (var y = 0; y < h; y++) edt1(g, y * w, 1, w, f, v, z); }
function armar() {
  var F = fuente(), T = D.tipos[M.t], med = T.k === 'medallon', c = P.caja, pad = 14, an = c.w, al = c.h, R = med ? Math.min(al * (W > 800 ? .43 : .47), an * .36) : 0, B = renglones(dice(), F, an, al, R * .80), i;
  if (med) { an = al = R * 2; }
  var bw = an + pad * 2, bh = al + pad * 2, e = Math.min(Math.max(1, DPR), Math.sqrt(440000 / (bw * bh))), w = Math.round(bw * e), h = Math.round(bh * e), em = B.c * e;
  aparte.width = w; aparte.height = h; pincel.font = F.w + ' ' + em + 'px "' + F.f + '"'; pincel.fillStyle = '#fff'; pincel.textBaseline = 'alphabetic';
  var viejas = letras, y0 = h / 2 - B.alto * em / 2 + B.sube * em; letras = [];
  B.l.forEach(function (x, j) {
    var y = y0 + j * F.a * em, x0 = w / 2 - B.m[j].c * em;
    if (!F.e) pincel.fillText(x, x0, y);
    for (i = 0; i < x.length; i++) {
      var a = pincel.measureText(x[i]).width, px = x0 + pincel.measureText(x.slice(0, i + 1)).width - a + i * F.e * em;
      if (F.e) pincel.fillText(x[i], px, y);
      if (x[i] !== ' ') letras.push({ x0: px / w, x1: (px + a) / w, c: x[i], f: j, desde: 0 });
    }
  });
  letras.forEach(function (l, k) { var a = letras[k - 1], b = letras[k + 1], n = B.l.length; l.a = a && a.f === l.f ? (a.x1 + l.x0) / 2 : 0; l.b = b && b.f === l.f ? (l.x1 + b.x0) / 2 : 1; l.s = l.f ? .5 + ((l.f - .5 - (n - 1) / 2) * F.a) * em / h : 0; l.i = l.f < n - 1 ? .5 + ((l.f + .5 - (n - 1) / 2) * F.a) * em / h : 1; });
  letras.forEach(function (l, k) { var v = viejas[k]; l.desde = v && v.c === l.c && !P.nueva ? v.desde : ahora + (P.nueva ? 90 + k * 60 : 0); });
  P.nueva = false;
  var im = pincel.getImageData(0, 0, w, h).data, N = w * h, fu = new Float64Array(N), ad = new Float64Array(N), m = Math.max(w, h), f = new Float64Array(m), v = new Uint16Array(m), z = new Float64Array(m + 1), S = new Float32Array(N);
  for (i = 0; i < N; i++) { var a = im[i * 4 + 3] / 255; fu[i] = a === 1 ? 0 : a === 0 ? 1e20 : Math.pow(Math.max(0, .5 - a), 2); ad[i] = a === 1 ? 1e20 : a === 0 ? 0 : Math.pow(Math.max(0, a - .5), 2); }
  edt(fu, w, h, f, v, z); edt(ad, w, h, f, v, z);
  for (i = 0; i < N; i++) S[i] = Math.max(-999, Math.min(999, (Math.sqrt(fu[i]) - Math.sqrt(ad[i])) / e));
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, X.S); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, S);
  P.bw = bw; P.bh = bh; P.em = B.c; P.R = R; P.tipo = med ? 2 : T.k === 'neon' ? 1 : 0; P.tubo = F.t * B.c; P.linea = F.o ? F.o * B.c : 0; sucio = true;
}
/* ---- la luz de cada letra ---- */
var tira = d.createElement('canvas'), tc = tira.getContext('2d'); tira.width = 512; tira.height = 64;
var CHISPA = [[0, .9], [45, .08], [110, .75], [150, .1], [240, .2], [380, 1]];
function brillo(l) { if (quieto) return 1; var t = ahora - l.desde, i, a, b; if (t < 0) return 0; if (t > 380) return 1; for (i = 1; t > CHISPA[i][0]; i++); a = CHISPA[i - 1]; b = CHISPA[i]; return i === 5 ? a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]) : a[1]; }
function matiz(h) { return [0, 4, 2].map(function (k) { return Math.round(255 * Math.pow(Math.min(1, Math.max(0, Math.abs((h * 6 + k) % 6 - 3) - 1)), .6)); }); }
function pintarLuz() {
  var L = D.luces[M.l]; tc.fillStyle = '#000'; tc.fillRect(0, 0, 512, 64);
  letras.forEach(function (l) { var c = L.rgb ? matiz(((quieto ? 0 : ahora / 5200) + (l.x0 + l.x1) * .32) % 1) : L.c, b = Math.pow(brillo(l), .45); tc.fillStyle = 'rgb(' + c.map(function (x) { return Math.round(x * b); }) + ')'; tc.fillRect(l.a * 512, l.s * 64, (l.b - l.a) * 512 + 1, (l.i - l.s) * 64 + 1); });
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, X.L); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tira); gl.generateMipmap(gl.TEXTURE_2D);
}
/* ---- los programas de la placa de video ---- */
var CAB = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;', X = {}, prog = {}, medio;
var FORMA = 'uniform vec4 K,G,T;uniform sampler2D S,L;' +
  'float texto(vec2 p){vec2 h=K.zw*.5,c=clamp(p,-h,h);return texture(S,vec2(c.x,-c.y)/K.zw+.5).r+length(p-c);}' +
  'float forma(vec2 p){if(G.w>1.5)return length(p)-T.y;float t=texto(p);return T.z>0.?abs(t+T.z)-T.z:t;}' +
  'vec3 color(vec2 p){return pow(texture(L,vec2(p.x,-p.y)/K.zw+.5).rgb,vec3(2.2));}vec3 reparte(vec2 p){return pow(textureLod(L,vec2(p.x,-p.y)/K.zw+.5,clamp(log2(174.*G.x/K.z),2.,6.)).rgb,vec3(2.2));}';
var SH = {
  // la pared: ocho ladrillos por dieciséis hiladas pintados de blanco, que se repiten sin que se note
  pared: 'uniform vec2 C;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}' +
    'float vn(vec2 u,vec2 n){vec2 p=u*n,i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 j=mod(i+1.,n);i=mod(i,n);return mix(mix(h(i),h(vec2(j.x,i.y)),f.x),mix(h(vec2(i.x,j.y)),h(j),f.x),f.y);}' +
    'float alto(vec2 u){u=fract(u);vec2 b=u*vec2(8.,16.);float y=floor(b.y);b.x+=.5*mod(y,2.);vec2 id=vec2(mod(floor(b.x),8.),y),f=(fract(b)-.5)*vec2(25.5,6.5);' +
    'f+=(vec2(vn(u,vec2(64,48)),vn(u+.37,vec2(80,40)))-.5)*.55;vec2 q=abs(f)-vec2(12.1,2.62)+.75;float s=length(max(q,0.))+min(max(q.x,q.y),0.)-.75;' +
    'float c=smoothstep(.42,-.50,s),r=h(id+3.);return c*(.78+.22*r+(h(id+7.)-.5)*f.y*.07+(h(id+13.)-.5)*f.x*.016)+(vn(u,vec2(240,120))-.5)*.10+(vn(u,vec2(620,330))-.5)*.07+(vn(u,vec2(28,18))-.5)*.16-.10*smoothstep(.78,.86,vn(u,vec2(150,90)))*c;}' +
    'void main(){vec2 e=1./C;float a=alto(v),x=alto(v+vec2(e.x,0.))-alto(v-vec2(e.x,0.)),y=alto(v+vec2(0.,e.y))-alto(v-vec2(0.,e.y));vec2 cm=2.*e*vec2(204.,104.);' +
    'vec2 n=-vec2(x,y)/cm*.95;n/=sqrt(1.+dot(n,n));float hueco=(alto(v+e*3.)+alto(v-e*3.)+alto(v+vec2(e.x,-e.y)*3.)+alto(v-vec2(e.x,-e.y)*3.))*.25;o=vec4(n*.5+.5,clamp(a,0.,1.),clamp(.5+(a-hueco)*1.2,0.,1.));}',
  // lo que emite el cartel, para esfumarlo después
  fuente: FORMA + 'uniform vec2 C;uniform vec4 O;void main(){vec2 w=vec2(v.x*C.x-O.x,O.y-(1.-v.y)*C.y);float p=C.x/512.;vec3 c=G.w>1.5?color(vec2(0.)):color(w);o=vec4(c*clamp(.5-forma(w)/p,0.,1.),1.);}',
  esfuma: 'uniform sampler2D S;uniform vec2 C;void main(){vec4 t=vec4(0.);float n=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);t+=texture(S,v+C*float(i))*g;n+=g;}o=t/n;}',
  escena: FORMA + 'uniform vec2 C;uniform vec4 O,U;uniform vec3 N;uniform sampler2D P,A,B,E;' +
    'const vec3 SOL=normalize(vec3(-.56,.66,.58));' +
    'float az(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
    'float lum(vec3 c){return dot(c,vec3(.3,.5,.2));}' +
    'vec3 cielo(float y){return mix(vec3(.50,.58,.70)*(.72+.28*y),vec3(.0215,.043,.148)*(.62+.5*y),T.x);}' +
    'float sombra(vec2 w,float z0){if(T.x>.99)return 1.;vec2 k=SOL.xy/SOL.z;float m=forma(w);if(m>G.z*1.6+4.)return 1.;m=1e3;for(int i=0;i<18;i++)m=min(m,forma(w+k*(mix(max(G.y,z0+.5),G.z,float(i)/17.)-z0)));return smoothstep(-1.2,1.8,m);}' +
    'vec3 pared(vec2 w){float al=U.x;vec2 lad=vec2(al*3.923,al);vec4 t=texture(P,w/(lad*vec2(8.,16.)));vec2 b=w/lad;float y=floor(b.y);b.x+=.5*mod(y,2.);float r=az(vec2(floor(b.x),y)+7.);' +
    'vec3 n=vec3(t.xy*2.-1.,0.);n.xy*=mix(.62,1.,T.x);n.z=sqrt(max(.05,1.-dot(n.xy,n.xy)));float cav=mix(mix(.66,.42,T.x),1.,smoothstep(.12,.62,t.z))*mix(1.,.62+.76*t.a,mix(.6,1.,T.x));' +
    'vec3 alb=vec3(.79,.775,.745)*(.91+.13*r)*(.93+.14*az(floor(w/(al*9.))));' +
    'float f=forma(w),tapa=1.-.55*exp(-max(f,0.)/(G.z*1.1+1.));vec3 e=cielo(n.y)*cav*tapa;' +
    'float dia=1.-T.x;if(dia>.01)e+=vec3(1.,.90,.74)*2.1*max(dot(n,SOL),0.)/SOL.z*sombra(w,0.)*mix(.8,1.,cav)*dia;' +
    'vec2 a=1./vec2(textureSize(A,0)),bb=1./vec2(textureSize(B,0));vec3 m1=texture(A,v).rgb,m2=texture(B,v).rgb,m3=texture(E,v).rgb;' +
    'vec2 g=vec2(lum(texture(A,v+vec2(a.x,0.)).rgb-texture(A,v-vec2(a.x,0.)).rgb),lum(texture(A,v+vec2(0.,a.y)).rgb-texture(A,v-vec2(0.,a.y)).rgb))+1.6*vec2(lum(texture(B,v+vec2(bb.x,0.)).rgb-texture(B,v-vec2(bb.x,0.)).rgb),lum(texture(B,v+vec2(0.,bb.y)).rgb-texture(B,v-vec2(0.,bb.y)).rgb));' +
    'g/=length(g)+.02;vec3 l=normalize(vec3(g*1.15,.62));float roce=max(dot(n,l),0.)/l.z;' +
    'float ce=max(f,0.)/G.x;vec3 cerca=(G.w>1.5?color(vec2(0.)):reparte(w))*(exp(-ce*15.)*1.5+exp(-ce*6.)*.55);' +
    'e+=(cerca+m1*1.10+m2*.78+m3*.42)*roce*cav*N.x*T.x;return alb*e;}' +
    'void main(){vec2 w=vec2(v.x*C.x-O.x,O.y-(1.-v.y)*C.y),k=(N.yz-w)/O.z,p1=w+k*G.z;float px=O.w,f=forma(p1),cara=clamp(.5-f/px,0.,1.),m=f,zs=G.z,ya=0.,a=f;vec2 ps=p1;' +
    'if(G.z-G.y>.6&&f<60.)for(int i=1;i<=9;i++){float z=mix(G.z,G.y,float(i)/9.),b=forma(w+k*z);if(b<0.&&ya<.5){ya=1.;zs=mix(G.z,G.y,(float(i)-1.+clamp(a/(a-b+1e-4),0.,1.))/9.);ps=w+k*zs;}m=min(m,b);a=b;}' +
    'float canto=clamp(.5-m/px,0.,1.);vec3 c=cara<1.&&canto<1.?pared(w):vec3(0.);' +
    'if(canto>0.&&cara<1.){vec2 e=vec2(1.2,0.);vec2 n=vec2(forma(ps+e.xy)-forma(ps-e.xy),forma(ps+e.yx)-forma(ps-e.yx));n/=length(n)+1e-4;float t=clamp((zs-G.y)/(G.z-G.y),0.,1.);' +
    'vec3 lz=G.w>1.5?color(vec2(0.)):color(ps),z=vec3(.070,.074,.086)*(cielo(n.y)*(1.2+.8*t)*2.+vec3(1.,.90,.74)*3.2*max(dot(n,SOL.xy),0.)*(1.-T.x))+lz*T.x*(pow(1.-t,2.4)*.30+.018);c=mix(c,z,canto);}' +
    'if(cara>0.){vec3 z;float sol=1.-T.x,tinte=lum(U.yzw);vec3 lz,acr=mix(vec3(.84,.83,.80),U.yzw,smoothstep(.95,.55,tinte));' +
    'if(G.w<.5){lz=color(p1);float b=smoothstep(.010,.018,-f/G.x),h=smoothstep(.0,.10,-f/G.x);z=acr*(cielo(.4)*1.0+vec3(1.,.90,.74)*1.15*sol)+(lz*(1.05+2.3*h)+vec3(1.)*lum(lz)*h*h*.9)*T.x;z=mix(vec3(.07,.074,.086)*(cielo(.5)*1.6+vec3(1.)*sol)+lz*.10*T.x,z,b);}' +
    'else if(G.w<1.5){lz=color(p1);float t=clamp(-f/T.w,0.,1.),r=sqrt(max(0.,1.-(1.-t)*(1.-t)));z=(vec3(.80,.81,.82)*.75+acr*.25)*(cielo(.4)+vec3(1.,.90,.74)*sol*(.35+.65*r))*(.55+.45*r)+(lz*(.9+2.3*t)+vec3(1.)*lum(lz)*smoothstep(.25,.95,t)*2.0)*T.x;z+=vec3(.6)*smoothstep(.62,.95,t)*(1.-T.x)*.35;}' +
    'else{lz=color(vec2(0.));float rr=length(p1)/T.y,tx=clamp(.5-texto(p1)/px,0.,1.),aro=smoothstep(.955,.955+px/T.y,rr);z=acr*(cielo(.4)+vec3(1.,.90,.74)*1.15*sol)+lz*(1.75-.75*rr*rr)*1.25*T.x;z=mix(z,vec3(.012,.014,.02),tx);z=mix(z,vec3(.05,.054,.066)*(cielo(.5)*1.6+vec3(1.)*sol)+lz*.05*T.x,aro);}' +
    'c=mix(c,z,cara);}' +
    'c+=(texture(A,v).rgb*.05+texture(B,v).rgb*.07+texture(E,v).rgb*.09)*N.x*T.x*(G.w>1.5?.14:1.);' +
    'c*=mix(1.,.80+.20*v.y,T.x);c=1.-exp(-c*1.28);c=pow(c,vec3(1./2.2));o=vec4(c+(az(gl_FragCoord.xy)-.5)/170.,1.);}'
};
function programa(k) {
  function sh(t, x) { var y = gl.createShader(t); gl.shaderSource(y, x); gl.compileShader(y); if (!gl.getShaderParameter(y, gl.COMPILE_STATUS)) throw Error(k + ': ' + gl.getShaderInfoLog(y)); return y; }
  var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nout vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p*.5+.5;gl_Position=vec4(p,0.,1.);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, CAB + SH[k])); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), i, a; for (i = 0; i < n; i++) { a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p: p, u: u };
}
function textura(filtro, borde) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, filtro || gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, borde || gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, borde || gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); return t; }
function cuadro(w, h) { var c = { t: textura(), w: Math.max(2, Math.round(w)), h: Math.max(2, Math.round(h)), f: gl.createFramebuffer() }; gl.texImage2D(gl.TEXTURE_2D, 0, medio ? gl.RGBA16F : gl.RGBA8, c.w, c.h, 0, gl.RGBA, medio ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c.t, 0); return c; }
function pasar(p, c, tex, unif) { // un dibujo a pantalla completa en el cuadro c, o en el lienzo
  gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, c ? c.f : null); gl.viewport(0, 0, c ? c.w : lienzo.width, c ? c.h : lienzo.height);
  var i = 0, k; for (k in tex) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); if (p.u[k]) gl.uniform1i(p.u[k], i); i++; }
  for (k in unif) if (p.u[k]) gl['uniform' + unif[k].length + 'fv'](p.u[k], unif[k]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function prender() {
  medio = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  ['pared', 'fuente', 'esfuma', 'escena'].forEach(function (k) { prog[k] = programa(k); });
  gl.bindVertexArray(gl.createVertexArray()); X.S = textura(); X.L = textura(gl.LINEAR_MIPMAP_LINEAR); X.P = textura(gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  var g = innerWidth > 800 ? 2048 : 1024, f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, g, g / 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, X.P, 0);
  pasar(prog.pared, { f: f, w: g, h: g / 2 }, {}, { C: [g, g / 2] }); gl.bindTexture(gl.TEXTURE_2D, X.P); gl.generateMipmap(gl.TEXTURE_2D);
  var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
}
function medir() {
  var r = LUGAR[aca].s.getBoundingClientRect(), t = LUGAR[aca].h.getBoundingClientRect(), dp = Math.min(devicePixelRatio || 1, innerWidth > 800 ? 1.5 : 2, tope);
  if (P && P.w === r.width && P.h === r.height && P.ty === t.top - r.top && DPR === dp) return false;
  DPR = dp; W = r.width; H = r.height; lienzo.width = Math.round(W * DPR); lienzo.height = Math.round(H * DPR);
  P = { w: W, h: H, ty: t.top - r.top, caja: { x: t.left - r.left + t.width / 2, y: t.top - r.top + t.height / 2, w: t.width, h: t.height }, nueva: !P }; X.F = null; return true;
}
function borrones() { // cuatro tamaños de resplandor, según el tamaño de la letra
  var a = 512, k = H / W; if (X.F && X.em === P.em) return; X.em = P.em; X.F = cuadro(a, a * k);
  X.N = [.17, .55, 1.7].map(function (x) { var t = x * P.em / 4, w = Math.min(420, W / t); return [cuadro(w, w * k), cuadro(w, w * k)]; });
}
function dibujar() {
  var a = Math.max(.001, V.sale), T = D.tipos[M.t], em = P.tipo === 2 ? P.R * .62 : P.em, h0 = T.h[0] * em * a, h1 = T.h[1] * em * a, K = [W / 2, H / 2, P.bw * V.zoom, P.bh * V.zoom], O = [P.caja.x, P.caja.y + T.h[1] * em * .2, P.D, 1 / DPR];
  var G = [em, h0, h1, P.tipo], t = [V.n, P.R * V.zoom, P.linea * V.zoom, P.tubo], tex = { S: X.S, L: X.L }, L = D.luces[M.l], c = L.rgb ? [255, 255, 255] : L.c;
  if (sucio) {
    borrones(); pintarLuz(); pasar(prog.fuente, X.F, tex, { C: [W, H], K: K, G: G, T: t, O: O });
    var de = X.F; X.N.forEach(function (n) { pasar(prog.esfuma, n[0], { S: de.t }, { C: [1 / n[0].w, 0] }); pasar(prog.esfuma, n[1], { S: n[0].t }, { C: [0, 1 / n[1].h] }); de = n[1]; }); sucio = false;
  }
  tex.P = X.P; tex.A = X.N[0][1].t; tex.B = X.N[1][1].t; tex.E = X.N[2][1].t;
  pasar(prog.escena, null, tex, { C: [W, H], K: K, G: G, T: t, O: O, N: [T.i * (P.linea ? .62 : 1), P.ojo[0] + V.ex * W * .8, P.ojo[1] + V.ey * H * .8], U: [P.hilada, Math.pow(c[0] / 255, 2.2), Math.pow(c[1] / 255, 2.2), Math.pow(c[2] / 255, 2.2)] });
}
/* ---- movimiento ---- */
function cuadroNuevo(t) {
  pedido = 0; if (!P.lista) return; var dt = Math.min(50, t - (P.antes || t)); P.antes = t; ahora = t; var sigue = false, k = 1 - Math.pow(.004, dt / 1000);
  function va(n, a, v) { var x = a - V[n]; if (Math.abs(x) < .0008) { V[n] = a; return; } V[n] += quieto ? x : x * v; sigue = true; }
  if (dt > 38 && ++lentos > 24 && tope > 2) { tope = 1.15; if (medir()) { acomodar(); P.lista = true; armar(); } }
  if (!entra) entra = t; va('sale', 1, k * 1.2); va('n', M.noche, k); va('ex', mira[0], k * .7); va('ey', mira[1], k * .7); va('zoom', 1, k * 2);
  if (letras.some(function (l) { return ahora - l.desde < 420; }) && !quieto) { sigue = true; sucio = true; } else if (P.parpadeo) sucio = true; P.parpadeo = sigue;
  if (D.luces[M.l].rgb && !quieto && M.noche && visible) { sigue = true; sucio = true; }
  if (V.zoom !== 1) sucio = true;
  dibujar(); if (sigue) anda(); else P.antes = 0;
}
function anda() { if (!pedido && P && P.lista) pedido = requestAnimationFrame(cuadroNuevo); }
/* ---- lo que se elige ---- */
function cargar(F) { // las tipografías llegan después que la página: si todavía no están anunciadas, se vuelve a preguntar
  if (!d.fonts || !d.fonts.load) return Promise.resolve();
  var hasta = Date.now() + 4000, pide = F.w + ' 60px "' + F.f + '"';
  return new Promise(function (listo) { (function va() { d.fonts.load(pide, 'Aañ').then(function (r) { if (r.length || Date.now() > hasta) listo(); else setTimeout(va, 60); }, listo); setTimeout(listo, hasta - Date.now()); })(); });
}
function rotular() { lienzo.setAttribute('aria-label', 'Cartel que dice «' + dice() + '»: ' + D.tipos[M.t].p + ', ' + (M.noche ? 'prendido, ' + D.luces[M.l].n.toLowerCase() : 'de día')); }
function decir() {
  var T = D.tipos[M.t], L = D.luces[M.l], x = M.texto.replace(/\s+/g, ' ').trim();
  raiz.style.setProperty('--luz', L.rgb ? '#ffd9a6' : L.w || 'rgb(' + L.c + ')'); s.classList.toggle('de-dia', !M.noche); d.body.classList.toggle('es-de-dia', !M.noche);
  luces.forEach(function (b, i) { b.setAttribute('aria-pressed', i === M.l); }); hora.setAttribute('aria-checked', !M.noche);
  rotular();
  wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent((x ? D.wa[0].replace('{texto}', x) : D.wa[1]).replace('{tipo}', T.p).replace('{luz}', L.p));
  [].forEach.call(d.querySelectorAll('[data-nombre]'), function (e) { e.textContent = x || D.corto; });
}
function rehacer(todo) { var F = fuente(), yo = ++rehacer.n; if (todo) { P.nueva = true; } decir(); cargar(F).then(function () { if (yo !== rehacer.n) return; armar(); if (todo && !quieto) V.sale = Math.min(V.sale, .25); anda(); }); }
rehacer.n = 0;
function escribir() { var em = P.em; tocado = true; M.texto = campo.value; decir(); if (P.lista) { ahora = performance.now(); armar(); if (!quieto && P.tipo !== 2) V.zoom = Math.max(.72, Math.min(1.4, em / P.em)); anda(); } }
function arrancar() {
  medir(); acomodar(); cargar(fuente()).then(function () { ahora = performance.now(); P.nueva = true; if (!quieto) { V.ex = innerWidth > 800 ? .55 : .4; V.ey = -.12; } armar(); letras.forEach(function (l) { l.desde += 420; }); P.lista = true; s.classList.add('viva'); anda(); });
}
function mudar(i) { // se lleva el lienzo a la otra pared y deja una foto en la que estaba
  if (i === aca || !LUGAR[i] || !P || !P.lista) return;
  var c = LUGAR[aca].p.querySelector('.foto') || LUGAR[aca].p.insertBefore(d.createElement('canvas'), lienzo); c.className = 'foto'; c.width = lienzo.width; c.height = lienzo.height; dibujar(); c.getContext('2d').drawImage(lienzo, 0, 0);
  if (i) { suyo = M; M = tocado ? { t: M.t, l: M.l, f: M.f, texto: M.texto.trim() ? M.texto : D.corto, noche: 1 } : { t: D.final[0], l: D.final[1], f: D.final[2], texto: D.corto, noche: 1 }; } else M = suyo;
  aca = i; LUGAR[aca ? 0 : 1].p.removeChild(lienzo); P = null; medir(); acomodar(); LUGAR[i].p.appendChild(lienzo); mira = [i ? .25 : 0, 0]; V.n = M.noche; V.sale = 1; V.ex = i ? .5 : 0; V.ey = 0; ahora = performance.now(); P.nueva = !!i; rotular();
  var F = fuente(), P0 = P; cargar(F).then(function () { if (P0 !== P) return; ahora = performance.now(); armar(); letras.forEach(function (l) { l.desde = i ? l.desde + 200 : 0; }); P.lista = true; LUGAR[i].s.classList.add('viva'); if (quieto) dibujar(); anda(); });
}
function acomodar() { P.D = Math.max(820, Math.min(1500, W * 1.05)); P.ojo = [W * (W > 800 ? -.16 : -.20), -P.D * .46]; P.hilada = W > 800 ? 17 : 12.5; }
campo.addEventListener('input', escribir); campo.addEventListener('keydown', function (v) { if (v.key === 'Enter') { v.preventDefault(); campo.blur(); } });
tipos.forEach(function (x, i) { x.addEventListener('change', function () { M.t = i; tocado = true; rehacer(true); }); });
luces.forEach(function (b, i) { b.addEventListener('click', function () { M.l = i; tocado = true; if (!M.noche) { M.noche = 1; } decir(); letras.forEach(function (l, k) { l.desde = quieto ? 0 : performance.now() + k * 22 - 90; }); sucio = true; anda(); }); });
aa.addEventListener('click', function () { tocado = true; M.f = (M.f + 1) % 3; aa.dataset.f = M.f; rehacer(true); });
hora.addEventListener('click', function () { M.noche = M.noche ? 0 : 1; if (M.noche) letras.forEach(function (l, k) { l.desde = performance.now() + 380 + k * 45; }); decir(); anda(); });
if (!quieto) {
  if (matchMedia('(hover:hover)').matches) s.addEventListener('pointermove', function (v) { mira = [(v.clientX / innerWidth - .5) * 1.5, -(v.clientY / innerHeight - .5) * .5]; anda(); });
  addEventListener('scroll', function () { if (!P) return; if (aca) { var r = LUGAR[1].s.getBoundingClientRect(); mira = [.25 - r.top / innerHeight * .5, -r.top / innerHeight * .35]; anda(); } else if (scrollY < H) { mira[1] = -scrollY / H * .9; anda(); } }, { passive: true });
}
addEventListener('resize', function () { if (P && medir()) { acomodar(); P.nueva = false; var l = P.lista; P.lista = true; armar(); anda(); } });
if (window.IntersectionObserver) LUGAR.forEach(function (L, i) { new IntersectionObserver(function (x) { if (x[x.length - 1].isIntersecting) { visible = true; mudar(i); anda(); } else if (aca === i) visible = false; }, { rootMargin: i ? '0px 0px -22% 0px' : '0px' }).observe(L.s); });
decir();
try { if (!gl) throw 0; prender(); arrancar(); } catch (e) { if (e) console.warn(e); d.body.classList.add('sin3d'); if (D.quieta) { var foto = d.createElement('picture'); foto.innerHTML = '<source media="(min-width:900px)" srcset="' + D.quieta[1].src + '"><img alt="" src="' + D.quieta[0].src + '">'; lienzo.parentNode.appendChild(foto); } }
window.__cartel = function (o) { if (o.mudar != null) { quieto = true; tocado = !!o.tocado; mudar(o.mudar); return new Promise(function (l) { setTimeout(l, 700); }).then(function () { letras.forEach(function (x) { x.desde = 0; }); ahora = 1e7; V.sale = 1; V.ex = mira[0]; V.ey = mira[1]; sucio = true; dibujar(); gl.finish(); }); } for (var k in o) if (k in M) M[k] = o[k]; tipos[M.t].checked = true; aa.dataset.f = M.f; if (o.texto != null) campo.value = o.texto; decir(); ahora = 1e7; quieto = true; mira = o.mira || mira; return cargar(fuente()).then(function () { P.nueva = true; armar(); letras.forEach(function (l) { l.desde = 0; }); V.sale = 1; V.n = o.n != null ? o.n : M.noche; V.ex = mira[0]; V.ey = mira[1]; V.zoom = 1; sucio = true; dibujar(); gl.finish(); }); };
