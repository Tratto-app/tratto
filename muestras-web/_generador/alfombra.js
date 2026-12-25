// Portada «alfombra»: un rollo de alfombra que se desenrolla hasta los metros que pide el cliente, en el color y el ancho que elija.
// Es una escena en 3D dibujada en vivo: el piso es el fondo de la página, así que a pleno sol tienen que ser del mismo color.
// D = { tejido, ramas: las dos texturas (rojo del tejido = luz, verde = para dónde mira el canutillo), fondo: [r, g, b] del piso,
//       colores: [{ n: «roja», c: [r, g, b], css: variables de la página con ese color }], anchos: [1, 1.5, 2], abre: [color, largo, ancho], tope: 20,
//       wa: «Hola… {color}… {largo}… {ancho}», sin: las dos fotos (celu, compu) para quien no tiene WebGL }
// Medidas en metros: x a lo largo (0 es el comienzo), y para arriba, z a lo ancho (el lado que se ve es el positivo).
var raiz = document.querySelector('.alfombra'), e = raiz.querySelector('.escena'), lienzo = e.querySelector('canvas'), hueco = raiz.querySelector('.hueco'), tirar = e.querySelector('.tirar');
var metros = document.getElementById('metros'), dColor = document.getElementById('d-color'), dLargo = document.getElementById('d-largo'), boton = raiz.querySelector('.btn-wa'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
function lista(q) { return [].slice.call(raiz.querySelectorAll(q)); }
var tonos = lista('.tono'), anchos = lista('.ancho'), T = { c: D.abre[0], l: D.abre[1], a: D.abre[2] };
function num(n) { return String(Math.round(n * 100) / 100).replace('.', ','); }
function enMetros(n) { return num(n) + (n === 1 ? ' metro' : ' metros'); }
function decir() {
  var c = D.colores[T.c], l = Math.round(T.l * 2) / 2; dColor.textContent = c.n; dLargo.textContent = enMetros(l); metros.setAttribute('aria-valuetext', enMetros(l)); metros.style.setProperty('--p', (l - 1) / (D.tope - 1));
  boton.href = boton.href.split('?')[0] + '?text=' + encodeURIComponent(D.wa.replace('{color}', c.n).replace('{largo}', num(l) + ' m').replace('{ancho}', num(D.anchos[T.a]) + ' m'));
}
function pintarPagina() { var r = document.documentElement; Object.keys(D.colores[T.c].css).forEach(function (k) { r.style.setProperty(k, D.colores[T.c].css[k]); }); }
var g = lienzo.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }), anda = function () {}, vuelve = function () {};
tonos.forEach(function (b, i) { b.addEventListener('click', function () { if (i === T.c) return; tonos[T.c].setAttribute('aria-pressed', 'false'); T.c = i; b.setAttribute('aria-pressed', 'true'); mano(); vuelve(); }); });
anchos.forEach(function (b, i) { b.addEventListener('click', function () { anchos[T.a].setAttribute('aria-pressed', 'false'); T.a = i; b.setAttribute('aria-pressed', 'true'); mano(); }); });
metros.addEventListener('input', function () { T.l = +metros.value; mano(); });
lista('[data-mas]').forEach(function (b) { b.addEventListener('click', function () { T.l = Math.min(D.tope, Math.max(1, Math.round(T.l * 2) / 2 + +b.dataset.mas)); metros.value = T.l; mano(); }); });
var toco = false; function mano() { if (!toco) { toco = true; raiz.classList.add('tocado'); } decir(); anda(); }
function sinDibujo() { vuelve = pintarPagina; if (D.sin) lista('.escena img,.escena source').forEach(function (i) { var q = D.sin[i.tagName === 'SOURCE' ? 1 : 0]; if (i.tagName === 'SOURCE') i.srcset = q; else i.src = q; }); }
decir(); if (!g) return sinDibujo();
var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
var FS = ['precision highp float;',
'uniform vec2 R;uniform vec3 Q,O,X,Y,Z,S,C,B;uniform vec4 M;uniform vec2 V;uniform mat3 K;uniform float t,cx,hf;uniform sampler2D T,H,N;',
// M = largo, ancho, radio del rollo, paso de los números; V = escala de las marcas, brillo de la sombra; K lleva el piso a la foto de las ramas
'const float ky=.95,gr=.008,ca=.0165,PI=3.14159265,co_=.030;',
'float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}',
// sombra de las ramas sobre cualquier punto: se lo corre hasta el piso siguiendo al sol
'float ramas(vec3 p){vec2 f=(p.xz-S.xz*(p.y/S.y)-O.xz)/O.y;vec3 k=K*vec3(f,1.);vec2 u=k.xy+vec2(sin(t*.55+k.y*5.)*.006,sin(t*.8+k.x*6.+1.)*.005);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 1.;return texture2D(H,u).r;}',
// sombra del rollo, más blanda cuanto más lejos
'float rollo(vec3 p){vec2 s=vec2(S.x,S.y/ky),v=vec2(M.x-p.x,M.z-p.y/ky);float w=dot(v,s)/dot(s,s);if(w<0.)return 1.;float d=abs(v.x*s.y-v.y*s.x)/length(s),q=.006+.075*w;',
' return max(smoothstep(M.z-q,M.z+q*.8,d),smoothstep(-q,q,abs(p.z+w*S.z)-M.y*.5));}',
'float tapa(vec3 p){float dx=p.x-M.x,o=M.z*M.z/(dx*dx+M.z*M.z);return 1.-o*.80*smoothstep(M.y*.5+M.z*.75,M.y*.5-M.z*.55,abs(p.z));}',
'float caja(vec2 p){vec2 d=abs(p-vec2(M.x*.5,0.))-vec2(M.x*.5,M.y*.5);return length(max(d,0.))+min(max(d.x,d.y),0.);}',
// luz: sol tibio más cielo fresco; a pleno sol el piso queda igual que el fondo de la página
'vec3 luz(float so,float am){return vec3(.50,.465,.41)*so+vec3(.50,.535,.59)*am;}',
'vec3 alfo(vec2 uv,float bo,out float inc){vec3 k=texture2D(T,uv/.33).rgb,k2=texture2D(T,uv/.33*vec2(.37,1.)+vec2(.31,0.)).rgb;float l=mix(k.r,k2.r,.45)*2.;l=1.+(l-1.)*1.25;inc=(k.g-.5)*2.;',
' float gd=.90+.20*ru(uv*vec2(2.1,3.7)+3.);float hilo=1.02+.30*sin(uv.x*430.)*hf;l=mix(l,hilo*1.16*(1.-.30*pow(abs(bo/co_*2.-1.),4.)),step(0.,bo));inc*=step(bo,0.);return C*l*gd*mix(vec3(1.),vec3(1.06,1.03,1.03),step(0.,bo));}',
'void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec3 d=normalize(Z*Q.z+X*(px.x-Q.x)-Y*(px.y-Q.y));',
' float tp=-O.y/d.y;vec3 P=O+d*tp;float fx=tp/Q.z,fp=fx/mix(-d.y,1.,.4);',
// ---- piso
' float so=ramas(P),sr=rollo(P),at=tapa(P);vec2 co=P.xz+S.xz*(gr/S.y);float dc=caja(P.xz),sl=smoothstep(-.003-fp*.5,.003+fp*.5,caja(co));',
' vec3 c=B*luz(so*sr*sl,at*(1.-.20*exp(-max(dc,0.)/.020)));',
' c*=mix(vec3(1.),C/max(max(C.r,C.g),C.b)*.55+.45,.20*exp(-max(dc,0.)/.16)*so);',
// marcas de los metros, pintadas en el piso
' {float e=V.x,zc=P.z-M.y*.5,n=floor(P.x+.5),fr=abs(P.x-n);float ma=smoothstep(fp*.7+.011*e,.011*e-fp*.3,fr)*smoothstep(.10*e-fp,.10*e+fp,zc)*smoothstep(.34*e+fp,.34*e-fp,zc);',
'  float tn=floor(P.x/M.w+.5)*M.w;vec2 w=vec2((P.x-tn)/e/1.30+.5,(zc/e-.46)/.56);if(tn>.5&&tn<20.5&&w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)ma=max(ma,texture2D(N,vec2((mod(tn-1.,5.)+w.x)/5.,(floor((tn-1.)/5.)+w.y)/4.)).r);',
'  if(n<.5||n>20.5)ma=0.;c=mix(c,c*vec3(.36,.33,.32),ma*V.y*smoothstep(M.x+.7,M.x+.15,P.x)*step(.5,P.x));}',
// ---- alfombra tendida
' float ta=(gr-O.y)/d.y;vec3 A=O+d*ta;float ar=min(min(A.x,M.x-A.x+.02),M.y*.5-abs(A.z)),cob=smoothstep(-fp*.5,fp*.5,ar);',
' if(cob>0.){float bo=co_-min(A.x,M.y*.5-abs(A.z)),inc;vec2 uv=A.xz;if(bo>0.&&A.x<M.y*.5-abs(A.z))uv=uv.yx;vec3 k=alfo(uv,bo,inc);',
'  float ond=(ru(vec2(A.x*1.7,A.z*1.1)+cx)-.5)*.10+(ru(vec2(A.x*4.3,A.z*.9)+9.)-.5)*.05;vec3 n=normalize(vec3(ond,1.,inc*.55));',
'  float l=max(dot(n,S),0.)/S.y;float sa=ramas(A)*rollo(A);float fz=pow(1.+dot(n,d),3.);vec3 q=k*luz(l*sa,tapa(A)*(.94+.06*n.y))*(1.+fz*.45);q*=1.-.34*smoothstep(.0045+fp*.4,.0,abs(bo));c=mix(c,q,cob);}',
// ---- rollo
' vec2 o=vec2(O.x-M.x,O.y/ky-M.z),v=vec2(d.x,d.y/ky);float a=dot(v,v),b=dot(o,v),di=b*b-a*(dot(o,o)-M.z*M.z);float mn=length(o-v*(b/a)),pw=fx*1.1;',
' if(mn<M.z+pw){float h=sqrt(max(di,0.)),t1=(-b-h)/a,z1=O.z+t1*d.z;float la=-sign(d.z);float dentro=M.y*.5-abs(z1),lejos=step(z1*la,0.);',
'  if(dentro>-fx*lejos){vec2 q=o+v*t1;vec3 n=normalize(vec3(q.x,q.y/ky,0.));vec3 p=O+d*t1;float fi=atan(q.x,-q.y);fi+=fi<0.?2.*PI:0.;float bo=co_-dentro,inc;vec3 k=alfo(vec2(M.x+fi*M.z,z1),bo,inc);n=normalize(n+vec3(0.,0.,inc*.45));',
'   float l=max(dot(n,S),0.)*1.12,cie=.5+.5*n.y;vec3 re=mix(B*.62,C*1.05,smoothstep(.15,-.35,n.x))*(1.-cie)*(.35+.65*smoothstep(-M.z,M.z*.2,q.y));float fz=pow(clamp(1.+dot(n,d),0.,1.),3.);',
'   vec3 s=k*(vec3(.56,.52,.46)*l*ramas(p)+vec3(.46,.50,.56)*(.30+.70*cie)+re*.55)*(1.+fz*.55);s*=.45+.55*smoothstep(-M.z,-M.z*.55,q.y);c=mix(c,s,smoothstep(M.z+pw*.5,M.z-pw*.5,mn)*mix(1.,smoothstep(-fx,fx,dentro),lejos));}',
// punta del rollo: las vueltas de la alfombra
'  else{float tc=(la*M.y*.5-O.z)/d.z;vec2 q=o+v*tc;float rr=length(q);if(rr<M.z+pw&&tc>0.){vec3 p=O+d*tc;float fi=atan(q.x,-q.y);fi+=fi<0.?2.*PI:0.;float m=(M.z-rr)/ca-fi/(2.*PI);float fm=fract(m),ho=smoothstep(cx,cx-.012,rr);',
'    float pf=fx*1.6/ca,su=smoothstep(.0,.30+pf*.3,fm)*smoothstep(1.,.74-pf*.3,fm);su=mix(su,.62,smoothstep(.35,1.1,pf));float hl=.86+.22*sin(fi*rr*900.)*smoothstep(1.,.3,fx*900.);',
'    vec3 n=normalize(vec3(q/max(rr,.001)*(fm<.5?.5:-.35)*(1.-ho),1.4)).xyz;n=vec3(n.x,n.y,n.z*la);float l=max(dot(n,S),0.)*1.1,cie=.5+.5*n.y;',
'    vec3 s=C*(.16+1.10*su)*hl*(vec3(.56,.52,.46)*l*ramas(p)+vec3(.46,.50,.56)*(.62+.5*cie)*(.62+.38*smoothstep(-M.z,M.z*.4,q.y))+B*.26*smoothstep(M.z,-M.z,q.y));',
'    vec3 hu=C*(.05+.20*smoothstep(.2,-1.,q.y/max(cx,.01))+.10*smoothstep(.75,1.,rr/cx));s=mix(s,hu,ho);c=mix(c,s,tc<-b/a?1.:smoothstep(M.z+pw*.5,M.z-pw*.5,rr));}}}',
' c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(az(px+fract(t))-.5)*.008;gl_FragColor=vec4(c,1.);}'].join('\n');
function compila(tipo, txt) { var x = g.createShader(tipo); g.shaderSource(x, txt); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }
var pr = g.createProgram(), U = {};
try { g.attachShader(pr, compila(g.VERTEX_SHADER, VS)); g.attachShader(pr, compila(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return sinDibujo(); } catch (x) { return sinDibujo(); }
g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(g.getAttribLocation(pr, 'a')); g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
['R', 'Q', 'O', 'X', 'Y', 'Z', 'S', 'C', 'B', 'M', 'V', 'K', 't', 'cx', 'hf', 'T', 'H', 'N'].forEach(function (n) { U[n] = g.getUniformLocation(pr, n); });
g.uniform1i(U.T, 0); g.uniform1i(U.H, 1); g.uniform1i(U.N, 2);
var ani = g.getExtension('EXT_texture_filter_anisotropic');
function textura(n, im, repite) {
  g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); g.generateMipmap(g.TEXTURE_2D); var w = repite ? g.REPEAT : g.CLAMP_TO_EDGE;
  [[g.TEXTURE_WRAP_S, w], [g.TEXTURE_WRAP_T, w], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (x) { g.texParameteri(g.TEXTURE_2D, x[0], x[1]); });
  if (ani) g.texParameterf(g.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, g.getParameter(ani.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}
function numeros() {
  var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 512; x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#fff'; x.font = '600 92px ' + getComputedStyle(raiz.querySelector('h1')).fontFamily; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (var n = 0; n < 20; n++) x.fillText(String(n + 1), (n % 5 + .5) * 204.8, (Math.floor(n / 5) + .5) * 128 + 4); textura(2, c);
}
// ---------- Cámara: mira en diagonal; se aleja a medida que la alfombra crece ----------
var W = 0, H = 0, compu = false, dpr = 1, foco = 1, cam, centro = [0, 0], rec = { x0: 0, y0: 0, x1: 1, y1: 1 }, dir = {};
function punto(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
function esc(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function mira(az, el) { var ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el); dir = { X: [sa, 0, ca], Z: [ce * ca, -se, -ce * sa], Y: [se * ca, ce, -se * sa], F: [ca, 0, -sa] }; }
function ve(o, p) { var v = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], z = esc(v, dir.Z); return [centro[0] + foco * esc(v, dir.X) / z, centro[1] - foco * esc(v, dir.Y) / z]; }
function piso(o, q) { var d = [0, 1, 2].map(function (i) { return dir.Z[i] * foco + dir.X[i] * (q[0] - centro[0]) - dir.Y[i] * (q[1] - centro[1]); }), t = -o[1] / d[1]; return [o[0] + d[0] * t, o[2] + d[2] * t]; }
function radio(l) { return Math.sqrt(.0080 + (24 - l) * .0118 / Math.PI); }
function parte(l) { return .50 + .50 * (1 - Math.exp(-(l - 1) / 4.6)); }
function rayo(q) { return [0, 1, 2].map(function (i) { return dir.Z[i] + (dir.X[i] * (q[0] - centro[0]) - dir.Y[i] * (q[1] - centro[1])) / foco; }); }
// la punta más cercana queda fija abajo a la izquierda y se busca a qué distancia entra todo
function encuadra(l, w) {
  var r = radio(l), p0 = [0, 0, w / 2], P = [p0, [0, 0, -w / 2], [l + r, 0, w / 2], [l + r, 0, -w / 2], [l, 2 * r, w / 2], [l, 2 * r, -w / 2], [l + r, r, w / 2], [l + r, r, -w / 2]], f = parte(l), rw = (rec.x1 - rec.x0) * f, rh = (rec.y1 - rec.y0) * f, corre = 0, o, b;
  function prueba(z) { var d = rayo([rec.x0 + corre, rec.y1]); o = [p0[0] - d[0] * z, p0[1] - d[1] * z, p0[2] - d[2] * z]; b = [1e9, 1e9, -1e9, -1e9]; P.forEach(function (p) { var q = ve(o, p); b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])]; }); return Math.max((b[2] - b[0]) / rw, (b[3] - b[1]) / rh); }
  for (var v = 0; v < 4; v++) { var a = .4, c = 60; for (var i = 0; i < 22; i++) { var m = Math.sqrt(a * c); if (prueba(m) > 1) a = m; else c = m; } corre += rec.x0 - b[0]; }
  return { O: o, r: r, b: b, x: ve(o, [l, r, w / 2])[0], l: l };
}
function lin(c) { return c.map(function (v) { return Math.pow(v / 255, 2.2); }); }
var l = 2, w = D.anchos[T.a], tinta = lin(D.colores[T.c].c), piso0 = lin(D.fondo), seg = 0, nitido = 1, lentos = 0;
function medir() {
  W = e.clientWidth; H = e.clientHeight; compu = W >= 900; if (!W || !H) return;
  dpr = Math.max(1.5, Math.min(window.devicePixelRatio || 1, 2)); dpr = Math.min(dpr, Math.sqrt(2.6e6 / (W * H))) * nitido; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); g.viewport(0, 0, lienzo.width, lienzo.height); g.uniform2f(U.R, lienzo.width, lienzo.height);
  var q = hueco.getBoundingClientRect(), b = e.getBoundingClientRect(), x0 = q.left - b.left, y0 = q.top - b.top, rw = q.width, rh = q.height; rec = { x0: x0, y0: y0, x1: x0 + rw, y1: y0 + rh }; centro = [x0 + rw / 2, y0 + rh / 2];
  mira((compu ? 47 : 40) * Math.PI / 180, (compu ? 31 : 36) * Math.PI / 180); foco = compu ? 1.24 * Math.max(rw, rh * 1.2) : 1.72 * Math.max(rw, rh * 1.15);
  // el sol viene de atrás a la derecha, y las ramas también: su foto se apoya en tres puntos de la pantalla
  var h = [dir.X[0] * .90 + dir.F[0] * .44, dir.X[2] * .90 + dir.F[2] * .44], n = Math.hypot(h[0], h[1]), el = 40 * Math.PI / 180; g.uniform3f(U.S, h[0] / n * Math.cos(el), Math.sin(el), h[1] / n * Math.cos(el));
  var F = (compu ? [[.02, -.02], [1.14, -.06], [-.10, 1.20]] : [[.02, .06], [1.24, .06], [-.10, 1.36]]).map(function (p) { return piso([0, 1, 0], [x0 + p[0] * rw, y0 + p[1] * rh]); });
  var ux = F[1][0] - F[0][0], uz = F[1][1] - F[0][1], vx = F[2][0] - F[0][0], vz = F[2][1] - F[0][1], de = ux * vz - uz * vx; g.uniformMatrix3fv(U.K, false, [vz / de, -uz / de, 0, -vx / de, ux / de, 0, (-F[0][0] * vz + F[0][1] * vx) / de, (F[0][0] * uz - F[0][1] * ux) / de, 1]);
}
function dibuja() {
  var c = encuadra(l, w), k = c.O[1]; cam = c;
  g.uniform3f(U.Q, centro[0] * dpr, centro[1] * dpr, foco * dpr); g.uniform3fv(U.O, c.O); g.uniform3fv(U.X, dir.X); g.uniform3fv(U.Y, dir.Y); g.uniform3fv(U.Z, dir.Z); g.uniform3fv(U.C, tinta); g.uniform3fv(U.B, piso0);
  g.uniform4f(U.M, l, w, c.r, l <= 6.6 ? 1 : l <= 11 ? 2 : 5); g.uniform2f(U.V, k * (compu ? .080 : .10), .66); g.uniform1f(U.t, quieto ? 1 : seg); g.uniform1f(U.cx, .075); g.uniform1f(U.hf, Math.min(1, Math.max(0, foco * dpr / Math.hypot(c.O[0] - l / 2, c.O[1], c.O[2]) / 420 - .35))); g.drawArrays(g.TRIANGLES, 0, 3);
  var t = ve(c.O, [l, 2 * c.r, 0]), u = ve(c.O, [l, 2 * c.r, -w / 2]); tirar.style.transform = 'translate(' + Math.min(t[0], W - 92) + 'px,' + (Math.min(t[1], u[1]) - 6) + 'px)';
}
// ---------- Movimiento ----------
var ultimo = 0, antes = 0, corre = 0, seVe = true, listo = false, guarda = false, tiro = null;
function paso(ahora) {
  corre = 0; if (!listo || !seVe) return; var dt = Math.min(.05, (ahora - antes) / 1000 || .016);
  // si el teléfono no llega, se dibuja con menos detalle en lugar de trabarse
  if (ahora - antes > 45 && ahora - antes < 400) { if (++lentos > 14 && nitido > .5) { nitido *= .78; lentos = 0; medir(); } } else if (lentos) lentos -= .5;
  if (ahora - antes >= 15) {
    antes = ahora; seg += dt; var a = D.anchos[T.a], m = guarda ? .45 : T.l;
    if (quieto) { l = m; w = a; } else { l += (m - l) * (1 - Math.exp(-dt * (guarda ? 13 : tiro ? 22 : 6.5))); w += (a - w) * (1 - Math.exp(-dt * 9)); if (Math.abs(m - l) < .002) l = m; if (Math.abs(a - w) < .001) w = a; }
    if (guarda && l < .75) { guarda = false; tinta = lin(D.colores[T.c].c); pintarPagina(); decir(); }
    dibuja();
  }
  if (guarda || l !== T.l || w !== D.anchos[T.a] || (!quieto && ahora - ultimo < 24000)) corre = requestAnimationFrame(paso);
}
anda = function () { ultimo = performance.now(); if (!corre && listo) { antes = Math.min(antes || ultimo, ultimo); corre = requestAnimationFrame(paso); } };
// otro color: el rollo se guarda y vuelve a salir pintado
vuelve = function () { if (quieto) { tinta = lin(D.colores[T.c].c); pintarPagina(); } else guarda = true; anda(); };
// se agarra el rollo y se tira: el largo es el que deja al rollo abajo del dedo
e.addEventListener('pointerdown', function (v) { if (v.button || !listo) return; var y = v.clientY - e.getBoundingClientRect().top; if (y < rec.y0 - 30 || y > rec.y1 + 30) return; tiro = { x: v.clientX, de: cam.x, id: v.pointerId, va: false }; });
window.addEventListener('pointermove', function (v) {
  if (!tiro || v.pointerId !== tiro.id) return; var dx = v.clientX - tiro.x; if (!tiro.va && Math.abs(dx) < 6) return; if (!tiro.va) { tiro.va = true; tiro.x = v.clientX; dx = 0; raiz.classList.add('tirando'); }
  var a = 1, b = D.tope, x = tiro.de + dx; for (var i = 0; i < 12; i++) { var m = (a + b) / 2; if (encuadra(m, w).x < x) a = m; else b = m; } T.l = a < 1.02 ? 1 : b > D.tope - .05 ? D.tope : a; metros.value = T.l; mano();
});
['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (!tiro) return; if (tiro.va) { T.l = Math.round(T.l * 2) / 2; metros.value = T.l; mano(); } tiro = null; raiz.classList.remove('tirando'); }); });
function suave(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
function muestra() { var fin = D.abre[1], t0 = performance.now() + 450; T.l = 2; decir(); (function f() { if (toco) return; var k = Math.max(0, Math.min(1, (performance.now() - t0) / 2300)); T.l = 2 + (fin - 2) * suave(k); metros.value = T.l; l = T.l; decir(); anda(); if (k < 1) requestAnimationFrame(f); else raiz.classList.add('mostro'); })(); }
var a = new Image(), b = new Image(), faltan = 2;
a.onload = b.onload = function () {
  if (--faltan) return; g.pixelStorei(g.UNPACK_ALIGNMENT, 1); textura(0, a, true); textura(1, b); numeros(); if (document.fonts) document.fonts.ready.then(function () { numeros(); if (listo) dibuja(); });
  listo = true; if (quieto) l = T.l; medir(); dibuja(); raiz.classList.add('viva');
  if ('ResizeObserver' in window) new ResizeObserver(function () { medir(); dibuja(); anda(); }).observe(e);
  new IntersectionObserver(function (v) { seVe = v[0].isIntersecting; document.documentElement.classList.toggle('arriba', v[0].intersectionRatio > .3); if (seVe) anda(); }, { threshold: [.08, .3] }).observe(e);
  if (!quieto) muestra(); else raiz.classList.add('mostro'); anda();
};
lienzo.addEventListener('webglcontextlost', function () { listo = false; raiz.classList.remove('viva'); });
a.src = D.tejido; b.src = D.ramas;
window.__alfombra = function (x, y, i) { toco = true; T.l = l = x; w = y; if (i !== undefined) { T.c = i; tinta = lin(D.colores[i].c); pintarPagina(); } decir(); medir(); dibuja(); return cam; };
