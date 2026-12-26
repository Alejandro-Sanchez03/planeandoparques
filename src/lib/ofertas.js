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
