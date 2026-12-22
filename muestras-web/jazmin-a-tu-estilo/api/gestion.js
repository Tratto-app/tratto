import { mismoOrigen, puedeEditar } from '../lib/acceso.js';
import {
  catalogoCompleto, ConflictError, eliminarProducto, guardarProducto, InputError, subirFoto,
} from '../lib/catalogo.js';

// Planilla de productos: solo con el enlace de edición.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).end();
  }
  if (!puedeEditar(req)) return res.status(401).json({ error: 'Abrí el enlace de edición para hacer cambios.' });
  try {
    if (req.method === 'GET') return res.status(200).json(await catalogoCompleto());
    if (!mismoOrigen(req)) return res.status(403).json({ error: 'Abrí la planilla desde la página de Jazmín a tu estilo.' });
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) return res.status(415).end();
    let cuerpo;
    try {
      cuerpo = req.body;
    } catch {
      return res.status(400).json({ error: 'No se entendió el pedido.' });
    }
    const accion = cuerpo && cuerpo.accion;
    if (accion === 'guardar') return res.status(200).json({ producto: await guardarProducto(cuerpo.producto) });
    if (accion === 'eliminar') return res.status(200).json(await eliminarProducto(cuerpo.producto));
    if (accion === 'foto') return res.status(200).json(await subirFoto(cuerpo.foto));
    return res.status(400).json({ error: 'No se entendió el pedido.' });
  } catch (error) {
    if (error instanceof InputError) return res.status(400).json({ error: error.message });
    if (error instanceof ConflictError) return res.status(409).json({ error: error.message });
    console.error('Error en la planilla', error?.name, error?.message);
    return res.status(503).json({ error: 'No se pudo guardar. Esperá unos segundos y probá de nuevo.' });
  }
}
