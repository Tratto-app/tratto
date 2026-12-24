// Lista privada de todas las páginas: la web de cada negocio, su planilla y los mensajes para WhatsApp.
import { escapar, normalizar } from './comun.js';

const $ = (s, r = document) => r.querySelector(s);
const LLAVE = 'mis-paginas-clave';
const memoria = {
  leer(k) { try { return localStorage.getItem(k); } catch { return null; } },
  poner(k, v) { try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch { return false; } },
};
const ESTADOS = { '': 'Sin marcar', escrito: 'Ya le escribí', respondio: 'Contestó', vendido: 'La compró', no: 'No le interesa' };
const FILTROS = { todas: 'Todas', '': 'Sin marcar', escrito: 'Ya les escribí', respondio: 'Contestaron', vendido: 'Vendidas', no: 'No les interesa', editadas: 'Usan la planilla' };
let clave = ''; let negocios = []; let filtro = 'todas'; let busca = '';

async function api(metodo, cuerpo) {
  const r = await fetch('/api/_/negocios', { method: metodo, cache: 'no-store', headers: { Authorization: 'Bearer ' + clave, ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) }, body: cuerpo && JSON.stringify(cuerpo) }).catch(() => null);
  const d = r && await r.json().catch(() => null);
  if (!r || !r.ok || !d) throw new Error(r && r.status === 401 ? 'Este link no es válido. Abrí el que te pasé por el chat.' : 'No hay conexión. Fijate la señal y probá de nuevo.');
  return d;
}
/* La clave de cada planilla sale de la clave maestra y del nombre corto del negocio (igual que en scripts/alta.py). */
async function claveDe(n, llave) {
  const firma = await crypto.subtle.sign('HMAC', llave, new TextEncoder().encode(`${n.slug}:${n.version || 1}`));
  return btoa(String.fromCharCode(...new Uint8Array(firma))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const wa = (n, texto) => `https://wa.me/${n.wa}?text=${encodeURIComponent(texto)}`;
// Los de origen «web» ya tienen una página gratis (Wix y parecidas): se les ofrece una mejor con lo que publican ahí.
const saludo = n => (n.origen === 'web' ? `Hola! ¿Cómo va? Vi la página de ${n.nombre} y les armé una nueva de muestra, gratis: ${n.url} Tiene sus fotos y sus productos, y sus clientes les mandan el pedido o la consulta por WhatsApp. También viene con una planilla para que ustedes cambien precios, stock y fotos desde el celular. Si les gusta, la dejo lista con lo que quieran cambiar.` : `Hola! ¿Cómo va? ${n.lugar && /Punta Mogote/.test(n.lugar) ? 'Vi su página en el catálogo de Punta Mogote y les' : 'Les'} armé una página web de muestra, gratis: ${n.url} Tiene sus fotos y sus clientes pueden armar el pedido y mandárselo por WhatsApp. También viene con una planilla para que ustedes cambien precios y stock desde el celular. Si les gusta, la dejo lista con lo que quieran cambiar.`);
const mensajePlanilla = n => `Este es el link para manejar sus productos desde el celular: ${n.planilla} Ahí cambian precios, stock, talles y fotos, y suben productos nuevos. Se ve al instante en la página. Guárdenlo, que es solo de ustedes.`;
const hace = f => { const d = Math.floor((Date.now() - new Date(f)) / 86400000); return d < 1 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días`; };

function tarjeta(n) {
  const nombre = escapar(n.nombre);
  return `<li class="negocio" data-slug="${escapar(n.slug)}"><header><img src="${escapar(n.url)}img/icono.svg" alt="" width="44" height="44" loading="lazy"><div><h2>${nombre}</h2><p>${escapar([n.rubro, n.lugar].filter(Boolean).join(' · '))}</p>${n.editado ? `<p class="editado">Usó la planilla ${hace(n.editado)}</p>` : ''}</div></header>
    ${n.aviso ? `<p class="no-mandar">${escapar(n.aviso)}</p>` : `<div class="botones"><a class="btn btn-prim ancho" data-manda="1" href="${escapar(wa(n, saludo(n)))}" target="_blank" rel="noopener">Mandar la muestra por WhatsApp</a></div>`}
    <div class="botones"><a class="btn btn-linea" href="${escapar(n.url)}" target="_blank" rel="noopener">Ver la página</a><a class="btn btn-linea" href="${escapar(n.planilla)}" target="_blank" rel="noopener">Abrir su planilla</a>
    ${n.aviso ? '' : `<a class="btn btn-linea ancho" href="${escapar(wa(n, mensajePlanilla(n)))}" target="_blank" rel="noopener">Mandarle el link de su planilla</a>`}</div>
    ${n.aviso ? '' : `<label>Cómo va <select aria-label="Cómo va con ${nombre}">${Object.entries(ESTADOS).map(([k, t]) => `<option value="${k}"${(n.estado || '') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`}</li>`;
}
const entra = (n, f) => (f === 'todas' ? true : f === 'editadas' ? !!n.editado : !n.aviso && (n.estado || '') === f);
function pintar() {
  $('#arranque').hidden = true; $('#tablero').hidden = false;
  $('#cuenta').textContent = `${negocios.length} páginas hechas`;
  $('#filtros').innerHTML = Object.entries(FILTROS).map(([k, t]) => [k, t, negocios.filter(n => entra(n, k)).length]).filter(([k, , c]) => c || k === 'todas' || k === filtro)
    .map(([k, t, c]) => `<button type="button" data-filtro="${k}" aria-pressed="${k === filtro}">${t} ${c}</button>`).join('');
  const palabras = normalizar(busca).split(/\s+/).filter(Boolean);
  const lista = negocios.filter(n => entra(n, filtro) && palabras.every(w => normalizar(`${n.nombre} ${n.rubro} ${n.lugar} ${n.wa}`).includes(w)));
  $('#lista').innerHTML = lista.map(tarjeta).join(''); $('#vacio').hidden = lista.length > 0;
}
let reloj;
function avisar(texto, volver) {
  const a = $('#aviso'); clearTimeout(reloj); a.className = 'aviso ver';
  a.innerHTML = `<span>${escapar(texto)}</span>${volver ? '<button type="button">Deshacer</button>' : ''}`;
  $('button', a)?.addEventListener('click', () => { a.className = 'aviso'; volver(); });
  reloj = setTimeout(() => { a.className = 'aviso'; }, 7000);
}
async function marcar(slug, estado) {
  const n = negocios.find(x => x.slug === slug); const antes = n.estado || '';
  if (antes === estado) return;
  n.estado = estado; pintar();
  try {
    await api('POST', { slug, estado });
    avisar(`${n.nombre}: ${ESTADOS[estado].toLowerCase()}.`, () => marcar(slug, antes));
  } catch (error) { n.estado = antes; pintar(); avisar(error.message); }
}

$('#filtros').addEventListener('click', ev => { const b = ev.target.closest('[data-filtro]'); if (b) { filtro = b.dataset.filtro; pintar(); } });
$('#buscar').addEventListener('input', ev => { busca = ev.target.value; pintar(); });
$('#lista').addEventListener('change', ev => { if (ev.target.matches('select')) marcar(ev.target.closest('.negocio').dataset.slug, ev.target.value); });
$('#lista').addEventListener('click', ev => {
  const a = ev.target.closest('[data-manda]'); if (!a) return;
  const { slug } = a.closest('.negocio').dataset;
  // Al volver de WhatsApp ya queda anotado; si no se mandó, está «Deshacer».
  if (!negocios.find(n => n.slug === slug).estado) setTimeout(() => marcar(slug, 'escrito'), 600);
});

async function arrancar() {
  const m = /^#clave=([A-Za-z0-9_-]{43})$/.exec(location.hash);
  clave = m ? m[1] : memoria.leer(LLAVE) || '';
  if (m && memoria.poner(LLAVE, clave)) history.replaceState(null, '', location.pathname);
  const a = $('#arranque');
  if (!clave) { a.textContent = 'Abrí esta página con tu link privado.'; return; }
  try {
    const d = await api('GET');
    const llave = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    negocios = await Promise.all(d.negocios.sort((x, y) => (y.orden ?? 0) - (x.orden ?? 0)).map(async n => ({ ...n, planilla: `${n.url}gestion#editar=${await claveDe(n, llave)}` })));
    pintar();
  } catch (error) {
    a.innerHTML = `${escapar(error.message)}<br><button type="button" class="btn btn-linea">Probar de nuevo</button>`;
    $('button', a).addEventListener('click', () => { a.textContent = 'Abriendo tus páginas…'; arrancar(); });
  }
}
addEventListener('hashchange', () => { if (/^#clave=/.test(location.hash)) location.reload(); });
arrancar();
