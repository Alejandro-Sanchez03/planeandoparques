import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular, leerImporte, leerPersonas, euros, paraCampo, normalizar, aEnlace, deEnlace } from '../src/lib/calculo.js';

const caso = (c = {}) => calcular({ adultos: '2', ninos: '0', precioAdulto: '42', precioNino: '', parking: '', comida: '', transporte: '', conHotel: false, hotel: '', ...c });
const limpio = (s) => s.replace(/\u00a0/g, ' ');

test('caso normal con todo', () => {
  const r = caso({ ninos: '2', precioNino: '36,50', parking: '15', comida: '14,95', transporte: '40', conHotel: true, hotel: '120' });
  assert.equal(r.total, 84 + 73 + 15 + 59.8 + 40 + 120);
  assert.equal(r.porPersona, 97.95);
});
test('decimales y miles', () => {
  for (const [t, v] of [['12,5', 12.5], ['12.50', 12.5], ['1.250,50', 1250.5], ['1.200', 1200], [' 42 € ', 42], [',5', 0.5], ['12,', 12]]) assert.equal(leerImporte(t).valor, v, t);
  for (const t of ['abc', '-5', '1,2,3', '12,345', '1e5', '999999999']) assert.ok(leerImporte(t).error, t);
});
test('sin errores de redondeo', () => assert.equal(caso({ adultos: '3', precioAdulto: '29,90' }).total, 89.7));
test('0 personas', () => {
  for (const a of ['0', '']) { const r = caso({ adultos: a }); assert.equal(r.estado, 'sin-personas'); assert.equal(r.total, null); assert.equal(r.porPersona, null); }
});
test('personas raras', () => { for (const a of ['-1', '2,5', 'x', '999']) { assert.ok(leerPersonas(a).error); assert.equal(caso({ adultos: a }).total, null); } });
test('si falta un precio no hay total', () => {
  const r = caso({ ninos: '1' });
  assert.equal(r.total, null); assert.deepEqual(r.faltan, ['precioNino']);
});
test('precio de niño vacío no molesta si no hay niños', () => assert.equal(caso().total, 84));
test('solo niños', () => assert.equal(caso({ adultos: '0', ninos: '3', precioAdulto: '', precioNino: '10' }).total, 30));
test('gastos vacíos: no incluidos, no 0 €', () => assert.equal(caso().lineas.find((l) => l.id === 'parking').importe, null));
test('gasto mal escrito bloquea el total', () => assert.equal(caso({ comida: 'abc' }).total, null));
test('hotel marcado sin precio', () => assert.deepEqual(caso({ conHotel: true }).faltan, ['hotel']));
test('formatos', () => {
  assert.equal(limpio(euros(42)), '42 €'); assert.equal(limpio(euros(29.9)), '29,90 €'); assert.equal(limpio(euros(1250)), '1.250 €');
  assert.equal(paraCampo(29.9), '29,90'); assert.equal(paraCampo(null), ''); assert.equal(normalizar(' Terra MÍTICA'), 'terra mitica');
});
test('enlace de ida y vuelta', () => {
  const campos = { adultos: '2', ninos: '1', precioAdulto: '29,90', precioNino: '', parking: '', comida: '12', transporte: '', conHotel: true, hotel: '90' };
  assert.deepEqual(deEnlace(aEnlace('parque-warner', campos)), { parque: 'parque-warner', campos });
  assert.equal(deEnlace('#parques'), null);
});
