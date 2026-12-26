import datos from '../../data/parques.json';
import { euros } from './calculo.js';
import { mejorOferta } from './ofertas.js';

/** Cada parque toma su precio de la oferta más barata: ficha, calculadora y comparador usan la misma cifra. */
export const parques = datos.map((p) => {
  const m = mejorOferta(p.ofertas);
  return {
    ...p,
    precioAdulto: m?.precioAdulto ?? null,
    precioNino: m?.precioNino ?? null,
    fuentePrecio: m?.vendedor ?? null,
    fechaRevision: m?.fecha ?? null,
    oficial: m?.tipo === 'oficial',
    enlaceCompra: m?.enlace ?? p.webOficial,
    afiliado: m?.afiliado === true,
  };
});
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
export const sinConfirmar = (p) => !p.oficial;

/** Dirección interna que funciona con y sin dominio propio. */
export const ruta = (r = '') => import.meta.env.BASE_URL.replace(/\/?$/, '/') + r;

/** Lo mínimo que necesita la calculadora en el navegador. */
export const paraCalculadora = parques.map((p) => ({
  id: p.id, nombre: p.nombre, adulto: p.precioAdulto, nino: p.precioNino, edades: p.edadesNino, parking: p.parking,
  origen: p.precioAdulto == null && p.precioNino == null ? null : origenPrecio(p),
  vendedor: p.fuentePrecio, web: p.enlaceCompra, afiliado: p.afiliado ? p.enlaceCompra : null,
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
    respuesta: p.parking == null ? `${p.notaParking ?? 'Todavía no tenemos un precio fiable.'} ${CONSULTAR}.` : `Desde ${euros(p.parking)} al día (${origenPrecio(p)}).`,
  });
  return [...r, ...(p.preguntas ?? [])];
}
