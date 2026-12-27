// Aviso de cierre: solo entre el último día abierto y la reapertura.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cerrado, fecha, hoyMadrid } from '../src/lib/fechas.js';

test('con cierre y reapertura, el aviso sale solo entre las dos fechas', () => {
  const p = { cierre: '2027-01-06', reapertura: '2027-02-19' };
  for (const [hoy, si] of [['2026-12-27', false], ['2027-01-06', false], ['2027-01-07', true], ['2027-02-18', true], ['2027-02-19', false]]) assert.equal(cerrado(p, hoy), si, hoy);
});
test('sin cierre, está cerrado hasta la reapertura', () => {
  assert.equal(cerrado({ reapertura: '2027-04-30' }, '2026-12-27'), true);
  assert.equal(cerrado({ reapertura: '2027-04-30' }, '2027-04-30'), false);
});
test('sin reapertura no hay aviso', () => assert.equal(cerrado({}, '2026-12-27'), false));
test('el día se cuenta con la hora de España', () => {
  assert.equal(hoyMadrid(new Date('2026-12-31T22:59:00Z')), '2026-12-31');
  assert.equal(hoyMadrid(new Date('2026-12-31T23:00:00Z')), '2027-01-01');
});
test('fecha en español', () => assert.equal(fecha('2027-02-19'), '19 de febrero de 2027'));
