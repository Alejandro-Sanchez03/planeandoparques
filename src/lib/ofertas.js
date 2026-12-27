// Reglas del comparador de precios. No depende de Astro, así que se puede probar con node:test.
const cents = (euros) => Math.round(euros * 100);

/**
 * La oferta más barata por adulto. En empate gana la que también tiene precio de niño
 * y, si siguen empatadas, la web oficial. Si ninguna tiene precio, devuelve null.
 */
export function mejorOferta(ofertas = []) {
  const con = ofertas.filter((o) => o.precioAdulto != null);
  if (con.length === 0) return null;
  return con.reduce((mejor, o) => {
    const diferencia = cents(o.precioAdulto) - cents(mejor.precioAdulto);
    if (diferencia !== 0) return diferencia < 0 ? o : mejor;
    const conNino = (x) => (x.precioNino != null ? 0 : 1);
    if (conNino(o) !== conNino(mejor)) return conNino(o) < conNino(mejor) ? o : mejor;
    return o.tipo === 'oficial' && mejor.tipo !== 'oficial' ? o : mejor;
  });
}

/** Una oferta con fecha límite ("hasta") cuenta ese día incluido y deja de contar al siguiente. */
export const terminada = (oferta, hoy) => !!oferta.hasta && hoy > oferta.hasta;

/** Las mismas ofertas, sin precio en las que ya han terminado: así no pueden ganar ni sumar. */
export const alDia = (ofertas, hoy) => ofertas.map((o) => (terminada(o, hoy) ? { ...o, precioAdulto: null, precioNino: null } : o));

/** ¿Vale ese tramo hoy? */
export const vigente = (tramo, hoy) => (!tramo.despues || hoy > tramo.despues) && (!tramo.hasta || hoy <= tramo.hasta);

/**
 * Qué oferta gana en cada parque ahora y cuál ganará cuando terminen las que tienen fecha límite.
 * Recibe una lista de ofertas por parque y devuelve tramos { despues, hasta, mejores }, el primero ya vigente.
 * Si ninguna fecha cambia al ganador, sale un único tramo. Así la web se actualiza sola sin volver a publicarse.
 */
export function tramos(listas, hoy) {
  const cortes = [...new Set(listas.flat().map((o) => o.hasta).filter((d) => d && d >= hoy))].sort();
  const lista = [];
  let despues = null;
  for (const hasta of [...cortes, null]) {
    const mejores = listas.map((l) => mejorOferta(alDia(l, hasta ?? '9999-12-31')));
    const ultimo = lista.at(-1);
    if (ultimo && ultimo.mejores.every((m, i) => m === mejores[i])) ultimo.hasta = hasta;
    else lista.push({ despues, hasta, mejores });
    despues = hasta;
  }
  return lista;
}

/**
 * Cuánto cuesta el grupo en esa web, en céntimos.
 * Si falta un precio que el grupo necesita, devuelve el motivo: nunca un 0 por precio desconocido.
 */
export function totalGrupo(oferta, adultos, ninos) {
  if (adultos + ninos <= 0) return { vacio: true };
  if (adultos > 0 && oferta.precioAdulto == null) return { falta: 'precioAdulto' };
  if (ninos > 0 && oferta.precioNino == null) return { falta: 'precioNino' };
  return { valor: cents(oferta.precioAdulto ?? 0) * adultos + cents(oferta.precioNino ?? 0) * ninos };
}

/**
 * Ordena de más barata a más cara para el grupo. Empates: primero la que tiene precio de niño,
 * luego la web oficial, y por último el nombre. Las que no se pueden calcular van al final.
 * Cada elemento lleva o (la oferta), indice (su posición en la lista) y t (el total o el motivo).
 */
export function ordenarOfertas(ofertas, adultos, ninos) {
  const marcadas = ofertas.map((o, indice) => ({ o, indice, t: totalGrupo(o, adultos, ninos) }));
  const orden = (a, b) => {
    const va = a.t.valor ?? Infinity;
    const vb = b.t.valor ?? Infinity;
    if (va !== vb) return va - vb;
    if ((a.o.precioNino != null) !== (b.o.precioNino != null)) return a.o.precioNino != null ? -1 : 1;
    if ((a.o.tipo === 'oficial') !== (b.o.tipo === 'oficial')) return a.o.tipo === 'oficial' ? -1 : 1;
    return a.o.vendedor.localeCompare(b.o.vendedor, 'es');
  };
  return marcadas.sort(orden);
}
