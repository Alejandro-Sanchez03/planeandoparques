// Cuentas de la calculadora. Sin nada de pantalla, para poder probarlas aparte.
export const MAX_PERSONAS = 60;
export const MAX_IMPORTE = 100000;

/** Texto escrito por una persona → { vacio } | { error } | { valor } en euros. Admite "12,50", "12.50" y "1.250,50". */
export function leerImporte(texto) {
  let t = String(texto ?? '').replace(/[\s€]/g, '');
  if (t === '') return { vacio: true };
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replaceAll('.', '');
  t = t.replace(',', '.');
  if (!/^(\d+\.?\d{0,2}|\.\d{1,2})$/.test(t)) return { error: 'Escribe una cantidad, por ejemplo 12,50' };
  const valor = Number(t);
  if (valor > MAX_IMPORTE) return { error: 'La cantidad es demasiado alta' };
  return { valor };
}

/** Número de personas: entero de 0 a MAX_PERSONAS. Vacío cuenta como 0. */
export function leerPersonas(texto) {
  const t = String(texto ?? '').trim();
  if (t === '') return { valor: 0 };
  if (!/^\d+$/.test(t)) return { valor: 0, error: 'Escribe un número entero' };
  if (Number(t) > MAX_PERSONAS) return { valor: 0, error: `Como máximo ${MAX_PERSONAS}` };
  return { valor: Number(t) };
}

const centimos = (euros) => Math.round(euros * 100);

/**
 * Recibe los campos tal como están escritos y devuelve qué enseñar.
 * estado: 'sin-personas' | 'incompleto' | 'ok'
 * Una línea con importe null nunca se enseña como 0 €: o falta, o no está incluida.
 */
export function calcular(campos) {
  const errores = {};
  const adultos = leerPersonas(campos.adultos);
  const ninos = leerPersonas(campos.ninos);
  if (adultos.error) errores.adultos = adultos.error;
  if (ninos.error) errores.ninos = ninos.error;
  const personas = adultos.valor + ninos.valor;

  const lineas = [];
  const faltan = [];
  const linea = (id, nombre, texto, cantidad, obligatorio) => {
    const leido = leerImporte(texto);
    if (leido.error) errores[id] = leido.error;
    const importe = leido.valor === undefined ? null : centimos(leido.valor) * cantidad;
    if (importe === null && (obligatorio || leido.error)) faltan.push(id);
    lineas.push({ id, nombre, cantidad, unidad: leido.valor ?? null, importe, falta: importe === null && (obligatorio || !!leido.error) });
  };

  if (adultos.valor > 0) linea('precioAdulto', 'Entradas de adulto', campos.precioAdulto, adultos.valor, true);
  if (ninos.valor > 0) linea('precioNino', 'Entradas de niño', campos.precioNino, ninos.valor, true);
  if (personas > 0) {
    linea('parking', 'Parking', campos.parking, 1, false);
    linea('comida', 'Comida', campos.comida, personas, false);
    linea('transporte', 'Transporte', campos.transporte, 1, false);
    if (campos.conHotel) linea('hotel', 'Hotel', campos.hotel, 1, true);
  }

  const hayErrorPersonas = !!(errores.adultos || errores.ninos);
  const estado = hayErrorPersonas || faltan.length ? 'incompleto' : personas === 0 ? 'sin-personas' : 'ok';
  const suma = lineas.reduce((s, l) => s + (l.importe ?? 0), 0);
  return {
    estado, personas, lineas, faltan, errores,
    total: estado === 'ok' ? suma / 100 : null,
    porPersona: estado === 'ok' ? Math.round(suma / personas) / 100 : null,
  };
}

/** 42 → "42 €", 29.9 → "29,90 €", 1250 → "1.250 €" */
export function euros(n) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency', currency: 'EUR', useGrouping: 'always',
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2,
  }).format(n);
}

/** Número para rellenar un campo: 29.9 → "29,90"; sin dato → "" */
export const paraCampo = (n) => (n == null ? '' : (Number.isInteger(n) ? String(n) : n.toFixed(2)).replace('.', ','));

/** Minúsculas y sin tildes, para que "mitica" encuentre "Mítica". */
export const normalizar = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

const CLAVES = ['adultos', 'ninos', 'precioAdulto', 'precioNino', 'parking', 'comida', 'transporte', 'hotel'];

/** El cálculo viaja detrás de "#", que el navegador no envía a ningún servidor. */
export function aEnlace(parque, campos) {
  const q = new URLSearchParams({ parque });
  for (const k of CLAVES) {
    if (k === 'hotel' && !campos.conHotel) continue;
    q.set(k, String(campos[k] ?? '').trim());
  }
  return '#' + q;
}

export function deEnlace(hash) {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  if (!q.has('parque')) return null;
  const campos = { conHotel: q.has('hotel') };
  for (const k of CLAVES) if (q.has(k)) campos[k] = q.get(k).slice(0, 12);
  return { parque: q.get('parque'), campos };
}
