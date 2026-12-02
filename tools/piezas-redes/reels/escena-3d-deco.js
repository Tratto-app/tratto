/* Escena del video 3D de decoración e interiores (comun-3d.js). Cada red tiene su HTML
   (video-3d-deco-tt/ig/fb.html) que solo define window.RED.
   Tu living a la tarde, visto como una casa de muñecas (sin la pared de adelante):
   el sillón contra el fondo, la ventana a la izquierda, la puerta de entrada en la
   pared derecha y el perro (testigo) sentado en la alfombra.
   Historia en escalera, graciosa: decorás el living vos para cuando vengan las
   visitas; primero le tirás encima al sillón una funda violeta, bien violeta;
   después una cortina naranja y siete cuadros torcidos (y una planta de plástico
   con lucecitas); tocan el timbre y las visitas entran con anteojos de sol. Con el
   precio llega la persona de decoración: con un aplauso el sillón queda verde
   salvia, la cortina de lino, los cuadros derechos (quedan tres) y se prende la
   lámpara. Las visitas se sacan los anteojos y una se los tira al perro. Remate
   (cámara en el perro): se sube al sillón nuevo y se queda con los anteojos puestos. */
window.ESCENA3D = (function () {
  let k, yo, perro, vis1, vis2, deco, puerta, funda, sofaMats, cortina, cortinaMat, planta, lucecitas, lampara, luzTubo;
  let lentes1, lentes2, lentesMano2, lentesVuelo, lentesPerro;
  let etqSillon, etqCuadros, etqAnteojos, etqPerro, card, chip, fin, url;
  const cuadros = [];
  const P = {};
  const FONDO = { z: -2.0 }, IZQ = { x: -2.4 }, DER = { x: 2.4 }, ALTO = 2.7;
  const VENT = { x: -1.25, y: 1.5, ancho: 0.8, alto: 1.0 };
  const SOFA = { x: 0.5, z: -1.55, ancho: 1.9 };
  const PUERTA = { z0: -0.6, ancho: 0.9, alto: 2.05 };   // en la pared derecha; bisagra en z0, se abre hacia adentro
  const PERRO0 = { x: -1.0, z: 0.3 }, ASIENTO = { x: 0.2, z: SOFA.z + 0.08 };
  const V1 = { x: 1.55, z: 0.1 }, V2 = { x: 2.0, z: 0.55 };
  const DECO = { x: 1.05, z: -0.5 };
  const YO = { x: 1.95, z: -0.7 };

  function tiempos() {
    P.f2 = k.frase(2, 3.4);
    P.f3 = k.frase(3, 6.4);
    P.f4 = k.frase(4, 9.6);
    P.f5 = k.frase(5, 13.4);
    P.f6 = k.frase(6, 20.0);
    P.violeta = k.palabra('funda', 1, P.f2 + 0.6);
    P.violeta2 = P.violeta + 0.45;
    P.naranja = k.palabra('naranja', 1, P.f3 + 0.9);
    P.siete = k.palabra('siete', 1, P.f3 + 1.6);
    P.torcidos = k.palabra('torcidos', 1, P.f3 + 2.3);
    P.timbre = k.palabra('timbre', 1, P.f4 + 0.5);
    P.entran = k.palabra('entran', 1, P.f4 + 1.5);
    P.anteojos = k.palabra('anteojos', 1, P.f4 + 2.0);
    P.llega = P.f5 - 0.3;
    P.magia = k.palabra('asesoramiento', 1, P.f5 + 0.9) + 0.25;
    P.precio = k.palabra('ochenta', 1, P.f5 + 3.0);
    P.fin = k.finVoz(23.5);
    P.sacan = P.f6 + 0.15;                            // las visitas se sacan los anteojos
    P.tira = P.f6 + 0.75;                             // y una se los tira al perro
    P.aterriza = P.tira + 0.55;
    P.rem = P.f6 + 1.7;                               // remate: el perro en el sillón
    P.sube = P.rem + 0.15;
    P.cierre = Math.max(P.fin + 0.35, P.rem + 2.7);
  }

  // ---- el living ----
  function living() {
    const T = k.THREE, c = (w, h, d, col, x, y, z, s = true) => k.caja(w, h, d, col, x, y, z, k.escena, s);
    const piso = new T.Mesh(new T.PlaneGeometry(40, 40), k.mat('#B7A58A'));
    piso.rotation.x = -Math.PI / 2; piso.position.y = -0.02; piso.receiveShadow = true; k.escena.add(piso);
    for (let i = 0; i < 12; i++) c(0.4, 0.02, 3.4, i % 2 ? '#C9A47A' : '#BF9A70', IZQ.x + 0.2 + i * 0.4, 0.0, -0.3, false);   // parquet
    const pared = '#EDE7DC';
    // pared del fondo con el hueco de la ventana
    const xa = IZQ.x - 0.1, xb = DER.x + 0.1, va = VENT.x - VENT.ancho / 2, vb = VENT.x + VENT.ancho / 2;
    const vy0 = VENT.y - VENT.alto / 2, vy1 = VENT.y + VENT.alto / 2;
    c(va - xa, ALTO, 0.2, pared, (xa + va) / 2, ALTO / 2, FONDO.z);
    c(xb - vb, ALTO, 0.2, pared, (vb + xb) / 2, ALTO / 2, FONDO.z);
    c(VENT.ancho, vy0, 0.2, pared, VENT.x, vy0 / 2, FONDO.z);
    c(VENT.ancho, ALTO - vy1, 0.2, pared, VENT.x, (vy1 + ALTO) / 2, FONDO.z);
    c(VENT.ancho + 0.1, 0.05, 0.28, '#F4F2EC', VENT.x, vy0 - 0.02, FONDO.z + 0.02);
    c(0.04, VENT.alto, 0.06, '#F4F2EC', VENT.x, VENT.y, FONDO.z, false);
    c(VENT.ancho, 0.04, 0.06, '#F4F2EC', VENT.x, VENT.y, FONDO.z, false);
    // afuera de la ventana: un edificio de enfrente al atardecer
    c(3.0, 4.0, 0.3, '#D9A77C', VENT.x, 2.0, -4.2); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c(0.35, 0.45, 0.02, '#F7D98A', VENT.x - 0.8 + i * 0.8, 0.8 + j * 1.1, -4.04, false);
    // zócalo
    c(DER.x - IZQ.x, 0.1, 0.03, '#F4F2EC', 0, 0.05, FONDO.z + 0.115, false);
    // pared izquierda (con un estante y libros)
    c(0.2, ALTO, 3.4, pared, IZQ.x, ALTO / 2, -0.3);
    c(0.3, 0.04, 1.0, '#8C6A4A', IZQ.x + 0.25, 1.35, -0.6);
    ['#3D6E9E', '#C9A227', '#7A3B32', '#2B7E62', '#E2D6BE'].forEach((col, i) => c(0.22, 0.26 + (i % 2) * 0.05, 0.07, col, IZQ.x + 0.22, 1.5 + (i % 2) * 0.025, -0.95 + i * 0.09, false));
    // pared derecha con el hueco de la puerta de entrada
    const za = -2.0, zb = 1.4, pa = PUERTA.z0, pb = PUERTA.z0 + PUERTA.ancho;
    c(0.2, ALTO, pa - za, pared, DER.x, ALTO / 2, (za + pa) / 2);
    c(0.2, ALTO, zb - pb, pared, DER.x, ALTO / 2, (pb + zb) / 2);
    c(0.2, ALTO - PUERTA.alto, PUERTA.ancho, pared, DER.x, (PUERTA.alto + ALTO) / 2, (pa + pb) / 2);
    c(0.24, PUERTA.alto, 0.06, '#F4F2EC', DER.x, PUERTA.alto / 2, pa - 0.03); c(0.24, PUERTA.alto, 0.06, '#F4F2EC', DER.x, PUERTA.alto / 2, pb + 0.03);
    // el palier de afuera
    c(1.6, 0.02, 2.0, '#9FA6A2', DER.x + 0.9, 0.0, (pa + pb) / 2, false); c(0.2, ALTO, 2.4, '#D6D2C4', DER.x + 1.7, ALTO / 2, (pa + pb) / 2);
    puerta = new T.Group(); puerta.position.set(DER.x - 0.02, 0, pa); k.escena.add(puerta);
    k.caja(0.05, PUERTA.alto - 0.03, PUERTA.ancho - 0.02, '#6B4A33', 0, (PUERTA.alto - 0.03) / 2, PUERTA.ancho / 2, puerta);
    k.caja(0.07, 0.05, 0.14, k.C.laton, -0.04, 1.0, PUERTA.ancho - 0.13, puerta, false);
    // la alfombra y la mesa ratona
    c(2.7, 0.025, 1.7, '#D8CFBC', 0.35, 0.01, -0.35, false); c(2.5, 0.03, 1.5, '#C9B79A', 0.35, 0.012, -0.35, false);
    c(0.9, 0.06, 0.5, '#8C6A4A', 0.5, 0.36, -0.6); [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]].forEach(([dx, dz]) => c(0.05, 0.34, 0.05, '#6B4A33', 0.5 + dx, 0.17, -0.6 + dz));
    c(0.2, 0.12, 0.2, '#F4F2EC', 0.3, 0.45, -0.62); c(0.24, 0.03, 0.18, '#2B7E62', 0.72, 0.405, -0.55, false);
    // la lámpara de pie (apagada hasta que llega la persona de decoración)
    c(0.3, 0.04, 0.3, '#2A2E2C', -1.95, 0.02, -1.6); c(0.04, 1.5, 0.04, '#2A2E2C', -1.95, 0.77, -1.6);
    const pant = new T.Mesh(new T.CylinderGeometry(0.16, 0.24, 0.3, 12), new T.MeshLambertMaterial({ color: '#E9DCC2', emissive: '#000000' }));
    pant.position.set(-1.95, 1.6, -1.6); pant.castShadow = true; k.escena.add(pant);
    lampara = { pant, luz: new T.PointLight('#FFC27A', 0, 6, 1.4) };
    lampara.luz.position.set(-1.95, 1.5, -1.4); k.escena.add(lampara.luz);
    luzTubo = new T.PointLight('#F4FBFF', 1.6, 8, 1.2); luzTubo.position.set(0.3, 2.5, -0.5); k.escena.add(luzTubo);
  }

  // un mueble de bloques con materiales propios (para cambiarles el color sin tocar los demás)
  function cajaPropia(w, h, d, color, x, y, z, padre) {
    const T = k.THREE, m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color, flatShading: true }));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; padre.add(m); return m;
  }

  function sillon() {
    const T = k.THREE, g = new T.Group(); g.position.set(SOFA.x, 0, SOFA.z); k.escena.add(g);
    const w = SOFA.ancho, col = '#A9A39A';
    sofaMats = [
      cajaPropia(w, 0.3, 0.8, col, 0, 0.28, 0, g), cajaPropia(w, 0.6, 0.2, col, 0, 0.6, -0.32, g),
      cajaPropia(0.2, 0.5, 0.8, col, -w / 2 + 0.1, 0.42, 0, g), cajaPropia(0.2, 0.5, 0.8, col, w / 2 - 0.1, 0.42, 0, g),
      cajaPropia((w - 0.44) / 2 - 0.02, 0.1, 0.62, '#B5AFA5', -(w - 0.44) / 4, 0.48, 0.06, g), cajaPropia((w - 0.44) / 2 - 0.02, 0.1, 0.62, '#B5AFA5', (w - 0.44) / 4, 0.48, 0.06, g),
    ].map(m => m.material);
    [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]].forEach(([dx, dz]) => k.caja(0.06, 0.13, 0.06, '#3B2A20', dx, 0.065, dz, g));
    // la funda violeta: cae encima del sillón y lo tapa entero
    funda = new T.Group(); k.escena.add(funda);
    const vio = '#8B2BE2';
    k.caja(w + 0.06, 0.34, 0.86, vio, 0, 0.3, 0, funda); k.caja(w + 0.06, 0.64, 0.24, vio, 0, 0.62, -0.32, funda);
    k.caja(0.24, 0.54, 0.86, vio, -w / 2 + 0.1, 0.44, 0, funda); k.caja(0.24, 0.54, 0.86, vio, w / 2 - 0.1, 0.44, 0, funda);
    k.caja(0.34, 0.3, 0.12, '#B14CF0', -0.45, 0.68, -0.18, funda); k.caja(0.34, 0.3, 0.12, '#6A1FB0', 0.45, 0.68, -0.18, funda);   // almohadones
    for (let i = 0; i < 9; i++) k.caja(0.05, 0.12, 0.04, '#D9B3FF', -0.85 + i * 0.21, 0.1, 0.44, funda, false);                // flecos
  }

  function decoracion() {
    const T = k.THREE;
    // la cortina naranja: baja enrollada desde el barral
    k.caja(VENT.ancho + 0.6, 0.04, 0.04, '#2A2E2C', VENT.x, VENT.y + VENT.alto / 2 + 0.2, FONDO.z + 0.2, k.escena, false);
    cortina = new T.Group(); cortina.position.set(VENT.x, VENT.y + VENT.alto / 2 + 0.18, FONDO.z + 0.19); k.escena.add(cortina);
    cortinaMat = new T.MeshLambertMaterial({ color: '#FF7A1A', flatShading: true });
    for (let i = 0; i < 6; i++) {
      const m = new T.Mesh(new T.BoxGeometry(0.22, 1.5, 0.04), cortinaMat);
      m.position.set(-0.55 + i * 0.22, -0.75, (i % 2) * 0.04); m.castShadow = true; cortina.add(m);
    }
    // los siete cuadros: aparecen torcidos, uno por uno; después quedan tres, derechos
    const yz = FONDO.z + 0.12;
    const datos = [
      { x: 0.05, y: 1.95, w: 0.34, h: 0.44, rz: 0.32, c: '#E0443A', fin: { x: 0.05, y: 1.6, c: '#C9B79A' } },
      { x: 0.35, y: 1.45, w: 0.28, h: 0.28, rz: -0.42, c: '#2E6FD8' },
      { x: 0.65, y: 2.15, w: 0.5, h: 0.34, rz: 0.2, c: '#F2C230', fin: { x: 0.5, y: 1.6, c: '#7FA58C' } },
      { x: 0.95, y: 1.6, w: 0.3, h: 0.4, rz: -0.3, c: '#3FA34D' },
      { x: 1.3, y: 2.05, w: 0.26, h: 0.26, rz: 0.48, c: '#D94FA0' },
      { x: 1.55, y: 1.45, w: 0.36, h: 0.28, rz: -0.16, c: '#22B5C9', fin: { x: 1.0, y: 1.6, c: '#D9A77C' } },
      { x: 0.7, y: 1.5, w: 0.22, h: 0.3, rz: 0.62, c: '#FF2BD6' },
    ];
    datos.forEach((d, i) => {
      const g = new T.Group(); g.position.set(d.x, d.y, yz); k.escena.add(g);
      k.caja(d.w, d.h, 0.03, i % 2 ? '#1E2224' : k.C.laton, 0, 0, 0, g, false);
      const lam = cajaPropia(d.w - 0.07, d.h - 0.07, 0.035, d.c, 0, 0, 0.005, g);
      cuadros.push({ g, d, lam: lam.material, c0: new T.Color(d.c) });
    });
    // la planta de plástico con lucecitas de colores
    planta = new T.Group(); planta.position.set(1.85, 0, -1.6); k.escena.add(planta);
    const maceta = new T.Mesh(new T.CylinderGeometry(0.2, 0.15, 0.4, 10), k.mat('#F4F2EC')); maceta.position.y = 0.2; maceta.castShadow = true; planta.add(maceta);
    k.caja(0.05, 0.6, 0.05, '#3F7A4A', 0, 0.65, 0, planta);
    [[0.2, 0.75, 0.6], [-0.2, 0.85, -0.6], [0.15, 1.05, 0.3], [-0.15, 1.15, -0.4], [0, 1.25, 0]].forEach(([x, y, r]) => {
      const h = k.caja(0.32, 0.05, 0.16, '#41D86A', x, y, 0, planta); h.rotation.z = r;
    });
    lucecitas = [];
    const cols = ['#FF3B3B', '#3BFF6E', '#3B8BFF', '#FFE23B', '#FF3BEA'];
    for (let i = 0; i < 12; i++) {
      const a = i * 2.1, y = 0.55 + i * 0.065;
      const m = new T.Mesh(new T.BoxGeometry(0.045, 0.045, 0.045), new T.MeshBasicMaterial({ color: cols[i % 5] }));
      m.position.set(Math.cos(a) * 0.22, y, Math.sin(a) * 0.22); planta.add(m); lucecitas.push(m);
    }
  }

  function lentes(padre, y = 0.27) {
    const T = k.THREE, g = new T.Group(); padre.add(g); g.position.set(0, y, 0.235);
    k.caja(0.17, 0.11, 0.03, '#0B0D0C', -0.11, 0, 0, g, false); k.caja(0.17, 0.11, 0.03, '#0B0D0C', 0.11, 0, 0, g, false);
    k.caja(0.06, 0.025, 0.03, '#0B0D0C', 0, 0.03, 0, g, false);
    k.caja(0.03, 0.03, 0.24, '#0B0D0C', -0.22, 0.02, -0.12, g, false); k.caja(0.03, 0.03, 0.24, '#0B0D0C', 0.22, 0.02, -0.12, g, false);
    k.caja(0.05, 0.025, 0.031, '#9FB3BF', -0.15, 0.025, 0.001, g, false);   // brillito
    return g;
  }

  function camara(t) {
    const cam = k.camara, V = (x, y, z) => new k.THREE.Vector3(x, y, z);
    let pos, mira;
    const z1 = (a, b, x0, x1) => k.lerp(a, b, k.suave((t - x0) / Math.max(0.3, x1 - x0)));
    if (t < P.f2) {                               // 1. el living de frente y desde arriba, todavía gris
      const z = z1(1.0, 0.92, 0, P.f2);
      mira = V(0.45, 0.9, -0.4); pos = mira.clone().add(V(0.3 * z, 5.6 * z, 12.6 * z));
    } else if (t < P.f3) {                        // 2. el sillón, desde la izquierda
      const z = z1(1, 0.92, P.f2, P.f3);
      mira = V(0.45, 0.8, -0.7); pos = mira.clone().add(V(-1.8 * z, 4.4 * z, 9.8 * z));
    } else if (t < P.f4) {                        // 3. la pared del fondo: la cortina y los cuadros
      const z = z1(1, 0.93, P.f3, P.f4);
      mira = V(-0.05, 1.2, -1.1); pos = mira.clone().add(V(0.4 * z, 4.2 * z, 11.4 * z));
    } else if (t < P.llega) {                     // 4. la puerta: entran las visitas
      const z = z1(1, 0.94, P.f4, P.f5);
      mira = V(1.1, 1.0, -0.1); pos = mira.clone().add(V(-2.4 * z, 4.6 * z, 10.0 * z));
    } else if (t < P.f6) {                        // 5. todo el living, desde la derecha: llega la persona de decoración
      const z = z1(1, 0.95, P.llega, P.f6);
      mira = V(0.3, 0.9, -0.5); pos = mira.clone().add(V(1.8 * z, 5.8 * z, 12.8 * z));
    } else if (t < P.rem) {                       // 6. las visitas se sacan los anteojos y uno vuela hasta el perro
      const z = z1(1, 0.96, P.f6, P.rem);
      mira = V(0.35, 0.9, -0.1); pos = mira.clone().add(V(0.3 * z, 5.4 * z, 12.8 * z));
    } else {                                      // 7. remate: el perro en el sillón, con anteojos
      const g = k.suave((t - P.rem) / 0.8);
      const a = { m: V(0.35, 0.9, -0.1), o: V(0.3, 5.4, 12.3) }, b = { m: V(ASIENTO.x - 0.1, 1.05, ASIENTO.z + 0.1), o: V(-0.2, 2.5, 4.4) };
      mira = a.m.clone().lerp(b.m, g); pos = mira.clone().add(a.o.clone().lerp(b.o, g));
    }
    cam.position.copy(pos); cam.lookAt(mira); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }

  const mirar = (p, x, z) => Math.atan2(x - p.x, z - p.z);
  function ubicar(p, x, z, rot, y = 0) { p.position.set(x, y, z); p.rotation.set(0, rot, 0); }
  function ruta(t, t0, t1, pts) {
    const largos = pts.slice(1).map((b, i) => Math.hypot(b.x - pts[i].x, b.z - pts[i].z)), total = largos.reduce((a, b) => a + b, 0);
    const u = k.suave((t - t0) / Math.max(0.2, t1 - t0));
    let d = u * total, i = 0;
    while (i < largos.length - 1 && d > largos[i]) { d -= largos[i]; i++; }
    const A = pts[i], B = pts[i + 1], f = largos[i] ? Math.min(1, d / largos[i]) : 1;
    return { x: k.lerp(A.x, B.x, f), z: k.lerp(A.z, B.z, f), andando: t > t0 && t < t1, rumbo: Math.atan2(B.x - A.x, B.z - A.z), paso: u * total / 0.95, u };
  }

  return {
    get duracion() { return P.cierre + 2.8; },
    get cierre() { return P.cierre; },
    get efectos() {
      const r = x => +x.toFixed(2);
      const ef = [
        { efecto: 'tic', t: r(0.7), db: -19 }, { efecto: 'tic', t: r(1.4), db: -19 },
        { efecto: 'latigazo', t: r(P.f2 - 0.2), db: -19 },
        { efecto: 'golpe', t: r(P.violeta + 0.3), db: -13 },
        { efecto: 'ladrido', t: r(P.violeta + 0.45), db: -15 },
        { efecto: 'latigazo', t: r(P.naranja - 0.15), db: -18 },
        { efecto: 'ladrido', t: r(P.torcidos + 0.35), db: -16 },
        { efecto: 'campanita', t: r(P.timbre), db: -15 }, { efecto: 'campanita', t: r(P.timbre + 0.35), db: -17 },
        { efecto: 'crujido', t: r(P.timbre + 0.5), db: -16 },
        { efecto: 'apagado', t: r(P.anteojos + 0.2), db: -17 },
        { efecto: 'latigazo', t: r(P.f5 - 0.2), db: -19 },
        { efecto: 'sello', t: r(P.magia), db: -14 },
        { efecto: 'acierto', t: r(P.magia + 0.35), db: -18 },
        { efecto: 'pop', t: r(P.precio - 0.15), db: -16 },
        { efecto: 'campanita', t: r(P.precio + 0.05), db: -18 },
        { efecto: 'latigazo', t: r(P.f6 - 0.2), db: -19 },
        { efecto: 'latigazo', t: r(P.tira), db: -17 },
        { efecto: 'pop', t: r(P.aterriza), db: -15 },
        { efecto: 'latigazo', t: r(P.rem - 0.2), db: -19 },
        { efecto: 'golpe', t: r(P.sube + 0.55), db: -16 },
        { efecto: 'ladrido', t: r(P.sube + 1.1), db: -15 },
        { efecto: 'golpe', t: r(P.cierre + 0.1), db: -14 },
      ];
      for (let i = 0; i < 7; i++) ef.push({ efecto: 'tic', t: r(P.siete + i * 0.14), db: -14 });
      return ef;
    },
    armar(kit) {
      k = kit; tiempos();
      const T = k.THREE;
      k.sol.position.set(-7, 9, 8); k.sol.color.set('#FFD8A8'); k.sol.intensity = 1.9;
      k.escena.background = new T.Color('#F3C79C'); k.escena.fog.color.set('#F3C79C');
      living(); sillon(); decoracion();
      // vos (buzo mostaza)
      yo = k.personaje({ ropa: '#D9A82E', pantalon: '#34405A', pelo: '#3A2A1E', piel: '#E2B48F', zapatillas: '#F2F2EE' });
      // el perro (testigo)
      perro = k.perro({ color: '#E8E2D6', oscuro: '#8C7A66' });
      lentesPerro = new T.Group(); perro.userData.cuello.add(lentesPerro); lentesPerro.position.set(0, 0.24, 0.265); lentesPerro.scale.setScalar(0.62);
      k.caja(0.17, 0.11, 0.03, '#0B0D0C', -0.11, 0, 0, lentesPerro, false); k.caja(0.17, 0.11, 0.03, '#0B0D0C', 0.11, 0, 0, lentesPerro, false);
      k.caja(0.06, 0.025, 0.03, '#0B0D0C', 0, 0.03, 0, lentesPerro, false); k.caja(0.05, 0.025, 0.031, '#9FB3BF', -0.15, 0.025, 0.001, lentesPerro, false);
      // las visitas, con anteojos de sol
      vis1 = k.personaje({ ropa: '#3D6E9E', pantalon: '#2E2E33', pelo: '#6B3A22', piel: '#D9A27E', zapatillas: '#F2F2EE' });
      vis2 = k.personaje({ ropa: '#4F8A5B', pantalon: '#6B6F73', pelo: '#C9C3B5', piel: '#E8C3A0', zapatillas: '#2A2E2C' });
      lentes1 = lentes(vis1.userData.cuello); lentes2 = lentes(vis2.userData.cuello);
      lentesMano2 = new T.Group(); vis2.userData.brazoD.add(lentesMano2); lentesMano2.position.set(0, -0.72, 0.08);
      k.caja(0.3, 0.09, 0.03, '#0B0D0C', 0, 0, 0, lentesMano2, false);
      lentesVuelo = new T.Group(); k.escena.add(lentesVuelo);
      k.caja(0.17, 0.11, 0.03, '#0B0D0C', -0.11, 0, 0, lentesVuelo, false); k.caja(0.17, 0.11, 0.03, '#0B0D0C', 0.11, 0, 0, lentesVuelo, false);
      k.caja(0.06, 0.025, 0.03, '#0B0D0C', 0, 0.03, 0, lentesVuelo, false);
      // la persona de decoración: campera verde, gorra de latón
      deco = k.personaje({ ropa: '#2B7E62', pantalon: '#2E3F66', zapatillas: '#2A2E2C', piel: '#C9956E', pelo: '#2B1D16', gorra: k.C.laton });
      url = k.etiquetaUrl();
      etqSillon = k.etiqueta('Combina con: nada');
      etqCuadros = k.etiqueta('Cuadros derechos: 0 de 7');
      etqAnteojos = k.etiqueta('Anteojos de sol: obligatorios');
      etqPerro = k.etiqueta('Perro: no se los saca');
      card = k.tarjeta(`<div class="sello">Precio<br>de<br>referencia</div>
        <div class="t-et">ASESORAMIENTO PARA UN AMBIENTE</div>
        <div class="t-precio" style="font-size:84px">$88.000<span>a</span>$276.000</div>
        <div class="t-nota">Diciembre 2026 · AMBA · por trabajo</div>`);
      chip = k.tarjeta(`<div class="ok">✓</div><div><div class="c1">Pedido publicado gratis</div><div class="c2">Decoración · tu zona</div></div>`, 'chip3d');
      fin = k.cierre('Pedí presupuestos', 'de gente de tu zona');
    },
    animar(t) {
      const U = yo.userData, UP = perro.userData, U1 = vis1.userData, U2 = vis2.userData, UD = deco.userData, V3 = k.THREE.Vector3;
      const m = k.clamp((t - P.magia) / 0.7), mg = k.suave(m);   // la transformación

      // ---- el sillón: la funda violeta cae encima; con la magia sale volando ----
      {
        const cae = k.clamp((t - P.violeta) / 0.32);
        const yCae = t < P.violeta ? 6 : 2.2 * (1 - cae * cae);
        const sale = t > P.magia ? k.suave((t - P.magia) / 0.4) : 0;
        funda.position.set(SOFA.x, yCae + 0.5 * sale, SOFA.z);
        const aplasta = t >= P.violeta + 0.32 && t < P.violeta + 0.6 ? 1 - 0.12 * Math.sin(Math.PI * (t - P.violeta - 0.32) / 0.28) : 1;
        funda.scale.set(Math.max(0.001, 1 - sale), Math.max(0.001, aplasta * (1 - sale)), Math.max(0.001, 1 - sale));
        funda.visible = t >= P.violeta - 0.05 && t < P.magia + 0.42;
        const sofaCol = new k.THREE.Color('#A9A39A').lerp(new k.THREE.Color('#6E9C86'), mg);
        const almCol = new k.THREE.Color('#B5AFA5').lerp(new k.THREE.Color('#8FB59F'), mg);
        sofaMats.forEach((mm, i) => mm.color.copy(i < 4 ? sofaCol : almCol));
      }
      // ---- la cortina: baja de golpe; con la magia, de lino ----
      cortina.scale.y = t < P.naranja ? 0.001 : k.rebote((t - P.naranja) / 0.4);
      cortinaMat.color.set('#FF7A1A').lerp(new k.THREE.Color('#E9E1D0'), mg);
      // ---- los cuadros ----
      cuadros.forEach((q, i) => {
        const ap = P.siete + i * 0.14, e = k.rebote((t - ap) / 0.25);
        q.g.visible = t >= ap;
        if (!q.d.fin) {
          q.g.position.set(q.d.x, q.d.y, FONDO.z + 0.12); q.g.rotation.z = q.d.rz;
          q.g.scale.setScalar(Math.max(0.001, e * (1 - mg)));
        } else {
          q.g.position.set(k.lerp(q.d.x, q.d.fin.x, mg), k.lerp(q.d.y, q.d.fin.y, mg), FONDO.z + 0.12);
          q.g.rotation.z = k.lerp(q.d.rz, 0, mg);
          q.g.scale.set(Math.max(0.001, e) * k.lerp(1, 0.42 / q.d.w, mg), Math.max(0.001, e) * k.lerp(1, 0.52 / q.d.h, mg), 1);
          q.lam.color.copy(q.c0).lerp(new k.THREE.Color(q.d.fin.c), mg);
        }
      });
      // ---- la planta: aparece con los cuadros; las lucecitas titilan hasta la magia ----
      planta.visible = t >= P.torcidos - 0.1;
      planta.scale.setScalar(Math.max(0.001, k.rebote((t - P.torcidos + 0.1) / 0.3)));
      lucecitas.forEach((l, i) => { l.visible = t < P.magia + 0.2 && Math.sin(t * 9 + i * 1.7) > -0.2; });
      // ---- las luces: el tubo frío se apaga y se prende la lámpara ----
      luzTubo.intensity = k.lerp(1.6, 0.25, mg);
      lampara.luz.intensity = k.lerp(0, 3.2, mg);
      lampara.pant.material.emissive.set('#000000').lerp(new k.THREE.Color('#7A5A2A'), mg);

      // ---- vos ----
      U.cadera.position.set(0, 0.92, 0); U.cadera.rotation.set(0, 0, 0);
      const L2 = { x: 1.85, z: -0.75 }, L3 = { x: -0.55, z: -1.2 }, L4 = { x: 0.45, z: -0.15 }, L5 = { x: -1.4, z: -0.8 };
      if (t < P.f2) {                                   // mirás el living gris y te frotás las manos
        ubicar(yo, YO.x, YO.z, -0.6);
        if (t < 1.6) k.pose(yo, { cabezaY: 0.5 * Math.sin(t * 2.2) });
        else k.pose(yo, { aplaudir: t * 0.5 });
      } else if (t < P.f3) {                            // tirás la funda violeta y la mirás orgulloso
        const mm = ruta(t, P.f2 - 0.1, P.violeta - 0.25, [YO, L2]);
        ubicar(yo, mm.x, mm.z, mm.andando ? mm.rumbo : mirar(L2, SOFA.x, SOFA.z));
        if (mm.andando) k.pose(yo, { caminar: 1, paso: mm.paso });
        else if (t < P.violeta + 0.3) k.pose(yo, { festejo: 0 });
        else k.pose(yo, { brazosCruzados: true, cabezaX: 0.08 * Math.sin(t * 6) });
      } else if (t < P.f4) {                            // colgás los cuadros a los golpes
        if (t < P.siete - 0.25) { const mm = ruta(t, P.f3, P.siete - 0.3, [L2, { x: 1.2, z: -0.95 }, { x: -0.2, z: -1.0 }, L3]); ubicar(yo, mm.x, mm.z, mm.andando ? mm.rumbo : Math.PI); k.pose(yo, mm.andando ? { caminar: 1, paso: mm.paso } : {}); }
        else if (t < P.torcidos + 0.2) { ubicar(yo, L3.x, L3.z, Math.PI - 0.45); k.pose(yo, { golpear: t, cabezaX: -0.3 }); }
        else { ubicar(yo, L3.x, L3.z, k.lerp(Math.PI, 0.3, k.suave((t - P.torcidos - 0.2) / 0.4))); k.pose(yo, { brazosCruzados: true, cabezaX: 0.1 * Math.sin(t * 7) }); }
      } else if (t < P.f5) {                            // vas a recibir a las visitas
        const mm = ruta(t, P.f4, P.timbre + 0.3, [L3, { x: -0.35, z: 0.0 }, L4]);
        ubicar(yo, mm.x, mm.z, mm.andando ? mm.rumbo : mirar(L4, V1.x, V1.z));
        if (mm.andando) k.pose(yo, { caminar: 1, paso: mm.paso });
        else if (t < P.anteojos + 0.2) k.pose(yo, { festejo: t * 0.6 });
        else k.pose(yo, { manosCabeza: t });
      } else {                                          // al costado (junto a la ventana), mirando la magia; después festejás
        const mm = ruta(t, P.f5 - 0.2, P.magia - 0.1, [L4, { x: -0.35, z: 0.0 }, L5]);
        ubicar(yo, mm.x, mm.z, mm.andando ? mm.rumbo : mirar(L5, 0.6, 0.6));
        if (mm.andando) k.pose(yo, { caminar: 1, paso: mm.paso });
        else if (t < P.f6) k.pose(yo, { cabezaY: 0.4 * Math.sin(t * 2.5) });
        else k.pose(yo, { festejo: t });
      }

      // ---- el perro (testigo), sentado en la alfombra hasta el remate ----
      UP.cuello.rotation.set(0, 0, 0);
      perro.visible = true; lentesPerro.visible = t >= P.aterriza;
      if (t < P.sube) {
        const brinca = t >= P.violeta + 0.3 && t < P.violeta + 0.75 ? Math.sin(Math.PI * (t - P.violeta - 0.3) / 0.45) : 0;
        const objetivo = t < P.f4 ? { x: SOFA.x, z: SOFA.z } : t < P.aterriza ? { x: V1.x, z: V1.z } : { x: 0.3, z: 6 };
        ubicar(perro, PERRO0.x, PERRO0.z + 0.3 * brinca, mirar(PERRO0, objetivo.x, objetivo.z), 0.25 * brinca);
        if (t >= P.torcidos && t < P.f4 + 0.3) k.posePerro(perro, { sentado: true, aullar: t });
        else if (t >= P.aterriza) k.posePerro(perro, { sentado: true, cola: t, cabezaX: -0.15 });
        else k.posePerro(perro, { sentado: true, cola: t < P.violeta || t > P.magia ? t * 0.5 : 0, cabezaX: t >= P.tira ? -0.4 : 0 });
        if (t >= P.violeta + 0.75 && t < P.torcidos) UP.cuello.rotation.z = 0.45;          // ladea la cabeza ante el violeta
      } else {                                          // remate: se sube al sillón nuevo con los anteojos puestos
        const mm = ruta(t, P.sube, P.sube + 0.6, [PERRO0, { x: -0.3, z: -0.95 }, ASIENTO]);
        const salto = k.clamp((t - P.sube - 0.35) / 0.25);
        ubicar(perro, mm.x, mm.z, mm.andando ? mm.rumbo : 0, 0.44 * k.suave(salto) + 0.25 * Math.sin(Math.PI * salto));
        k.posePerro(perro, mm.andando ? { caminar: 1, paso: mm.paso * 1.6 } : { sentado: true, cola: t, cabezaX: -0.2 });
        if (!mm.andando) UP.cuello.rotation.y = 0.25 * Math.sin(t * 1.6);
      }

      // ---- las visitas ----
      const visible = t >= P.timbre + 0.3;
      vis1.visible = vis2.visible = visible;
      const afuera = { x: DER.x + 0.9, z: PUERTA.z0 + PUERTA.ancho / 2 }, umbral = { x: DER.x - 0.4, z: PUERTA.z0 + PUERTA.ancho / 2 };
      [[vis1, U1, V1, 0], [vis2, U2, V2, 0.3]].forEach(([v, UU, dest, demora]) => {
        UU.cadera.position.set(0, 0.92, 0); UU.cadera.rotation.set(0, 0, 0);
        const mm = ruta(t, P.timbre + 0.4 + demora, P.anteojos - 0.1 + demora * 0.5, [afuera, umbral, dest]);
        ubicar(v, mm.x, mm.z, mm.andando ? mm.rumbo : (t < P.f5 ? mirar(dest, -0.5, -1.0) : mirar(dest, SOFA.x, SOFA.z)));
        if (mm.andando) { k.pose(v, { caminar: 1, paso: mm.paso }); return; }
        if (t < P.f5) {                                  // ¡qué es esto! se tiran para atrás y se tapan
          k.pose(v, {}); UU.cadera.rotation.x = -0.2;
          if (v === vis2) UU.brazoD.rotation.set(-2.2, 0, -0.75); else UU.brazoI.rotation.set(-2.2, 0, 0.75);
        } else if (t < P.sacan) {
          k.pose(v, { cabezaY: 0.3 * Math.sin(t * 2) });
        } else if (t < P.f6 + 1.4) {                     // se sacan los anteojos
          if (v === vis1) {
            if (t < P.tira) { k.pose(v, {}); UU.brazoD.rotation.set(-2.6, 0, -0.35); }
            else { k.pose(v, {}); UU.brazoD.rotation.set(k.lerp(-2.6, -1.0, k.suave((t - P.tira) / 0.2)), 0, -0.35); UU.cuello.rotation.y = -0.6; }
          } else { k.pose(v, {}); UU.brazoD.rotation.set(t < P.sacan + 0.35 ? -2.6 : -1.1, 0, -0.3); }
        } else k.pose(v, { aplaudir: t });
      });
      lentes1.visible = t < P.sacan + 0.3;
      lentes2.visible = t < P.sacan + 0.35;
      lentesMano2.visible = t >= P.sacan + 0.35;
      // los anteojos que vuelan hasta el perro
      lentesVuelo.visible = t >= P.sacan + 0.3 && t < P.aterriza;
      if (lentesVuelo.visible) {
        vis1.updateMatrixWorld(true); perro.updateMatrixWorld(true);
        const a = new V3(), b = new V3();
        U1.cuello.localToWorld(a.set(0, 0.27, 0.3));
        if (t < P.tira) { lentesVuelo.position.copy(a).add(new V3(0, 0.12, 0)); lentesVuelo.rotation.set(0, vis1.rotation.y, 0); }
        else {
          UP.cuello.localToWorld(b.set(0, 0.24, 0.27));
          const u = k.clamp((t - P.tira) / (P.aterriza - P.tira));
          lentesVuelo.position.lerpVectors(a, b, u); lentesVuelo.position.y += 0.9 * Math.sin(Math.PI * u);
          lentesVuelo.rotation.set(0, vis1.rotation.y + u * 6.3, u * 3);
        }
      }

      // ---- la persona de decoración ----
      deco.visible = t >= P.llega;
      {
        const FONDO_DER = { x: 1.8, z: -1.0 };            // después se corre al fondo, al lado de la planta
        const mm = t < P.f6 ? ruta(t, P.llega, P.magia - 0.25, [afuera, umbral, DECO]) : ruta(t, P.f6, P.f6 + 0.7, [DECO, FONDO_DER]);
        ubicar(deco, mm.x, mm.z, mm.andando ? mm.rumbo : (t < P.f6 ? mirar(DECO, SOFA.x, SOFA.z) : mirar(FONDO_DER, 0.3, 1.5)));
        if (mm.andando) k.pose(deco, { caminar: 1, paso: mm.paso });
        else if (t < P.magia + 0.5) k.pose(deco, { aplaudir: (t - P.magia + 0.5) * 0.6 });
        else if (t >= P.f6) k.pose(deco, { saludo: t });
        else k.pose(deco, {});
      }
      // la puerta: se abre con el timbre
      puerta.rotation.y = -1.35 * k.suave(k.clamp((t - P.timbre - 0.2) / 0.4));

      camara(t);

      // ---- carteles y textos ----
      etqSillon.animar(t, P.violeta2 + 0.1, P.f3 + 0.05, { x: SOFA.x + 0.4, y: 0.95, z: SOFA.z + 0.2 }, -40, -330);
      etqCuadros.animar(t, P.torcidos + 0.15, P.f4 + 0.05, { x: 1.55, y: 1.45, z: FONDO.z + 0.12 }, -40, 380);
      vis2.updateMatrixWorld(true);
      const pv = new V3(); U2.cuello.localToWorld(pv.set(0, 0.3, 0.2));
      etqAnteojos.animar(t, P.anteojos + 0.35, P.f5 + 0.05, pv, -60, 330);
      perro.updateMatrixWorld(true);
      const pp = new V3(); UP.cuello.localToWorld(pp.set(0, 0.3, 0.2));
      etqPerro.animar(t, P.sube + 0.95, P.cierre + 0.2, pp, -40, 300);
      k.mostrar(card, t, P.precio - 0.15, P.f6 - 0.05);
      k.mostrar(chip, t, P.f6 + 0.45, P.rem + 0.4);
      url.style.opacity = t < P.cierre ? 1 : 0;
      fin.animar(t, P.cierre);
    },
  };
})();
