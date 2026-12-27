// Revisa la web ya generada (carpeta dist): enlaces internos, títulos y avisos.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { base, origen, configuracion } from '../configuracion.mjs';

const fallos = [];
const paginas = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
const leer = (f) => readFileSync(`dist/${f}`, 'utf8');
const vistos = { title: new Map(), description: new Map() };
let enlaces = 0;

for (const f of paginas) {
  const html = leer(f);
  const mal = (t) => fallos.push(`${f}: ${t}`);
  for (const [, destino] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^https?:/.test(destino)) continue;
    enlaces++;
    const [enRuta, ancla] = destino.split('#');
    const camino = enRuta.split('?')[0];
    if (camino && !camino.startsWith(base)) { mal(`enlace fuera de la carpeta de la web: ${destino}`); continue; }
    let archivo = camino ? camino.slice(base.length) : f;
    if (archivo === '' || archivo.endsWith('/')) archivo += 'index.html';
    if (!existsSync(`dist/${archivo}`)) mal(`enlace roto: ${destino}`);
    else if (ancla && !leer(archivo).includes(`id="${ancla}"`)) mal(`no existe el punto #${ancla}: ${destino}`);
  }
  const datos = { title: html.match(/<title>([^<]+)/)?.[1], description: html.match(/name="description" content="([^"]+)/)?.[1] };
  for (const [k, v] of Object.entries(datos)) {
    if (!v) mal(`falta ${k}`);
    else if (vistos[k].has(v)) mal(`${k} repetido con ${vistos[k].get(v)}`);
    vistos[k].set(v, f);
  }
  if (!/<html[^>]*lang="es"/.test(html)) mal('falta lang="es"');
  if (!html.includes('class="pestanas"')) mal('falta el menú');
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) if (!/ alt="/.test(img)) mal('imagen sin texto alternativo');
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) mal('debe haber un único h1');
  if (!html.includes(`rel="canonical" href="${origen}${base}`)) mal('canonical incorrecta');
  if (!configuracion.visibleEnGoogle && !html.includes('content="noindex"')) mal('falta noindex');
  for (const [, j] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(j);
}
if (fallos.length) { console.error(fallos.join('\n')); process.exit(1); }
console.log(`Todo bien: ${paginas.length} páginas y ${enlaces} enlaces internos revisados.`);
