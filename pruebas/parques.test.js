// Revisa data/parques.json y avisa en cristiano si algo no cuadra.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const parques = JSON.parse(readFileSync(new URL('../data/parques.json', import.meta.url)));

test('los id no se repiten', () => assert.equal(new Set(parques.map((p) => p.id)).size, parques.length));

for (const p of parques) {
  test(`datos de ${p.nombre}`, () => {
    assert.match(p.id, /^[a-z0-9-]+$/, 'El id solo puede llevar minúsculas sin tilde, números y guiones');
    for (const c of ['nombre', 'ciudad', 'zona']) assert.ok(p[c], `Falta "${c}"`);
    assert.ok(['tematico', 'atracciones', 'acuatico'].includes(p.tipo), 'El tipo debe ser tematico, atracciones o acuatico');
    assert.match(p.webOficial ?? '', /^https:\/\//, 'webOficial debe empezar por https://');
    if (p.enlaceAfiliado !== null) assert.match(p.enlaceAfiliado, /^https:\/\//, 'enlaceAfiliado debe empezar por https:// o ser null');
    const precios = ['precioAdulto', 'precioNino', 'parking'].filter((c) => p[c] !== null);
    for (const c of precios) assert.ok(typeof p[c] === 'number' && p[c] > 0, `"${c}" debe ser un número con punto y sin comillas (29.90), o null si no se sabe`);
    if (precios.length) {
      assert.ok(p.fuentePrecio, 'Hay un precio sin "fuentePrecio"');
      assert.match(p.fechaRevision ?? '', /^20\d\d-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/, 'fechaRevision debe ser como "2026-12" o "2026-12-26"');
    }
  });
}
