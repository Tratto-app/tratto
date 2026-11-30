'use strict';
/*
  GET /api/foto?id=<id de Google Drive>&w=600
  Muestra una foto subida a Google Drive (compartida con link) como imagen normal,
  achicada al ancho pedido. Vercel la guarda una semana para que cargue rápido.
*/
module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || '');
  const w = Math.min(1600, Math.max(100, parseInt(req.query && req.query.w, 10) || 600));
  if (!/^[\w-]{20,120}$/.test(id)) { res.status(400).send('Falta el id de la foto'); return; }
  try {
    const r = await fetch(`https://drive.google.com/thumbnail?id=${id}&sz=w${w}`, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (fotos)' } });
    const tipo = r.headers.get('content-type') || '';
    if (!r.ok || !tipo.startsWith('image/')) throw new Error('sin imagen');
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', tipo);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000');
    res.status(200).send(buf);
  } catch (e) {
    // Foto no compartida o borrada: la página muestra el recuadro con ícono.
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    res.status(404).send('Foto no disponible');
  }
};
