// Revisa data/parques.json y avisa en cristiano si algo no cuadra.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const parques = JSON.parse(readFileSync(new URL('../data/parques.json', import.meta.url)));
const dia = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const precio = (v) => v === null || (typeof v === 'number' && v > 0);

test('los id no se repiten', () => assert.equal(new Set(parques.map((p) => p.id)).size, parques.length));

for (const p of parques) {
  test(`datos de ${p.nombre}`, () => {
    assert.match(p.id, /^[a-z0-9-]+$/, 'El id solo puede llevar minúsculas sin tilde, números y guiones');
    for (const c of ['nombre', 'ciudad', 'zona']) assert.ok(p[c], `Falta "${c}"`);
    assert.ok(['tematico', 'atracciones', 'acuatico'].includes(p.tipo), 'El tipo debe ser tematico, atracciones o acuatico');
    assert.match(p.webOficial ?? '', /^https:\/\//, 'webOficial debe empezar por https://');
    if (p.reapertura !== undefined) assert.match(p.reapertura, dia, '"reapertura" debe ser como 2027-02-19');
    if (p.cierre !== undefined) {
      assert.match(p.cierre, dia, '"cierre" debe ser como 2027-01-06');
      assert.ok(p.reapertura && p.cierre < p.reapertura, '"cierre" necesita una "reapertura" posterior');
    }
  });

  test(`parking de ${p.nombre}`, () => {
    if (p.parking === null) return;
    const { precio: euros, gratis, fuente, enlace, fecha } = p.parking ?? {};
    assert.ok(gratis === true ? euros === undefined : typeof euros === 'number' && euros > 0, '"parking" lleva "precio" (15) o "gratis": true, no los dos. Nunca 0. Si no se sabe, null');
    assert.ok(fuente, 'parking: falta "fuente"');
    assert.match(enlace ?? '', /^https:\/\//, 'parking: "enlace" debe empezar por https://');
    assert.match(fecha ?? '', dia, 'parking: "fecha" debe ser como 2026-12-26');
  });

  test(`entradas de ${p.nombre}`, () => {
    assert.ok(Array.isArray(p.ofertas) && p.ofertas.length > 0, 'Cada parque necesita al menos una oferta en "ofertas"');
    assert.ok(p.ofertas.some((o) => o.tipo === 'oficial'), 'Debe haber una oferta de la web oficial, aunque no tenga precio');
    const vendedores = p.ofertas.map((o) => o.vendedor);
    assert.equal(new Set(vendedores).size, vendedores.length, 'No repitas un vendedor dentro del mismo parque');

    for (const o of p.ofertas) {
      assert.ok(o.vendedor, 'Falta "vendedor"');
      assert.ok(['oficial', 'vendedor'].includes(o.tipo), `${o.vendedor}: "tipo" debe ser oficial o vendedor`);
      assert.match(o.enlace ?? '', /^https:\/\//, `${o.vendedor}: "enlace" debe empezar por https://`);
      assert.ok(precio(o.precioAdulto), `${o.vendedor}: "precioAdulto" debe ser un número con punto (26.34) o null. Nunca 0`);
      assert.ok(precio(o.precioNino), `${o.vendedor}: "precioNino" debe ser un número con punto o null. Nunca 0`);
      assert.match(o.fecha ?? '', dia, `${o.vendedor}: "fecha" debe ser como 2026-12-26`);
      assert.ok(o.nota && o.nota.trim().length > 0, `${o.vendedor}: falta "nota" que explique el precio`);
      if (o.hasta !== undefined) assert.match(o.hasta, dia, `${o.vendedor}: "hasta" debe ser como 2026-12-31`);
      if (o.afiliado !== undefined) assert.equal(typeof o.afiliado, 'boolean', `${o.vendedor}: "afiliado" debe ser true o false`);
    }

    const alguno = p.ofertas.some((o) => o.precioAdulto !== null);
    assert.ok(alguno, 'Ninguna oferta tiene precio de adulto: pon al menos una o revisa el parque');
  });
}
