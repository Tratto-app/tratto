// La portada «molde»: una lámina de plástico caliente baja sobre un molde, el vacío le da la forma y el exhibidor se llena de productos.
// Todo se dibuja con WebGL2, sin librerías. Medidas en centímetros; x a la derecha, y hacia arriba, z hacia quien mira.
function moldeadora(lienzo, alCalor) {
  var g = lienzo.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!g) return null;
  var PROD = {   // hueco (medio ancho, medio fondo, forma), profundidad, paso, alturas y tipo de frente
    labial: { rx: 1.12, rz: 1.12, n: 2, prof: 2.4, paso: [3.3, 3.3], alto: [2.7, .62], alto_p: 7.4 },
    esmalte: { rx: 1.62, rz: 1.62, n: 4.5, prof: 1.5, paso: [4.3, 4.5], alto: [2.2, 1.7], escalon: 1, alto_p: 7.3 },
    lapiz: { rx: .62, rz: .62, n: 2, prof: 3.1, paso: [2.35, 2.6], alto: [3.6, .7], alto_p: 13.2 },
    shampoo: { rx: 3.1, rz: 2.0, n: 2.6, prof: 1.5, paso: [7.4, 5.8], alto: [2.2, 2.2], escalon: 1, alto_p: 15.5 },
    crema: { rx: 3.0, rz: 3.0, n: 2, prof: 1.15, paso: [7.1, 7.1], alto: [1.9, .75], alto_p: 4.3 }
  };
  var TINTAS = ['#D7263D', '#F46197', '#FF8552', '#7D5BA6', '#3FA7D6', '#59CD90', '#F2C9B8', '#8A1538', '#FAC05E', '#2E4057'];

  // ---- cuentas
  function lin(h) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); }
  function por(a, b) { var r = new Float32Array(16), i, j, k; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { var s = 0; for (k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; r[i * 4 + j] = s; } return r; }
  function uni(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function pun(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function sua(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  // ---- la pieza: cada vértice lleva posición final, normal, sombra, si se recorta, demora del vacío y altura con el hueco tapado
  function pieza(tipo, filas, cols) {
    var P = PROD[tipo], v = [], ind = [], px = P.paso[0], pz = P.paso[1], X = cols * px / 2, Z = filas * pz / 2, esc = P.escalon, sube = P.alto[1], h0 = P.alto[0], inc = esc ? 0 : Math.atan(sube / pz * 1.0), LB = .32, ALA = .7;
    var alto = function (z) {   // perfil de costado: rampa o escalones (z = Z es el frente)
      var f = (Z - z) / pz; if (!esc) return h0 + sube * f;
      var k = Math.max(0, Math.min(filas - 1, Math.floor(f + .5) - (f + .5 === Math.floor(f + .5) ? 0 : 0))), y = h0, i; for (i = 1; i < filas; i++) y += sube * sua((f - i) / .13 + .5); return y;
    };
    var inclina = function (z) { return (alto(z - .01) - alto(z + .01)) / .02; };   // cuánto sube hacia el fondo
    var pon = function (x, y, z, n, ao, suelto, tarda, tapa) { v.push(x, y, z, n[0], n[1], n[2], ao, suelto, tarda, tapa === undefined ? y : tapa); return v.length / 10 - 1; };
    var aro = function (a, b, m, cierra) { for (var i = 0; i < (cierra ? m : m - 1); i++) { var c = (i + 1) % m; ind.push(a + i, b + i, a + c, a + c, b + i, b + c); } };
    var ca = Math.cos(inc), sa = Math.sin(inc), U = [1, 0, 0], V = [0, -sa, ca], N = [0, ca, sa], K = 11, r, c, i, j;
    // los huecos, uno por celda
    for (r = 0; r < filas; r++) for (c = 0; c < cols; c++) {
      var cx = (c - (cols - 1) / 2) * px, cz = Z - (r + .5) * pz, cy = esc ? h0 + sube * r : alto(cz), hz = pz / 2 / ca, borde = [], m = K * 4, dem = .25 + .5 * Math.abs(cx) / (X + .1) * .6 + r / filas * .25;
      if (esc) hz = pz / 2 * (1 - .13);
      for (i = 0; i < K; i++) borde.push([-px / 2 + px * i / K, hz]); for (i = 0; i < K; i++) borde.push([px / 2, hz - 2 * hz * i / K]); for (i = 0; i < K; i++) borde.push([px / 2 - px * i / K, -hz]); for (i = 0; i < K; i++) borde.push([-px / 2, -hz + 2 * hz * i / K]);
      var punto = borde.map(function (q) { var a = Math.atan2(q[1], q[0]), co = Math.cos(a), se = Math.sin(a), R = Math.pow(Math.pow(Math.abs(co / P.rx), P.n) + Math.pow(Math.abs(se / P.rz), P.n), -1 / P.n), x = R * co, z = R * se, gx = Math.pow(Math.abs(x / P.rx), P.n - 1) / P.rx * Math.sign(x), gz = Math.pow(Math.abs(z / P.rz), P.n - 1) / P.rz * Math.sign(z), l = Math.hypot(gx, gz); return [x, z, gx / l, gz / l]; });
      var en = function (a, b, w, n, ao) { var y = cy + a * U[1] + b * V[1] + w * N[1]; return pon(cx + a + w * N[0], y, cz + b * V[2] + w * N[2], uni([n[0] * U[0] + n[1] * V[0] + n[2] * N[0], n[0] * U[1] + n[1] * V[1] + n[2] * N[1], n[0] * U[2] + n[1] * V[2] + n[2] * N[2]]), ao, 0, dem, cy + b * V[1] - .04); };
      var aros = [], anillo = function (f) { var a = v.length / 10; for (var i = 0; i < m; i++) f(i); aros.push(a); };
      anillo(function (i) { en(borde[i][0], borde[i][1], 0, [0, 0, 1], 1); });
      for (j = 0; j <= 4; j++) (function (fi) { anillo(function (i) { var p = punto[i], d = .24 * (1 - Math.sin(fi)); en(p[0] + p[2] * d, p[1] + p[3] * d, -.24 * (1 - Math.cos(fi)), [-p[2] * Math.sin(fi), -p[3] * Math.sin(fi), Math.cos(fi)], 1 - .2 * Math.sin(fi)); }); })(j / 4 * Math.PI / 2);
      [.35, .75].forEach(function (t) { anillo(function (i) { var p = punto[i], w = -.24 - (P.prof - .5) * t, d = .05 * t; en(p[0] - p[2] * d, p[1] - p[3] * d, w, [-p[2], -p[3], .06], .8 - .5 * t); }); });
      for (j = 0; j <= 3; j++) (function (fi) { anillo(function (i) { var p = punto[i], d = .08 + .26 * (1 - Math.cos(fi)); en(p[0] - p[2] * d, p[1] - p[3] * d, -P.prof + .26 * (1 - Math.sin(fi)), [-p[2] * Math.cos(fi), -p[3] * Math.cos(fi), Math.sin(fi)], .3 + .06 * j); }); })(j / 3 * Math.PI / 2);
      var ce = en(0, 0, -P.prof, [0, 0, 1], .5); for (j = 0; j < aros.length - 1; j++) aro(aros[j + 1], aros[j], m, 1); var ul = aros[aros.length - 1]; for (i = 0; i < m; i++) ind.push(ce, ul + i, ul + (i + 1) % m);
    }
    // los frentes de los escalones
    if (esc) for (r = 1; r < filas; r++) { var a0 = v.length / 10, w = 9; for (j = 0; j < w; j++) { var z = Z - (r - .13 / 2 + .13 * j / (w - 1)) * pz; [-X, X].forEach(function (x) { pon(x, alto(z), z, uni([0, 1, inclina(z)]), .7 + .3 * j / (w - 1), 0, .3); }); } for (j = 0; j < w - 1; j++) { i = a0 + j * 2; ind.push(i, i + 1, i + 2, i + 2, i + 1, i + 3); } }
    if (esc) [[Z, Z - .065 * pz], [-Z + .065 * pz, -Z]].forEach(function (q) { var i = v.length / 10, n = [0, 1, 0]; pon(-X, alto(q[0]), q[0], n, 1, 0, .3); pon(X, alto(q[0]), q[0], n, 1, 0, .3); pon(-X, alto(q[1]), q[1], n, 1, 0, .3); pon(X, alto(q[1]), q[1], n, 1, 0, .3); ind.push(i, i + 1, i + 2, i + 2, i + 1, i + 3); });
    // el contorno: borde redondeado, pared, pie y la lámina que sobra
    var M = .55, Rc = 1.1, con = [], zs = [], lado = function (s) { zs.forEach(function (z) { con.push([s * X, z, s * (X + M), z, s, 0]); }); };
    if (esc) { for (r = 0; r <= filas; r++) for (j = 0; j < (r && r < filas ? 9 : 1); j++) zs.push(Z - (r && r < filas ? r - .065 + .13 * j / 8 : r) * pz); } else for (j = 0; j <= 6; j++) zs.push(Z - 2 * Z * j / 6);
    var esquina = function (sx, sz, a, b) { for (var i = 1; i < 10; i++) { var t = a + (b - a) * i / 10, co = Math.cos(t), se = Math.sin(t), q = M; con.push([sx * X, sz * Z, sx * X + co * q, sz * Z + se * q, co, se]); } };
    for (j = 0; j <= 8; j++) con.push([-X + 2 * X * j / 8, Z, -X + 2 * X * j / 8, Z + M, 0, 1]); esquina(1, 1, Math.PI / 2, 0); lado(1); esquina(1, -1, 0, -Math.PI / 2);
    for (j = 0; j <= 8; j++) con.push([X - 2 * X * j / 8, -Z, X - 2 * X * j / 8, -Z - M, 0, -1]); esquina(-1, -1, -Math.PI / 2, -Math.PI); zs.reverse(); lado(-1); esquina(-1, 1, Math.PI, Math.PI / 2);
    var mc = con.length, an = [], FX = X + 5.2, FZ = Z + 5.2, ring = function (f) { var a = v.length / 10; con.forEach(f); an.push(a); };
    var arriba = function (z) { z = Math.max(-Z, Math.min(Z, z)); return uni([0, 1, inclina(Math.max(-Z + .02, Math.min(Z - .02, z)))]); }, yb = function (q) { return esc ? alto(Math.max(-Z, Math.min(Z, q[3]))) : alto(q[3]); };
    ring(function (q) { var x = q[0] - q[4] * .07, z = q[1] - q[5] * .07; pon(x, alto(z) - .002, z, arriba(z), 1, 0, .2); });
    for (j = 0; j <= 5; j++) (function (fi) { ring(function (q) { var n = arriba(q[3]), s = Math.sin(fi), co = Math.cos(fi); pon(q[2] + q[4] * LB * s, yb(q) - LB * (1 - co), q[3] + q[5] * LB * s, uni([n[0] * co + q[4] * s, n[1] * co + .04 * s, n[2] * co + q[5] * s]), 1, 0, .2); }); })(j / 5 * Math.PI / 2);
    [.5, 1].forEach(function (t) { ring(function (q) { var Y = yb(q) - LB, y = .3 + (Y - .3) * (1 - t), d = LB + .05 * (Y - y); pon(q[2] + q[4] * d, y, q[3] + q[5] * d, uni([q[4], .06, q[5]]), 1 - .38 * t, 0, .15); }); });
    for (j = 1; j <= 3; j++) (function (fi) { ring(function (q) { var d = LB + .05 * (yb(q) - LB - .3) + .3 * (1 - Math.cos(fi)); pon(q[2] + q[4] * d, .3 * (1 - Math.sin(fi)), q[3] + q[5] * d, uni([q[4] * Math.cos(fi), Math.sin(fi), q[5] * Math.cos(fi)]), .62 + .1 * j, 0, .1); }); })(j / 3 * Math.PI / 2);
    var bd = function (q) { return LB + .05 * (yb(q) - LB - .3) + .3; };
    ring(function (q) { pon(q[2] + q[4] * (bd(q) + ALA), .0, q[3] + q[5] * (bd(q) + ALA), [0, 1, 0], 1, 0, 0); }); var corta = an.length;
    ring(function (q) { pon(q[2] + q[4] * (bd(q) + ALA), .0, q[3] + q[5] * (bd(q) + ALA), [0, 1, 0], 1, 1, 0); });
    ring(function (q) { var x = q[2] + q[4] * 9, z = q[3] + q[5] * 9; if (q[4] && q[5]) { x = Math.abs(q[4]) > .5 ? Math.sign(q[4]) * FX : q[2] + q[4] * 12; z = Math.abs(q[5]) > .5 ? Math.sign(q[5]) * FZ : q[3] + q[5] * 12; } x = Math.max(-FX, Math.min(FX, x)); z = Math.max(-FZ, Math.min(FZ, z)); pon(x, 0, z, [0, 1, 0], 1, 1, 0); });
    for (j = 0; j < an.length - 1; j++) if (j !== corta - 1) aro(an[j], an[j + 1], mc, 1);
    // dónde va cada producto
    var lugares = [], cel = K * 4; for (r = 0; r < filas; r++) for (c = 0; c < cols; c++) { var zc = Z - (r + .5) * pz, yc = esc ? h0 + sube * r : alto(zc), w0 = -P.prof + .02; lugares.push([(c - (cols - 1) / 2) * px, yc + w0 * N[1], zc + w0 * N[2], c, r]); }
    var tope = alto(-Z);
    return { cel: cel, con: mc, v: new Float32Array(v), i: new Uint32Array(ind), marco: [FX, FZ], inc: inc, lugares: lugares, medio: [X + 1.6, Z + 1.6], tope: tope, caja: [2 * X + 3.4, tope + P.alto_p - P.prof, 2 * Z + 3.4] };
  }

  // ---- los productos: siluetas torneadas, sin marca. Cada tramo es [radio, altura, parte]; parte 0 = tinta, 1 = cuerpo, 2 = metal
  var SIL = {
    labial: [[[0, 0], [.92, 0], [.98, .06], [.98, 3.3], [.92, 3.36]], 1, [[.9, 3.3], [.9, 4.5], [.86, 4.56], [.7, 4.56]], 2, [[.68, 4.5], [.68, 6.3], [.6, 6.7], [.38, 7], [0, 7.05]], 0],
    esmalte: [[[0, 0], [1.3, 0], [1.42, .12], [1.42, 2.5], [1.3, 2.85], [.7, 3.15], [.6, 3.2]], 0, [[.6, 3.1], [.72, 3.2], [.76, 3.3], [.68, 6.9], [.6, 7.05], [0, 7.05]], 1],
    lapiz: [[[0, 0], [.47, 0], [.47, 10.4]], 0, [[.47, 10.4], [.17, 12.2]], 3, [[.17, 12.2], [.04, 12.95], [0, 13]], 0],
    shampoo: [[[0, 0], [1.75, 0], [1.9, .18], [1.9, 10.4], [1.75, 11.2], [1.2, 12], [.9, 12.2]], 0, [[.9, 12.1], [1.02, 12.2], [1.02, 14], [.94, 14.15], [0, 14.15]], 1],
    crema: [[[0, 0], [2.6, 0], [2.75, .14], [2.75, 2.1], [2.6, 2.3]], 1, [[2.72, 2.25], [2.82, 2.36], [2.82, 3.9], [2.7, 4.04], [0, 4.04]], 0]
  };
  function torno(tipo) {
    var S = SIL[tipo], v = [], ind = [], m = 30, s, i, j, est = tipo === 'shampoo' ? 1.42 : 1;
    for (s = 0; s < S.length; s += 2) { var p = S[s], parte = S[s + 1];
      for (j = 0; j < p.length - 1; j++) { var a = p[j], b = p[j + 1], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l, k = v.length / 7;
        var nn = function (q) { var o = p[q - 1], u = p[q], w = p[q + 1], t = [0, 0]; [[o, u], [u, w]].forEach(function (x) { if (!x[0] || !x[1]) return; var r = x[1][0] - x[0][0], y = x[1][1] - x[0][1], h = Math.hypot(r, y) || 1; if ((y / h) * nr + (-r / h) * ny > .45) { t[0] += y / h; t[1] += -r / h; } }); var h = Math.hypot(t[0], t[1]) || 1; return [t[0] / h, t[1] / h]; };
        var na = nn(j), nb = nn(j + 1);
        for (i = 0; i <= m; i++) { var t = i / m * 2 * Math.PI, c = Math.cos(t), e = Math.sin(t); [[a, na], [b, nb]].forEach(function (q) { var x = q[0][0] * c * est, y = q[0][1]; if (tipo === 'labial' && y > 6.2) y -= (x * .55 + .35) * (y - 6.2) / .85; v.push(x, y, q[0][0] * e, q[1][0] * c / est, q[1][1], q[1][0] * e, parte); }); if (i < m) { var h = k + i * 2; ind.push(h, h + 1, h + 2, h + 2, h + 1, h + 3); } } } }
    return { v: new Float32Array(v), i: new Uint32Array(ind) };
  }

  // ---- programas
  var LUZ = 'uniform vec3 uOjo;uniform float uCalor;float caja(vec2 p,vec2 c,vec2 m,float b){vec2 d=abs(p-c)-m;return(1.-smoothstep(-b,b,d.x))*(1.-smoothstep(-b,b,d.y));}' +
    'vec3 estudio(vec3 d,float r){vec3 l=mix(vec3(1.,.985,.96),vec3(1.,.33,.07),uCalor);vec3 c=mix(vec3(.045,.047,.055),vec3(.2,.21,.23),smoothstep(-.2,.9,d.y));' +
    'if(d.y>.03){vec2 p=d.xz/d.y;float b=mix(1.,.15+.85*smoothstep(.25,.45,abs(fract(p.x*2.4)-.5)*2.),uCalor);c+=l*3.4*caja(p,vec2(.78,-.72),vec2(.42,.5),.2+r)*b;c+=l*9.*caja(p,vec2(-.6,-.28),vec2(.3,.2),.04+r)*b;c+=l*2.6*caja(p,vec2(1.25,-1.75),vec2(.5,.45),.2+r);}' +
    'if(d.x<-.03){vec2 p=d.zy/-d.x;c+=l*4.5*caja(p,vec2(.15,.55),vec2(.13,.5),.05+r);}if(d.x>.03){vec2 p=d.zy/d.x;c+=vec3(.82,.92,1.)*2.4*caja(p,vec2(.3,.5),vec2(.34,.34),.1+r);}return c;}' +
    'vec3 plastico(vec3 n,vec3 p,vec3 col,float ao,float r,float metal){col=mix(col,vec3(.78,.13,.008),uCalor*.9);vec3 v=normalize(uOjo-p);float nv=max(dot(n,v),0.);vec3 l=mix(vec3(1.),vec3(1.,.55,.28),uCalor);float k=max(dot(n,normalize(vec3(-.42,.8,.5))),0.);' +
    'vec3 dif=col*(l*k*.78+mix(vec3(.2,.205,.22),vec3(.42),n.y*.5+.5))*ao;vec3 e=estudio(reflect(-v,n),r)*mix(.35,1.,ao);vec3 f0=mix(vec3(.042),col,metal);vec3 f=f0+(1.-f0)*pow(1.-nv,5.)*.75;return dif*(1.-metal)+e*f*(1.+metal*4.6+uCalor*1.6)+vec3(.62,.15,.012)*uCalor*exp(-dot(p.xz,p.xz)/70.);}' +
    'vec4 sale(vec3 c,float a){c=c/(1.+max(max(c.r,c.g),c.b)*.22);c=pow(clamp(c*1.08,0.,1.),vec3(1./2.2));return vec4(c*a,a);}';
  var CAB = '#version 300 es\nprecision highp float;';
  function programa(v, f) { var p = g.createProgram(); [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].forEach(function (q) { var s = g.createShader(q[0]); g.shaderSource(s, CAB + q[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s)); g.attachShader(p, s); }); g.linkProgram(p); var u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); } return { p: p, u: u }; }
  var pPieza = programa('layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aX;uniform mat4 uVP;uniform float uMarco,uVacio,uComba,uCorte;uniform vec2 uMitad;out vec3 vP,vN;out float vA,vS;' +
    'void main(){vec2 q=aP.xz/uMitad;float a=1.-q.x*q.x,b=1.-q.y*q.y;float hoja=uMarco-uComba*a*b;float tapa=max(aX.w,hoja);float v=smoothstep(0.,1.,clamp(uVacio*1.8-aX.z*.8,0.,1.));float y=mix(tapa,aP.y,v);' +
    'vec3 nh=normalize(vec3(-2.*uComba*q.x*b/uMitad.x,1.,-2.*uComba*q.y*a/uMitad.y));float toca=(1.-smoothstep(0.,.3,hoja-aX.w));float hueco=step(.001,aX.w-aP.y);vec3 nt=mix(aN,normalize(vec3(0.,1.,.12)),hueco);vN=mix(mix(nh,nt,toca),aN,v);' +
    'vec3 p=vec3(aP.x,y-aX.y*uCorte*1.2,aP.z);vP=p;vA=mix(1.,aX.x,v);vS=aX.y;gl_Position=uVP*vec4(p,1.);}',
    'in vec3 vP,vN;in float vA,vS;uniform vec3 uColor;uniform float uCorte,uMetal;out vec4 o;' + LUZ + 'void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=n;vec3 c=plastico(n,vP,uColor,vA,uMetal*.1,uMetal);o=sale(c,1.-vS*uCorte);}');
  var pProd = programa('layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aQ;layout(location=3)in vec4 aL;layout(location=4)in vec3 aT;uniform mat4 uVP;uniform vec2 uInc;uniform float uCae,uSale;out vec3 vP,vN,vT;out float vQ,vH;' +
    'void main(){float t=clamp((uCae-aL.w)/.42,0.,1.);float r=t<.72?(1.-(t/.72)*(t/.72))*9.:sin((t-.72)/.28*3.1416)*.28;vec3 p=vec3(aP.x,aP.y*uInc.x-aP.z*uInc.y,aP.y*uInc.y+aP.z*uInc.x);vN=vec3(aN.x,aN.y*uInc.x-aN.z*uInc.y,aN.y*uInc.y+aN.z*uInc.x);' +
    'p+=aL.xyz+vec3(0.,r+uSale*7.,0.);vP=p;vT=aT;vQ=aQ;vH=aP.y;gl_Position=t<=0.?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);}',
    'in vec3 vP,vN,vT;in float vQ,vH;uniform vec3 uCuerpo;uniform float uSale,uProf;out vec4 o;' + LUZ + 'void main(){vec3 c=vQ<.5?vT:vQ<1.5?uCuerpo:vQ<2.5?vec3(1.,.77,.4):vec3(.72,.5,.3);float ao=mix(.45,1.,smoothstep(uProf*.6,uProf+1.6,vH));o=sale(plastico(normalize(vN),vP,c,ao,.05,vQ>1.5&&vQ<2.5?1.:0.),1.-uSale);}');
  var pPiso = programa('layout(location=0)in vec2 aP;uniform mat4 uVP;uniform vec2 uMedio;uniform float uAlto;out vec2 vP;void main(){vP=aP*(uMedio+14.);gl_Position=uVP*vec4(vP.x,-.02,vP.y,1.);}',
    'in vec2 vP;uniform vec2 uMedio;uniform float uAlto,uFuerza;out vec4 o;float s(vec2 p,vec2 m,float b){vec2 d=abs(p)-m+b;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-b*.4;return 1.-smoothstep(-b*.7,b*1.5,e);}void main(){float a=s(vP,uMedio,.7+uAlto*.3)*.5+s(vP-vec2(1.6+uAlto*.35,1.2),uMedio+1.,3.4+uAlto*.4)*.34;a*=uFuerza;o=vec4(vec3(.05,.07,.1)*a,a);}');
  function malla(d, paso, attr) { var a = g.createVertexArray(), b = g.createBuffer(), e = d.i && g.createBuffer(), o = 0; g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d.v, g.STATIC_DRAW); attr.forEach(function (n, k) { g.enableVertexAttribArray(k); g.vertexAttribPointer(k, n, g.FLOAT, false, paso * 4, o * 4); o += n; }); if (e) { g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e); g.bufferData(g.ELEMENT_ARRAY_BUFFER, d.i, g.STATIC_DRAW); } g.bindVertexArray(null); return { a: a, b: b, e: e, n: d.i ? d.i.length : 0 }; }
  function suelta(m) { if (m) { g.deleteVertexArray(m.a); g.deleteBuffer(m.b); if (m.e) g.deleteBuffer(m.e); if (m.x) g.deleteBuffer(m.x); } }
  var piso = malla({ v: new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]) }, 2, [2]), tornos = {}, E = { giro: -.5, alza: .62 }, geo, mP, mQ, prod;

  E.poner = function (tipo, filas, cols, color) {
    suelta(mP); geo = E.geo = pieza(tipo, filas, cols); mP = malla(geo, 10, [3, 3, 4]); prod = PROD[tipo]; E.tipo = tipo;
    var T = tornos[tipo] = tornos[tipo] || torno(tipo), o = [], tot = geo.lugares.length; suelta(mQ); mQ = malla(T, 7, [3, 3, 1]);
    geo.lugares.forEach(function (l, k) { var t = lin(TINTAS[tipo === 'crema' || tipo === 'shampoo' ? (l[3] + l[4] * 3) % 6 + 2 : tipo === 'labial' ? [0, 7, 1, 2, 6][l[3] % 5] : (l[3] + l[4] * 2) % 10]); o.push(l[0], l[1], l[2], (l[3] / 9 + (l[4]) * .12 + ((k * 7) % 5) * .02) * .9, t[0], t[1], t[2]); });
    E.dura = 1.7; g.bindVertexArray(mQ.a); mQ.x = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, mQ.x); g.bufferData(g.ARRAY_BUFFER, new Float32Array(o), g.STATIC_DRAW);
    [[3, 4, 0], [4, 3, 16]].forEach(function (a) { g.enableVertexAttribArray(a[0]); g.vertexAttribPointer(a[0], a[1], g.FLOAT, false, 28, a[2]); g.vertexAttribDivisor(a[0], 1); }); g.bindVertexArray(null); mQ.k = tot;
    E.color(color);
  };
  E.color = function (h) { E.hex = h; E.fin = lin(h); };
  var C = null;
  // s: {marco, comba, vacio, corte, calor, cae, sale}
  E.pintar = function (s, dt) {
    var W = lienzo.width, H = lienzo.height, cj = geo.caja, i; C = C && dt !== undefined ? C.map(function (c, k) { return c + (E.fin[k] - c) * Math.min(1, dt * 7); }) : E.fin.slice();
    E.vista = E.vista || cj.slice(); for (i = 0; i < 3; i++) E.vista[i] += (cj[i] - E.vista[i]) * (dt === undefined ? 1 : Math.min(1, dt * 5));
    var w = E.vista, fov = .46, q = E.escena || [0, 0, 1, 1], fp = q[3] * H / 2 / Math.tan(fov / 2), R = Math.hypot(w[0], w[1] * .9, w[2]) / 2, dis = R / Math.sin(Math.min(fov / 2, Math.atan(q[2] * W / 2 / fp))) * (E.lejos || .84), cen = [0, w[1] * (E.centro || .4), 0];
    var ojo = [cen[0] + dis * Math.sin(E.giro) * Math.cos(E.alza), cen[1] + dis * Math.sin(E.alza), cen[2] + dis * Math.cos(E.giro) * Math.cos(E.alza)], F = uni([cen[0] - ojo[0], cen[1] - ojo[1], cen[2] - ojo[2]]), D = uni(cruz(F, [0, 1, 0])), A = cruz(D, F), n = dis * .2, fa = dis * 3;
    var VM = [D[0], A[0], -F[0], 0, D[1], A[1], -F[1], 0, D[2], A[2], -F[2], 0, -pun(D, ojo), -pun(A, ojo), pun(F, ojo), 1], PM = [2 * fp / W, 0, 0, 0, 0, 2 * fp / H, 0, 0, 1 - 2 * q[0] - q[2], 2 * q[1] + q[3] - 1, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0], VP = E.vp = por(PM, VM);
    g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    g.disable(g.DEPTH_TEST); g.useProgram(pPiso.p); g.uniformMatrix4fv(pPiso.u.uVP, false, VP); g.uniform2f(pPiso.u.uMedio, geo.medio[0], geo.medio[1]); g.uniform1f(pPiso.u.uAlto, geo.tope); g.uniform1f(pPiso.u.uFuerza, Math.max(0, 1 - s.marco / 9)); g.bindVertexArray(piso.a); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    g.enable(g.DEPTH_TEST); g.useProgram(pPieza.p); var u = pPieza.u; g.uniformMatrix4fv(u.uVP, false, VP); g.uniform3fv(u.uOjo, ojo); g.uniform3fv(u.uColor, C); g.uniform1f(u.uCalor, s.calor); g.uniform1f(u.uMarco, s.marco); g.uniform1f(u.uComba, s.comba); g.uniform1f(u.uVacio, s.vacio); g.uniform1f(u.uCorte, s.corte); g.uniform1f(u.uMetal, s.metal || 0); g.uniform2f(u.uMitad, geo.marco[0], geo.marco[1]);
    g.bindVertexArray(mP.a); g.drawElements(g.TRIANGLES, mP.n, g.UNSIGNED_INT, 0);
    if (s.cae > 0) { g.useProgram(pProd.p); u = pProd.u; var os = C[0] * .3 + C[1] * .6 + C[2] * .1 < .2; g.uniformMatrix4fv(u.uVP, false, VP); g.uniform3fv(u.uOjo, ojo); g.uniform1f(u.uCalor, 0); g.uniform2f(u.uInc, Math.cos(geo.inc), Math.sin(geo.inc)); g.uniform1f(u.uCae, s.cae); g.uniform1f(u.uSale, s.sale || 0); g.uniform1f(u.uProf, prod.prof); g.uniform3fv(u.uCuerpo, lin(os ? '#F4F2EE' : '#1D1E22')); g.bindVertexArray(mQ.a); g.drawElementsInstanced(g.TRIANGLES, mQ.n, g.UNSIGNED_INT, 0, mQ.k); }
    if (alCalor) alCalor(s.calor);
  };
  // el recorrido completo, en segundos: calienta, baja, vacío, enfría, recorta y se llena
  E.momento = function (t) {
    var top = geo.tope + 5, baja = sua((t - .7) / .6), vac = sua((t - 1.2) / .5);
    return { marco: top * (1 - baja), comba: 2.2 * sua(t / .7) * (1 - baja), vacio: vac, corte: sua((t - 2.05) / .4), calor: 1 - sua((t - 1.35) / .8), cae: Math.max(0, t - 2.2) };
  };
  E.fijo = function () { return { marco: 0, comba: 0, vacio: 1, corte: 1, calor: 0, cae: 9 }; };
  E.largo = 4.4;
  E.silueta = function (tipo) {   // el contorno de cada producto, para los botones
    var est = tipo === 'shampoo' ? 1.42 : 1, h = 0, w = 0; SIL[tipo].forEach(function (p) { if (p.length) p.forEach(function (q) { h = Math.max(h, q[1]); w = Math.max(w, q[0] * est); }); });
    var k = Math.min(30 / h, 13 / w), y = function (n) { return (32 - n * k).toFixed(1); }, x = function (n) { return (n * est * k).toFixed(1); };
    return SIL[tipo].map(function (p, i) { return p.length ? '<path d="M' + p.map(function (q) { return (20 + +x(q[0])).toFixed(1) + ' ' + y(q[1]); }).join('L') + 'L' + p.slice().reverse().map(function (q) { return (20 - x(q[0])).toFixed(1) + ' ' + y(q[1]); }).join('L') + 'z" fill-opacity="' + [1, .55, .3, .3][SIL[tipo][i + 1]] + '"/>' : ''; }).join('');
  };
  return E;
}
