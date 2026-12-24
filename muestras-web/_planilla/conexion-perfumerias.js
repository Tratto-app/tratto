  // >>> planilla
  // Precios, stock, fotos y productos salen de la planilla del negocio (/gestion).
  // Si la planilla no responde o todavía no la usaron, queda lo que ya trae la página.
  const BASE = new Map(T.productos.map((p) => [p.id, p]));
  const MOLDES = new Map(tarjetas.map((t) => [t.dataset.producto, t.cloneNode(true)]));
  const MINIMO = V.minimo?.tipo === 'unidades' ? V.minimo.valor : 0;
  const PROMOS = V.promos;
  const textosMinimo = [];
  if (MINIMO) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, (n) => (n.data.includes(`${MINIMO} unidades`) && !n.parentElement.closest('script,style,dialog,[data-barra]') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP));
    while (w.nextNode()) textosMinimo.push([w.currentNode, w.currentNode.data]);
  }

  const fotoDe = (f, b) => (b?.img || []).find((x) => x.m === f.src) || (f.id
    ? { s: `/api/foto/${f.id}-c`, sw: Math.round(f.w * Math.min(1, 560 / Math.max(f.w, f.h))), m: `/api/foto/${f.id}-g`, mw: f.w, w: f.w, h: f.h }
    : { s: `/${f.src}`, sw: f.w, m: `/${f.src}`, mw: f.w, w: f.w, h: f.h });
  function desdePlanilla(q) {
    const b = BASE.get(q.id);
    const talles = q.talles || [], colores = q.colores || [];
    const pares = talles.length || colores.length
      ? (talles.length ? talles : [{ t: '' }]).flatMap((t) => (colores.length ? colores : ['']).map((c) => [[t.t, c].filter(Boolean).join(' · '), t])) : [];
    const topes = Object.fromEntries(pares.filter(([, t]) => t.no || t.q).map(([v, t]) => [v, t.no ? 0 : t.q]));
    if (!pares.length && q.quedan) topes._ = q.quedan;
    return {
      ...(b || { ficha: [], chips: [], sugerido: 0 }),
      id: q.id, nombre: q.nombre, categoria: q.categoria || '', subtitulo: q.detalle || '', descripcion: q.descripcion || '',
      precio: q.precio || 0, mayor: q.mayor || 0, antes: q.antes || 0, agotado: !!q.agotado, quedan: q.quedan || 0, topes,
      opciones: pares.length ? { titulo: !talles.length ? 'Color' : talles.every((t) => /\d\s*(ml|cc|g|gr)\b/i.test(t.t)) ? 'Tamaño' : 'Opción', valores: pares.map(([v]) => v) } : null,
      colores: null, img: q.fotos.map((f) => fotoDe(f, b)),
    };
  }
  const promosDe = () => [...(V.promos || [])].sort((x, y) => x[0] - y[0]);
  function preciosTarjeta(p) {
    if (!p.precio && !p.mayor) return '<span class="precios__consultar">Consultar precio</span>';
    const lado = V.promos ? promosDe().map(([c, x]) => `${c} por ${plata(x)}`).join('<br>')
      : V.modo === 'ambos' && p.mayor && p.precio ? `<span class="precios__mayor-et">Por mayor</span> ${plata(p.mayor)}` : '';
    return `<span class="precios__principal">${plata(p.precio || p.mayor)}</span>${antesDe(p)}${lado ? `<span class="precios__mayor">${lado}</span>` : ''}`;
  }
  const imgDe = (p, f, sizes) => `<img src="${f.s}" srcset="${f.s} ${f.sw}w, ${f.m} ${f.mw}w" sizes="${sizes}" width="${f.w}" height="${f.h}" alt="${esc(p.nombre)}" loading="lazy" decoding="async">`;
  function tarjetaDe(p, pos) {
    const propia = MOLDES.get(p.id);
    const t = (propia || MOLDES.values().next().value).cloneNode(true);
    if (!propia) [...t.attributes].forEach((a) => { if (a.name.startsWith('data-f-')) t.removeAttribute(a.name); });
    Object.assign(t.dataset, { producto: p.id, categoria: p.categoria, precio: p.precio || p.mayor || 0, pos, buscarEn: normalizar([p.nombre, p.categoria, p.subtitulo, p.descripcion, ...(p.chips || [])].join(' ')) });
    t.classList.toggle('agotada', p.agotado);
    $$('[data-ver]', t).forEach((x) => { x.dataset.ver = p.id; });
    const cartel = p.agotado ? 'Agotado' : p.antes ? 'Oferta' : p.quedan ? (p.quedan === 1 ? 'Queda 1' : `Quedan ${p.quedan}`) : (propia && $('.etiqueta', t)?.textContent) || '';
    $('.tarjeta__media', t).innerHTML = (p.img[0] ? imgDe(p, p.img[0], '(min-width: 1100px) 290px, (min-width: 720px) 31vw, 46vw') : sinFoto(p)) + (cartel ? `<span class="etiqueta">${esc(cartel)}</span>` : '');
    const linea = $('.tarjeta__linea', t), sub = $('.tarjeta__sub', t), rapido = $('[data-agregar-rapido]', t);
    if (linea && !propia) linea.textContent = p.categoria;
    if (sub) sub.textContent = p.subtitulo;
    $('[data-nombre]', t).textContent = p.nombre;
    $('.precios', t).innerHTML = preciosTarjeta(p);
    if (p.agotado) rapido.remove();
    else { rapido.dataset.agregarRapido = p.id; rapido.setAttribute('aria-label', `Agregar ${p.nombre}`); }
    return t;
  }
  function textosPromo(lista) {
    const precios = lista.map((p) => p.precio).filter(Boolean), promos = promosDe();
    if (!precios.length) return;
    const desde = Math.min(...precios), unico = precios.every((x) => x === desde);
    const frase = unico ? `${plata(desde)} cada uno` : `Desde ${plata(desde)}`;
    const textos = {
      corta: promos.map(([c, x]) => `${c} por ${plata(x)}`).join(' · ') || frase,
      frase: [frase, promos.map(([c, x]) => `${c} por ${plata(x)}`).join(' o ')].filter(Boolean).join(', '),
      faq: `${unico ? `Cada extracto sale ${plata(desde)}` : `Los extractos salen desde ${plata(desde)}`}.${promos.length ? ` Llevando ${promos.map(([c, x], i) => (i ? `${c}, ${plata(x)}` : `${c} pagás ${plata(x)}`)).join(' y llevando ')}.` : ''}`,
    };
    textos.sigue = textos.frase.charAt(0).toLowerCase() + textos.frase.slice(1);
    $$('[data-promos]').forEach((el) => { el.textContent = textos[el.dataset.promos]; });
  }
  let vista0 = '', consulta = 0;
  function ponerAlDia(c) {
    const abierto = $('dialog[open]');
    if (abierto) { abierto.addEventListener('close', () => setTimeout(() => ponerAlDia(c)), { once: true }); return; }
    const huella = JSON.stringify([c.productos, c.ajustes]);
    if (huella === vista0) return;
    vista0 = huella;
    const a = c.ajustes || {}, min = a.mayorDesde || MINIMO;
    if (min) {
      V.modo = 'ambos'; V.minimo = { tipo: 'unidades', valor: min };
      textosMinimo.forEach(([n, t]) => { n.data = t.replaceAll(`${MINIMO} unidades`, `${min} unidades`); });
    }
    if (PROMOS) { const l = a.promos || PROMOS; V.promos = l.length ? l : null; }
    const lista = c.productos.map(desdePlanilla);
    if (PROMOS) textosPromo(lista);
    PROD.clear(); lista.forEach((p) => PROD.set(p.id, p));
    tarjetas.forEach((t) => t.remove());
    tarjetas = lista.map(tarjetaDe); tarjetas.forEach((t) => grilla.appendChild(t));
    // categorías: las que quedan, en su orden, y las nuevas al final
    const cuantos = new Map(); lista.forEach((p) => p.categoria && cuantos.set(p.categoria, (cuantos.get(p.categoria) || 0) + 1));
    const grupo = $('[data-chips="categoria"]');
    if (filtro.categoria && !cuantos.has(filtro.categoria)) filtro.categoria = '';
    if (grupo) {
      const orden = new Set([...$$('.chip', grupo).map((x) => x.dataset.valor).filter((v) => cuantos.has(v)), ...cuantos.keys()]);
      grupo.innerHTML = [['', 'Todo', lista.length], ...[...orden].map((v) => [v, v, cuantos.get(v)])].map(([v, n, k]) => `<button type="button" class="chip" data-valor="${esc(v)}">${esc(n)} <span class="chip__n">${k}</span></button>`).join('');
      marcarChips('categoria', filtro.categoria);
    }
    $$('[data-ir-categoria]').forEach((x) => { const v = x.dataset.irCategoria; (x.closest('li') || x).style.display = v && !cuantos.has(v) ? 'none' : ''; });
    const dest = $('.destacado');
    if (dest) {
      const id = $('[data-ver]', dest)?.dataset.ver, p = PROD.get(id), b = BASE.get(id);
      dest.style.display = p && !p.agotado ? '' : 'none';
      if (p) {
        $('.precios', dest).innerHTML = preciosTarjeta(p);
        if (p.nombre !== b?.nombre) $('#t-destacado', dest).textContent = p.nombre;
        const im = $('.destacado__foto img', dest);
        if (im && p.img[0] && p.img[0] !== b?.img[0]) { im.srcset = `${p.img[0].s} ${p.img[0].sw}w, ${p.img[0].m} ${p.img[0].mw}w`; im.src = p.img[0].m; im.alt = p.nombre; }
      }
    }
    let nota = $('[data-aviso-negocio]');
    if (a.aviso && !nota) { nota = document.createElement('p'); nota.className = 'aviso-negocio'; nota.dataset.avisoNegocio = ''; grilla.before(nota); }
    if (nota) { nota.textContent = a.aviso || ''; nota.hidden = !a.aviso; }
    // el pedido que ya estaba armado: sale lo que se terminó y lo que no existe más
    lineas = lineas.concat(enEspera.filter((l) => !lineas.some((x) => x.clave === l.clave))); enEspera = [];
    const habia = lineas.reduce((s, l) => s + unidadesDe(l), 0);
    lineas.forEach((l) => {
      const p = PROD.get(l.id);
      for (const k of Object.keys(l.cant)) {
        const n = !p || p.agotado || (p.opciones ? !p.opciones.valores.includes(k) : k !== '_') ? 0 : Math.min(l.cant[k], tope(p, k));
        if (n) l.cant[k] = n; else delete l.cant[k];
      }
    });
    lineas = lineas.filter((l) => unidadesDe(l) > 0);
    if (lineas.reduce((s, l) => s + unidadesDe(l), 0) < habia) aviso('Actualizamos tu pedido: algo se terminó');
    alActualizar.forEach((f) => f());
    guardarPedido(); aplicarFiltros();
  }
  function consultarPlanilla() {
    consulta = Date.now();
    fetch('/api/catalogo', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((c) => { if (c && (c.editado || vista0)) ponerAlDia(c); }).catch(() => { /* queda lo que trae la página */ });
  }
  if (grilla) {
    consultarPlanilla();
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - consulta > 60000) consultarPlanilla(); });
  }
  // <<< planilla
