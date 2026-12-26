// Reglas del comparador: la oferta más barata y el total del grupo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mejorOferta, totalGrupo, ordenarOfertas } from '../src/lib/ofertas.js';

const tq = { vendedor: 'Taquilla.com', tipo: 'vendedor', precioAdulto: 50.4, precioNino: 45 };
const of = { vendedor: 'Web oficial', tipo: 'oficial', precioAdulto: 50, precioNino: 45 };

test('gana la oferta con el adulto más barato', () => assert.equal(mejorOferta([tq, of]).vendedor, 'Web oficial'));
test('en empate gana la que tiene precio de niño', () => {
  const sinNino = { vendedor: 'A', tipo: 'oficial', precioAdulto: 32.9, precioNino: null };
  const conNino = { vendedor: 'B', tipo: 'vendedor', precioAdulto: 32.9, precioNino: 32.9 };
  assert.equal(mejorOferta([sinNino, conNino]).vendedor, 'B');
});
test('en empate sin niño gana la oficial', () => {
  const a = { vendedor: 'A', tipo: 'vendedor', precioAdulto: 35, precioNino: 28 };
  const b = { vendedor: 'B', tipo: 'oficial', precioAdulto: 35, precioNino: 28 };
  assert.equal(mejorOferta([a, b]).vendedor, 'B');
});
test('sin ofertas con precio no hay mejor oferta', () => {
  assert.equal(mejorOferta([]), null);
  assert.equal(mejorOferta([{ vendedor: 'X', tipo: 'oficial', precioAdulto: null, precioNino: null }]), null);
});

test('total de dos adultos y un niño', () => assert.deepEqual(totalGrupo(of, 2, 1), { valor: 14500 }));
test('si falta el precio de niño y hay niños, no hay total', () => {
  const sinNino = { vendedor: 'A', tipo: 'oficial', precioAdulto: 32.9, precioNino: null };
  assert.deepEqual(totalGrupo(sinNino, 2, 1), { falta: 'precioNino' });
});
test('sin niños no hace falta su precio', () => {
  const sinNino = { vendedor: 'A', tipo: 'oficial', precioAdulto: 32.9, precioNino: null };
  assert.deepEqual(totalGrupo(sinNino, 2, 0), { valor: 6580 });
});
test('sin personas no hay total, nunca un 0 €', () => assert.deepEqual(totalGrupo(of, 0, 0), { vacio: true }));
test('solo niños con precio de niño', () => assert.deepEqual(totalGrupo(tq, 0, 3), { valor: 13500 }));

test('ordena por total del grupo y deja al final lo que no se puede calcular', () => {
  const sinNino = { vendedor: 'Sin niño', tipo: 'vendedor', precioAdulto: 20, precioNino: null };
  const orden = ordenarOfertas([sinNino, tq, of], 2, 1).map((x) => x.o.vendedor);
  assert.deepEqual(orden, ['Web oficial', 'Taquilla.com', 'Sin niño']);
});
