import { parques, ruta } from '../lib/parques.js';
import { origen } from '../../configuracion.mjs';

// Las páginas legales no se incluyen mientras sean borradores.
const guias = Object.keys(import.meta.glob('../guias/*.md')).map((f) => `guias/${f.split('/').pop().replace('.md', '')}/`);
export const GET = () => {
  const rutas = ['', 'calculadora/', 'parques/', ...parques.map((p) => `parques/${p.id}/`), 'guias/', ...guias, 'sobre/'];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rutas.map((r) => `  <url><loc>${origen}${ruta(r)}</loc></url>`).join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml' } });
};
