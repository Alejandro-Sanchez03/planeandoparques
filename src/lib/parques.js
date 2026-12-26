import datos from '../../data/parques.json';
import { euros } from './calculo.js';

export const parques = datos;
export const TIPOS = { tematico: 'Temático', atracciones: 'Atracciones', acuatico: 'Acuático' };
export const CONSULTAR = 'Consultar en la web oficial';

/** "2026-12" → "diciembre de 2026"; "2026-12-26" → "26 de diciembre de 2026" */
export function fecha(iso) {
  const conDia = iso.length > 7;
  return new Intl.DateTimeFormat('es-ES', { ...(conDia && { day: 'numeric' }), month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(conDia ? iso : `${iso}-01`));
}

export const lugar = (p) => (p.ciudad === p.zona ? p.ciudad : `${p.ciudad} (${p.zona})`);
export const origenPrecio = (p) => `${p.fuentePrecio}, ${fecha(p.fechaRevision)}`;
export const sinConfirmar = (p) => p.fuentePrecio?.toLowerCase() !== 'web oficial';

/** Dirección interna que funciona con y sin dominio propio. */
export const ruta = (r = '') => import.meta.env.BASE_URL.replace(/\/?$/, '/') + r;

/** Lo mínimo que necesita la calculadora en el navegador. */
export const paraCalculadora = parques.map((p) => ({
  id: p.id, nombre: p.nombre, adulto: p.precioAdulto, nino: p.precioNino, edades: p.edadesNino, parking: p.parking,
  origen: p.precioAdulto == null && p.precioNino == null ? null : origenPrecio(p),
  web: p.webOficial, afiliado: p.enlaceAfiliado,
}));

/** Preguntas que salen de los datos (así un cambio de precio las actualiza) más las propias del parque. */
export function preguntas(p) {
  const r = [];
  r.push({
    pregunta: `¿Cuánto cuesta la entrada a ${p.nombre}?`,
    respuesta: p.precioAdulto == null ? `${CONSULTAR}.` : `La entrada de adulto cuesta desde ${euros(p.precioAdulto)} (${origenPrecio(p)}). El precio cambia según el día; confírmalo antes de comprar.`,
  });
  r.push({
    pregunta: '¿Quién paga precio de niño?',
    respuesta: p.edadesNino
      ? `Los niños ${p.edadesNino}, según webs de venta de entradas. ${p.precioNino == null ? 'Para saber cuánto cuesta, consulta en la web oficial.' : `Cuesta desde ${euros(p.precioNino)} (${origenPrecio(p)}).`}`
      : `${CONSULTAR}.`,
  });
  r.push({
    pregunta: '¿Cuánto cuesta el parking?',
    respuesta: p.parking == null ? `${p.notaParking ?? 'Todavía no tenemos un precio fiable.'} ${CONSULTAR}.` : `Desde ${euros(p.parking)} al día (${origenPrecio(p)}).`,
  });
  return [...r, ...(p.preguntas ?? [])];
}
