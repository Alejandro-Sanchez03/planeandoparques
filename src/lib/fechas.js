// Fechas de la web. No depende de Astro ni de los datos: lo usan la web al generarse, el navegador y las pruebas.

/** Fecha de hoy en España, como "2026-12-27". Así se puede comparar con las de parques.json. */
export const hoyMadrid = (ahora = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(ahora);

/** "2026-12" → "diciembre de 2026"; "2026-12-26" → "26 de diciembre de 2026" */
export function fecha(iso) {
  const conDia = iso.length > 7;
  return new Intl.DateTimeFormat('es-ES', { ...(conDia && { day: 'numeric' }), month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(conDia ? iso : `${iso}-01`));
}

/**
 * ¿Está cerrado por temporada ese día? cierre es el último día abierto y reapertura el primero en que vuelve a abrir.
 * Sin cierre, el parque ya está cerrado y lo sigue estando hasta la reapertura.
 */
export const cerrado = ({ cierre, reapertura }, hoy) => !!reapertura && hoy < reapertura && (!cierre || hoy > cierre);
