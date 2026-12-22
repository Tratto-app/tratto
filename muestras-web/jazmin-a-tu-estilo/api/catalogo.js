import { catalogoPublico } from '../lib/catalogo.js';

// Catálogo para la tienda: solo lo publicado, con ofertas y agotados al día.
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  try {
    const catalogo = await catalogoPublico();
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=10');
    return res.status(200).json(catalogo);
  } catch (error) {
    console.error('Error al leer el catálogo', error?.name, error?.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'No se pudo leer el catálogo.' });
  }
}
