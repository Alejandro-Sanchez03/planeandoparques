import datos from '../../data/parques.json';
import { euros } from './calculo.js';
import { fecha, hoyMadrid } from './fechas.js';
import { tramos } from './ofertas.js';
export { fecha };

/** Día en que se genera la web. Lo que cambie después lo ajusta el navegador (ver Segun.astro). */
export const HOY = hoyMadrid();

const conPrecio = (p, m) => ({
  ...p,
  precioAdulto: m?.precioAdulto ?? null,
  precioNino: m?.precioNino ?? null,
  fuentePrecio: m?.vendedor ?? null,
  fechaRevision: m?.fecha ?? null,
  oficial: m?.tipo === 'oficial',
  enlaceCompra: m?.enlace ?? p.webOficial,
  afiliado: m?.afiliado === true,
});

/** Los mismos parques con el precio que tendrán en cada tramo, según vayan terminando las ofertas con fecha límite. */
export const tramosDe = (lista) => tramos(lista.map((p) => p.ofertas), HOY)
  .map(({ despues, hasta, mejores }) => ({ despues, hasta, parques: lista.map((p, i) => conPrecio(p, mejores[i])) }));

/** Cada parque toma su precio de la oferta más barata: ficha, calculadora y comparador usan la misma cifra. */
export const parques = datos.map((p) => tramosDe([p])[0].parques[0]);

/** El parque sin las ofertas con fecha límite, para los textos que el navegador no puede corregir (descripción y datos para buscadores). */
export const duradero = (p) => tramosDe([p]).at(-1).parques[0];

export const TIPOS = { tematico: 'Temático', atracciones: 'Atracciones', acuatico: 'Acuático' };
export const CONSULTAR = 'Consultar en la web oficial';

export const lugar = (p) => (p.ciudad === p.zona ? p.ciudad : `${p.ciudad} (${p.zona})`);
export const origenPrecio = (p) => `${p.fuentePrecio}, ${fecha(p.fechaRevision)}`;
export const sinConfirmar = (p) => !p.oficial;

/** Dirección interna que funciona con y sin dominio propio. */
export const ruta = (r = '') => import.meta.env.BASE_URL.replace(/\/?$/, '/') + r;

/** De dónde sale el parking: tiene su propia fuente y su propia fecha, distintas de las de la entrada. */
export const origenParking = (p) => `${p.parking.fuente}, ${fecha(p.parking.fecha)}`;
export const textoParking = (p) => (p.parking.gratis ? 'Gratuito' : `desde ${euros(p.parking.precio)}`);

/** Lo mínimo que necesita la calculadora en el navegador. */
export const paraCalculadora = parques.map((p) => ({
  id: p.id, nombre: p.nombre, edades: p.edadesNino, cierre: p.cierre, reapertura: p.reapertura,
  parking: p.parking?.precio ?? null, parkingGratis: p.parking?.gratis === true, origenParking: p.parking ? origenParking(p) : null,
  tramos: tramosDe([p]).map(({ despues, hasta, parques: [v] }) => ({
    despues, hasta, adulto: v.precioAdulto, nino: v.precioNino,
    origen: v.precioAdulto == null && v.precioNino == null ? null : origenPrecio(v),
    vendedor: v.fuentePrecio, web: v.enlaceCompra, afiliado: v.afiliado ? v.enlaceCompra : null,
  })),
}));

/** Preguntas que salen de los datos (así un cambio de precio las actualiza) más las propias del parque. */
export function preguntas(p) {
  const r = [];
  r.push({
    pregunta: `¿Cuánto cuesta la entrada a ${p.nombre}?`,
    respuesta: p.precioAdulto == null ? `${CONSULTAR}.` : `La entrada de adulto cuesta desde ${euros(p.precioAdulto)} (${origenPrecio(p)}). El precio cambia según el día; confírmalo antes de comprar.`,
  });
  r.push({
    pregunta: '¿Cuánto cuesta la entrada de niño?',
    respuesta: p.edadesNino
      ? `Los niños ${p.edadesNino}, según webs de venta de entradas. ${p.precioNino == null ? 'Para saber cuánto cuesta, consulta en la web oficial.' : `Cuesta desde ${euros(p.precioNino)} (${origenPrecio(p)}).`}`
      : `${CONSULTAR}.`,
  });
  r.push({
    pregunta: '¿Cuánto cuesta el parking?',
    respuesta: p.parking == null ? `${p.notaParking ?? 'Todavía no tenemos un precio fiable.'} ${CONSULTAR}.` : p.parking.gratis ? `Es gratuito (${origenParking(p)}). ${p.parking.nota ?? ''}`.trim() : `Para un coche, desde ${euros(p.parking.precio)} al día (${origenParking(p)}). ${p.parking.nota ?? ''}`.trim(),
  });
  return [...r, ...(p.preguntas ?? [])];
}
