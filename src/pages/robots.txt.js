import { ruta } from '../lib/parques.js';
import { origen } from '../../configuracion.mjs';
// No se bloquea el paso: Google tiene que poder leer el "noindex" de cada página.
export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${origen}${ruta('sitemap.xml')}\n`);
