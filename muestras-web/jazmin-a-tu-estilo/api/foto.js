import { leerFoto } from '../lib/catalogo.js';

// Fotos subidas desde la planilla. El nombre es la huella de la foto, así que
// nunca cambia: se guarda en caché por un año.
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  const id = typeof req.query?.id === 'string' ? req.query.id : '';
  if (!/^[a-f0-9]{64}$/.test(id)) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(404).end();
  }
  try {
    const archivo = await leerFoto(id);
    if (!archivo || archivo.statusCode !== 200 || !archivo.stream) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(404).end();
    }
    const bytes = Buffer.from(await new Response(archivo.stream).arrayBuffer());
    const tipo = archivo.blob?.contentType === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
    res.setHeader('Content-Type', tipo);
    res.setHeader('Content-Length', String(bytes.length));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Vercel-CDN-Cache-Control', 'max-age=31536000');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200);
    return res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch (error) {
    console.error('Error al leer una foto', error?.name, error?.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).end();
  }
}
